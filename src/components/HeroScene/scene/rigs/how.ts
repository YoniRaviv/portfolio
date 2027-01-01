import type { Rig, SectionRig } from '../types';
import { HERO_RIG } from './hero';

// Katana light. The mask is off stage from here on, so pose fields are unused;
// the blade's own position and motion live in scene/katana.ts, and the lights
// follow it.
//
// envYaw is the important one: it slides the studio's strip lights along the
// steel as you scroll, which is where the travelling highlight comes from.
export const HOW_RIG_START: Rig = {
  ...HERO_RIG,
  exposure: 1,
  fogDensity: 0.02,
  bloom: 0.7,
  glowIntensity: 0,
  particleAlpha: 0.55,
  envIntensity: 1.4,
  envYaw: -0.8,
  accentBeamIntensity: 24,
  accentBeamPos: { x: 2.2, y: 2.4, z: 3.6 },
  accentBeamTarget: { x: 0, y: 0, z: 0 },
  beamYawOffset: 0,
  beamDrift: 1,
  rimIntensity: 30,
  coolIntensity: 34,
  hemiIntensity: 0.3,
  keyIntensity: 2.6,
  pointerYaw: 0,
  pointerPitch: 0,
  parallaxStrength: 0,
};

export const HOW_RIG_END: Rig = {
  ...HOW_RIG_START,
  envYaw: 0.9,
  accentBeamPos: { x: -2, y: 1.4, z: 3.6 },
};

// On phones the blade passes behind the chips, so it is held back a stop.
export const HOW_RIG_MOBILE_START: Rig = { ...HOW_RIG_START, exposure: 0.75, bloom: 0.5 };
export const HOW_RIG_MOBILE_END: Rig = { ...HOW_RIG_END, exposure: 0.75, bloom: 0.5 };

export const howDesktop: SectionRig = { start: HOW_RIG_START, end: HOW_RIG_END, transitionOut: 0.25 };
export const howMobile: SectionRig = {
  start: HOW_RIG_MOBILE_START,
  end: HOW_RIG_MOBILE_END,
  transitionOut: 0.2,
};
