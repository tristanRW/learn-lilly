// The consent registry of learn.lilly: every service that stores something in a visitor's
// browser or loads from another host, once. The build expands it (with the Open Cookie Database)
// into consent.generated.json and refuses any element that could load under the wrong consent.
// How to add a service: docs/consent.md. A new kind of storage or purpose is a change to the
// privacy policy (§ 6).
import { defineRegistry, SHARED_OVERRIDES, SHARED_SERVICES } from '@tristanrw/consent';

export default defineRegistry({
  // Raise when a service or a purpose is added: every visitor is asked again.
  policyVersion: 1,
  consentLifetimeDays: 180,
  urlCheck: 'warn',
  locales: ['de'],
  // Contour's theme switch (for the visit; remembered with Preferences) and Cloudflare's security
  // cookies.
  services: { ...SHARED_SERVICES },
  overrides: [...SHARED_OVERRIDES],
});
