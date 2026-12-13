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
  // Only Cloudflare's security cookies. The site itself stores nothing: Lilly follows the system's
  // light or dark setting and has no theme switch, so the shared theme services are not used.
  // With no optional service there is no banner and no stored decision (docs/consent.md).
  services: { cloudflare: SHARED_SERVICES.cloudflare },
  overrides: [...SHARED_OVERRIDES],
});
