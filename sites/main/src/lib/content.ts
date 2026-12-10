import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { readingMinutes } from '@tristanrw/contour-astro/lib/reading-time';
import { PAGES, type PageKey } from './routes';
import {
  gradeLong,
  gradesLabel,
  LEVELS,
  SUBJECT_KEYS,
  SUBJECTS,
  topicKey,
  type Subject,
} from './taxonomy';

export type Lesson = CollectionEntry<'lessons'>;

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

/** Published learning pages, newest first (same date: by title). */
export async function getLessons(): Promise<Lesson[]> {
  const lessons = await getCollection('lessons', isPublished);
  return lessons.sort(
    (a, b) =>
      b.data.date.valueOf() - a.data.date.valueOf() || a.data.title.localeCompare(b.data.title),
  );
}

/** The published lessons a lesson names under `related`, in its order. */
export async function getRelated(lesson: Lesson): Promise<Lesson[]> {
  const all = await getLessons();
  return lesson.data.related.flatMap(({ id }) => all.filter((l) => l.id === id));
}

/** One facet value as the list's filter shows it. */
export interface FacetValue {
  value: string;
  label: string;
  count: number;
}

/** The facets of a set of lessons, each value with its count, in a stable order. */
export function facets(lessons: Lesson[]): {
  subject: FacetValue[];
  grade: FacetValue[];
  topic: FacetValue[];
  level: FacetValue[];
} {
  const count = <K extends string>(keys: K[]) =>
    keys.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map<K, number>());

  const subjects = count(lessons.map((l) => l.data.subject));
  const grades = count(lessons.flatMap((l) => l.data.grades.map(String)));
  const levels = count(lessons.map((l) => l.data.level));
  const topics = new Map<string, FacetValue>();
  for (const { data } of lessons) {
    const key = topicKey(data.topic);
    const known = topics.get(key);
    if (known) known.count++;
    else topics.set(key, { value: key, label: data.topic, count: 1 });
  }
  return {
    subject: SUBJECT_KEYS.filter((s) => subjects.has(s)).map((s) => ({
      value: s,
      label: SUBJECTS[s],
      count: subjects.get(s) ?? 0,
    })),
    grade: [...grades.keys()]
      .sort((a, b) => Number(a) - Number(b))
      .map((g) => ({ value: g, label: `${g}.`, count: grades.get(g) ?? 0 })),
    topic: [...topics.values()].sort((a, b) => a.label.localeCompare(b.label, 'de')),
    level: (Object.keys(LEVELS) as (keyof typeof LEVELS)[])
      .filter((l) => levels.has(l))
      .map((l) => ({ value: l, label: LEVELS[l], count: levels.get(l) ?? 0 })),
  };
}

/** The labels of a lesson's facets, for cards and the fact sheet. */
export function lessonFacts({ data }: Lesson) {
  return {
    subject: SUBJECTS[data.subject as Subject],
    topic: data.topic,
    grades: gradesLabel(data.grades),
    gradesLong: [...data.grades]
      .sort((a, b) => a - b)
      .map(gradeLong)
      .join(', '),
    level: LEVELS[data.level],
  };
}

let revised: Promise<Date> | undefined;
/**
 * The site's "Stand" date (footer, home page): the newest `date` or `updated` in its content. Not
 * the build date, so rebuilding unchanged content keeps the date.
 */
export function getRevisedDate(): Promise<Date> {
  // Computed once per build; in `astro dev` on every page, so that edits show.
  if (import.meta.env.DEV) revised = undefined;
  revised ??= (async () => {
    const dated = [
      ...(await getCollection('lessons', isPublished)),
      ...(await getCollection('pages', isPublished)),
    ].flatMap(({ data }) => [
      'date' in data ? data.date : undefined,
      'updated' in data ? data.updated : undefined,
    ]);
    const times = dated.filter((d): d is Date => d instanceof Date).map((d) => d.valueOf());
    if (!times.length) throw new Error('No dated content: the "Stand" date has nothing to go by.');
    return new Date(Math.max(...times));
  })();
  return revised;
}

/** Reading time in minutes of a learning page, computed at build time. */
export const getReadingMinutes = (entry: Lesson): number => readingMinutes(entry.body);
