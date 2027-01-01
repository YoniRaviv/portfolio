import type { Rig, SectionRig } from '../types';
import { faceLens } from '../types';
import { WHO_RIG_END } from './who';

// The mask completes its turn behind the projects (turn.ts) while the beam moves
// round it, so the lit side keeps changing. Light here is mostly neutral steel
// with the accent kept to an edge, because the hovered project name is
// accent-coloured and sits on top of it.
const POS = { x: 0, y: 0.4, z: 0 };
const POS_MOBILE = { x: 0, y: 0, z: 0 };

export const WHAT_RIG_START: Rig = {
  ...WHO_RIG_END,
  pos: POS,
  scale: 0.56,
  pitchBias: faceLens(POS),
  exposure: 0.9,
  glowIntensity: 0.045,
  neon: 0.7,
  particleAlpha: 0.5,
  envIntensity: 0.5,
  envYaw: 0.4,
  accentBeamIntensity: 20,
  accentBeamPos: { x: 3.4, y: -1, z: 0.8 },
  beamYawOffset: 0.35,
  beamDrift: 0.3,
  rimIntensity: 30,
  coolIntensity: 24,
  // Hover belongs to the project rows here.
  pointerYaw: 0,
  pointerPitch: 0,
  parallaxStrength: 0,
};

export const WHAT_RIG_END: Rig = {
  ...WHAT_RIG_START,
  envYaw: -0.6,
  beamYawOffset: 1.75,
};

export const WHAT_RIG_MOBILE_START: Rig = {
  ...WHAT_RIG_START,
  pos: POS_MOBILE,
  scale: 0.42,
  pitchBias: faceLens(POS_MOBILE),
  exposure: 0.5,
};
export const WHAT_RIG_MOBILE_END: Rig = {
  ...WHAT_RIG_MOBILE_START,
  envYaw: -0.6,
  beamYawOffset: 1.75,
};

// The tail is the mask's exit: it overlaps the Where curtain rising over it.
export const whatDesktop: SectionRig = {
  start: WHAT_RIG_START,
  end: WHAT_RIG_END,
  arriveAt: 0.8,
  transitionOut: 0.28,
};
export const whatMobile: SectionRig = {
  start: WHAT_RIG_MOBILE_START,
  end: WHAT_RIG_MOBILE_END,
  arriveAt: 0.8,
  transitionOut: 0.24,
};
