// The claims preset: where widely used services load from, which the Open Cookie Database doesn't
// record (it knows cookies, not script URLs). Optional comfort: a registry entry inherits these
// fields by its service ID (or `preset: "<id>"`), and what it writes itself wins. Claims only serve
// raw Markdown embeds and the optional URL check; gating trusts the tag. Reviewed in pull requests
// like any code. Keep claims as narrow as the vendor allows.
import type { Localized } from '../types.ts';

export interface PresetEntry {
  name: Localized;
  ocd?: string;
  provider: string;
  claims: readonly string[];
  calls?: readonly string[];
  globals?: readonly string[];
}

export const PRESET: Record<string, PresetEntry> = {
  'google-tag': {
    name: { en: 'Google tag' },
    provider: 'Google',
    claims: ['www.googletagmanager.com/gtag/js*'],
    globals: ['gtag', 'dataLayer'],
  },
  'google-analytics': {
    name: { en: 'Google Analytics' },
    ocd: 'Google Analytics',
    provider: 'Google',
    claims: ['*.google-analytics.com/*', 'www.googletagmanager.com/gtag/js?id=G-'],
    calls: ['gtag("config", "G-*")'],
  },
  'google-ads': {
    name: { en: 'Google Ads' },
    ocd: 'Google Ads',
    provider: 'Google',
    claims: [
      'www.google.com/pagead/*',
      'googleads.g.doubleclick.net/*',
      'www.googletagmanager.com/gtag/js?id=AW-',
    ],
    calls: ['gtag("config", "AW-*")'],
  },
  'google-maps': {
    name: { en: 'Google Maps' },
    ocd: 'Google Maps',
    provider: 'Google',
    claims: ['www.google.com/maps/*', 'maps.google.com/*', 'maps.googleapis.com/*'],
  },
  youtube: {
    name: { en: 'YouTube' },
    ocd: 'Youtube',
    provider: 'Google',
    claims: [
      'www.youtube.com/embed/*',
      'youtube.com/embed/*',
      'www.youtube.com/watch*',
      'youtu.be/*',
    ],
  },
  'youtube-nocookie': {
    name: { en: 'YouTube (privacy-enhanced mode)', de: 'YouTube (erweiterter Datenschutzmodus)' },
    ocd: 'Youtube',
    provider: 'Google',
    claims: ['www.youtube-nocookie.com/embed/*'],
  },
  vimeo: {
    name: { en: 'Vimeo' },
    ocd: 'Vimeo',
    provider: 'Vimeo',
    claims: ['player.vimeo.com/video/*', 'vimeo.com/*'],
  },
  'meta-pixel': {
    name: { en: 'Meta pixel' },
    ocd: 'Facebook',
    provider: 'Facebook',
    claims: ['connect.facebook.net/*/fbevents.js', 'www.facebook.com/tr*'],
    globals: ['fbq'],
    calls: ['fbq("init", *'],
  },
  'linkedin-insight': {
    name: { en: 'LinkedIn Insight Tag' },
    ocd: 'LinkedIn',
    provider: 'LinkedIn',
    claims: ['snap.licdn.com/li.lms-analytics/*', 'px.ads.linkedin.com/*'],
    globals: ['_linkedin_partner_id'],
  },
  'matomo-cloud': {
    name: { en: 'Matomo' },
    ocd: 'Matomo',
    provider: 'Matomo',
    claims: ['*.matomo.cloud/*', 'cdn.matomo.cloud/*'],
    globals: ['_paq'],
  },
  plausible: {
    name: { en: 'Plausible Analytics' },
    ocd: 'Plausible Analytics',
    provider: 'Plausible Insights OÜ',
    claims: ['plausible.io/js/*', 'plausible.io/api/event'],
    globals: ['plausible'],
  },
  'cloudflare-web-analytics': {
    name: { en: 'Cloudflare Web Analytics' },
    provider: 'Cloudflare',
    claims: ['static.cloudflareinsights.com/beacon.min.js*', 'cloudflareinsights.com/cdn-cgi/rum'],
  },
  cloudflare: {
    name: { en: 'Cloudflare (hosting and security)', de: 'Cloudflare (Hosting und Sicherheit)' },
    ocd: 'Cloudflare',
    provider: 'Cloudflare',
    claims: ['challenges.cloudflare.com/*'],
  },
};
