import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedThoughts } from '@/lib/thoughts';
import { getPublishedGuides } from '@/lib/guides';

export async function GET(context: APIContext) {
  const entries = [
    ...(await getPublishedThoughts()).map((p) => ({ data: p.data, link: `/thoughts/${p.id}/` })),
    ...(await getPublishedGuides()).map((g) => ({ data: g.data, link: `/guides/${g.id}/` })),
  ].sort((a, b) => +b.data.date - +a.data.date);
  return rss({
    title: 'Thoughts & Guides — Yonathan Raviv',
    description: 'Workflow notes, project deep-dives, visual guides, and the occasional opinion.',
    site: context.site!,
    items: entries.map(({ data, link }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      link,
    })),
    customData: `<language>en</language>`,
  });
}
