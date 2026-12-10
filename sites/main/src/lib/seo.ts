import { SITE } from './site';

/** Builds the full `<title>`; the home page uses the site name alone. */
export function pageTitle(title?: string): string {
  return !title || title === SITE.name ? SITE.name : `${title} · ${SITE.name}`;
}

/** The share image of a page: /og/home.png, /og/lernen.png, /og/lernen/<name>.png … */
export function ogImagePath(pathname: string): string {
  const slug = pathname.replace(/^\/|\/$/g, '');
  return `/og/${slug || 'home'}.png`;
}

/** Resolves a path or URL against the configured `site`. */
export function absoluteUrl(pathOrUrl: string, site: URL | undefined): string {
  return new URL(pathOrUrl, site ?? 'http://localhost:4321').href;
}
