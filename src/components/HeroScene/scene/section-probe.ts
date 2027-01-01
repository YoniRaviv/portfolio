import type { Rig, SectionKey, SectionRig } from './types';
import { SECTION_KEYS, TRANSITION_ZONE } from './types';
import type { PageLayout } from './layout';
import { cloneRig, lerpRig } from './rig-math';
import { clamp01, progress, smooth } from './easing';

type RigsByBreakpoint = Record<SectionKey, SectionRig>;

function resolveSectionRig(r: SectionRig, p: number): Rig {
  if (!r.end) return cloneRig(r.start);
  // Eased, so a gesture starts and stops inside its section instead of
  // kicking in at full speed.
  return lerpRig(r.start, r.end, smooth(progress(p, r.holdStart ?? 0, r.arriveAt ?? 1)));
}

// Returns the rig the scene should be aiming at for a probe line (document-y,
// normally the middle of the viewport).
export function computeTargetRig(rigs: RigsByBreakpoint, layout: PageLayout, probeY: number): Rig {
  // Last section whose top is above the probe.
  let i = 0;
  for (let j = SECTION_KEYS.length - 1; j >= 0; j--) {
    if (probeY >= layout.tops[SECTION_KEYS[j]]) {
      i = j;
      break;
    }
  }
  const key = SECTION_KEYS[i];
  const next = SECTION_KEYS[i + 1];
  const section = rigs[key];
  const top = layout.tops[key];
  const bottom = next ? layout.tops[next] : layout.end;
  const p = clamp01((probeY - top) / Math.max(1, bottom - top));

  const from = resolveSectionRig(section, p);
  if (!next) return from;

  // Hold this section's pose, then ease into the next one's over its tail.
  const t = smooth(progress(p, 1 - (section.transitionOut ?? TRANSITION_ZONE), 1));
  if (t === 0) return from;
  const rig = lerpRig(from, rigs[next].start, t);

  if (section.via) {
    const arc = Math.sin(Math.PI * t);
    rig.pos.x += (section.via.x ?? 0) * arc;
    rig.pos.y += (section.via.y ?? 0) * arc;
    rig.pos.z += (section.via.z ?? 0) * arc;
  }
  return rig;
}
