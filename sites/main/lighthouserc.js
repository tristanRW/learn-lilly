// Lighthouse CI (`npx @lhci/cli autorun` in sites/main/, after `npm run build`): performance at
// least 0.90, every other category at least 0.95, and no errors in the console, on pages served
// with the real headers of public/_headers (@tristanrw/contour-astro's scripts/serve-dist.mjs), so
// a CSP that blocks something on the page fails CI.
//
// The pages are read from the build, not written here, so renaming a learning page cannot break
// CI: the overview, the first learning page in dist/lernen/ and the overview's first footer link
// (the privacy policy). The interactive tools (/interaktiv/) are standalone exports and are not
// measured.

// An ES module with a named `ci` export: Lighthouse CI loads it with require(), which takes ES
// modules from Node 22.12 on (the site uses Node 24).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PORT = 4399;
// The shared server that copies the host's behaviour (@tristanrw/contour-astro).
const SERVE = fileURLToPath(import.meta.resolve('@tristanrw/contour-astro/scripts/serve-dist.mjs'));
const read = (file) => (existsSync(`dist/${file}`) ? readFileSync(`dist/${file}`, 'utf8') : '');

const home = read('index.html');
const footer = /<footer class="lilly-foot"[^>]*>([\s\S]*?)<\/footer>/.exec(home)?.[1] ?? '';
const lesson = existsSync('dist/lernen')
  ? readdirSync('dist/lernen', { withFileTypes: true }).find(
      (d) => d.isDirectory() && existsSync(`dist/lernen/${d.name}/index.html`),
    )?.name
  : undefined;
const paths = [
  ...(home ? ['/'] : []),
  ...(lesson ? [`/lernen/${lesson}/`] : []),
  ...[...footer.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]).slice(0, 1),
];
if (paths.length < 3)
  throw new Error(`lighthouserc.js: found only ${paths.join(', ')}; build first.`);

export const ci = {
  collect: {
    startServerCommand: `node ${SERVE} ${PORT}`,
    startServerReadyPattern: 'Serving',
    url: [...new Set(paths)].map((path) => `http://localhost:${PORT}${path}`),
    numberOfRuns: 1,
    settings: {
      chromeFlags: '--no-sandbox --headless=new',
    },
  },
  assert: {
    assertions: {
      // 0.90 for performance (the site owner's call, 2026-12-09): the consent manager and the
      // fonts put the simulated mobile score at 0.93–0.96, so 0.95 failed by chance.
      'categories:performance': ['error', { minScore: 0.9 }],
      'categories:accessibility': ['error', { minScore: 0.95 }],
      'categories:best-practices': ['error', { minScore: 0.95 }],
      'categories:seo': ['error', { minScore: 0.95 }],
      // A CSP violation, a failed request or a script error logs one.
      'errors-in-console': 'error',
    },
  },
  upload: {
    target: 'filesystem',
    outputDir: '.lighthouseci',
  },
};
