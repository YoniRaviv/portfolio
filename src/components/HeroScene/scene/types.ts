// Shared types + constants for the hero scene's rig system.

export const SECTION_KEYS = ['hero', 'who', 'what', 'where', 'how', 'contact'] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const MODEL_URL = '/models/hero.compressed.glb';
// World units along the largest bounding-box axis the mask is scaled to.
export const TARGET_SIZE = 3.5;
export const SWORD_URL = '/models/cyberpunk_katana.glb';
// World length of the katana, pommel to tip, at scale 1.
export const SWORD_LENGTH = 5;
// Default last-N portion of a section over which the rig blends to the next.
// Overridable per-section via SectionRig.transitionOut.
export const TRANSITION_ZONE = 0.4;

// The camera never moves.
export const CAMERA_POS = { x: 0, y: 2.8, z: 6 };

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

// One lighting + pose state. The mask reads the pose fields; the lighting
// fields apply to whichever subject (mask or katana) is on stage.
export interface Rig {
  // --- mask pose ---
  pos: Vec3;
  scale: number;
  // Added to the scroll-driven turn (turn.ts). Leave at 0 outside Hero.
  yawBias: number;
  // Negative = looks up. Use faceLens() for "straight at the viewer".
  pitchBias: number;
  rollBias: number;

  // --- picture ---
  exposure: number;
  fogDensity: number;
  // Glow thrown off highlights and emissive parts (see post.ts).
  bloom: number;
  // Soft accent halo behind the mask. Separates the dark metal from the page.
  glowIntensity: number;
  // Light leaking from the mask's cracks (see mask-material.ts).
  neon: number;
  particleAlpha: number;

  // --- lights ---
  // Studio reflections (environment.ts). Both models are metal, so this is
  // what gives them form; the lights below add direction and colour.
  envIntensity: number;
  // Turns the reflected studio around the subject (radians).
  envYaw: number;
  // The accent spot: main directional gesture of every section.
  accentBeamIntensity: number;
  // Both are offsets from the subject, so the light travels with it.
  accentBeamPos: Vec3;
  accentBeamTarget: Vec3;
  // Orbits the beam around the mask's vertical axis (radians).
  beamYawOffset: number;
  // Radius of the slow time-based wander added to the beam, so light keeps
  // moving over the surface while the page is still.
  beamDrift: number;
  // Warm edge light from behind-right, cool edge light from behind-left. Both
  // follow the subject.
  rimIntensity: number;
  coolIntensity: number;
  hemiIntensity: number;
  keyIntensity: number;

  // --- cursor ---
  // Rotation range on the mask (radians). 0 = ignores the cursor.
  pointerYaw: number;
  pointerPitch: number;
  // Translation sway. 0 once the cursor becomes an interaction tool.
  parallaxStrength: number;
}

/** Pitch that points a centred mask at `pos` straight into the lens. Keeping it
 *  there also makes the turn look upright from every angle. */
export const faceLens = (pos: Vec3): number =>
  -Math.atan2(CAMERA_POS.y - pos.y, CAMERA_POS.z - pos.z);

export interface SectionRig {
  start: Rig;
  // If omitted, end = start (steady within section).
  end?: Rig;
  // Fraction of section (0–1) over which the rig blends toward the NEXT
  // section's start. Defaults to TRANSITION_ZONE.
  transitionOut?: number;
  // Fraction of section (0–1) to hold `start` before moving toward `end`.
  holdStart?: number;
  // Fraction of section (0–1) at which `end` is reached. Defaults to 1.
  arriveAt?: number;
  // Offsets that peak halfway through the blend to the next section and are
  // zero at both ends. Turns a straight slide into an arc in depth.
  via?: Partial<Vec3>;
}
