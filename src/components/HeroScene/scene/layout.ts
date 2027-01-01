// Cached page geometry. Reading offsetTop for every section on every frame is
// wasteful, and worse, the sticky host used to be sized once at init and went
// stale whenever fonts, images or hover states changed the page height. This
// module measures once and re-measures only when the document actually resizes.

import type { SectionKey } from './types';
import { SECTION_KEYS } from './types';

// Where the top of the Contact social cards sits in the canvas (0 = top,
// 1 = bottom) at the moment the canvas un-sticks and starts scrolling with the
// page. The katana is planted into exactly this line, so it meets the cards on
// every viewport size.
export const PLANT_LINE = 0.9;

export interface PageLayout {
  /** Document-y of each section's top (0 when the section is missing). */
  tops: Record<SectionKey, number>;
  /** Document-y where the last section ends. */
  end: number;
  /** scrollY at which the sticky canvas releases, or null without a Contact. */
  anchor: number | null;
}

export function createLayoutCache(opts: {
  getCanvasHeight: () => number;
  onChange: (layout: PageLayout) => void;
}): { current: () => PageLayout; refresh: () => void; dispose: () => void } {
  let layout: PageLayout = measure();

  function measure(): PageLayout {
    const tops = {} as Record<SectionKey, number>;
    let end = 0;
    for (const k of SECTION_KEYS) {
      const el = document.getElementById(k);
      tops[k] = el?.offsetTop ?? end;
      if (el) end = el.offsetTop + el.offsetHeight;
    }
    const contact = document.getElementById('contact');
    const socials = contact?.querySelector<HTMLElement>('.socials');
    const anchor =
      contact && socials
        ? Math.max(0, contact.offsetTop + socials.offsetTop - PLANT_LINE * opts.getCanvasHeight())
        : null;
    return { tops, end, anchor };
  }

  function refresh(): void {
    layout = measure();
    opts.onChange(layout);
  }

  const observer = new ResizeObserver(refresh);
  const main = document.querySelector('main');
  if (main) observer.observe(main);

  return { current: () => layout, refresh, dispose: () => observer.disconnect() };
}
