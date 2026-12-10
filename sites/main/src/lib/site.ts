// Site-wide settings. Edit here, not in individual components. Words of the interface:
// src/lib/words.ts; URLs: src/lib/routes.ts; subjects, school years and levels:
// src/lib/taxonomy.ts; colours, fonts and other design values: the design system
// (@tristanrw/contour-astro/lib/tokens).
import { pagePath } from './routes';
import { T } from './words';

export const SITE = {
  name: 'learn.lilly',
  /** The wordmark: the name, then the suffix set lighter. */
  wordmark: { name: 'learn', suffix: '.lilly' },
  /** The legal name of the rights holder, for the copyright line. */
  owner: 'Elisabeth Allmer',
  /** The site is German only. */
  lang: 'de',
  /** Open Graph locale. */
  locale: 'de_AT',
} as const;

/** The legal pages: src/content/pages/datenschutz.md and impressum.md. */
export const LEGAL = {
  privacy: { href: pagePath('privacy'), label: T.privacy },
  imprint: { href: pagePath('imprint'), label: T.imprint },
} as const;
