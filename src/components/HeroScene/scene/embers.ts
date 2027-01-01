// Ambient particles: round, soft embers that drift up around the subject, and
// turn into falling petals in Contact. Motion is computed on the GPU from a few
// accumulated offsets, so there is no per-particle CPU work or buffer upload.

import * as THREE from 'three';

export interface Embers {
  points: THREE.Points;
  /** petals: 0 = rising embers, 1 = falling petals. scroll: page px. */
  update(dt: number, opts: { alpha: number; petals: number; scroll: number }): void;
  setPixelRatio(height: number): void;
  dispose(): void;
}

export function createEmbers(opts: { count: number; accent: THREE.Color }): Embers {
  const { count } = opts;
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    position[i * 3] = (Math.random() - 0.5) * 16;
    position[i * 3 + 1] = Math.random() * 10;
    // Spread through depth: most sit behind or around the subject, a few
    // drift close to the lens and go soft.
    position[i * 3 + 2] = -5 + Math.random() * 9;
    seed[i * 2] = Math.random();
    seed[i * 2 + 1] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uRise: { value: 0 },
      uSlide: { value: 0 },
      uScroll: { value: 0 },
      uAlpha: { value: 0 },
      uPetals: { value: 0 },
      uHeight: { value: 900 },
      uAccent: { value: opts.accent },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aSeed;
      uniform float uTime, uRise, uSlide, uScroll, uPetals, uHeight;
      varying float vAlpha;
      varying vec2 vSeed;
      varying float vSpin;
      void main() {
        vSeed = aSeed;
        float speed = 0.45 + aSeed.x * 0.9;
        vec3 p = position;
        // Lazy side-to-side sway on two unrelated periods.
        p.x += sin(uTime * (0.25 + aSeed.y * 0.3) + aSeed.x * 40.0) * (0.25 + 0.35 * uPetals);
        p.x = mod(p.x + uSlide * speed + 8.0, 16.0) - 8.0;
        // Closer particles slide further with the page: real parallax.
        float depth = smoothstep(-5.0, 4.0, p.z);
        p.y = mod(p.y + uRise * speed + uScroll * (0.25 + depth), 10.0) - 5.0;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = -mv.z;
        // Out-of-focus near the lens: bigger and fainter.
        float blur = smoothstep(4.0, 1.8, dist);
        float size = mix(0.016, 0.062, aSeed.y * aSeed.y) * (1.0 + uPetals * 1.1) * (1.0 + blur * 2.0);
        gl_PointSize = clamp(size * uHeight * 1.3 / max(dist, 0.5), 1.5, 64.0);

        float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + aSeed.x * 1.6) + aSeed.y * 30.0);
        float edge = smoothstep(5.0, 3.6, abs(p.y)) * smoothstep(0.6, 1.6, dist);
        vAlpha = mix(twinkle, 0.85, uPetals) * edge * mix(0.95, 0.14, blur) * mix(0.35, 1.0, aSeed.x);
        vSpin = uTime * (0.4 + aSeed.x) + aSeed.y * 6.283;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uAccent;
      uniform float uAlpha, uPetals;
      varying float vAlpha;
      varying vec2 vSeed;
      varying float vSpin;
      void main() {
        vec2 uv = gl_PointCoord * 2.0 - 1.0;
        float ember = exp(-dot(uv, uv) * 4.5);
        // Petal: an ellipse that tumbles (rotates, and narrows as it turns
        // edge-on), pinched toward one end.
        float c = cos(vSpin), s = sin(vSpin);
        vec2 q = mat2(c, -s, s, c) * uv;
        q.y /= 0.25 + 0.35 * abs(cos(vSpin * 1.7));
        q.y /= 1.0 - 0.45 * q.x;
        float petal = smoothstep(0.85, 0.55, length(q));
        float shape = mix(ember, petal, uPetals);
        float a = shape * vAlpha * uAlpha;
        if (a < 0.004) discard;
        vec3 hot = mix(uAccent, vec3(1.0, 0.82, 0.62), vSeed.y * 0.5);
        gl_FragColor = vec4(hot * mix(1.5, 0.75, uPetals), a);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const u = mat.uniforms;

  return {
    points,
    update(dt, { alpha, petals, scroll }) {
      u.uTime.value += dt;
      u.uRise.value += dt * (0.14 * (1 - petals) - 0.42 * petals);
      u.uSlide.value -= dt * 0.22 * petals;
      u.uScroll.value = scroll * 0.0011;
      u.uAlpha.value = alpha;
      u.uPetals.value = petals;
    },
    setPixelRatio(height) {
      u.uHeight.value = height;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
