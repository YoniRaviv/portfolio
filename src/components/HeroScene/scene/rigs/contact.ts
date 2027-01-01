import type { Rig, SectionRig } from '../types';
import { HOW_RIG_END } from './how';

// The planted katana against the moon. Quieter than How: the moon is the
// backlight, the beam comes from above like a single stage lamp, and the beam
// drift keeps highlights crawling along the blade while the page is still.
export const CONTACT_RIG: Rig = {
  ...HOW_RIG_END,
  exposure: 1.05,
  bloom: 0.75,
  particleAlpha: 0.8,
  envIntensity: 1.5,
  envYaw: 0.5,
  accentBeamIntensity: 32,
  accentBeamPos: { x: 0.6, y: 4, z: 2.4 },
  beamDrift: 1.3,
  rimIntensity: 40,
  coolIntensity: 30,
};
export const CONTACT_RIG_MOBILE: Rig = { ...CONTACT_RIG, exposure: 0.85 };

export const contactDesktop: SectionRig = { start: CONTACT_RIG };
export const contactMobile: SectionRig = { start: CONTACT_RIG_MOBILE };
