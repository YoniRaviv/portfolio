// The live stage on scene guides: scrolling the list picks the scene, moving across it moves the off/on divider.
import type { SceneId } from '@/components/guides/scenes';
import { createSceneRenderer } from '@/lib/scene-renderer';
import { scrollToAnchor } from '@/lib/smooth-scroll';

const STILL_TIME = 2;
const INTRO_MS = 3200;
const FOLLOW_MS = 55;
const SLOW_FRAME_MS = 34;

export function mountSceneStage(): void {
  const stage = document.querySelector<HTMLElement>('[data-stage]');
  if (!stage) return;
  const canvas = stage.querySelector('canvas')!;
  const range = stage.querySelector<HTMLInputElement>('input[type=range]')!;
  const jump = stage.querySelector('select')!;
  const message = stage.querySelector<HTMLElement>('[data-message]')!;
  const [off, on] = [...stage.querySelectorAll<HTMLElement>('[data-label]')] as [HTMLElement, HTMLElement];
  const terms = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = (i: number) => terms[i]!.dataset.scene as SceneId;

  let active = -1;
  let shown = -1;
  let cut = 0.5;
  let target = 0.5;
  let dirty = true;
  let intro = !calm;

  const aim = (v: number) => {
    intro = false;
    target = Math.min(1, Math.max(0, v));
    range.value = String(Math.round(target * 100));
  };
  const place = (v: number) => {
    cut = v;
    dirty = true;
    const x = v * stage.clientWidth;
    off.classList.toggle('gone', x < off.offsetLeft + off.offsetWidth);
    on.classList.toggle('gone', x > on.offsetLeft);
    stage.style.setProperty('--cut', `${v * 100}%`);
  };

  // Mouse: the divider follows without pressing. Touch: drag sideways, vertical swipes still scroll.
  const fromPointer = (e: PointerEvent) => {
    if (e.target !== stage && e.target !== canvas) return;
    const box = stage.getBoundingClientRect();
    aim((e.clientX - box.left) / box.width);
  };
  stage.addEventListener('pointermove', fromPointer);
  stage.addEventListener('pointerdown', fromPointer);
  stage.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') aim(0.5);
  });
  range.addEventListener('input', () => aim(Number(range.value) / 100));

  // The term on the reading line is the active one.
  const pick = () => {
    const box = stage.getBoundingClientRect();
    const beside = box.width < innerWidth * 0.9;
    const line = beside ? innerHeight * 0.38 : box.bottom + (innerHeight - box.bottom) * 0.35;
    let best = 0;
    let nearest = Infinity;
    terms.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const distance = Math.max(r.top - line, line - r.bottom, 0);
      if (distance < nearest) [nearest, best] = [distance, i];
    });
    if (best === active) return;
    active = best;
    dirty = true;
    terms.forEach((el, i) => el.classList.toggle('active', i === active));
    jump.value = terms[active]!.id;
    if (!renderer) label(active);
  };
  const label = (i: number) => {
    off.textContent = terms[i]!.dataset.off!;
    on.textContent = terms[i]!.dataset.on!;
  };

  jump.addEventListener('change', () => {
    history.replaceState(null, '', `#${jump.value}`);
    scrollToAnchor(jump.value, true);
  });
  addEventListener('scroll', pick, { passive: true });
  addEventListener('resize', () => { dirty = true; pick(); });

  const renderer = createSceneRenderer(canvas);
  pick();
  place(0.5);
  if (!renderer) {
    message.textContent = 'This browser can’t draw the live scenes. The full dictionary is still here to read.';
    return;
  }
  canvas.addEventListener('webglcontextrestored', () => (dirty = true));

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e!.isIntersecting)).observe(stage);

  const start = performance.now();
  let last = start;
  // About one drawn pixel per CSS pixel, a little more on sharp screens.
  let scale = devicePixelRatio >= 2 ? 0.7 : 1;
  let slow = 0;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const dt = now - last;
    last = now;
    if (!visible || document.hidden) return;

    if (intro) {
      const s = now - start;
      place(s > INTRO_MS ? 0.5 : 0.5 + 0.2 * Math.sin((s / INTRO_MS) * Math.PI * 2));
      if (s > INTRO_MS) intro = false;
    } else if (cut !== target) {
      const next = calm ? target : cut + (target - cut) * (1 - Math.exp(-dt / FOLLOW_MS));
      place(Math.abs(next - target) < 0.0005 ? target : next);
    }
    if (calm && !dirty) return;

    // Until the next scene has compiled, keep drawing the one on screen.
    const isReady = renderer.ready(scene(active));
    if (isReady && shown !== active) {
      shown = active;
      label(shown);
    }
    if (shown < 0) return;

    const density = Math.min(devicePixelRatio || 1, 2) * scale;
    try {
      renderer.draw(
        scene(shown),
        calm ? STILL_TIME : (now - start) / 1000,
        cut,
        Math.max(2, Math.round(canvas.clientWidth * density)),
        Math.max(2, Math.round(canvas.clientHeight * density)),
      );
      message.hidden = true;
    } catch (err) {
      console.error(err);
      message.textContent = 'This scene can’t run on this device.';
      message.hidden = false;
    }
    if (isReady) {
      dirty = false;
      const next = active + 1;
      if (next < terms.length) renderer.ready(scene(next));
    }

    // Too slow for this device: draw fewer pixels.
    slow = dt > SLOW_FRAME_MS && dt < 400 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 18 && scale > 0.3) {
      scale *= 0.82;
      slow = 0;
    }
  };
  requestAnimationFrame(frame);
}
