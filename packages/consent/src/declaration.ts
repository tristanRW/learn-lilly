// The shared cookie declaration: the services of every site (preset/sites.ts) in one list, each
// with the sites it is used on. Every site's declaration page renders it, so that the declaration,
// like the privacy policy, covers all sites. A service ID means the same service on every site
// (the shared presets): the same ID with different details on two sites is an error.
import { CATEGORIES, type Declaration, type Expanded } from './types.ts';

export interface SiteExpansion {
  host: string;
  expanded: Expanded;
}

/** Stable JSON of a service, for comparing it across sites. */
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function declare(sites: readonly SiteExpansion[]): {
  declaration: Declaration;
  errors: string[];
} {
  const errors: string[] = [];
  const services: Declaration['services'] = {};
  const used = new Set<string>();
  for (const { host, expanded } of sites) {
    for (const category of expanded.categories) used.add(category);
    for (const [id, service] of Object.entries(expanded.services)) {
      const known = services[id];
      if (!known) {
        services[id] = { ...service, sites: [host] };
        continue;
      }
      const { sites: knownSites, ...knownService } = known;
      if (!same(knownService, service))
        errors.push(
          `service "${id}" differs between ${knownSites.join(', ')} and ${host}: a service ID must mean the same service on every site (use a shared preset, or another ID)`,
        );
      knownSites.push(host);
    }
  }
  const dates = [...new Set(sites.map((s) => s.expanded.ocd.date))];
  if (dates.length > 1)
    errors.push(
      `the sites were expanded from different Open Cookie Database snapshots (${dates.join(', ')}): build every site`,
    );
  const first = sites[0];
  if (!first) errors.push('no sites to declare');
  return {
    declaration: {
      sites: sites.map((s) => s.host),
      categories: CATEGORIES.filter((c) => used.has(c)),
      services,
      ocd: first ? first.expanded.ocd : { commit: '', date: '' },
    },
    errors,
  };
}
