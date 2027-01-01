// The katana: model prep, scroll choreography and the plant impact.
//
// Pose is a PURE function of scroll position (computePose), so stopping the
// scroll stops the blade and it always lands the same way. Only the impact
// (shudder, flash, sparks) runs on time, fired once when the blade goes in.
//
//   enter   drops in tip-down as How rises over the Where curtain
//   travel  turns slowly beside the skills list
//   plant   leans, draws back, holds a beat, then drives into the top edge of
//           the Contact cards

import * as THREE from 'three';
import type { PageLayout } from './layout';
import { PLANT_LINE } from './layout';
import { SWORD_LENGTH } from './types';
import { clamp01, easeInCubic, easeOutCubic, mix, progress, ramp, smooth } from './easing';

export interface KatanaStaging {
  /** Horizontal position in How, as a fraction of canvas width. */
  howX: number;
  /** World height of the blade's middle in How. */
  howY: number;
  howScale: number;
  /** Where the blade enters the cards, as a fraction of canvas width. */
  plantX: number;
  plantScale: number;
  /** Lean once planted (radians, negative = hilt to the right). */
  plantTilt: number;
  /** How far the blade draws back along its length before the strike. */
  drawBack: number;
}

export const KATANA_DESKTOP: KatanaStaging = {
  howX: 0.84,
  howY: -0.22,
  howScale: 0.86,
  plantX: 0.63,
  plantScale: 0.76,
  plantTilt: -0.46,
  drawBack: 1.1,
};

export const KATANA_MOBILE: KatanaStaging = {
  howX: 0.84,
  howY: 0,
  howScale: 0.8,
  plantX: 0.26,
  plantScale: 0.66,
  plantTilt: -0.34,
  drawBack: 0.6,
};

// Depth plane the blade lives on.
const PLANE_Z = 0.5;
// How far the tip is buried past the card edge, in world units.
const EMBED = 0.42;
// Yaw with the flat of the blade toward the lens.
const FACING = Math.PI / 2;
// Turns spent dropping in, and turns spent travelling down How.
const ENTER_TURNS = 0.5;
const TRAVEL_TURNS = 1;

export interface KatanaPose {
  onStage: boolean;
  enter: number;
  plant: number;
  /** 0→1 over the lean into the planted pose; drives the light hand-off. */
  lean: number;
}

export interface Katana {
  group: THREE.Group;
  readonly loaded: boolean;
  /** World position of the blade's middle: what the lights aim at. */
  center: THREE.Vector3;
  /** World point where the blade meets the card edge. */
  surface: THREE.Vector3;
  setModel(gltfScene: THREE.Object3D): void;
  /** Recompute the landing pose. Call on resize / layout change. */
  place(camera: THREE.PerspectiveCamera, staging: KatanaStaging): void;
  update(opts: {
    scroll: number;
    canvasHeight: number;
    layout: PageLayout;
    time: number;
    dt: number;
  }): KatanaPose;
  /** Starts the impact. */
  strike(): void;
  /** 1 at the moment of impact, decaying to 0. */
  readonly impact: number;
  /** Blade ends in world space (a = guard, b = tip), for cursor tests. */
  bladeSegment(a: THREE.Vector3, b: THREE.Vector3): void;
  /** Settled middle of the visible blade, for the moon. */
  restCenter: THREE.Vector3;
}

/** World point on the plane z = planeZ that projects to a canvas fraction. */
export function canvasToWorld(
  camera: THREE.PerspectiveCamera,
  fx: number,
  fy: number,
  planeZ: number,
  out = new THREE.Vector3(),
): THREE.Vector3 {
  out.set(fx * 2 - 1, 1 - fy * 2, 0.5).unproject(camera);
  out.sub(camera.position);
  return out.multiplyScalar((planeZ - camera.position.z) / out.z).add(camera.position);
}

export function createKatana(): Katana {
  const group = new THREE.Group();
  group.visible = false;
  // Rz * Ry: the blade always spins about its own length, then leans as a
  // whole. Any other order turns the spin into a wobble once it leans.
  group.rotation.order = 'ZYX';

  // Filled in from the real mesh in setModel(). Local space: +Y is the hilt.
  const tipLocal = new THREE.Vector3(0, -SWORD_LENGTH / 2, 0);
  const guardLocal = new THREE.Vector3(0, SWORD_LENGTH * 0.1, 0);

  const how = new THREE.Vector3();
  const land = new THREE.Vector3();
  const axis = new THREE.Vector3(0, 1, 0);
  const surface = new THREE.Vector3();
  const restCenter = new THREE.Vector3();
  let staging = KATANA_DESKTOP;
  let loaded = false;
  let strikeAge = Infinity;

  const blade = { uGain: { value: 1 }, uSweep: { value: 0 }, uSweepGain: { value: 0 } };

  function setModel(scene: THREE.Object3D): void {
    // Use the raw mesh and drop the exporter's node transforms: the mesh is
    // authored with its length on Y, while the file's nodes tilt it, which is
    // why it used to precess like a top instead of spinning on its edge.
    let source: THREE.Mesh | null = null;
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) source ??= o as THREE.Mesh;
    });
    if (!source) return;
    const { geometry, material } = source as THREE.Mesh;
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox!;
    const s = SWORD_LENGTH / (max.y - min.y);
    const midY = (min.y + max.y) / 2;

    const mat = material as THREE.MeshPhysicalMaterial;
    mat.envMapIntensity = 1;
    for (const t of [mat.map, mat.normalMap, mat.emissiveMap, mat.roughnessMap]) {
      if (t) t.anisotropy = 8;
    }
    // Energy pulse that runs along the glowing edge.
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, blade);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vAlong;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = position.y;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vAlong;\nuniform float uGain, uSweep, uSweepGain;',
        )
        .replace(
          '#include <map_fragment>',
          // The authored base colour is ~1% reflective, i.e. black under any
          // light. Raise the floor to dark steel and leave the light panels
          // where they are.
          `#include <map_fragment>
          diffuseColor.rgb = diffuseColor.rgb * 0.8 + vec3(0.13, 0.125, 0.135);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          // Authored as a perfect mirror (roughness 0), which only ever shows
          // black or a one-pixel glint. Satin steel holds a readable highlight.
          `#include <roughnessmap_fragment>
          roughnessFactor = max(roughnessFactor, 0.3);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float bandD = (vAlong - uSweep) / 9.0;
          totalEmissiveRadiance *= uGain + uSweepGain * exp(-bandD * bandD);`,
        );
    };

    const mesh = new THREE.Mesh(geometry, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.scale.setScalar(s);
    mesh.position.y = -midY * s;
    group.add(mesh);

    // Real tip: the lowest vertex (the blade curves off the axis).
    const p = geometry.attributes.position;
    let lowest = 0;
    for (let i = 1; i < p.count; i++) if (p.getY(i) < p.getY(lowest)) lowest = i;
    tipLocal.set(p.getX(lowest), p.getY(lowest) - midY, p.getZ(lowest)).multiplyScalar(s);
    guardLocal.set(0, (4 - midY) * s, 0.4 * s);
    loaded = true;
  }

  function place(camera: THREE.PerspectiveCamera, next: KatanaStaging): void {
    staging = next;
    canvasToWorld(camera, staging.howX, 0.5, PLANE_Z, how);
    how.y = staging.howY;

    canvasToWorld(camera, staging.plantX, PLANT_LINE, PLANE_Z, surface);
    const rot = new THREE.Euler(0, FACING, staging.plantTilt, 'ZYX');
    axis.set(0, 1, 0).applyEuler(rot);
    const tipOffset = tipLocal.clone().multiplyScalar(staging.plantScale).applyEuler(rot);
    land.copy(surface).addScaledVector(axis, -EMBED).sub(tipOffset);
    restCenter.copy(land).addScaledVector(axis, SWORD_LENGTH * staging.plantScale * 0.04);
  }

  function update({ scroll, canvasHeight: h, layout, time, dt }: Parameters<Katana['update']>[0]): KatanaPose {
    const howTop = layout.tops.how;
    const anchor = layout.anchor ?? Infinity;
    const onStage = scroll + h > howTop;

    const enter = progress(scroll, howTop - 0.85 * h, howTop - 0.05 * h);
    const travel = progress(scroll, howTop - 0.85 * h, anchor - 0.3 * h);
    const plant = progress(scroll, anchor - 0.62 * h, anchor - 0.04 * h);

    const lean = ramp(plant, 0, 0.52);
    // Anticipation and strike: out slowly, a held beat, then in hard.
    const drawn = smooth(progress(plant, 0.08, 0.52)) * (1 - easeInCubic(progress(plant, 0.66, 1)));

    strikeAge += dt;
    const shudder =
      strikeAge < 1.4 ? 0.035 * Math.exp(-strikeAge * 5.5) * Math.sin(strikeAge * 46) : 0;

    const drop = 1 - easeOutCubic(enter);
    // Idle hover. Fades out with the lean so the planted blade is dead still.
    const idle = (1 - lean) * enter;
    group.position.lerpVectors(how, land, lean).addScaledVector(axis, staging.drawBack * drawn);
    group.position.y += drop * 4.2 + idle * 0.045 * Math.sin(time * 0.7);
    group.scale.setScalar(mix(staging.howScale, staging.plantScale, lean));
    group.rotation.set(
      0,
      FACING -
        Math.PI * 2 * (ENTER_TURNS * drop + TRAVEL_TURNS * (1 - smooth(travel))) +
        idle * 0.05 * Math.sin(time * 0.43),
      mix(0.07 * Math.sin(travel * Math.PI * 1.5), staging.plantTilt, lean) + shudder,
    );
    group.updateMatrixWorld();

    // Edge glow: wakes up as it drops in, with a pulse running hilt → tip every
    // few seconds; the strike sends one back up from the ground.
    const hit = impactLevel();
    blade.uGain.value = mix(0.12, 0.6, smooth(enter)) + hit * 0.9;
    if (strikeAge < 1.1) {
      blade.uSweep.value = mix(-75, 50, easeOutCubic(strikeAge / 1.1));
      blade.uSweepGain.value = 1.6 * (1 - strikeAge / 1.1);
    } else {
      const cycle = (time % 4.6) / 1.5;
      blade.uSweep.value = mix(35, -95, clamp01(cycle));
      blade.uSweepGain.value = cycle < 1 ? 0.8 * enter : 0;
    }

    return { onStage, enter, plant, lean };
  }

  const impactLevel = (): number => (strikeAge < 2 ? Math.exp(-strikeAge * 4.2) : 0);

  return {
    group,
    get loaded() {
      return loaded;
    },
    center: group.position,
    surface,
    restCenter,
    setModel,
    place,
    update,
    strike() {
      strikeAge = 0;
    },
    get impact() {
      return impactLevel();
    },
    bladeSegment(a, b) {
      group.localToWorld(a.copy(guardLocal));
      group.localToWorld(b.copy(tipLocal));
    },
  };
}
