export interface Searchable { problem: string; name: string; keywords: string; text: string }

// Words that appear in almost every complaint and say nothing about which one it is.
const NOISE = new Set(('a about actually after all always am an and any are as at be been behind being but by can cant could did didnt do does doesnt dont else enough even every everything feel feels for from game games get gets give has have havent how i ive id if im in into is isnt it its just kind like literally look looks looking make makes me my need next no never no none nothing not now of on one only or other out over really see seems should show shows so some something that the their them there these they thing things this to too turn turns up very want wanna was way were what when why will with without wont you your').split(' '));

// Only a clue when nothing better was typed.
const VAGUE = new Set('bad character characters good people player players'.split(' '));

const words = (s: string) =>
  s.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 1);
const stem = (w: string) => (w.length > 4 ? w.replace(/(ings?|ed|es|s|y)$/, '') : w.replace(/s$/, ''));
// Short prefixes only count for the word still being typed, or "out" would match "outdoor".
const matches = (word: string, query: string, typing: boolean) =>
  word === query || (query.length >= (typing ? 2 : 4) && word.startsWith(query)) || (word.length >= 4 && query.startsWith(word));

/** Returns item indexes, best match first. An empty query returns everything in order. */
export function createSearch(items: Searchable[]): (query: string) => number[] {
  const index = items.map((i) => ({
    exact: words(`${i.problem} ${i.name}`).map(stem),
    strong: words(i.keywords).map(stem),
    weak: words(i.text).map(stem),
  }));

  return (query) => {
    const all = words(query);
    const known = all.filter((w) => !NOISE.has(w));
    const clear = known.filter((w) => !VAGUE.has(w));
    const useful = clear.length ? clear : known;
    if (!useful.length) return all.length ? [] : items.map((_, i) => i);

    const scores = items.map(() => 0);
    const last = all.at(-1);
    for (const raw of useful) {
      const term = stem(raw);
      const typing = raw === last && !/\s$/.test(query);
      const hits = index.map((i) =>
        i.exact.some((w) => matches(w, term, typing)) ? 4
        : i.strong.some((w) => matches(w, term, typing)) ? 3
        : i.weak.some((w) => matches(w, term, typing)) ? 1 : 0);
      const rarity = Math.log(1 + items.length / (hits.filter(Boolean).length || 1));
      hits.forEach((h, i) => (scores[i]! += h * rarity));
    }
    const best = Math.max(...scores);
    return scores
      .map((score, i) => ({ score, i }))
      .filter(({ score }) => score > 0 && score >= best * 0.3)
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .map(({ i }) => i);
  };
}
