// Provider facts shared by every site (the same operator runs them all). A site's registry may add
// providers or replace one of these by key. Keep in step with the privacy policy of tristanrw.info
// (sites/main/src/content/pages/de/datenschutz.md, § 2, § 3, § 7).
import type { Provider } from '../types.ts';

export const PROVIDERS: Record<string, Provider> = {
  /**
   * The site itself (its operator runs every tristanrw.info site). Shown as the site's own address,
   * linked to the legal notice, which names the operator; `company` is the fallback.
   */
  self: {
    company: 'tristanrw.info',
    legalNoticeUrl: {
      en: 'https://tristanrw.info/en/legal-notice/',
      de: 'https://tristanrw.info/de/impressum/',
    },
    privacyPolicyUrl: {
      en: 'https://tristanrw.info/en/privacy/',
      de: 'https://tristanrw.info/de/datenschutz/',
    },
  },
  Cloudflare: {
    company: 'Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA',
    privacyPolicyUrl: 'https://www.cloudflare.com/privacypolicy/',
    thirdCountryTransfer: { countries: ['US'], safeguard: 'EU-US Data Privacy Framework' },
  },
};
