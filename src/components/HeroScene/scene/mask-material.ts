// The mask's cyberpunk layer, patched into its PBR material:
//   neon   light leaking out of the cracks and panel seams, with a charge that
//          climbs the face every few seconds
//   scan   a hologram front: below it the mask is solid, above it only scan
//          lines exist. Only used for the opening.

import * as THREE from 'three';

export interface MaskFx {
  /** height 0 (chin) → 1 (crown) up to which the mask is solid. */
  update(opts: { time: number; neon: number; scan: number }): void;
  /** Call once per mesh material, with the mesh it belongs to. */
  apply(mesh: THREE.Mesh): void;
}

export function createMaskFx(accent: THREE.Color): MaskFx {
  const shared = {
    uTime: { value: 0 },
    uNeon: { value: 0 },
    uScan: { value: 2 },
    uNeonColor: { value: accent },
    uScanColor: { value: new THREE.Color(0x35d6ff) },
  };

  return {
    update({ time, neon, scan }) {
      shared.uTime.value = time;
      shared.uNeon.value = neon;
      shared.uScan.value = scan;
    },
    apply(mesh) {
      mesh.geometry.computeBoundingBox();
      const { min, max } = mesh.geometry.boundingBox!;
      const range = { value: new THREE.Vector2(min.y, 1 / (max.y - min.y || 1)) };
      // The head's vertical axis: middle of the width, at the open back.
      const axis = { value: new THREE.Vector2((min.x + max.x) / 2, min.z) };
      const mat = mesh.material as THREE.MeshPhysicalMaterial;

      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, shared, { uRange: range, uAxis: axis });
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying float vHeight, vInside;\nuniform vec2 uRange, uAxis;')
          .replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nvHeight = (position.y - uRange.x) * uRange.y;\n'
              // > 0 where the surface faces the axis, i.e. the inner wall.
              + 'vInside = -dot(normalize(normal).xz, normalize(position.xz - uAxis + 1e-4));',
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            varying float vHeight, vInside;
            uniform float uTime, uNeon, uScan;
            uniform vec3 uNeonColor, uScanColor;`,
          )
          .replace(
            '#include <clipping_planes_fragment>',
            `#include <clipping_planes_fragment>
            // Ragged front, so the edge tears instead of wiping.
            float tear = sin(vHeight * 90.0 + uTime * 9.0) * 0.006
                       + sin(gl_FragCoord.x * 0.07 + uTime * 5.0) * 0.008;
            float ahead = vHeight - uScan + tear;
            float ghost = step(0.72, fract(vHeight * 70.0 - uTime * 1.5));
            if (ahead > 0.0 && (ghost < 0.5 || ahead > 0.45)) discard;`,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
            #ifdef USE_AOMAP
              // The baked occlusion is darkest exactly in the cracks.
              float crack = smoothstep(0.7, 0.0, texture2D(aoMap, vAoMapUv).r);
              float beat = 0.75 + 0.25 * sin(uTime * 1.3 + vHeight * 7.0);
              float climb = fract(uTime * 0.16) * 2.2 - 0.4;
              float charge = exp(-pow((vHeight - climb) * 9.0, 2.0));
              totalEmissiveRadiance += uNeonColor * crack * uNeon * (beat + charge * 1.6);
            #endif
            totalEmissiveRadiance += uScanColor * 1.5 * exp(-abs(ahead) * 55.0);`,
          )
          .replace(
            '#include <opaque_fragment>',
            `// The model is an open shell with a thick wall: keep the inside in
            // shadow, so mid-turn it passes as a dark form behind the text.
            outgoingLight *= mix(1.0, 0.13, smoothstep(0.1, 0.45, vInside));
            if (ahead > 0.0) outgoingLight = uScanColor * (0.5 - ahead * 1.05);
            #include <opaque_fragment>`,
          );
      };
    },
  };
}
