// The expansion: a site's registry, the claims preset and the Open Cookie Database snapshot become
// the data the dialog, the declaration page, the consent manager and the checks read
// (src/consent/consent.generated.json, committed). "Fill in or fail": whatever a visitor must be
// shown and the database can't supply has to be written in the registry, or this reports an error.
import { isWholeHost } from './claims.ts';
import { ocdRows, ocdSearch, parseRetention, type OcdLock, type OcdSnapshot } from './ocd.ts';
import { PRESET } from './preset/claims.ts';
import { PROVIDERS } from './preset/providers.ts';
import { sha256 } from './sha256.ts';
import { TRANSLATIONS_DE } from './translations.de.ts';
import {
  CATEGORIES,
  isCategory,
  LOCALES,
  type Category,
  type Expanded,
  type ExpandedItem,
  type ExpandedProvider,
  type ExpandedService,
  type OptionalCategory,
  type Registry,
  type RuntimeConfig,
  type Service,
} from './types.ts';

export interface Expansion {
  expanded: Expanded;
  errors: string[];
  warnings: string[];
}

/** The service the package adds as soon as anything is optional: the stored decision itself. */
export const CONSENT_SERVICE: Service = {
  categories: ['strictly-necessary'],
  provider: 'self',
  name: { en: 'Consent', de: 'Einwilligung' },
  description: {
    en: 'Remembers your choices in the Cookie settings.',
    de: 'Merkt sich deine Auswahl in den Cookie-Einstellungen.',
  },
  items: [
    {
      name: 'cookieConsent',
      type: 'localStorage',
      retention: '6 months',
      description: {
        en: 'Stores your consent choices and their reference code (consent ID).',
        de: 'Speichert deine Einwilligungsauswahl und deren Referenzcode (Consent-ID).',
      },
    },
  ],
};

/** How the database's categories map onto ours, for the sanity check (a warning, never a failure). */
const OCD_CATEGORY: Record<string, readonly Category[]> = {
  functional: ['strictly-necessary', 'functionality'],
  security: ['strictly-necessary'],
  analytics: ['tracking'],
  marketing: ['targeting'],
  personalization: ['functionality'],
};

const ID = /^[a-z0-9][a-z0-9-]*$/;
/** Consent-signal adapters the consent manager implements. */
const SIGNAL_ADAPTERS: readonly string[] = [];
const sortObject = <T>(object: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

export function expand(
  registry: Registry,
  { snapshot, lock }: { snapshot: OcdSnapshot; lock: OcdLock },
): Expansion {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (
    !Number.isInteger(registry.policyVersion) ||
    registry.policyVersion < 0 ||
    registry.policyVersion > 4095
  )
    errors.push(
      `policyVersion must be a whole number from 0 to 4095, not ${registry.policyVersion}`,
    );
  if (
    !Number.isInteger(registry.consentLifetimeDays) ||
    registry.consentLifetimeDays < 1 ||
    registry.consentLifetimeDays > 365
  )
    errors.push(
      `consentLifetimeDays must be 1–365 (at most 12 months), not ${registry.consentLifetimeDays}`,
    );
  if (!registry.locales.length || registry.locales.some((l) => !LOCALES.includes(l)))
    errors.push(`locales must be some of ${LOCALES.join(', ')}`);

  const input: Record<string, Service> = { ...registry.services };
  const optionalInUse = Object.values(input).some((s) =>
    s.categories.some((c) => c !== 'strictly-necessary'),
  );
  if (optionalInUse) {
    if (input.consent)
      errors.push('service "consent" is added by the package; remove it from the registry');
    input.consent = CONSENT_SERVICE;
  }
  const providers = { ...PROVIDERS, ...registry.providers };
  const services: Record<string, ExpandedService> = {};
  const overridden = new Set<number>();

  for (const [id, own] of Object.entries(input)) {
    const where = `service "${id}"`;
    if (isCategory(id)) {
      errors.push(
        `${where}: a service ID can't be a category ID (tag elements with a service, never a category)`,
      );
      continue;
    }
    if (!ID.test(id)) errors.push(`${where}: IDs are lowercase letters, digits and hyphens`);
    const presetId = own.preset ?? id;
    const preset = PRESET[presetId];
    if (own.preset && !preset) errors.push(`${where}: preset "${own.preset}" doesn't exist`);
    const service = { ...preset, ...own };

    if (!service.categories.length) errors.push(`${where}: needs at least one category`);
    for (const c of service.categories)
      if (!isCategory(c))
        errors.push(`${where}: unknown category "${c}" (one of ${CATEGORIES.join(', ')})`);
    const categories = CATEGORIES.filter((c) => service.categories.includes(c));
    const necessary = categories.length === 1 && categories[0] === 'strictly-necessary';
    if (service.categories.includes('strictly-necessary') && !necessary)
      errors.push(`${where}: strictly-necessary can't be combined with other categories`);
    const requires = service.requires ?? 'all';

    // Items from the database, then the overrides, then the hand-written ones.
    const items: ExpandedItem[] = [];
    let ocdController: string | undefined;
    let rightsPortalUrl: string | undefined;
    if (service.ocd) {
      const rows = ocdRows(snapshot, service.ocd);
      if (!rows.length)
        errors.push(
          `${where}: no "${service.ocd}" in the Open Cookie Database; closest: ${ocdSearch(snapshot, service.ocd, 5).join(', ')}`,
        );
      for (const row of rows) {
        ocdController ??= row.dataController || undefined;
        rightsPortalUrl ??= row.privacyLink || undefined;
        const mapped = OCD_CATEGORY[row.category.toLowerCase()];
        if (mapped && !mapped.some((c) => categories.includes(c)))
          warnings.push(
            `${where}: the database files ${row.cookie} under ${row.category}; the registry says ${categories.join(', ')} (the registry wins; review)`,
          );
        const retention = parseRetention(row.retentionPeriod);
        if (!retention.known)
          warnings.push(
            `${where}: retention "${row.retentionPeriod}" of ${row.cookie} isn't a duration; add an override`,
          );
        const de = TRANSLATIONS_DE[row.id];
        items.push({
          name: row.cookie,
          type: 'cookie',
          match: row.wildcardMatch === '1' ? 'prefix' : 'exact',
          party: /3rd party/i.test(row.domain) ? 'third' : 'first',
          retention: row.retentionPeriod,
          retentionDays: retention.days,
          description: de ? { en: row.description, de } : { en: row.description },
          ocdId: row.id,
        });
      }
    }
    (registry.overrides ?? []).forEach((override, index) => {
      if (override.service !== id) return;
      const at = items.findIndex((item) => item.name === override.item);
      if (at < 0) return;
      overridden.add(index);
      if (override.exclude) {
        items.splice(at, 1);
        return;
      }
      const item = items[at]!;
      if (override.retention) {
        item.retention = override.retention;
        item.retentionDays = parseRetention(override.retention).days;
      }
      if (override.description) item.description = override.description;
    });
    for (const item of service.items ?? []) {
      const retention = parseRetention(item.retention);
      if (!retention.known)
        warnings.push(`${where}: retention "${item.retention}" of ${item.name} isn't a duration`);
      if (!item.description.en.trim()) errors.push(`${where}: ${item.name} needs a description`);
      items.push({
        match: 'exact',
        party: 'first',
        ...item,
        retentionDays: retention.days,
      });
    }

    // The provider: named in the registry, or the database's data controller.
    const providerKey = service.provider ?? ocdController;
    let provider: ExpandedProvider | null = null;
    if (providerKey) {
      const facts = providers[providerKey];
      if (facts)
        provider = {
          key: providerKey,
          // The database's rights portal, unless it is just the privacy policy again.
          ...(rightsPortalUrl && rightsPortalUrl !== facts.privacyPolicyUrl && { rightsPortalUrl }),
          ...facts,
        };
      else if (!necessary)
        errors.push(
          `${where}: provider "${providerKey}" needs an entry in providers (company, privacyPolicyUrl)`,
        );
    } else if (!necessary)
      errors.push(`${where}: needs a provider (or an ocd name the database knows)`);
    if (
      provider &&
      !necessary &&
      (!(typeof provider.company === 'string' ? provider.company : provider.company.en).trim() ||
        !provider.privacyPolicyUrl)
    )
      errors.push(`${where}: provider "${providerKey}" needs company and privacyPolicyUrl`);

    if (requires === 'any') {
      if (service.ocd || service.items?.length)
        errors.push(
          `${where}: a requires: "any" library has no cookies of its own (no ocd, no items); they belong to its users`,
        );
    } else if (!necessary && !items.length)
      errors.push(
        `${where}: no cookie or storage details: set ocd to a database name, or write items by hand`,
      );
    if (necessary && !items.length && !service.claims?.length)
      warnings.push(
        `${where}: a necessary service with nothing stored and nothing loaded; is it needed?`,
      );
    for (const claim of service.claims ?? [])
      if (isWholeHost(claim))
        warnings.push(`${where}: claim "${claim}" covers a whole host; narrow it to a path`);

    if (service.rootAttribute && !/^data-[a-z0-9-]+$/.test(service.rootAttribute))
      errors.push(`${where}: rootAttribute must be a data- attribute ("${service.rootAttribute}")`);

    services[id] = {
      id,
      name: service.name ?? (service.ocd ? { en: service.ocd } : { en: id }),
      ...(service.description && { description: service.description }),
      categories: [...categories],
      requires,
      provider,
      items,
      claims: [...(service.claims ?? [])],
      files: [...(service.files ?? [])],
      calls: [...(service.calls ?? [])],
      globals: [...(service.globals ?? [])],
      ...(service.uses && { uses: service.uses }),
      usedBy: [],
      ...(service.consentSignals && { consentSignals: service.consentSignals }),
      ...(service.rootAttribute && { rootAttribute: service.rootAttribute }),
      ...(service.necessaryReason && { necessaryReason: service.necessaryReason }),
    };
  }

  (registry.overrides ?? []).forEach((override, index) => {
    if (!overridden.has(index))
      warnings.push(
        `override of ${override.service} / ${override.item} matches nothing (did the database change?)`,
      );
  });

  // Shared libraries (requires: "any") and their users.
  for (const service of Object.values(services)) {
    if (!service.uses) continue;
    const library = services[service.uses];
    if (!library)
      errors.push(`service "${service.id}": uses "${service.uses}", which isn't registered`);
    else if (library.requires !== 'any')
      errors.push(
        `service "${service.id}": uses "${service.uses}", which isn't a requires: "any" library`,
      );
    else library.usedBy.push(service.id);
  }
  for (const library of Object.values(services).filter((s) => s.requires === 'any')) {
    const where = `library "${library.id}"`;
    const users = library.usedBy.map((id) => services[id]!);
    if (!users.length) errors.push(`${where}: no service uses it`);
    for (const user of users)
      if (user.provider?.key !== library.provider?.key)
        errors.push(
          `${where}: its user "${user.id}" has another provider (${user.provider?.key} ≠ ${library.provider?.key})`,
        );
    const union = CATEGORIES.filter((c) => users.some((u) => u.categories.includes(c)));
    if (union.join() !== library.categories.join())
      errors.push(
        `${where}: categories must be its users' categories (${union.join(', ')}), not ${library.categories.join(', ')}`,
      );
    if (union.length > 1 && !library.consentSignals)
      errors.push(
        `${where}: its users span ${union.join(', ')}, so it needs consentSignals, the vendor's consent interface`,
      );
    if (!library.globals.length) errors.push(`${where}: list the globals it exposes`);
    // No adapter is shipped yet: one is written and tested with the first service that needs it
    // (docs/consent.md, "Consent signals"). Until then such a library can't be registered.
    if (library.consentSignals && !SIGNAL_ADAPTERS.includes(library.consentSignals))
      errors.push(
        `${where}: consentSignals "${library.consentSignals}" has no adapter in the consent manager yet (docs/consent.md, "Consent signals", says what it takes)`,
      );
  }

  const inUse = CATEGORIES.filter((c) =>
    Object.values(services).some((s) => s.categories.includes(c)),
  );
  const hash: Partial<Record<OptionalCategory, string>> = {};
  for (const category of inUse) {
    if (category === 'strictly-necessary') continue;
    const ids = Object.values(services)
      .filter((s) => s.categories.includes(category))
      .map((s) => s.id)
      .sort();
    hash[category] = sha256(ids.join(',')).slice(0, 16);
  }

  return {
    expanded: {
      policyVersion: registry.policyVersion,
      consentLifetimeDays: registry.consentLifetimeDays,
      urlCheck: registry.urlCheck ?? 'warn',
      locales: [...registry.locales],
      categories: inUse,
      hash,
      services: sortObject(services),
      ocd: { commit: lock.commit, date: lock.date },
    },
    errors,
    warnings,
  };
}

/** The compact map the consent manager gets in the page. */
export function runtimeConfig(expanded: Expanded): RuntimeConfig {
  return {
    v: 1,
    policyVersion: expanded.policyVersion,
    lifetimeDays: expanded.consentLifetimeDays,
    categories: expanded.categories.filter(
      (c): c is OptionalCategory => c !== 'strictly-necessary',
    ),
    hash: expanded.hash,
    services: Object.fromEntries(
      Object.values(expanded.services).map((s) => [
        s.id,
        {
          c: s.categories,
          r: s.requires,
          i: s.items
            .filter((item) => item.party === 'first')
            .map((item) =>
              item.match === 'prefix'
                ? ([item.name, item.type, 1] as [string, typeof item.type, 1])
                : ([item.name, item.type] as [string, typeof item.type]),
            ),
          ...(s.consentSignals && { s: s.consentSignals }),
          ...(s.rootAttribute && { a: s.rootAttribute }),
        },
      ]),
    ),
  };
}
