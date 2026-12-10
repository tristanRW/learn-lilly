// The consent virtual module and window.cookieConsent (@tristanrw/consent).
/// <reference types="@tristanrw/consent/virtual" />
// bundle.js from the design system sets window.Contour; its types ship with it.
declare global {
  interface Window {
    Contour: typeof import('@tristanrw/contour/components/index');
  }
}

export {};
