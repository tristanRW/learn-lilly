// Site-wide settings. Edit here, not in individual components. Words of the interface:
// src/lib/words.ts; URLs: src/lib/routes.ts; subjects, school years and levels:
// src/lib/taxonomy.ts; colours, fonts and other design values: the design system
// (@tristanrw/contour-astro/lib/tokens).
export const SITE = {
  name: 'learn.lilly',
  /** The wordmark: the name, then the suffix set lighter. */
  wordmark: { name: 'learn', suffix: '.lilly' },
  /** The legal name of the rights holder, for the copyright line. */
  owner: 'Rainhard Weidlinger',
  /** The site is German only. */
  lang: 'de',
  /** Open Graph locale. */
  locale: 'de_AT',
} as const;

/** The legal pages. The operator's legal notice and privacy policy live on tristanrw.info. */
export const LEGAL = {
  privacy: { href: 'https://tristanrw.info/de/datenschutz/', label: 'Datenschutz' },
  imprint: { href: 'https://tristanrw.info/de/impressum/', label: 'Impressum' },
} as const;
