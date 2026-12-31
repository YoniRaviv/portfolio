// npm run guides:export <slug>  →  exports/guides/<slug>/  (PNGs for X and Instagram, one PDF for LinkedIn)
// Scene guides get one folder and one PDF per group.
import { mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { dev } from 'astro';
import { chromium } from 'playwright-core';

const slug = process.argv[2];
if (!slug) {
  const guides = (await readdir('src/content/guides')).map((f) => f.replace('.yaml', ''));
  console.error(`Usage: npm run guides:export <slug>\nGuides: ${guides.join(', ')}`);
  process.exit(1);
}

const server = await dev({
  logLevel: 'error',
  devToolbar: { enabled: false },
  server: { port: 4399 },
  // Its own cache, so an open `npm run dev` keeps working.
  vite: { cacheDir: 'node_modules/.vite-export' },
});
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const res = await page.goto(`http://localhost:${server.address.port}/guides/${slug}/slides`);
  if (!res?.ok()) throw new Error(`No guide called "${slug}"`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('html[data-ready]', { state: 'attached', timeout: 60_000 });

  // Text height isn't checked on <p>: tight line-heights always report a few px of descender overflow.
  const clipped = await page.locator('.slide').evaluateAll((slides) => {
    const tooTall = (el) => el.scrollHeight > el.clientHeight + 2;
    const tooWide = (el) => el.scrollWidth > el.clientWidth + 2;
    return slides.flatMap((s, i) =>
      [s, ...s.querySelectorAll('.half, .split')].some(tooTall) || [s, ...s.querySelectorAll('h2, p, blockquote')].some(tooWide) ? [i + 1] : []);
  });
  if (clipped.length) throw new Error(`Text doesn't fit on slide ${clipped.join(', ')}. Shorten the copy.`);

  const out = join('exports', 'guides', slug);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const sets = await page.locator('.slide').evaluateAll((slides) => [...new Set(slides.map((s) => s.dataset.set ?? ''))]);
  for (const set of sets) {
    await page.locator('.slide').evaluateAll((slides, set) => slides.forEach((s) => (s.style.display = (s.dataset.set ?? '') === set ? '' : 'none')), set);
    const slides = await page.locator('.slide:visible').all();
    for (const [i, slide] of slides.entries()) {
      await slide.screenshot({ path: join(out, set, `${String(i + 1).padStart(2, '0')}.png`) });
    }
    await page.pdf({ path: join(out, set, `${slug}${set && `-${set}`}.pdf`), width: '1080px', height: '1350px', printBackground: true });
    console.log(`${slides.length} slides + PDF → ${join(out, set)}`);
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await server.stop();
}
