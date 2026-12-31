// "What's wrong with your game?": type a problem, pick a match, jump to the term.
import { createSearch } from '@/lib/scene-search';
import { scrollToAnchor } from '@/lib/smooth-scroll';

export function mountSceneFinder(): void {
  const root = document.querySelector<HTMLElement>('[data-finder]');
  if (!root) return;
  const input = root.querySelector('input')!;
  const results = root.querySelector<HTMLElement>('[data-results]')!;
  const list = root.querySelector('ul')!;
  const empty = root.querySelector<HTMLElement>('[data-empty]')!;
  const options = [...list.querySelectorAll('li')];
  const search = createSearch(options.map(({ dataset: d }) => ({
    problem: d.problem!, name: d.name!, keywords: d.keywords!, text: d.text!,
  })));

  let shown: HTMLLIElement[] = [];
  let active = -1;

  const highlight = (i: number) => {
    active = i;
    options.forEach((o) => o.setAttribute('aria-selected', String(o === shown[i])));
    const option = shown[i];
    if (option) {
      input.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };
  const close = () => {
    results.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    highlight(-1);
  };
  const open = () => {
    shown = search(input.value).map((i) => options[i]!);
    options.forEach((o) => (o.hidden = !shown.includes(o)));
    list.append(...shown);
    empty.hidden = shown.length > 0;
    results.hidden = false;
    results.scrollTop = 0;
    input.setAttribute('aria-expanded', 'true');
    highlight(input.value.trim() && shown.length ? 0 : -1);
  };
  const choose = (option: HTMLLIElement) => {
    const id = option.dataset.term!;
    input.value = '';
    close();
    history.replaceState(null, '', `#${id}`);
    scrollToAnchor(id, true);
    document.querySelector<HTMLElement>(`#${id} h3 a`)?.focus({ preventScroll: true });
  };

  input.addEventListener('input', open);
  input.addEventListener('focus', open);
  input.addEventListener('click', () => results.hidden && open());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return close();
    if (e.key === 'Enter' && !results.hidden && shown[active]) {
      e.preventDefault();
      return choose(shown[active]!);
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    if (results.hidden) open();
    if (shown.length) highlight(active < 0 ? (step > 0 ? 0 : shown.length - 1) : (active + step + shown.length) % shown.length);
  });
  // Keep focus in the field while clicking or scrolling the list.
  results.addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const option = (e.target as Element).closest('li');
    if (option) choose(option);
  });
  list.addEventListener('pointermove', (e) => {
    const i = shown.indexOf((e.target as Element).closest('li')!);
    if (i >= 0 && i !== active && e.pointerType === 'mouse') highlight(i);
  });
  input.addEventListener('blur', close);

  document.querySelector('[data-find-again]')?.addEventListener('click', () => {
    scrollToAnchor('finder-top', true);
    input.focus({ preventScroll: true });
  });
}
