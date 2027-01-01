// Small motion toolkit shared by every choreography module.

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 0→1 progress of `x` through the window [from, to], clamped. */
export const progress = (x: number, from: number, to: number): number =>
  clamp01((x - from) / (to - from || 1));

export const smooth = (t: number): number => t * t * (3 - 2 * t);
/** smoothstep over a window. */
export const ramp = (x: number, from: number, to: number): number => smooth(progress(x, from, to));
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number): number => t * t * t;
export const easeOutExpo = (t: number): number => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Frame-rate independent exponential follow. `lambda` is the rate in 1/s:
 * higher = snappier. Same feel at 60, 120 and 144 Hz, unlike `a += (b-a)*0.12`.
 */
export const dampFactor = (lambda: number, dt: number): number => 1 - Math.exp(-lambda * dt);
export const damp = (a: number, b: number, lambda: number, dt: number): number =>
  mix(a, b, dampFactor(lambda, dt));
