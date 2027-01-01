import type { Rig, SectionRig } from '../types';
import { WHAT_RIG_END, WHAT_RIG_MOBILE_END } from './what';
import { HOW_RIG_MOBILE_START, HOW_RIG_START } from './how';

// Where is an opaque section, so it works as a stage curtain: the mask leaves
// while it rises, the katana is swapped in while the canvas is fully hidden,
// and the next thing seen is the blade dropping in over How.

// Exit: facing straight at the viewer, the mask eases back a little as its
// lights go down, leaving the edge lights last. No change of angle.
const exit = (from: Rig): Rig => ({
  ...from,
  pos: { ...from.pos, z: from.pos.z - 0.7 },
  exposure: 0.6,
  glowIntensity: 0,
  neon: 0.2,
  envIntensity: 0.12,
  accentBeamIntensity: 6,
});

export const WHERE_RIG_START = exit(WHAT_RIG_END);
export const WHERE_RIG_MOBILE_START = exit(WHAT_RIG_MOBILE_END);

// The change to katana light happens in the middle of the section, while
// nothing is visible.
const behindCurtain = { holdStart: 0.36, arriveAt: 0.6 };

export const whereDesktop: SectionRig = {
  start: WHERE_RIG_START,
  end: HOW_RIG_START,
  ...behindCurtain,
};
export const whereMobile: SectionRig = {
  start: WHERE_RIG_MOBILE_START,
  end: HOW_RIG_MOBILE_START,
  ...behindCurtain,
};
