// @ts-check
// The Astro settings every site shares, so that each one renders Contour the same way:
//
//   import { defineConfig } from 'astro/config';
//   import { contourConfig } from '@tristanrw/contour-astro/config';
//   export default defineConfig(contourConfig({ site: 'https://tristanrw.info', integrations: [] }));
//
// A site passes its own `site` URL and integrations; any other key it passes replaces the shared
// one as a whole (shallow), so override with care.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contourShikiConfig } from '@tristanrw/contour/assets/Code/shiki-config.js';

// The design-system package on disk. import.meta.glob takes no package names, so the folders the
// sites glob (the web fonts in lib/tokens.ts, the share-image fonts) get an alias each; both are
// package exports of @tristanrw/contour.
const contour = dirname(fileURLToPath(import.meta.resolve('@tristanrw/contour/package.json')));

/**
 * @param {{ site: string } & import('astro').AstroUserConfig} options
 * @returns {import('astro').AstroUserConfig}
 */
export function contourConfig({ site, integrations = [], ...overrides }) {
  return {
    site,
    // Static files only. Future server routes use `export const prerender = false` plus an
    // adapter, per route.
    output: 'static',
    // Every page is served as /path/ — keeps canonical URLs and sitemap consistent with the
    // Worker's static assets (which serve /path/index.html).
    trailingSlash: 'always',
    integrations,
    markdown: {
      // Code blocks: the Contour theme and block markup (title strip, Copy, line numbers).
      shikiConfig: contourShikiConfig(),
    },
    build: {
      // Emit all CSS as external, hashed files so the CSP can use
      // `style-src 'self'` without 'unsafe-inline'.
      inlineStylesheets: 'never',
    },
    vite: {
      resolve: {
        alias: {
          '@contour-fonts': `${contour}/fonts`,
          '@contour-share': `${contour}/assets/Share`,
        },
      },
      build: {
        sourcemap: false,
        // Vite inlines files under 4 kB into the CSS as data URIs. The paper grain tiles are
        // that small, but a background image that stays a file is fetched after first paint and
        // never blocks rendering, so they are kept out of the (render-blocking) stylesheet.
        assetsInlineLimit: (file) => (file.includes('/assets/Textures/') ? false : undefined),
      },
    },
    ...overrides,
  };
}
