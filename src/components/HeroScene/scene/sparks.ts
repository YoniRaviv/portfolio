// Grinding-spark ember system for the Contact blade hover. A fixed,
// recycled THREE.Points pool with an additive ShaderMaterial: embers shrink
// and cool (white-hot -> orange -> deep red) over a short life while gravity
// arcs them downward. Pure module — the caller adds `points` to the scene and
// drives emit()/update(). No DOM, no camera knowledge.

import * as THREE from 'three';

export interface SparkSystem {
  /** Add this to the scene once. */
  points: THREE.Points;
  /** Spawn `count` embers at `origin`, sprayed around the `dir` axis.
   *  `spread` widens the cone (default 0.75). */
  emit(origin: THREE.Vector3, dir: THREE.Vector3, count: number, spread?: number): void;
  /** Integrate physics; safe to call every frame even when not emitting.
   *  Embers bounce off the horizontal plane at `floorY`. */
  update(dt: number, floorY: number): void;
  /** Free GPU resources. */
  dispose(): void;
}

export function createSparkSystem(opts: {
  isMobile: boolean;
  accent: THREE.Color;
}): SparkSystem {
  const MAX = opts.isMobile ? 300 : 1000;

  // GPU attributes
  const positions = new Float32Array(MAX * 3);
  const lifeNorm = new Float32Array(MAX); // remaining life 0..1 (shader reads)
  const seeds = new Float32Array(MAX); // per-ember random for flicker

  // CPU-only state
  const velocities = new Float32Array(MAX * 3);
  const life = new Float32Array(MAX); // seconds remaining
  const maxLife = new Float32Array(MAX); // seconds total

  const posAttr = new THREE.BufferAttribute(positions, 3);
  const lifeAttr = new THREE.BufferAttribute(lifeNorm, 1);
  const seedAttr = new THREE.BufferAttribute(seeds, 1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', posAttr);
  geo.setAttribute('aLife', lifeAttr);
  geo.setAttribute('aSeed', seedAttr);
  const velAttr = new THREE.BufferAttribute(velocities, 3);
  geo.setAttribute('aVel', velAttr);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uSize: { value: opts.isMobile ? 190 : 230 },
      uTime: { value: 0 },
      uAccent: { value: opts.accent },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true, // let the opaque blade occlude embers flying behind it
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aSeed;
      attribute vec3 aVel;
      uniform float uSize;
      uniform float uTime;
      varying float vLife;
      varying float vSeed;
      varying vec2 vDir;
      varying float vStretch;
      void main() {
        vLife = aLife;
        vSeed = aSeed;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float flick = 0.7 + 0.3 * sin(uTime * 55.0 + aSeed * 6.2831);
        float sz = uSize * aLife * flick;
        gl_PointSize = sz * (1.0 / max(0.001, -mv.z));
        // Screen-space travel direction: each ember is drawn as a streak along
        // it, longer the faster it moves.
        vec3 vel = (modelViewMatrix * vec4(aVel, 0.0)).xyz;
        vec2 dir = vel.xy - mv.xy * (vel.z / mv.z);
        float len = length(dir);
        vDir = len > 0.001 ? dir / len : vec2(0.0, 1.0);
        vStretch = clamp(len / 6.0, 0.0, 1.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uAccent;
      varying float vLife;
      varying float vSeed;
      varying vec2 vDir;
      varying float vStretch;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        uv.y = -uv.y; // gl_PointCoord runs downward
        float along = dot(uv, vDir);
        float across = dot(uv, vec2(-vDir.y, vDir.x));
        float d = length(vec2(along / mix(0.14, 0.5, vStretch), across / 0.075));
        if (d > 1.0) discard;
        float soft = (1.0 - d) * (1.0 - d);
        // Ramp cools from a deep accent ember, through a per-ember blend of the
        // site accent and a warmer orange, up to a hot near-white core — keeps
        // the shower in the design's accent/orange family.
        vec3 orange = vec3(1.0, 0.45, 0.1);
        vec3 mid = mix(uAccent, orange, vSeed);
        vec3 hot = mix(uAccent, vec3(1.0), 0.75);
        vec3 cold = uAccent * 0.4;
        vec3 col = mix(cold, mix(mid, hot, smoothstep(0.5, 1.0, vLife)), vLife);
        float alpha = soft * vLife;
        gl_FragColor = vec4(col * (1.2 + 3.0 * vLife), alpha);
      }
    `,
  });

  const points = new THREE.Points(geo, material);
  // Positions start at the origin with life 0 (invisible); the pool's bounding
  // sphere never reflects live embers, so disable culling.
  points.frustumCulled = false;

  let writeHead = 0;
  const GRAVITY = 8; // scene units / s^2, pulls embers down into the arc
  const DRAG = 0.9; // velocity damping, 1/s

  function emit(origin: THREE.Vector3, dir: THREE.Vector3, count: number, spread = 0.75): void {
    for (let n = 0; n < count; n++) {
      const i = writeHead;
      writeHead = (writeHead + 1) % MAX;

      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      // Wide cone around `dir`. speed has a long tail (random^2 * big) so most
      // embers fly a healthy distance and a few are fast "streakers" that fling
      // well off the blade — the dramatic shower spread.
      const speed = 3 + Math.random() * Math.random() * 10;
      velocities[i * 3] = (dir.x + (Math.random() - 0.5) * spread) * speed;
      velocities[i * 3 + 1] = (dir.y + (Math.random() - 0.5) * spread) * speed + 1.5;
      velocities[i * 3 + 2] = (dir.z + (Math.random() - 0.5) * spread) * speed;

      const ml = 0.55 + Math.random() * 0.7;
      maxLife[i] = ml;
      life[i] = ml;
      seeds[i] = Math.random();
      lifeNorm[i] = 1;
    }
    seedAttr.needsUpdate = true;
  }

  function update(dt: number, floorY: number): void {
    const drag = Math.exp(-DRAG * dt);
    material.uniforms.uTime.value += dt;
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) {
        if (lifeNorm[i] !== 0) lifeNorm[i] = 0;
        continue;
      }
      life[i] -= dt;
      if (life[i] <= 0) {
        lifeNorm[i] = 0;
        continue;
      }
      velocities[i * 3] *= drag;
      velocities[i * 3 + 1] = velocities[i * 3 + 1] * drag - GRAVITY * dt;
      velocities[i * 3 + 2] *= drag;
      positions[i * 3] += velocities[i * 3] * dt;
      positions[i * 3 + 1] += velocities[i * 3 + 1] * dt;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;
      if (positions[i * 3 + 1] < floorY && velocities[i * 3 + 1] < 0) {
        positions[i * 3 + 1] = floorY;
        velocities[i * 3 + 1] *= -0.35;
      }
      lifeNorm[i] = life[i] / maxLife[i];
    }
    posAttr.needsUpdate = true;
    velAttr.needsUpdate = true;
    lifeAttr.needsUpdate = true;
  }

  function dispose(): void {
    geo.dispose();
    material.dispose();
  }

  return { points, emit, update, dispose };
}
