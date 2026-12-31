import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { DIAGRAM_IDS } from '@/components/guides/diagrams';
import { SCENE_IDS } from '@/components/guides/scenes';

const thoughts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/thoughts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(80),
      description: z.string().min(40).max(180),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      cover: image().optional(),
      draft: z.boolean().default(false),
    }),
});

const guideBase = z.object({
  title: z.string().max(40),
  description: z.string().min(40).max(180),
  // The cover: two short lines, the second is the payoff.
  headline: z.tuple([z.string().max(14), z.string().max(16)]),
  date: z.coerce.date(),
  draft: z.boolean().default(false),
});

const guides = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/guides' }),
  schema: z.discriminatedUnion('kind', [
    guideBase.extend({
      kind: z.literal('glossary'),
      items: z.array(z.object({
        name: z.string().max(18),
        meaning: z.string().max(80),
        without: z.string().max(40),
        with: z.string().max(40),
        diagram: z.enum(DIAGRAM_IDS),
      })).min(1),
    }),
    guideBase.extend({
      kind: z.literal('prompts'),
      items: z.array(z.object({
        name: z.string().max(20),
        meaning: z.string().max(80),
        without: z.string().max(80),
        // Wrap the phrases that do the work in **double asterisks**.
        with: z.string().max(260),
      })).min(1),
    }),
    guideBase.extend({
      kind: z.literal('scenes'),
      note: z.string().max(200).optional(),
      items: z.array(z.object({
        name: z.string().max(32),
        // What someone sees before they know the word.
        problem: z.string().max(64),
        // Other words people might search for.
        keywords: z.string(),
        group: z.string().max(28),
        scene: z.enum(SCENE_IDS),
        cost: z.string().max(20),
        meaning: z.string().max(180),
        use: z.string().max(140),
        avoid: z.string().max(180),
        prompt: z.string().max(260),
        without: z.string().max(18),
        with: z.string().max(22),
      })).min(1),
    }),
  ]),
});

export const collections = { thoughts, guides };
