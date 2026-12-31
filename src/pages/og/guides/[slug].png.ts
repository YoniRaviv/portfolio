import type { APIRoute } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getPublishedGuides, type Guide } from '@/lib/guides';

export async function getStaticPaths() {
  return (await getPublishedGuides()).map((guide) => ({ params: { slug: guide.id }, props: { guide } }));
}

// Link preview: the guide's cover, 1200×630. Satori can't read CSS variables, so the tokens are inlined.
export const GET: APIRoute = async ({ props }) => {
  const [before, after] = (props as { guide: Guide }).guide.data.headline;
  const bebas = readFileSync(resolve('node_modules/@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff'));

  const line = (text: string, color: string, background: string) => ({
    type: 'div',
    props: {
      style: { display: 'flex', alignItems: 'center', height: 315, padding: '0 64px', fontSize: 230, color, background },
      children: text,
    },
  });
  const tree = {
    type: 'div',
    props: {
      style: { width: 1200, height: 630, display: 'flex', flexDirection: 'column', fontFamily: 'Bebas Neue' },
      children: [line(before, '#857a68', '#1b1a19'), line(after, '#151515', '#FF6F59')],
    },
  };
  const svg = await satori(tree as any, {
    width: 1200,
    height: 630,
    fonts: [{ name: 'Bebas Neue', data: bebas, weight: 400, style: 'normal' }],
  });
  const png = new Resvg(svg).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
