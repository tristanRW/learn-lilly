// Services every tristanrw.info site has, for their registries to spread in, so that both sites
// describe them identically:
//
//   services: { ...SHARED_SERVICES, language: LANGUAGE_SERVICE },   (a bilingual site)
//   overrides: [...SHARED_OVERRIDES],
import type { Override, Service } from '../types.ts';

export const SHARED_SERVICES = {
  /** Contour's theme toggle, for the visit (packages/contour/components/bundle.js, theme-init.js). */
  theme: {
    categories: ['strictly-necessary'],
    provider: 'self',
    name: { en: 'Theme (this visit)', de: 'Design (dieser Besuch)' },
    description: {
      en: 'Keeps the theme you picked with the switch in the header while you move between pages.',
      de: 'Behält das mit dem Schalter in der Kopfzeile gewählte Design bei, während Sie zwischen den Seiten wechseln.',
    },
    necessaryReason:
      'Stores only an explicit choice, written when the visitor presses the theme switch, and only for the browser session (sessionStorage, gone when the tab closes): a user-interface customisation the visitor asked for (§ 165 Abs. 3 TKG 2021; Art. 29 WP Opinion 04/2012, 3.6, exempts such session storage).',
    items: [
      {
        name: 'theme',
        type: 'sessionStorage',
        retention: 'session',
        description: {
          en: 'The theme you picked: “light” (Paper) or “dark” (Blueprint). Written only when you use the switch; deleted when you close the tab.',
          de: 'Das gewählte Design: „light“ (Paper) oder „dark“ (Blueprint). Nur gespeichert, wenn Sie den Schalter betätigen; gelöscht, wenn Sie den Tab schließen.',
        },
      },
    ],
  },
  /**
   * The same choice remembered for later visits. Not strictly necessary: remembering a preference
   * beyond the session is not covered by the exemption (Art. 29 WP Opinion 04/2012, 3.6), so it
   * waits for "Preferences". Contour writes localStorage only while <html data-theme-remember>.
   */
  'theme-memory': {
    categories: ['functionality'],
    provider: 'self',
    name: { en: 'Theme (remembered)', de: 'Design (gemerkt)' },
    description: {
      en: 'Remembers the theme you picked, so that the site opens in it on your next visit.',
      de: 'Merkt sich das gewählte Design, damit die Website beim nächsten Besuch darin öffnet.',
    },
    rootAttribute: 'data-theme-remember',
    items: [
      {
        name: 'theme',
        type: 'localStorage',
        retention: 'until you delete it or withdraw consent',
        description: {
          en: 'The theme you picked: “light” (Paper) or “dark” (Blueprint). Written only when you use the switch.',
          de: 'Das gewählte Design: „light“ (Paper) oder „dark“ (Blueprint). Nur gespeichert, wenn Sie den Schalter betätigen.',
        },
      },
    ],
  },
  /** The host's edge (Cloudflare Workers): security cookies, only if its bot or challenge protection is on. */
  cloudflare: {
    ocd: 'Cloudflare',
    categories: ['strictly-necessary'],
    necessaryReason:
      'Security cookies of the host, set only when Cloudflare’s bot or challenge protection is active, to tell people from automated traffic; never for analytics or advertising.',
  },
} as const satisfies Record<string, Service>;

export const SHARED_OVERRIDES: readonly Override[] = [
  // Retired by Cloudflare in 2021.
  { service: 'cloudflare', item: '__cfduid', exclude: true },
  // Features these static sites don't use: Load Balancer, Waiting Room, Always Online, Sequence rules.
  { service: 'cloudflare', item: '__cflb', exclude: true },
  { service: 'cloudflare', item: '__cfwaitingroom', exclude: true },
  { service: 'cloudflare', item: 'cf_ob_info', exclude: true },
  { service: 'cloudflare', item: 'cf_use_ob', exclude: true },
  { service: 'cloudflare', item: '__cfseq', exclude: true },
  // Cloudflare documents 30 minutes, the database a session.
  { service: 'cloudflare', item: '__cf_bm', retention: '30 minutes' },
];

/**
 * The language a visitor picks in a bilingual site's language menu, for "/" on a later visit
 * (the kit's LanguageMenu; written by ../runtime/language-choice.ts, read by the kit's
 * language-redirect.js). Remembering a preference beyond the session is not strictly necessary
 * (Art. 29 WP Opinion 04/2012, 3.6): Preferences. Every bilingual site registers it as
 * `language: LANGUAGE_SERVICE`.
 */
export const LANGUAGE_SERVICE = {
  categories: ['functionality'],
  provider: 'self',
  name: { en: 'Language', de: 'Sprache' },
  description: {
    en: 'Remembers the language you picked, so that the home page opens in it.',
    de: 'Merkt sich die gewählte Sprache, damit die Startseite in ihr öffnet.',
  },
  items: [
    {
      name: 'lang',
      type: 'localStorage',
      retention: 'until you delete it or withdraw consent',
      description: {
        en: 'The language you picked: “de” or “en”. Written only when you pick one in the header.',
        de: 'Die gewählte Sprache: „de“ oder „en“. Nur gespeichert, wenn Sie in der Kopfzeile eine wählen.',
      },
    },
  ],
} as const satisfies Service;
