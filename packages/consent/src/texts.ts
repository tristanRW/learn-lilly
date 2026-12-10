// Every word of the banner, the Cookie settings dialog, the declaration page and the embed
// placeholder, per locale. DRAFT, pending legal review (docs/consent.md, "Legal review"): change
// both languages together. `{x}` is filled in by fmt().
import type { Category, Locale, Localized, StorageType } from './types.ts';

export const TEXTS = {
  en: {
    cookieSettings: 'Cookie settings',
    category: {
      'strictly-necessary': {
        name: 'Necessary',
        description:
          'Needed for the site to work, and to keep choices you make during your visit. Always active.',
      },
      functionality: {
        name: 'Preferences',
        description:
          'Remember the settings you chose (such as theme or language) for your next visit.',
      },
      tracking: {
        name: 'Statistics',
        description: 'Measure how the site is used, to improve it.',
      },
      targeting: {
        name: 'Marketing',
        description: 'Show and measure advertising, also across other sites.',
      },
      'external-media': {
        name: 'External media',
        description: 'Load videos, maps and other content from other providers.',
      },
    } satisfies Record<Category, { name: string; description: string }>,
    bannerIntro:
      'With your consent, this site uses optional services. Without it, only what is strictly necessary runs.',
    bannerThirdCountry: 'Some of them process data outside the EU ({countries}).',
    bannerVoluntary:
      'Your consent is voluntary and can be withdrawn at any time under “Cookie settings” at the foot of every page.',
    bannerMore: 'More in the {privacy} and the {declaration}.',
    privacyPolicy: 'privacy policy',
    cookieDeclaration: 'cookie declaration',
    declarationTitle: 'Cookie declaration',
    bannerGpc:
      'Your browser sends Global Privacy Control, so services that track you stay off unless you switch them on under Settings.',
    gpcNote:
      'Your browser sends Global Privacy Control, so Statistics and Marketing stay off unless you switch them on here.',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    settings: 'Settings',
    save: 'Save selection',
    close: 'Close',
    dialogIntro:
      'Choose which optional services may run. You can change or withdraw your choice here at any time.',
    dialogIntroNone:
      'This site only stores what it needs to work and what you choose yourself, so there is nothing that needs your consent. This is what is stored:',
    alwaysActive: 'Always active',
    onlyIfAll: 'Only active if {list} are all allowed.',
    loadedVia: 'Loaded via {name}.',
    provider: 'Provider',
    privacy: 'Privacy policy',
    rightsPortal: 'Your rights',
    optOut: 'Opt out',
    thirdCountry: 'Transfer to',
    storage: 'Stored in your browser',
    storageNone: 'Nothing is stored in your browser.',
    itemName: 'Name',
    itemPurpose: 'Purpose',
    itemRetention: 'Kept for',
    party: { first: 'set by this site', third: 'set by the provider' },
    type: {
      cookie: 'cookie',
      localStorage: 'local storage',
      sessionStorage: 'session storage',
      indexedDB: 'IndexedDB',
    } satisfies Record<StorageType, string>,
    prefixNote: 'names starting with this',
    thirdPartyNote:
      'Cookies set by a provider can’t be deleted by this site when you withdraw consent; use the provider’s opt-out or your browser’s settings.',
    consentId: 'Your consent ID',
    consentIdNote: 'Quote it if you contact us about your consent.',
    consentIdNone: 'You haven’t made a choice yet.',
    copy: 'Copy',
    copied: 'Copied',
    ocdAttribution: 'Cookie details based on the {ocd}, as of {date}.',
    ocdName: 'Open Cookie Database',
    declarationIntro:
      'This declaration covers these websites: {sites}. It lists every service they use, what it stores in your browser, for how long and on which of the sites.',
    declarationSettings:
      'You can view and control which cookies are allowed in the {settings}. Your browser keeps your choice for each site separately, so the settings apply to the site you are on ({host}).',
    usedOn: 'Used on',
    embedNote: 'Loading this content transfers data to {provider}.',
    loadOnce: 'Load this once',
    alwaysAllow: 'Always allow {category}',
    noScript: 'This content needs JavaScript and your consent to load.',
  },
  de: {
    cookieSettings: 'Cookie-Einstellungen',
    category: {
      'strictly-necessary': {
        name: 'Essenziell',
        description:
          'Nötig, damit die Website funktioniert und Ihre Einstellungen während des Besuchs beibehält. Immer aktiv.',
      },
      functionality: {
        name: 'Präferenzen',
        description:
          'Merken sich Ihre gewählten Einstellungen (etwa Design oder Sprache) für Ihren nächsten Besuch.',
      },
      tracking: {
        name: 'Statistik',
        description: 'Messen, wie die Website genutzt wird, um sie zu verbessern.',
      },
      targeting: {
        name: 'Werbung',
        description: 'Zeigen und messen Werbung, auch über andere Websites hinweg.',
      },
      'external-media': {
        name: 'Externe Medien',
        description: 'Laden Videos, Karten und andere Inhalte von anderen Anbietern.',
      },
    },
    bannerIntro:
      'Mit Ihrer Einwilligung nutzt diese Website optionale Dienste. Ohne sie läuft nur, was unbedingt erforderlich ist.',
    bannerThirdCountry: 'Einige davon verarbeiten Daten außerhalb der EU ({countries}).',
    bannerVoluntary:
      'Ihre Einwilligung ist freiwillig und jederzeit unter „Cookie-Einstellungen“ am Fuß jeder Seite widerrufbar.',
    bannerMore: 'Mehr in der {privacy} und der {declaration}.',
    privacyPolicy: 'Datenschutzerklärung',
    cookieDeclaration: 'Cookie-Erklärung',
    declarationTitle: 'Cookie-Erklärung',
    bannerGpc:
      'Ihr Browser sendet Global Privacy Control. Dienste, die Sie verfolgen, bleiben daher aus, solange Sie sie nicht unter „Einstellungen“ einschalten.',
    gpcNote:
      'Ihr Browser sendet Global Privacy Control. Statistik und Werbung bleiben daher aus, solange Sie sie hier nicht einschalten.',
    acceptAll: 'Alle akzeptieren',
    rejectAll: 'Alle ablehnen',
    settings: 'Einstellungen',
    save: 'Auswahl speichern',
    close: 'Schließen',
    dialogIntro:
      'Wählen Sie, welche optionalen Dienste laufen dürfen. Sie können Ihre Wahl hier jederzeit ändern oder widerrufen.',
    dialogIntroNone:
      'Diese Website speichert nur, was sie zum Funktionieren braucht und was Sie selbst wählen. Es gibt daher nichts, wofür Ihre Einwilligung nötig wäre. Gespeichert wird Folgendes:',
    alwaysActive: 'Immer aktiv',
    onlyIfAll: 'Nur aktiv, wenn {list} alle erlaubt sind.',
    loadedVia: 'Geladen über {name}.',
    provider: 'Anbieter',
    privacy: 'Datenschutzerklärung',
    rightsPortal: 'Ihre Rechte',
    optOut: 'Widerspruch',
    thirdCountry: 'Übermittlung nach',
    storage: 'In Ihrem Browser gespeichert',
    storageNone: 'In Ihrem Browser wird nichts gespeichert.',
    itemName: 'Name',
    itemPurpose: 'Zweck',
    itemRetention: 'Speicherdauer',
    party: { first: 'von dieser Website gesetzt', third: 'vom Anbieter gesetzt' },
    type: {
      cookie: 'Cookie',
      localStorage: 'lokaler Speicher',
      sessionStorage: 'Sitzungsspeicher',
      indexedDB: 'IndexedDB',
    },
    prefixNote: 'Namen, die so beginnen',
    thirdPartyNote:
      'Cookies, die ein Anbieter setzt, kann diese Website beim Widerruf nicht löschen; nutzen Sie den Widerspruch beim Anbieter oder die Einstellungen Ihres Browsers.',
    consentId: 'Ihre Consent-ID',
    consentIdNote: 'Nennen Sie sie, wenn Sie uns zu Ihrer Einwilligung kontaktieren.',
    consentIdNone: 'Sie haben noch keine Auswahl getroffen.',
    copy: 'Kopieren',
    copied: 'Kopiert',
    ocdAttribution: 'Cookie-Angaben auf Grundlage der {ocd}, Stand {date}.',
    ocdName: 'Open Cookie Database',
    declarationIntro:
      'Diese Erklärung gilt für diese Websites: {sites}. Sie führt alle Dienste auf, die diese nutzen, was sie in Ihrem Browser speichern, wie lange und auf welcher der Websites.',
    declarationSettings:
      'Welche Cookies erlaubt sind, können Sie in den {settings} einsehen und steuern. Ihr Browser speichert Ihre Auswahl für jede Website getrennt; die Einstellungen gelten daher für die Website, auf der Sie gerade sind ({host}).',
    usedOn: 'Verwendet auf',
    embedNote: 'Beim Laden dieses Inhalts werden Daten an {provider} übermittelt.',
    loadOnce: 'Einmal laden',
    alwaysAllow: '{category} immer erlauben',
    noScript: 'Dieser Inhalt braucht JavaScript und Ihre Einwilligung, um zu laden.',
  },
} as const satisfies Record<Locale, unknown>;

export type Texts = (typeof TEXTS)[Locale];
export const texts = (locale: Locale): Texts => TEXTS[locale];

/** `fmt('Hello {name}', { name: 'x' })` */
export const fmt = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);

/** A localized string in `locale`, falling back to English; `lang` is set when it fell back. */
export function pick(value: Localized, locale: Locale): { text: string; lang?: 'en' } {
  const own = locale === 'en' ? value.en : value[locale];
  return own !== undefined ? { text: own } : { text: value.en, lang: 'en' };
}

/** "A, B and C" */
export function list(items: readonly string[], locale: Locale): string {
  const and = locale === 'de' ? ' und ' : ' and ';
  return items.length <= 1
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')}${and}${items.at(-1)}`;
}

const UNIT_NAMES: Record<Locale, Record<string, [string, string]>> = {
  en: {
    minute: ['minute', 'minutes'],
    hour: ['hour', 'hours'],
    day: ['day', 'days'],
    week: ['week', 'weeks'],
    month: ['month', 'months'],
    year: ['year', 'years'],
  },
  de: {
    minute: ['Minute', 'Minuten'],
    hour: ['Stunde', 'Stunden'],
    day: ['Tag', 'Tage'],
    week: ['Woche', 'Wochen'],
    month: ['Monat', 'Monate'],
    year: ['Jahr', 'Jahre'],
  },
};

/** A retention period in `locale`: "13 months" → "13 Monate", "session" → "Ende der Sitzung". */
export function formatRetention(text: string, locale: Locale): { text: string; lang?: 'en' } {
  const t = text.trim().toLowerCase();
  if (/session/.test(t))
    return { text: locale === 'de' ? 'bis zum Ende der Sitzung' : 'until the end of the session' };
  if (/withdraw/.test(t))
    return {
      text:
        locale === 'de'
          ? 'bis Sie es löschen oder Ihre Einwilligung widerrufen'
          : 'until you delete it or withdraw your consent',
    };
  if (/persistent|forever|until (you|the visitor)/.test(t))
    return { text: locale === 'de' ? 'bis Sie es löschen' : 'until you delete it' };
  const match = /^(\d+(?:\.\d+)?)\s*(minute|hour|day|week|month|year)s?$/.exec(t);
  if (!match) return locale === 'en' ? { text } : { text, lang: 'en' };
  const [singular, plural] = UNIT_NAMES[locale][match[2]!]!;
  return { text: `${match[1]} ${match[1] === '1' ? singular : plural}` };
}

/** A value that is either the same in every locale or localized. */
export const localized = (value: string | Localized, locale: Locale): string =>
  typeof value === 'string' ? value : pick(value, locale).text;
