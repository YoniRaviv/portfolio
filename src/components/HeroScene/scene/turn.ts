// The mask's one turn, as a single track across the whole page rather than a
// yaw per section. Separate per-section angles made it swing left, right and
// left again at the seams.
//
//   Hero → Who     straight at the viewer
//   Who            starts turning to the viewer's right
//   What           carries on round, same direction
//   before Where   straight at the viewer again (a full turn), and holds

import type { PageLayout } from './layout';
import { progress } from './easing';

const FULL_TURN = Math.PI * 2;
// How far round it is when What begins: three-quarter view, facing right.
const AT_WHAT = 0.9;
// It is straight again this far (in viewport heights) before Where's top
// crosses the middle of the screen, i.e. before the curtain reaches the chin.
const SETTLE_BEFORE_WHERE = 0.28;

/** Yaw in radians for a probe line (document-y of the middle of the viewport).
 *  Never decreases as the page scrolls down. */
export function maskTurn(layout: PageLayout, probeY: number, viewport: number): number {
  const x0 = layout.tops.who;
  const x1 = layout.tops.what;
  const x2 = Math.max(x1 + 1, layout.tops.where - SETTLE_BEFORE_WHERE * viewport);
  if (probeY <= x0) return 0;
  if (probeY >= x2) return FULL_TURN;

  // Two cubic pieces sharing one speed at the join, and at rest at both ends.
  // The harmonic mean keeps the curve monotonic: no overshoot, no backtrack.
  const s1 = AT_WHAT / Math.max(1, x1 - x0);
  const s2 = (FULL_TURN - AT_WHAT) / (x2 - x1);
  const speed = (2 * s1 * s2) / (s1 + s2);
  return probeY < x1
    ? hermite(progress(probeY, x0, x1), 0, AT_WHAT, 0, speed * (x1 - x0))
    : hermite(progress(probeY, x1, x2), AT_WHAT, FULL_TURN, speed * (x2 - x1), 0);
}

function hermite(t: number, a: number, b: number, va: number, vb: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    a * (2 * t3 - 3 * t2 + 1) + va * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + vb * (t3 - t2)
  );
}
