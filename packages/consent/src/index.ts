// @tristanrw/consent: what a site's registry and tools import. The Astro integration is
// `@tristanrw/consent/integration`, the components `@tristanrw/consent/components/<X>.astro`, the
// storage helper for site scripts `@tristanrw/consent/storage`. docs/consent.md is the manual.
export * from './types.ts';
export {
  decodeConsentId,
  encodeConsentId,
  verifyConsentId,
  type DecodedConsentId,
} from './consent-id.ts';
export { expand, runtimeConfig, CONSENT_SERVICE, type Expansion } from './expand.ts';
export { declare, type SiteExpansion } from './declaration.ts';
export { checkDist, type CheckResult } from './check.ts';
export { embedHtml, type EmbedOptions } from './embed.ts';
export { texts, fmt, pick, list, type Texts } from './texts.ts';
export { readDecision, isEligible, buildRecord, needsDecision, type State } from './decision.ts';
export { SITES } from './preset/sites.ts';
export { LANGUAGE_SERVICE, SHARED_SERVICES, SHARED_OVERRIDES } from './preset/services.ts';
