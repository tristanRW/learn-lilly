import { SITE } from './site';

/** Builds the full `<title>`; the home page uses the site name alone. */
export function pageTitle(title?: string): string {
  return !title || title === SITE.name ? SITE.name : `${title} · ${SITE.name}`;
}

/** Resolves a path or URL against the configured `site`. */
export function absoluteUrl(pathOrUrl: string, site: URL | undefined): string {
  return new URL(pathOrUrl, site ?? 'http://localhost:4321').href;
}
