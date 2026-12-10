// The shape of a site's consent registry (src/consent/registry.ts) and of what the expansion makes
// of it (src/consent/consent.generated.json). docs/consent.md explains every field.

/**
 * The categories, in their permanent order: the index is the category's position in the consent
 * ID (two bits each, from the most significant pair). Never reorder or reuse a position; a new
 * category takes the next free one (5–7 are reserved).
 */
export const CATEGORIES = [
  'strictly-necessary',
  'functionality',
  'tracking',
  'targeting',
  'external-media',
] as const;
export type Category = (typeof CATEGORIES)[number];
/** Every category but strictly-necessary: the ones a visitor decides on. */
export type OptionalCategory = Exclude<Category, 'strictly-necessary'>;
export const isCategory = (value: unknown): value is Category =>
  (CATEGORIES as readonly unknown[]).includes(value);

export const LOCALES = ['en', 'de'] as const;
export type Locale = (typeof LOCALES)[number];
/** English is required; other locales fall back to it (shown with lang="en"). */
export type Localized = { en: string } & Partial<Record<Exclude<Locale, 'en'>, string>>;

export type StorageType = 'cookie' | 'localStorage' | 'sessionStorage' | 'indexedDB';

/** One cookie or storage key. */
export interface Item {
  name: string;
  type: StorageType;
  /** `prefix`: `name` is the start of the real names (`_ga_*`). Default `exact`. */
  match?: 'exact' | 'prefix';
  /** Set by the site's own origin (`first`, deletable on withdrawal) or by another (`third`). */
  party?: 'first' | 'third';
  /** As shown to visitors: "6 months", "session", "persistent". */
  retention: string;
  description: Localized;
}

/** Facts about a company that the Open Cookie Database doesn't have. */
export interface Provider {
  /** Name and address; per locale where the address reads differently (Austria / Österreich). */
  company: string | Localized;
  /** The legal notice (Impressum); shown as the provider's link where there is one (the site's own). */
  legalNoticeUrl?: string | Localized;
  /** Absolute; per locale where the policy has one address per language. */
  privacyPolicyUrl: string | Localized;
  rightsPortalUrl?: string;
  optOutUrl?: string;
  thirdCountryTransfer?: { countries: readonly string[]; safeguard: string };
}

export type ConsentSignals = 'google-consent-mode';

export interface Service {
  /** 1–n categories. */
  categories: readonly Category[];
  /** With several categories: `all` (default) needs every one, `any` one of them (shared library). */
  requires?: 'all' | 'any';
  /** The `Platform` in the Open Cookie Database: fills in cookies and the provider. */
  ocd?: string;
  /** The entry of the claims preset to inherit (default: the service ID, when the preset has it). */
  preset?: string;
  /** Key into `providers` (or `self`). Derived from the database's data controller when `ocd` is set. */
  provider?: string;
  /** Display name. Default: the preset's, the `ocd` platform name, or the ID. */
  name?: Localized;
  /** What the service is for, shown in the dialog. */
  description?: Localized;
  /** URL patterns this service loads from (docs/consent.md, "Claims"). */
  claims?: readonly string[];
  /** Site-relative paths of the site's own files that belong to this service. */
  files?: readonly string[];
  /** The `requires: "any"` entry (shared library) this service calls into. */
  uses?: string;
  /** For `requires: "any"` entries: the globals the library exposes. */
  globals?: readonly string[];
  /** Patterns over inline code that identify this service (`gtag("config", "AW-*")`). */
  calls?: readonly string[];
  /** For `requires: "any"` entries whose users span categories: the vendor's consent interface. */
  consentSignals?: ConsentSignals;
  /** Cookies and storage keys written by hand (in addition to the database's). */
  items?: readonly Item[];
  /** Why a borderline service is strictly necessary; recorded for the legal review. */
  necessaryReason?: string;
  /**
   * An attribute the consent manager sets on <html> while the service may run, for code that
   * can't call the consent API (Contour's theme switch reads `data-theme-remember`).
   */
  rootAttribute?: string;
}

export interface Override {
  service: string;
  /** The item's name as the database spells it. */
  item: string;
  exclude?: boolean;
  retention?: string;
  description?: Localized;
}

export interface Registry {
  /** Raise it when a service or a purpose is added: every visitor is asked again. */
  policyVersion: number;
  /** How long a decision holds (at most 365). */
  consentLifetimeDays: number;
  /** The optional URL check of tagged elements: `off`, `warn` (default) or `fail`. */
  urlCheck?: 'off' | 'warn' | 'fail';
  /** The languages the site's pages are in. */
  locales: readonly Locale[];
  services: Record<string, Service>;
  providers?: Record<string, Provider>;
  overrides?: readonly Override[];
}

/** Identity function that keeps the registry's literal service IDs for type checks. */
export const defineRegistry = <const R extends Registry>(registry: R): R => registry;

// ---------- What the expansion makes of it (consent.generated.json) ----------

export interface ExpandedItem extends Required<Omit<Item, 'description'>> {
  description: Localized;
  /** Parsed from `retention`; null when it isn't a duration (session, persistent, unparseable). */
  retentionDays: number | null;
  /** The database row, when the item came from there. */
  ocdId?: string;
}

export interface ExpandedProvider extends Provider {
  key: string;
}

export interface ExpandedService {
  id: string;
  name: Localized;
  description?: Localized;
  categories: Category[];
  requires: 'all' | 'any';
  provider: ExpandedProvider | null;
  items: ExpandedItem[];
  claims: string[];
  files: string[];
  calls: string[];
  globals: string[];
  uses?: string;
  /** For a `requires: "any"` library: the services that call into it. */
  usedBy: string[];
  consentSignals?: ConsentSignals;
  necessaryReason?: string;
  rootAttribute?: string;
}

export interface Expanded {
  policyVersion: number;
  consentLifetimeDays: number;
  urlCheck: 'off' | 'warn' | 'fail';
  locales: Locale[];
  /** Categories with at least one service, in category order (strictly-necessary first). */
  categories: Category[];
  /** Per optional category in use: a hash of its service list (re-consent when it changes). */
  hash: Partial<Record<OptionalCategory, string>>;
  services: Record<string, ExpandedService>;
  ocd: { commit: string; date: string };
}

/**
 * The shared cookie declaration (src/declaration.ts): the services of every site, each with the
 * sites it is used on. Every site's declaration page renders it.
 */
export interface Declaration {
  /** The hosts, in the order of preset/sites.ts. */
  sites: string[];
  /** Categories with at least one service on any site, in category order. */
  categories: Category[];
  services: Record<string, ExpandedService & { sites: string[] }>;
  ocd: { commit: string; date: string };
}

/** What the consent manager receives in the page (a <meta> element, see ConsentHead.astro). */
export interface RuntimeConfig {
  v: 1;
  policyVersion: number;
  lifetimeDays: number;
  /** Optional categories in use. */
  categories: OptionalCategory[];
  hash: Partial<Record<OptionalCategory, string>>;
  services: Record<
    string,
    {
      c: Category[];
      r: 'all' | 'any';
      /** First-party items, deleted on withdrawal: [name, type, prefix?]. */
      i: [string, StorageType, 1?][];
      s?: ConsentSignals;
      /** Attribute set on <html> while the service may run. */
      a?: string;
    }
  >;
}

// ---------- The stored decision (localStorage `cookieConsent`) ----------

export type Choice = 'granted' | 'denied';
/** How a decision was made; the number is its code in the consent ID. */
export const METHODS = {
  'accept-all': 1,
  'reject-all': 2,
  dialogue: 3,
  embed: 4,
  expiry: 5,
} as const;
export type Method = keyof typeof METHODS;

export interface ConsentRecord {
  v: 1;
  policyVersion: number;
  hash: Partial<Record<OptionalCategory, string>>;
  /** ISO 8601, whole seconds, UTC. */
  ts: string;
  categories: Partial<Record<OptionalCategory, Choice>>;
  gpc: boolean;
  method: Method;
  consentID: string;
}
