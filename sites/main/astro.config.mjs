// @ts-check
import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import consent from '@tristanrw/consent/integration';
import lilly from '@tristanrw/lilly/integration';
import { contourConfig } from '@tristanrw/contour-astro/config';
import registry from './src/consent/registry.ts';

// The site's address: canonical URLs and the sitemap come from it. Placeholder until
// the domain is decided; change it here, in public/robots.txt and in SITES
// (packages/consent/src/preset/sites.ts).
const SITE_URL = 'https://learn-lilly.example';

// https://docs.astro.build/en/reference/configuration-reference/
// The settings every site in the skeleton shares (static output, trailing slash, CSS as files) come
// from contourConfig(); this file adds the site's own. The look is Lilly's, not Contour's.
export default defineConfig(
  contourConfig({
    site: SITE_URL,
    integrations: [
      // First: it checks the registry, provides its data and adds the Markdown embed plugin.
      consent({ registry }),
      // Lilly, the design system: serves /lilly/lilly.css to the pages and the interactive pages.
      lilly(),
      mdx(),
      // Not the 404 page. The interactive pages are standalone files in public/interaktiv/, which
      // Astro does not see, so they are added by folder.
      sitemap({
        filter: (page) => !/\/404\/?$/.test(page),
        customPages: readdirSync('public/interaktiv', { withFileTypes: true })
          .filter((entry) => existsSync(`public/interaktiv/${entry.name}/index.html`))
          .map((entry) => `${SITE_URL}/interaktiv/${entry.name}/`),
      }),
    ],
  }),
);
