// Provider facts shared by every site (the same operator runs them all). A site's registry may add
// providers or replace one of these by key. Keep in step with the privacy policy of learn.lilly
// (sites/main/src/content/pages/datenschutz.md, § 2, § 3, § 6).
import type { Provider } from '../types.ts';

export const PROVIDERS: Record<string, Provider> = {
  /**
   * The site itself. Shown as the site's own address, linked to the legal notice, which names the
   * operator; `company` is the fallback. Site-relative links: learn.lilly is the only site.
   */
  self: {
    company: 'learn.lilly',
    legalNoticeUrl: { en: '/impressum/', de: '/impressum/' },
    privacyPolicyUrl: { en: '/datenschutz/', de: '/datenschutz/' },
  },
  Cloudflare: {
    company: 'Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA',
    privacyPolicyUrl: 'https://www.cloudflare.com/privacypolicy/',
    thirdCountryTransfer: { countries: ['US'], safeguard: 'EU-US Data Privacy Framework' },
  },
};
