// One pose function per diagram: draw(id, t, on) → SVG markup for a 320×200 viewBox.
// t loops 0→1; `on` is the "with" state. The page animates t, the slides use the still.
export const DIAGRAM_IDS = ['coyote-time', 'input-buffering', 'telegraphing', 'hitstop', 'i-frames', 'screen-shake'] as const;
export type DiagramId = (typeof DIAGRAM_IDS)[number];

const HOT = 'var(--accent)', CREAM = 'var(--text-bright)', LINE = 'var(--text)', DIM = 'var(--text-dim)', BG = 'var(--main)';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
type Pt = [number, number];
const arc = (a: Pt, b: Pt, h: number, u: number): Pt => [mix(a[0], b[0], u), mix(a[1], b[1], u) - 4 * h * u * (1 - u)];

const player = (x: number, y: number, o: { ghost?: boolean; sx?: number; sy?: number; op?: number } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${o.sx ?? 1} ${o.sy ?? 1})" opacity="${o.op ?? 1}"><rect x="-13" y="-26" width="26" height="26" rx="5" fill="${BG}" stroke="${CREAM}" stroke-width="2.4" ${o.ghost ? 'stroke-dasharray="4 4"' : ''}/><path d="M1 -17L9 -14" stroke="${HOT}" stroke-width="3.6" stroke-linecap="round"/></g>`;
const foe = (x: number, y: number, rot = 0, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k}) rotate(${rot} 0 -14)"><path d="M-14 0V-18L-8 -28L0 -20L8 -28L14 -18V0Z" fill="${BG}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8 -12H-3M3 -12H8" stroke="${LINE}" stroke-width="2.6"/></g>`;
const star = (x: number, y: number, r = 20) => {
  let d = '';
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.3; d += `M${x + Math.cos(a) * r * 0.45} ${y + Math.sin(a) * r * 0.45}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`; }
  return `<path d="${d}" stroke="${HOT}" stroke-width="3" stroke-linecap="round"/>`;
};
const ground = (d: string) => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="2.4"/>`;
const label = (x: number, y: number, s: string, c = HOT, anchor = 'middle') =>
  `<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" style="font:500 12px var(--mono);letter-spacing:.08em">${s}</text>`;
const zone = (x: number, y: number, w: number, h: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--accent-soft)"/><path d="M${x} ${y}V${y + h}M${x + w} ${y}V${y + h}" stroke="${HOT}" stroke-width="1.4"/>`;
const press = (x: number, y: number, c: string) => `<circle cx="${x}" cy="${y}" r="5" fill="${BG}" stroke="${c}" stroke-width="2.4"/>`;
const trail = (f: (t: number) => Pt, c: string) =>
  `<path d="M${Array.from({ length: 61 }, (_, i) => f(i / 60).map((n) => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>`;
const heart = (x: number, full: boolean) =>
  `<path transform="translate(${x} 24)" d="M0 12C-14 2 -8 -8 0 -1C8 -8 14 2 0 12Z" fill="${full ? HOT : 'none'}" stroke="${full ? HOT : DIM}" stroke-width="2"/>`;

// The t that best explains the term without motion: [off, on].
const STILL: Record<DiagramId, [number, number]> = {
  'coyote-time': [0.5, 0.55], 'input-buffering': [0.66, 0.6], telegraphing: [0.52, 0.44], hitstop: [0.42, 0.45], 'i-frames': [0.57, 0.6], 'screen-shake': [0.36, 0.33],
};
export const still = (id: DiagramId, on: boolean) => STILL[id][on ? 1 : 0];

export function draw(id: DiagramId, t: number, on: boolean): string {
  const c = on ? HOT : DIM;
  switch (id) {
    case 'coyote-time': {
      const f = (t: number): Pt => {
        if (t < 0.3) return [mix(20, 150, t / 0.3), 120];
        if (t < 0.38) return [mix(150, 172, seg(t, 0.3, 0.38)), 120];
        if (on) return t < 0.72 ? arc([172, 120], [270, 120], 62, seg(t, 0.38, 0.72)) : [mix(270, 298, seg(t, 0.72, 0.85)), 120];
        const u = seg(t, 0.38, 0.65); return [mix(172, 212, u), 120 + 130 * u * u];
      };
      return (on ? zone(150, 74, 32, 46) + label(166, 64, 'GRACE') : '') + ground('M0 120H150V200M246 200V120H320') + trail(f, c) + press(172, 120, c) + label(172, on ? 146 : 106, 'JUMP', c) + player(...f(t));
    }
    case 'input-buffering': {
      const f = (t: number): Pt => {
        const u = seg(t, 0, 0.4);
        if (t < 0.4) return [mix(40, 150, u), 44 + 106 * u * u];
        return on ? arc([150, 150], [280, 150], 80, seg(t, 0.4, 0.82)) : [mix(150, 285, seg(t, 0.4, 0.85)), 150];
      };
      return (on ? zone(118, 92, 32, 58) + label(134, 82, 'SAVED') : '') + ground('M0 150H320') + trail(f, c) + press(128, 112, c) + label(116, 128, 'JUMP', c, 'end') + player(...f(t));
    }
    case 'telegraphing': {
      const slam = on ? 0.58 : 0.42;
      const deg = t < slam ? (on ? mix(20, -38, seg(t, 0.12, 0.35)) : 20) : mix(on ? -38 : 20, 112, seg(t, slam, slam + 0.05));
      const a = (deg * Math.PI) / 180, tx = 222 - 78 * Math.sin(a), ty = 116 - 78 * Math.cos(a);
      const px = on ? mix(150, 70, seg(t, 0.36, 0.52)) : 150, hit = !on && t > slam + 0.03;
      return (on ? `<rect x="112" y="142" width="76" height="8" fill="var(--accent-soft)" stroke="${HOT}" stroke-dasharray="4 4"/>` : '') + ground('M0 150H320') +
        `<path d="M206 150V104L222 92L238 104V150Z" fill="${BG}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/><path d="M212 114H218" stroke="${LINE}" stroke-width="3"/><path d="M222 116L${tx} ${ty}" stroke="${CREAM}" stroke-width="4" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="12" fill="${BG}" stroke="${CREAM}" stroke-width="2.4"/>` +
        (on && t > 0.15 && t < slam ? `<text x="196" y="86" fill="${HOT}" text-anchor="middle" style="font:44px var(--display)">!</text>` : '') +
        (on ? `<path d="M134 172H78M86 166L78 172L86 178" fill="none" stroke="${HOT}" stroke-width="2.4"/>` + player(150, 150, { ghost: true, op: 0.45 }) : '') +
        player(px, 150, hit ? { sy: 0.45, sx: 1.3 } : {}) + (hit && t < 0.7 ? star(150, 128, 26) : '');
    }
    case 'hitstop': {
      const go = on ? 0.55 : 0.3, u = seg(t, go, go + 0.3), hold = on ? t >= 0.3 && t < go : t >= 0.3 && t < 0.33;
      const f = (u: number): Pt => arc([182, 140], [288, 140], 60, u);
      const boxes = Array.from({ length: 14 }, (_, i) => { const held = on && i >= 4 && i < 8, now = Math.floor(t * 14) === i;
        return `<rect x="${42 + i * 17}" y="168" width="12" height="14" fill="${held ? HOT : now ? CREAM : 'none'}" stroke="${held ? HOT : DIM}" opacity="${held && !now ? 0.65 : 1}"/>`; }).join('');
      return ground('M0 140H320') + trail(f, c) + foe(...f(u), u * 260, 1.15) + player(mix(36, 150, seg(t, 0.08, 0.3) ** 2), 140, hold ? { sx: 1.15, sy: 0.9 } : {}) +
        (hold ? star(166, 124, 34) : '') + (on && hold ? label(166, 74, 'FREEZE') : '') + boxes;
    }
    case 'i-frames': {
      const b1 = 320 - 632 * t, b2 = 320 - 632 * (t - 0.3), hit1 = t > 0.25, hit2 = !on && t > 0.55;
      const shot = (x: number) => `<circle cx="${x}" cy="136" r="7" fill="${CREAM}"/><path d="M${x + 13} 136H${x + 34}" stroke="${LINE}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
      const safe = on && hit1 && t < 0.85, blink = safe && Math.floor(t * 34) % 2 === 0;
      return heart(24, true) + heart(50, !hit2) + heart(76, !hit1) + ground('M0 150H320') +
        (safe ? `<circle cx="150" cy="137" r="34" fill="var(--accent-soft)" stroke="${HOT}" stroke-dasharray="3 6" stroke-width="2"/>` + label(150, 92, "CAN'T HIT") : '') +
        player(150, 150, { ghost: safe, op: blink ? 0.5 : 1 }) + (b1 > 158 ? shot(b1) : '') + (t > 0.3 && (on || b2 > 158) ? shot(b2) : '') +
        ((hit1 && t < 0.3) || (hit2 && t < 0.62) ? star(166, 134, 24) : '');
    }
    case 'screen-shake': {
      const u = seg(t, 0.05, 0.3), y = mix(-10, 150, u * u), after = t - 0.3, amp = on && after > 0 ? 11 * Math.exp(-9 * after) : 0;
      const dx = amp * Math.cos(after * 95), dy = amp * Math.sin(after * 120 + 1), live = amp > 1.2;
      const frame = (x: number, y: number, col: string, op = 1) => `<rect x="${14 + x}" y="${14 + y}" width="292" height="172" rx="4" fill="none" stroke="${col}" stroke-width="2" opacity="${op}"/>`;
      return (live ? frame(-dx, -dy, HOT, 0.75) + frame(dx * 0.5, -dy * 1.2, HOT, 0.4) : '') +
        `<g transform="translate(${dx} ${dy}) rotate(${dx * 0.12} 160 100)">` + frame(0, 0, on ? CREAM : DIM) + ground('M14 150H306') +
        `<rect x="150" y="${y - 76}" width="84" height="76" fill="${BG}" stroke="${CREAM}" stroke-width="2.4"/><path d="M162 ${y - 64}L222 ${y - 12}M222 ${y - 64}L162 ${y - 12}" stroke="${DIM}" stroke-width="1.6"/>` +
        player(84, 150 - (on && after > 0 ? 40 * 4 * seg(t, 0.3, 0.5) * (1 - seg(t, 0.3, 0.5)) : 0)) +
        (after > 0 ? `<path d="M146 144L132 134M144 150L124 146M238 144L252 134M240 150L260 146" stroke="${c}" stroke-width="3" stroke-linecap="round"/>` : '') + '</g>';
    }
  }
}
