import { existsSync } from 'node:fs';
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { PAGES, type PageKey } from './routes';
import { gradesLabel, LEVELS, SUBJECT_KEYS, SUBJECTS, type Subject } from './taxonomy';

export type Tool = CollectionEntry<'tools'>;

/** Drafts are visible in `astro dev` but excluded from production builds. */
export const isPublished = ({ data }: { data: { draft: boolean } }): boolean =>
  import.meta.env.PROD ? !data.draft : true;

/** The text of a page (title, description, body); the home page is `index.md`. */
export async function getPage(key: PageKey | '404'): Promise<CollectionEntry<'pages'>> {
  const name = key === '404' ? '404' : PAGES[key].slug || 'index';
  const page = await getEntry('pages', name);
  if (!page) throw new Error(`Missing src/content/pages/${name}.md`);
  return page;
}

/**
 * Stops the build if a file in src/content/pages/ is not in the page map (PAGES in routes.ts) and
 * is not 404.md: such a page would quietly never be built.
 */
export async function assertPagesInMap(): Promise<void> {
  const known = new Set([
    '404',
    ...(Object.keys(PAGES) as PageKey[]).map((key) => PAGES[key].slug || 'index'),
  ]);
  const orphans = (await getCollection('pages')).map(({ id }) => id).filter((id) => !known.has(id));
  if (orphans.length) {
    throw new Error(
      `src/content/pages/: ${orphans.join(', ')} not in the page map (PAGES in src/lib/routes.ts), ` +
        'so never built. Add the page there, or start its file name with "_".',
    );
  }
}

/**
 * The published interactive pages, in the order of the list: by subject, then the lowest school
 * year, then title. Stops the build if an entry has no page in public/interaktiv/<name>/.
 */
export async function getTools(): Promise<Tool[]> {
  const tools = await getCollection('tools', isPublished);
  const missing = tools.filter(({ id }) => !existsSync(`public/interaktiv/${id}/index.html`));
  if (missing.length) {
    throw new Error(
      `src/content/tools/: no public/interaktiv/<name>/index.html for ${missing.map(({ id }) => id).join(', ')}`,
    );
  }
  return tools.sort(
    (a, b) =>
      SUBJECT_KEYS.indexOf(a.data.subject) - SUBJECT_KEYS.indexOf(b.data.subject) ||
      Math.min(...a.data.grades) - Math.min(...b.data.grades) ||
      a.data.title.localeCompare(b.data.title, 'de'),
  );
}

/** One facet value as the list's filter shows it. */
export interface FacetValue {
  value: string;
  label: string;
  count: number;
}

/** The subjects and school years of a set of pages, each value with its count, in a stable order. */
export function facets(tools: Tool[]): { subject: FacetValue[]; grade: FacetValue[] } {
  const count = <K extends string>(keys: K[]) =>
    keys.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map<K, number>());
  const subjects = count(tools.map((t) => t.data.subject));
  const grades = count(tools.flatMap((t) => t.data.grades.map(String)));
  return {
    subject: SUBJECT_KEYS.filter((s) => subjects.has(s)).map((s) => ({
      value: s,
      label: SUBJECTS[s],
      count: subjects.get(s) ?? 0,
    })),
    grade: [...grades.keys()]
      .sort((a, b) => Number(a) - Number(b))
      .map((g) => ({ value: g, label: `${g}.`, count: grades.get(g) ?? 0 })),
  };
}

/** The labels of a page's facets, for its row in the list. */
export function toolFacts({ data }: Tool) {
  return {
    subject: SUBJECTS[data.subject as Subject],
    topic: data.topic,
    grades: gradesLabel(data.grades),
    level: LEVELS[data.level],
  };
}

/** The year of the newest page (copyright line): its `date` or `updated`. */
export async function getRevisedYear(): Promise<number> {
  const dates = [
    ...(await getCollection('tools', isPublished)),
    ...(await getCollection('pages')),
  ].flatMap(({ data }) => {
    const d = data as { date?: Date; updated?: Date };
    return [d.date, d.updated].filter((x): x is Date => x instanceof Date);
  });
  return Math.max(...dates.map((d) => d.getFullYear()), new Date(0).getFullYear());
}
