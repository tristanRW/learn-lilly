// The consent manager's configuration, read from <meta name="cookie-consent"> (ConsentHead.astro):
// a data attribute, not an inline script, because the CSP allows no inline scripts.
import type { RuntimeConfig } from '../types.ts';

export const META_NAME = 'cookie-consent';
/** The stored decision (a strictly-necessary item of the "consent" service). */
export const STORAGE_KEY = 'cookieConsent';
/** Keys of the consent solutions before this one: deleted on every page load. */
export const OLD_KEYS = ['consent'];

let cached: RuntimeConfig | null | undefined;

/** The configuration, or null when it is missing or unreadable (then nothing optional runs). */
export function readConfig(): RuntimeConfig | null {
  if (cached !== undefined) return cached;
  try {
    const content = document.querySelector(`meta[name="${META_NAME}"]`)?.getAttribute('content');
    const config = content ? (JSON.parse(content) as RuntimeConfig) : null;
    cached = config?.v === 1 ? config : null;
  } catch {
    cached = null;
  }
  return cached;
}
