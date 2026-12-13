// Lilly for Astro: serves the stylesheet at /lilly/lilly.css, in `astro dev` and in the build.
// One file at one fixed address, so that the standalone interactive pages (a site's
// public/interaktiv/, plain HTML) and the Astro pages load the very same stylesheet.
//
//   import lilly from '@tristanrw/lilly/integration';
//   integrations: [lilly(), …]
//
// Pages link it with <link rel="stylesheet" href="/lilly/lilly.css">. The site's CSP needs no
// change: it is a same-origin file.
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';

export const LILLY_CSS = '/lilly/lilly.css';
const source = new URL('./lilly.css', import.meta.url);

/** @returns {import('astro').AstroIntegration} */
export default function lilly() {
  return {
    name: '@tristanrw/lilly',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, res, next) => {
          if (req.url?.split('?')[0] !== LILLY_CSS) return next();
          res.setHeader('Content-Type', 'text/css; charset=utf-8');
          res.end(readFileSync(source)); // read on every request, so that edits show
        });
      },
      'astro:build:done': async ({ dir }) => {
        await mkdir(new URL('lilly/', dir), { recursive: true });
        await writeFile(new URL(`.${LILLY_CSS}`, dir), readFileSync(source));
      },
    },
  };
}
