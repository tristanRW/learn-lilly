// The build checks over a site's emitted files (docs/consent.md, "What the build checks"). Every
// finding is an error, except the optional URL check at `warn`. Run by the Astro integration after
// each build and by `consent check --dist`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { bestSpecificity, compare, matchesClaim, resolveUrl, type Claim } from './claims.ts';
import { scanTags, srcsetUrls, type Tag } from './html.ts';
import type { Expanded, ExpandedService } from './types.ts';

export interface CheckResult {
  errors: string[];
  warnings: string[];
  /** Route → the services tagged on it. */
  manifest: Record<string, string[]>;
}

/** Elements and the attributes through which they load something. */
const LOADING: Record<string, readonly string[]> = {
  script: ['src'],
  iframe: ['src'],
  frame: ['src'],
  img: ['src', 'srcset'],
  input: ['src'],
  link: ['href', 'imagesrcset'],
  video: ['src', 'poster'],
  audio: ['src'],
  source: ['src', 'srcset'],
  track: ['src'],
  object: ['data'],
  embed: ['src'],
};
/** <link rel> values that fetch something. */
const LOADING_RELS = new Set([
  'stylesheet',
  'preload',
  'modulepreload',
  'prefetch',
  'preconnect',
  'dns-prefetch',
  'prerender',
  'icon',
  'apple-touch-icon',
  'manifest',
  'mask-icon',
]);
/** Globals of well-known trackers: an inline script using one must carry a tag. */
const TRACKING_GLOBALS = [
  'gtag',
  'fbq',
  '_paq',
  'dataLayer.push',
  '_linkedin_partner_id',
  'plausible',
];
const INERT_SCRIPT_TYPES = new Set([
  'application/json',
  'application/ld+json',
  'importmap',
  'speculationrules',
]);

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** An absolute URL on another host, or null (relative, same host, data:, …). */
function external(url: string, origin: URL): URL | null {
  const value = url.trim();
  if (!value || /^(data|blob|about|javascript|mailto|tel):/i.test(value) || value.startsWith('#'))
    return null;
  try {
    const resolved = new URL(value, origin);
    return /^https?:$/.test(resolved.protocol) && resolved.host !== origin.host ? resolved : null;
  } catch {
    return null;
  }
}

function urlsOf(tag: Tag, attributes: readonly string[]): { attr: string; url: string }[] {
  return attributes.flatMap((attr) => {
    const value = tag.attrs[attr];
    if (value === undefined || value === '') return [];
    return attr.endsWith('srcset')
      ? srcsetUrls(value).map((url) => ({ attr, url }))
      : [{ attr, url: value }];
  });
}

const routeOf = (file: string, dist: string) =>
  `/${relative(dist, file).split(sep).join('/')}`
    .replace(/index\.html$/, '')
    .replace(/\.html$/, '');

/** `gtag("config", "AW-*")` against inline code: quotes and spaces don't matter, `*` is a wildcard. */
export function matchesCall(code: string, pattern: string): boolean {
  const normalize = (s: string) => s.replace(/'/g, '"').replace(/\s+/g, '');
  const regex = normalize(pattern)
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('[^"]*');
  return new RegExp(regex).test(normalize(code));
}

const usesGlobal = (code: string, name: string) =>
  new RegExp(`(^|[^\\w.$])${name.replace(/[.$]/g, '\\$&')}\\s*[(.=[]`).test(code) ||
  new RegExp(`window\\.${name.replace(/[.$]/g, '\\$&')}\\b`).test(code);

export function checkDist(dist: string, expanded: Expanded, site: string): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const manifest: Record<string, string[]> = {};
  const origin = new URL(site);
  const services = expanded.services;
  const necessary = (s: ExpandedService) => s.categories.every((c) => c === 'strictly-necessary');
  const claims: Claim[] = Object.values(services).flatMap((s) =>
    s.claims.map((pattern) => ({ service: s.id, pattern })),
  );
  const libraryGlobals = Object.values(services)
    .filter((s) => s.requires === 'any')
    .flatMap((s) => s.globals);
  const urlIssue = (message: string) => {
    if (expanded.urlCheck === 'fail') errors.push(message);
    else if (expanded.urlCheck === 'warn') warnings.push(message);
  };

  /** The optional URL check of one tagged URL. */
  function checkUrl(where: string, service: ExpandedService, url: string, isScript: boolean) {
    if (expanded.urlCheck === 'off') return;
    const ext = external(url, origin);
    if (ext) {
      if (service.claims.length && !service.claims.some((c) => matchesClaim(ext.href, c)))
        urlIssue(
          `${where}: ${ext.href} doesn't match the claims of "${service.id}"; check the tag or add a claim`,
        );
      // Another service claims it more specifically, under a category this tag doesn't cover.
      const best = resolveUrl(ext.href, claims);
      const own = bestSpecificity(ext.href, service.claims);
      for (const other of best) {
        const theirs = services[other]!;
        if (other === service.id || theirs.categories.every((c) => service.categories.includes(c)))
          continue;
        const top = bestSpecificity(ext.href, theirs.claims);
        if (top && (!own || compare(top, own) >= 0))
          urlIssue(
            `${where}: ${ext.href} is claimed more specifically by "${other}" (${theirs.categories.join(', ')}) than by its tag "${service.id}"`,
          );
      }
    } else if (isScript && service.files.length) {
      const path = new URL(url, origin).pathname;
      if (!service.files.includes(path))
        urlIssue(`${where}: ${path} isn't among the files of "${service.id}"`);
    }
  }

  for (const file of walk(dist).filter((f) => f.endsWith('.html'))) {
    const route = routeOf(file, dist);
    const where = relative(dist, file);
    const used = new Set<string>();
    for (const tag of scanTags(readFileSync(file, 'utf8'))) {
      const id = tag.attrs['data-cookie-consent'];
      const attributes = LOADING[tag.name];

      // <meta http-equiv="refresh"> to another host loads without consent.
      if (tag.name === 'meta' && tag.attrs['http-equiv']?.toLowerCase() === 'refresh') {
        const target = /url\s*=\s*['"]?([^'"]+)/i.exec(tag.attrs.content ?? '')?.[1];
        if (target && external(target, origin))
          errors.push(`${where}: <meta http-equiv="refresh"> to ${target}`);
      }
      if (
        tag.name === 'link' &&
        !String(tag.attrs.rel ?? '')
          .split(/\s+/)
          .some((rel) => LOADING_RELS.has(rel.toLowerCase()))
      )
        continue;

      if (id !== undefined) {
        const service = services[id];
        if (!service) {
          errors.push(
            `${where}: <${tag.name} data-cookie-consent="${id}">: no such service in the registry`,
          );
          continue;
        }
        used.add(id);
        const isScript = tag.name === 'script';
        if (isScript && tag.text?.trim() && !tag.attrs.src && service.requires === 'any')
          errors.push(
            `${where}: an inline script is tagged with the library "${id}"; tag it with one of its users (${service.usedBy.join(', ')})`,
          );
        if (!necessary(service)) {
          if (isScript && tag.attrs.type !== 'text/plain')
            errors.push(
              `${where}: <script data-cookie-consent="${id}"> needs type="text/plain" (the original type goes in data-type)`,
            );
          if (!isScript && attributes)
            for (const { attr } of urlsOf(tag, attributes))
              errors.push(
                `${where}: <${tag.name} data-cookie-consent="${id}"> has a live ${attr}; use data-${attr} so it waits for consent`,
              );
        }
        const gated = urlsOf(
          tag,
          (attributes ?? []).flatMap((a) => [a, `data-${a}`]),
        );
        for (const { url } of gated)
          checkUrl(`${where}: <${tag.name} data-cookie-consent="${id}">`, service, url, isScript);
        if (isScript && tag.text?.trim())
          for (const other of Object.values(services))
            if (other.id !== id && other.calls.some((call) => matchesCall(tag.text!, call)))
              urlIssue(`${where}: an inline script tagged "${id}" makes a call of "${other.id}"`);
        continue;
      }

      if (attributes)
        for (const { attr, url } of urlsOf(tag, attributes)) {
          const ext = external(url, origin);
          if (ext)
            errors.push(
              `${where}: <${tag.name} ${attr}="${ext.href}"> loads from another host without a service tag (data-cookie-consent); self-host it, or register its service and tag it (an embed in content: <ConsentEmbed service="…"> in MDX)`,
            );
        }
      if (
        tag.name === 'script' &&
        !tag.attrs.src &&
        tag.text?.trim() &&
        !INERT_SCRIPT_TYPES.has(tag.attrs.type ?? '')
      ) {
        const global = [...libraryGlobals, ...TRACKING_GLOBALS].find((name) =>
          usesGlobal(tag.text!, name),
        );
        if (global)
          errors.push(
            `${where}: an untagged inline script uses ${global}; tag it with the service it belongs to`,
          );
      }
    }
    if (used.size) manifest[route] = [...used].sort();
  }

  // CSS can't wait for consent: anything it loads from another host fails.
  for (const file of walk(dist).filter((f) => f.endsWith('.css'))) {
    const css = readFileSync(file, 'utf8');
    for (const match of css.matchAll(
      /@import\s+(?:url\(\s*)?['"]?([^'")\s;]+)|url\(\s*['"]?([^'")]+)['"]?\s*\)/g,
    )) {
      const url = match[1] ?? match[2] ?? '';
      if (external(url, origin))
        errors.push(
          `${relative(dist, file)}: loads ${url} from another host; CSS can't wait for consent, self-host it`,
        );
    }
  }
  return { errors, warnings, manifest };
}
