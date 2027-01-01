import type { Rig, SectionRig } from '../types';
import { faceLens } from '../types';
import { HERO_RIG } from './hero';

// Centred behind the quote and lit low, so the type wins. Across the section
// the beam crosses the face from left to right as it begins its turn.
const POS = { x: 0, y: 0.45, z: -0.3 };
const POS_MOBILE = { x: 0, y: 0.5, z: 0 };
export const WHO_RIG_START: Rig = {
  ...HERO_RIG,
  pos: POS,
  scale: 0.66,
  pitchBias: faceLens(POS),
  exposure: 0.8,
  glowIntensity: 0.05,
  neon: 0.6,
  particleAlpha: 0.6,
  envIntensity: 0.38,
  accentBeamIntensity: 26,
  accentBeamPos: { x: -3.8, y: -1.2, z: 1.4 },
  pointerYaw: 0.18,
  pointerPitch: 0.12,
};

export const WHO_RIG_END: Rig = {
  ...WHO_RIG_START,
  exposure: 0.85,
  envYaw: 0.7,
  accentBeamIntensity: 34,
  accentBeamPos: { x: 4, y: -0.4, z: 1.4 },
};

export const WHO_RIG_MOBILE_START: Rig = {
  ...WHO_RIG_START,
  pos: POS_MOBILE,
  scale: 0.44,
  pitchBias: faceLens(POS_MOBILE),
  exposure: 0.55,
  pointerYaw: 0,
  pointerPitch: 0,
  parallaxStrength: 0,
};

export const WHO_RIG_MOBILE_END: Rig = {
  ...WHO_RIG_MOBILE_START,
  envYaw: 0.7,
  accentBeamPos: { x: 4, y: -0.4, z: 1.4 },
};

export const whoDesktop: SectionRig = {
  start: WHO_RIG_START,
  end: WHO_RIG_END,
  transitionOut: 0.35,
};
export const whoMobile: SectionRig = {
  start: WHO_RIG_MOBILE_START,
  end: WHO_RIG_MOBILE_END,
  transitionOut: 0.35,
};
