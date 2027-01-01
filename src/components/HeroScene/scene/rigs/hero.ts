import type { Rig, SectionRig } from '../types';

// Where the mask centre lands on desktop, in vw. The HUD bracket frame's centre
// is 69.2vw at any aspect (it is all percentages); HeroScene.ts converts this
// to a world x on every resize. Move the mask by editing this, not pos.x.
export const HERO_MASK_TARGET_VW = 69.2;

// Low-key portrait: warm beam raking up from the lower left, cool edge on the
// left of the crown, warm edge on the right, and a smoky halo behind so the
// dark metal separates from the page.
// Kept soft on purpose: it is the first thing anyone sees, so highlights roll
// off instead of clipping.
//   more drama   → raise accentBeamIntensity, drop envIntensity
//   more detail  → raise envIntensity
export const HERO_RIG: Rig = {
  pos: { x: 1.55, y: 0.36, z: 0 }, // x is overwritten, see above
  scale: 0.92,
  yawBias: 0,
  pitchBias: -0.46,
  rollBias: 0,
  exposure: 1.1,
  fogDensity: 0.03,
  bloom: 0.4,
  glowIntensity: 0.09,
  neon: 0.7,
  particleAlpha: 0.9,
  envIntensity: 0.5,
  envYaw: 0,
  accentBeamIntensity: 24,
  accentBeamPos: { x: -4.2, y: -1.5, z: 1.5 },
  accentBeamTarget: { x: 0, y: 0.1, z: 0 },
  beamYawOffset: 0,
  beamDrift: 0.5,
  rimIntensity: 16,
  coolIntensity: 18,
  hemiIntensity: 0.5,
  keyIntensity: 0.6,
  pointerYaw: 0.55,
  pointerPitch: 0.32,
  parallaxStrength: 1,
};

// Portrait: centred, smaller, same light. Cursor ranges drive the idle sway.
export const HERO_RIG_MOBILE: Rig = {
  ...HERO_RIG,
  pos: { x: 0, y: 0.82, z: 0 },
  scale: 0.58,
  pitchBias: -0.34,
  pointerYaw: 0.14,
  pointerPitch: 0.1,
  parallaxStrength: 0.3,
};

// Into Who the mask swings back in depth as it crosses, still facing the
// viewer. The turn itself starts later (see turn.ts).
export const heroDesktop: SectionRig = {
  start: HERO_RIG,
  transitionOut: 0.45,
  via: { z: -0.9 },
};
export const heroMobile: SectionRig = { start: HERO_RIG_MOBILE, via: { z: -0.5 } };
