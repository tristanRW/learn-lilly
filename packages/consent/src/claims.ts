// Claims: URL patterns that say which service a URL belongs to. Used for raw embeds in Markdown
// (which carry no tag) and for the optional URL check of tagged elements; gating itself trusts the
// tag. A pattern is `host[/path][?query]`: the host may start with `*.` (any subdomain), the path
// may contain `*`, the query is a prefix. Overlaps are allowed; the most specific claim wins.

export interface Claim {
  service: string;
  pattern: string;
}

interface Parsed {
  wildcardHost: boolean;
  host: string;
  path: RegExp | null;
  literal: number;
  query: string | null;
}

function parse(pattern: string): Parsed {
  const [hostAndPath = '', query = null] = pattern.split(/\?(.*)/s);
  const slash = hostAndPath.indexOf('/');
  const host = (slash < 0 ? hostAndPath : hostAndPath.slice(0, slash)).toLowerCase();
  const path = slash < 0 ? null : hostAndPath.slice(slash);
  const wildcardHost = host.startsWith('*.');
  return {
    wildcardHost,
    host: wildcardHost ? host.slice(2) : host,
    path: path
      ? new RegExp(
          `^${path
            .split('*')
            .map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
            .join('.*')}$`,
        )
      : null,
    literal: path ? path.replaceAll('*', '').length : 0,
    query: query === null ? null : query,
  };
}

/** Whether `url` (absolute, or protocol-relative) matches `pattern`. */
export function matchesClaim(url: string, pattern: string): boolean {
  let u: URL;
  try {
    u = new URL(url, 'https://invalid.invalid');
  } catch {
    return false;
  }
  const p = parse(pattern);
  const host = u.hostname.toLowerCase();
  if (p.wildcardHost ? !host.endsWith(`.${p.host}`) : host !== p.host) return false;
  if (p.path && !p.path.test(u.pathname)) return false;
  if (p.query !== null && !u.search.slice(1).startsWith(p.query)) return false;
  return true;
}

/** Exact host beats wildcard host, then the longer literal path, then a query prefix. */
export function specificity(pattern: string): [number, number, number] {
  const p = parse(pattern);
  return [p.wildcardHost ? 0 : 1, p.literal, p.query === null ? 0 : 1];
}

/** Lexicographic comparison of two specificities. */
export function compare(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return 0;
}

/** The services whose most specific claims match `url` (several when they tie; empty when none). */
export function resolveUrl(url: string, claims: readonly Claim[]): string[] {
  const matching = claims.filter((claim) => matchesClaim(url, claim.pattern));
  if (!matching.length) return [];
  const best = matching.reduce((top, claim) =>
    compare(specificity(claim.pattern), specificity(top.pattern)) > 0 ? claim : top,
  );
  return [
    ...new Set(
      matching
        .filter((claim) => compare(specificity(claim.pattern), specificity(best.pattern)) === 0)
        .map((claim) => claim.service),
    ),
  ];
}

/** A claim over a whole host (no path, no query): too broad, warned about. */
export const isWholeHost = (pattern: string): boolean =>
  !pattern.includes('/') && !pattern.includes('?');

/** The specificity of the most specific of `patterns` that matches `url`, or null. */
export function bestSpecificity(
  url: string,
  patterns: readonly string[],
): [number, number, number] | null {
  return patterns
    .filter((p) => matchesClaim(url, p))
    .map(specificity)
    .reduce<[number, number, number] | null>(
      (top, s) => (!top || compare(s, top) > 0 ? s : top),
      null,
    );
}
