// The page map: every page of the site with its URL. The header, the footer, the canonical links
// and the sitemap all read from here; nothing else writes an internal URL by hand.
//
//   /                     the overview: the list of all learning pages, each linking straight to
//                         its interactive page if it has one, else to its learning page
//   /<slug>/              the pages below; the slug is also the file name in
//                         src/content/pages/<slug>.md
//   /lernen/<name>/       a learning page: src/content/lessons/<name>.md(x). /lernen/ itself
//                         redirects to / (public/_redirects)
//   /interaktiv/<name>/   an interactive tool, a standalone file in public/interaktiv/<name>/
//                         (README there)

/** `home` has an empty slug: its path is /. */
export const PAGES = {
  home: { slug: '' },
  privacy: { slug: 'datenschutz' },
  imprint: { slug: 'impressum' },
  cookies: { slug: 'cookies' },
} as const satisfies Record<string, { slug: string }>;

export type PageKey = keyof typeof PAGES;

/** Pages that are plain Markdown texts without a layout of their own (cookies: plus the declaration). */
export const TEXT_PAGES = ['privacy', 'imprint', 'cookies'] as const satisfies readonly PageKey[];
export type TextPage = (typeof TEXT_PAGES)[number];
export const isTextPage = (page: PageKey): page is TextPage =>
  (TEXT_PAGES as readonly PageKey[]).includes(page);

/** The pages in the header, in order. */
export const NAV_PAGES = ['home'] as const satisfies readonly PageKey[];

const join = (...parts: string[]) =>
  `/${parts.filter(Boolean).join('/')}${parts.some(Boolean) ? '/' : ''}`;

export const pagePath = (page: PageKey): string => join(PAGES[page].slug);

/** The folder of the learning pages: /lernen/<name>/. */
export const LESSONS_SLUG = 'lernen';

/** /lernen/<name>/ */
export const lessonPath = (name: string): string => join(LESSONS_SLUG, name);

/** /?<facet>=<value>: the overview, filtered (fach, stufe; its script reads the query). */
export const filteredLessonsPath = (facet: string, value: string): string =>
  `${pagePath('home')}?${new URLSearchParams({ [facet]: value })}`;

/** /interaktiv/<name>/: a standalone interactive tool (public/interaktiv/). */
export const interactivePath = (name: string): string => join('interaktiv', name);
