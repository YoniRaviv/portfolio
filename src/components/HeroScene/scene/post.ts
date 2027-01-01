// Final image: HDR scene buffer -> bloom -> tone map, with the canvas kept
// transparent over the page.
//
// Output is premultiplied. Bloom adds colour but no coverage, which the browser
// composites as light added on top of the page, so glow spills past the model's
// silhouette without darkening what is behind it. (UnrealBloomPass from the
// three.js examples writes an opaque-ish alpha, hence this small custom chain.)

import * as THREE from 'three';

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Bright-pass plus 13-tap downsample. The soft knee keeps highlights from
// popping in and out of the bloom as they move.
const DOWN_FRAG = /* glsl */ `
  uniform sampler2D tSrc;
  uniform vec2 uTexel;
  uniform float uThreshold; // < 0 disables the bright pass
  varying vec2 vUv;
  vec3 s(float x, float y) {
    return min(texture2D(tSrc, vUv + uTexel * vec2(x, y)).rgb, vec3(24.0));
  }
  void main() {
    vec3 c = s(0.0, 0.0) * 0.125;
    c += (s(-1.0, 1.0) + s(1.0, 1.0) + s(-1.0, -1.0) + s(1.0, -1.0)) * 0.125;
    c += (s(-2.0, 0.0) + s(2.0, 0.0) + s(0.0, 2.0) + s(0.0, -2.0)) * 0.0625;
    c += (s(-2.0, 2.0) + s(2.0, 2.0) + s(-2.0, -2.0) + s(2.0, -2.0)) * 0.03125;
    if (uThreshold >= 0.0) {
      float l = max(c.r, max(c.g, c.b));
      float knee = clamp((l - uThreshold * 0.5) / max(uThreshold, 1e-4), 0.0, 1.0);
      c *= knee * knee;
    }
    gl_FragColor = vec4(c, 1.0);
  }
`;

// 9-tap tent upsample, added onto the next larger level.
const UP_FRAG = /* glsl */ `
  uniform sampler2D tSrc;
  uniform vec2 uTexel;
  varying vec2 vUv;
  vec3 s(float x, float y) { return texture2D(tSrc, vUv + uTexel * vec2(x, y)).rgb; }
  void main() {
    vec3 c = s(0.0, 0.0) * 4.0;
    c += (s(-1.0, 0.0) + s(1.0, 0.0) + s(0.0, -1.0) + s(0.0, 1.0)) * 2.0;
    c += s(-1.0, -1.0) + s(1.0, -1.0) + s(-1.0, 1.0) + s(1.0, 1.0);
    gl_FragColor = vec4(c / 16.0, 1.0);
  }
`;

const COMPOSITE_FRAG = /* glsl */ `
  uniform sampler2D tScene;
  uniform sampler2D tBloom;
  uniform float uBloom, uGlitch, uTime;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 uv = vUv;
    // Signal tear: random horizontal bands jump sideways, re-rolled 20x a second.
    if (uGlitch > 0.001) {
      float tick = floor(uTime * 20.0);
      float band = floor(uv.y * mix(14.0, 46.0, hash(vec2(tick, 3.0))));
      float hit = step(1.0 - 0.4 * uGlitch, hash(vec2(band, tick)));
      uv.x += hit * (hash(vec2(tick, band)) - 0.5) * 0.11 * uGlitch;
    }
    // Colour split: a trace of lens fringing toward the edges, wide on a glitch.
    vec2 split = vec2((uv.x - 0.5) * 0.0022 + uGlitch * 0.009, 0.0);
    vec4 mid = texture2D(tScene, uv);
    vec4 r = texture2D(tScene, uv + split);
    vec4 b = texture2D(tScene, uv - split);
    vec3 glow = vec3(texture2D(tBloom, uv + split).r, texture2D(tBloom, uv).g, texture2D(tBloom, uv - split).b);
    gl_FragColor = vec4(vec3(r.r, mid.g, b.b) + glow * uBloom, max(mid.a, max(r.a, b.a)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // Dither: the page is near-black, where 8-bit glow gradients band visibly.
    float lit = smoothstep(0.0, 0.02, max(gl_FragColor.r, gl_FragColor.g));
    gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) * (1.5 / 255.0) * lit;
  }
`;

const LEVELS = 5;

export interface PostPipeline {
  setSize(width: number, height: number): void;
  /** glitch: 0 = clean signal, 1 = heavy tearing + colour split. */
  render(scene: THREE.Scene, camera: THREE.Camera, bloom: number, glitch: number, time: number): void;
  dispose(): void;
}

export function createPostPipeline(renderer: THREE.WebGLRenderer, samples: number): PostPipeline {
  const opts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat } as const;
  const sceneTarget = new THREE.WebGLRenderTarget(1, 1, { ...opts, samples });
  const mips = Array.from(
    { length: LEVELS },
    () => new THREE.WebGLRenderTarget(1, 1, { ...opts, depthBuffer: false }),
  );

  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(quadGeo);
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const base = { vertexShader: FULLSCREEN_VERT, depthTest: false, depthWrite: false };
  const down = new THREE.ShaderMaterial({
    ...base,
    fragmentShader: DOWN_FRAG,
    uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 0 } },
    blending: THREE.NoBlending,
  });
  const up = new THREE.ShaderMaterial({
    ...base,
    fragmentShader: UP_FRAG,
    uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } },
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    transparent: true,
  });
  const composite = new THREE.ShaderMaterial({
    ...base,
    fragmentShader: COMPOSITE_FRAG,
    uniforms: {
      tScene: { value: sceneTarget.texture },
      tBloom: { value: mips[0].texture },
      uBloom: { value: 1 },
      uGlitch: { value: 0 },
      uTime: { value: 0 },
    },
    blending: THREE.NoBlending,
  });

  function pass(mat: THREE.Material, target: THREE.WebGLRenderTarget | null, clear: boolean): void {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.autoClear = clear;
    renderer.render(quadScene, quadCamera);
    renderer.autoClear = true;
  }

  return {
    setSize(width, height) {
      sceneTarget.setSize(width, height);
      let w = width;
      let h = height;
      for (const m of mips) {
        w = Math.max(1, Math.round(w / 2));
        h = Math.max(1, Math.round(h / 2));
        m.setSize(w, h);
      }
    },
    render(scene, camera, bloom, glitch, time) {
      renderer.setRenderTarget(sceneTarget);
      renderer.render(scene, camera);

      let src: THREE.WebGLRenderTarget = sceneTarget;
      mips.forEach((m, i) => {
        down.uniforms.tSrc.value = src.texture;
        down.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
        down.uniforms.uThreshold.value = i === 0 ? 0.9 : -1;
        pass(down, m, true);
        src = m;
      });
      for (let i = LEVELS - 1; i > 0; i--) {
        up.uniforms.tSrc.value = mips[i].texture;
        up.uniforms.uTexel.value.set(1 / mips[i].width, 1 / mips[i].height);
        pass(up, mips[i - 1], false);
      }

      composite.uniforms.uBloom.value = bloom / LEVELS;
      composite.uniforms.uGlitch.value = glitch;
      composite.uniforms.uTime.value = time % 100;
      pass(composite, null, true);
    },
    dispose() {
      sceneTarget.dispose();
      mips.forEach((m) => m.dispose());
      quadGeo.dispose();
      down.dispose();
      up.dispose();
      composite.dispose();
    },
  };
}
