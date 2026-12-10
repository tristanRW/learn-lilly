// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import consent from '@tristanrw/consent/integration';
import { contourConfig } from '@tristanrw/contour-astro/config';
import registry from './src/consent/registry.ts';

// The site's address: canonical URLs, share images and the sitemap come from it. Placeholder until
// the domain is decided; change it here, in public/robots.txt and in SITES
// (packages/consent/src/preset/sites.ts).
const SITE_URL = 'https://learn-lilly.example';

// https://docs.astro.build/en/reference/configuration-reference/
// The settings every site shares (static output, trailing slash, Contour's code blocks, CSS as
// files, the design-system aliases) come from contourConfig(); this file adds the site's own.
export default defineConfig(
  contourConfig({
    site: SITE_URL,
    integrations: [
      // First: it checks the registry, provides its data and adds the Markdown embed plugin.
      consent({ registry }),
      mdx(),
      // Not the 404 page, and not the interactive tools (standalone files in public/interaktiv/).
      sitemap({ filter: (page) => !/\/404\/?$/.test(page) }),
    ],
  }),
);
