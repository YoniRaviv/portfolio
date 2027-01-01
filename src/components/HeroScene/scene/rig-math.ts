import type { Rig } from './types';
import { mix } from './easing';

// Field-by-field lerp over the (flat numbers + one level of Vec3) Rig shape.
export function lerpRig(a: Rig, b: Rig, t: number): Rig {
  const out = {} as Record<string, unknown>;
  for (const k of Object.keys(a) as (keyof Rig)[]) {
    const av = a[k];
    const bv = b[k];
    if (typeof av === 'number') {
      out[k] = mix(av, bv as number, t);
    } else {
      const bvec = bv as typeof av;
      out[k] = { x: mix(av.x, bvec.x, t), y: mix(av.y, bvec.y, t), z: mix(av.z, bvec.z, t) };
    }
  }
  return out as unknown as Rig;
}

export const cloneRig = (r: Rig): Rig => lerpRig(r, r, 0);
