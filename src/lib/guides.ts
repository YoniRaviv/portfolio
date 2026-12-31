import { getCollection, type CollectionEntry } from 'astro:content';

export type Guide = CollectionEntry<'guides'>;

export async function getPublishedGuides(): Promise<Guide[]> {
  const all = await getCollection('guides');
  const visible = import.meta.env.PROD ? all.filter((g) => !g.data.draft) : all;
  return visible.sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id));
}

export const guideLabels = {
  glossary: { without: 'Without', with: 'With', unit: 'words' },
  prompts: { without: 'Lazy', with: 'Better', unit: 'prompts' },
  scenes: { without: 'Off', with: 'On', unit: 'terms' },
} as const;

export const itemId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Splits `plain **strong** plain` into parts, so prompts can highlight and still copy clean. */
export const promptParts = (s: string) => s.split('**').map((text, i) => ({ text, strong: i % 2 === 1 }));
export const promptText = (s: string) => s.replaceAll('**', '');

export function guideMarkdown(data: Extract<Guide['data'], { kind: 'scenes' }>): string {
  const groups = [...Map.groupBy(data.items, (i) => i.group)].map(([group, items]) => {
    const terms = items.map((i) => [
      `### ${i.name}\n\n**Problem:** ${i.problem}\n\n${i.meaning}\n`,
      `- **Use it for:** ${i.use}`,
      `- **Watch out:** ${i.avoid}`,
      `- **Cost:** ${i.cost}`,
      `- **Prompt:** "${i.prompt}"`,
    ].join('\n'));
    return `## ${group}\n\n${terms.join('\n\n')}`;
  });
  return `# ${data.title}\n\n${groups.join('\n\n')}\n`;
}
