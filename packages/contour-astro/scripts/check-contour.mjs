#!/usr/bin/env node
// Guards the contract between a site and @tristanrw/contour (packages/contour/; see its README →
// "Working on Contour and putting it back"). No dependencies. Run in a site's folder (each site's
// check:contour and check:dist scripts; `npm run check:contour` / `check:dist` at the root runs them
// for every site):
//
//   contour-check          the package itself, and the site's styles: entry points, generated files, removed files
//   contour-check --dist   the site's built dist/: CSP-clean markup, known classes
//
// Run both in CI (the second after `npm run build`). A folder replaced with a changed or
// older export fails here instead of shipping.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The design-system package as this site resolves it (a workspace link to packages/contour/),
// shown relative to the site.
const DS = relative(
  process.cwd(),
  dirname(fileURLToPath(import.meta.resolve('@tristanrw/contour/package.json'))),
);
const problems = [];
const fail = (message) => problems.push(message);
const read = (path) => readFileSync(path, 'utf8');
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

async function checkFolder() {
  // 1. Entry points the site imports (design README → "What the site imports").
  const entryPoints = [
    'tokens.css',
    'tokens.json',
    'tokens.js',
    'tokens.d.ts',
    'components/bundle.css',
    'components/bundle.js',
    'components/theme-init.js',
    'components/index.d.ts',
    'assets/Code/shiki-config.js',
    'assets/Code/shiki-config.d.ts',
    'assets/Code/contour.shiki.json',
    'assets/Code/contour-code.js',
    'assets/Share/share-image.js',
    'assets/Share/share-image.d.ts',
    'assets/Patterns/terrain.ts',
    'assets/Tokens/make-tokens.mjs',
  ];
  for (const file of entryPoints)
    if (!existsSync(join(DS, file))) fail(`missing entry point: ${DS}/${file}`);
  if (problems.length) return;

  // 2. The modules the site calls still export what it calls.
  const shiki = await import(pathToFileURL(join(DS, 'assets/Code/shiki-config.js')).href);
  if (typeof shiki.contourShikiConfig !== 'function')
    fail('shiki-config.js no longer exports contourShikiConfig()');
  else {
    const config = shiki.contourShikiConfig();
    for (const key of ['theme', 'wrap', 'langAlias', 'transformers'])
      if (!(key in config)) fail(`contourShikiConfig() lost "${key}"`);
  }
  // tokens.js: the values src/lib/tokens.ts reads (theme-color, terrain inks, font preloads).
  const tokens = await import(pathToFileURL(join(DS, 'tokens.js')).href);
  for (const theme of ['light', 'dark'])
    for (const name of ['paper', 'contour', 'contour-index'])
      if (typeof tokens.COLORS?.[theme]?.[name] !== 'string')
        fail(`tokens.js no longer exports COLORS.${theme}['${name}']`);
  if (!Array.isArray(tokens.FONTS) || !tokens.FONTS.some((font) => font.preload))
    fail('tokens.js no longer exports FONTS with at least one face to preload');
  for (const name of ['tablet', 'landscape', 'desktop'])
    if (typeof tokens.BREAKPOINTS?.[name] !== 'number')
      fail(`tokens.js no longer exports BREAKPOINTS.${name}`);
  const share = await import(pathToFileURL(join(DS, 'assets/Share/share-image.js')).href);
  for (const name of ['shareImage', 'shareFonts', 'THEMES', 'WIDTH', 'HEIGHT'])
    if (!(name in share)) fail(`share-image.js no longer exports ${name}`);
  const terrain = read(join(DS, 'assets/Patterns/terrain.ts'));
  for (const name of ['generateTerrain', 'terrainSvg', 'PRESETS'])
    if (!new RegExp(`export (const|function) ${name}\\b`).test(terrain))
      fail(`terrain.ts no longer exports ${name}`);

  // Breakpoints: media queries can't read custom properties, so bundle.css writes them out. Each
  // width in a media or container query is a bp-* token (min-width) or one pixel below it
  // (max-width), or one of the component widths below, each the width its component needs.
  const COMPONENT_WIDTHS = {
    479: 'Route: waypoints stack',
    699: 'PostList: rows stack',
    880: 'Prose: sidenotes move into the margin',
  };
  const allowed = new Set(Object.values(tokens.BREAKPOINTS ?? {}).flatMap((px) => [px, px - 1]));
  const queries = read(join(DS, 'components/bundle.css')).matchAll(
    /@(?:media|container)([^{]*)\{/g,
  );
  for (const [, query] of queries)
    for (const [, kind, px] of query.matchAll(/(min|max)-width:\s*(\d+)px/g))
      if (!allowed.has(Number(px)) && !(px in COMPONENT_WIDTHS))
        fail(
          `bundle.css: ${kind}-width ${px}px is neither a bp-* token nor a listed component width`,
        );

  // 3. tokens.css, tokens.js and tokens.d.ts are generated from tokens.json.
  try {
    execFileSync('node', [join(DS, 'assets/Tokens/make-tokens.mjs'), '--check'], { stdio: 'pipe' });
  } catch (error) {
    fail(String(error.stderr || error.message).trim());
  }

  // 4. Fonts declared by tokens.json exist; nothing else sits in fonts/.
  const declared = JSON.parse(read(join(DS, 'tokens.json'))).type.fonts.map((f) => f.file);
  for (const file of declared)
    if (!existsSync(join(DS, file))) fail(`tokens.json declares ${file}, which is missing`);
  for (const name of readdirSync(join(DS, 'fonts')))
    if (!declared.includes(`fonts/${name}`)) fail(`fonts/${name} is not declared in tokens.json`);

  // 5. window.Contour (bundle.js) and its types (index.d.ts) list the same functions.
  const exported = new Set(
    [...read(join(DS, 'components/bundle.js')).matchAll(/window\.Contour\.(\w+) =/g)].map(
      (m) => m[1],
    ),
  );
  const typed = new Set(
    [...read(join(DS, 'components/index.d.ts')).matchAll(/export declare function (\w+)/g)].map(
      (m) => m[1],
    ),
  );
  for (const name of exported)
    if (!typed.has(name)) fail(`index.d.ts is missing ${name}() (exported by bundle.js)`);
  for (const name of typed)
    if (!exported.has(name)) fail(`index.d.ts declares ${name}(), which bundle.js does not export`);

  // 6. Removed on purpose; they must not come back (README → "Gone, and must not come back").
  for (const file of walk(DS)) {
    const rel = relative(DS, file);
    if (/^assets\/Fonts\/.*-Variable\.woff2$/.test(rel))
      fail(`removed file is back: ${DS}/${rel} (full WOFF2 files are not used)`);
    if (/design-gaps|contour-tokens|tailwind/i.test(rel))
      fail(`removed site-side CSS file is back: ${DS}/${rel}`);
  }
  for (const css of ['tokens.css', 'components/bundle.css']) {
    const text = read(join(DS, css));
    if (/tailwind/i.test(text)) fail(`${css} mentions Tailwind`);
    if (/style-src-attr/.test(text)) fail(`${css} mentions a style-src-attr exception`);
  }
  for (const file of [
    'src/styles/design-gaps.css',
    'src/styles/contour-tokens.css',
    'public/theme-init.js',
  ])
    if (existsSync(file)) fail(`removed site file is back: ${file}`);
  const siteCss = readdirSync('src/styles');
  if (siteCss.length !== 1 || siteCss[0] !== 'global.css')
    fail(`src/styles must only hold global.css, found: ${siteCss.join(', ')}`);
}

function checkDist() {
  if (!existsSync('dist')) return fail('dist/ does not exist: run `npm run build` first');
  const known = new Set(
    [...read(join(DS, 'components/bundle.css')).matchAll(/\.(ct-[a-z0-9_-]+)/g)].map((m) => m[1]),
  );
  for (const file of walk('dist').filter((f) => f.endsWith('.html'))) {
    const where = relative('dist', file);
    // Standalone interactive tools (a site's public/interaktiv/, its README) are not Contour pages:
    // their own CSP block in public/_headers allows their inline styles. Inline scripts stay
    // forbidden there too.
    if (where.startsWith('interaktiv/')) {
      if (/<script(?![^>]*\ssrc=)[^>]*>/.test(read(file))) fail(`${where}: inline <script>`);
      continue;
    }
    const html = read(file);
    // Markup the CSP (no 'unsafe-inline') would block.
    if (/\sstyle="/.test(html)) fail(`${where}: style attribute`);
    if (/<style[\s>]/.test(html)) fail(`${where}: <style> element`);
    if (/<script(?![^>]*\ssrc=)[^>]*>/.test(html)) fail(`${where}: inline <script>`);
    if (/<script[^>]*\ssrc="data:/.test(html)) fail(`${where}: script from a data: URL`);
    if (!/<script[^>]*\ssrc="[^"]*theme-init[^"]*"/.test(html))
      fail(`${where}: theme-init script is not loaded as a file`);
    if (/<main[^>]*\stabindex/.test(html)) fail(`${where}: <main> has a tabindex`);
    // Every Contour class in the markup exists in bundle.css.
    for (const attr of html.matchAll(/\sclass="([^"]*)"/g))
      for (const name of attr[1].split(/\s+/))
        if (name.startsWith('ct-') && !known.has(name))
          fail(`${where}: class "${name}" is not in bundle.css`);
  }
  const stylesheets = walk('dist/_astro').filter((f) => f.endsWith('.css'));
  if (!stylesheets.length) fail('dist/_astro has no stylesheet');
  for (const file of stylesheets)
    if (/tailwind|--tw-/i.test(read(file)))
      fail(`${relative('dist', file)} contains Tailwind output`);
}

if (process.argv.includes('--dist')) checkDist();
else await checkFolder();

if (problems.length) {
  console.error(`${problems.length} problem(s):\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exit(1);
}
console.log(
  process.argv.includes('--dist')
    ? 'dist/ is CSP-clean and uses only known Contour classes.'
    : '@tristanrw/contour fits the site.',
);
