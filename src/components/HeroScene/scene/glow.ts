// Soft accent halo that hangs behind the mask, like a practical light aimed at
// a smoky backdrop. Purely additive, so it lights the page rather than covering
// it.

import * as THREE from 'three';

export interface Glow {
  mesh: THREE.Mesh;
  update(camera: THREE.Camera, pos: THREE.Vector3, size: number, intensity: number, time: number): void;
  dispose(): void;
}

export function createGlow(accent: THREE.Color): Glow {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uAccent: { value: accent }, uIntensity: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uAccent;
      uniform float uIntensity, uTime;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
                   mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        float d = length(vUv);
        float fall = pow(max(0.0, 1.0 - d), 2.2);
        // Two octaves of slow smoke so the halo never reads as a CSS gradient.
        vec2 q = vUv * 2.2 + vec2(uTime * 0.05, -uTime * 0.08);
        float smoke = noise(q) * 0.65 + noise(q * 2.3 + 7.0) * 0.35;
        gl_FragColor = vec4(uAccent * uIntensity * fall * (0.35 + 0.95 * smoke), 1.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    // rgb adds, alpha untouched.
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1;

  return {
    mesh,
    update(camera, pos, size, intensity, time) {
      mesh.visible = intensity > 0.002;
      mesh.position.copy(pos);
      mesh.quaternion.copy(camera.quaternion);
      mesh.scale.setScalar(size);
      mat.uniforms.uIntensity.value = intensity;
      mat.uniforms.uTime.value = time;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
