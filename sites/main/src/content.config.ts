import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { LEVEL_KEYS, MAX_GRADE, MIN_GRADE, SUBJECT_KEYS } from './lib/taxonomy';

// Files starting with "_" are ignored by this pattern (templates live in src/content/_templates/).
const contentPattern = '**/[^_]*.{md,mdx}';

const base = {
  title: z.string().min(1),
  description: z.string().min(1).max(160), // the one line under the title; also the meta description
  draft: z.boolean().default(false), // kept out of the production build
};

// Standalone pages: the overview's title and line (index), the legal pages, the cookie declaration
// and the 404. The file name is the page's URL slug (src/lib/routes.ts).
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: contentPattern }),
  schema: z.object({
    ...base,
    updated: z.coerce.date().optional(), // shown as "Zuletzt aktualisiert …" on text pages
  }),
});

// The interactive pages in the list: src/content/tools/<name>.md, frontmatter only, one per page
// in public/interaktiv/<name>/ (same name). The list links straight to the page.
const tools = defineCollection({
  loader: glob({ base: './src/content/tools', pattern: contentPattern }),
  schema: z.object({
    ...base,
    subject: z.enum(SUBJECT_KEYS),
    topic: z.string().min(1),
    grades: z
      .array(z.number().int().min(MIN_GRADE).max(MAX_GRADE))
      .min(1)
      .refine((g) => new Set(g).size === g.length, 'grades lists a school year twice'),
    level: z.enum(LEVEL_KEYS),
    date: z.coerce.date(), // published
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]), // searchable words, not shown
  }),
});

export const collections = { pages, tools };
