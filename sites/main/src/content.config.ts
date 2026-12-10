import { defineCollection, reference } from 'astro:content';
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

// Standalone pages: the text of the home page (index), the list of learning pages (lernen), the
// cookie declaration and the 404. The file name is the page's URL slug (src/lib/routes.ts).
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: contentPattern }),
  schema: z.object({
    ...base,
    updated: z.coerce.date().optional(), // shown as "Zuletzt aktualisiert …" on plain text pages
  }),
});

// Learning pages: src/content/lessons/<name>.md(x), at /lernen/<name>/. Every field is
// documented in src/content/_templates/lessons.md.
const lessons = defineCollection({
  loader: glob({ base: './src/content/lessons', pattern: contentPattern }),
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
    updated: z.coerce.date().optional(), // shown as "Überarbeitet …" in the header
    // A standalone interactive tool in public/interaktiv/<name>/ (its folder name).
    interactive: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .optional(),
    related: z.array(reference('lessons')).default([]),
    tags: z.array(z.string()).default([]), // searchable words, not shown
  }),
});

export const collections = { pages, lessons };
