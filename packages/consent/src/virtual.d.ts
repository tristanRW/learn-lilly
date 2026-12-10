// Types of the virtual module the integration provides, and of the consent manager's API on
// window. A site references this file from its src/env.d.ts:
//   /// <reference types="@tristanrw/consent/virtual" />
// The integration also injects the site's ServiceId union (`.astro/integrations/…`).

declare module 'virtual:tristanrw-consent' {
  import type { Declaration, Expanded } from '@tristanrw/consent';
  /** The site's src/consent/consent.generated.json. */
  export const expanded: Expanded;
  /** The services of every site (the shared cookie declaration). */
  export const declaration: Declaration;
}

interface CookieConsentApi {
  /** May this service run, or is this category granted? */
  has(serviceOrCategory: string): boolean;
  /** The only way for site code to add a script or iframe at runtime; null when not allowed. */
  load(
    serviceId: string,
    url: string,
    attrs?: Record<string, string> & { tag?: 'script' | 'iframe' },
  ): HTMLElement | null;
  /** The current consent ID, or null before a decision. */
  id(): string | null;
  state(): Partial<
    Record<import('@tristanrw/consent').OptionalCategory, 'granted' | 'denied' | 'undecided'>
  >;
  onChange(listener: (state: ReturnType<CookieConsentApi['state']>) => void): () => void;
  openSettings(): void;
}

interface Window {
  cookieConsent?: CookieConsentApi;
}
