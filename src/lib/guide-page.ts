// Guide pages: loops the diagrams that are on screen, and wires the copy buttons.
import { draw, type DiagramId } from '@/components/guides/diagrams';

const LOOP_MS = 3400;

export function mountGuidePage(): void {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animateDiagrams();

  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy!);
        btn.textContent = 'Copied';
      } catch {
        btn.textContent = 'Copy failed';
      }
      setTimeout(() => (btn.textContent = label), 1400);
    });
  });
}

function animateDiagrams(): void {
  const visible = new Set<SVGSVGElement>();
  let frame = 0;

  const tick = (now: number) => {
    // Shared clock keeps each without/with pair in step.
    const t = (now / LOOP_MS) % 1;
    visible.forEach((svg) => {
      svg.innerHTML = draw(svg.dataset.diagram as DiagramId, t, svg.hasAttribute('data-on'));
    });
    frame = visible.size ? requestAnimationFrame(tick) : 0;
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const svg = e.target as SVGSVGElement;
      if (e.isIntersecting) visible.add(svg);
      else visible.delete(svg);
    });
    if (visible.size && !frame) frame = requestAnimationFrame(tick);
  });
  document.querySelectorAll('svg[data-diagram]').forEach((svg) => io.observe(svg));
}
