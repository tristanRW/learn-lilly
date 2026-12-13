// The page map: every page of the site with its URL. The bar, the footer, the canonical links and
// the sitemap all read from here; nothing else writes an internal URL by hand.
//
//   /                     the overview: the list of all interactive pages (src/content/tools/)
//   /<slug>/              the pages below; the slug is also the file name in
//                         src/content/pages/<slug>.md
//   /interaktiv/<name>/   an interactive page, a standalone file in public/interaktiv/<name>/
//                         (README, "Interactive pages")
//
// The old learning pages (/lernen/…) redirect to the list or their interactive page
// (public/_redirects).

/** `home` has an empty slug: its path is /. */
export const PAGES = {
  home: { slug: '' },
  privacy: { slug: 'datenschutz' },
  imprint: { slug: 'impressum' },
  cookies: { slug: 'cookies' },
} as const satisfies Record<string, { slug: string }>;

export type PageKey = keyof typeof PAGES;

/** Pages that are Markdown texts (cookies: plus the declaration). */
export const TEXT_PAGES = ['privacy', 'imprint', 'cookies'] as const satisfies readonly PageKey[];
export type TextPage = (typeof TEXT_PAGES)[number];
export const isTextPage = (page: PageKey): page is TextPage =>
  (TEXT_PAGES as readonly PageKey[]).includes(page);

const join = (...parts: string[]) =>
  `/${parts.filter(Boolean).join('/')}${parts.some(Boolean) ? '/' : ''}`;

export const pagePath = (page: PageKey): string => join(PAGES[page].slug);

/** /interaktiv/<name>/: an interactive page (public/interaktiv/<name>/index.html). */
export const toolPath = (name: string): string => join('interaktiv', name);

/** /?<facet>=<value>: the overview, filtered (fach, stufe; public/overview.js reads the query). */
export const filteredListPath = (facet: string, value: string): string =>
  `${pagePath('home')}?${new URLSearchParams({ [facet]: value })}`;
