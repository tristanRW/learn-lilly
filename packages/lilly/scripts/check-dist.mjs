#!/usr/bin/env node
// Checks a built site against Lilly (packages/lilly/README.md). No dependencies. Run in the site's
// folder after `npm run build` (the site's check:dist script):
//
//   lilly-check
//
// Every page, the Astro pages and the standalone interactive pages (public/interaktiv/) alike:
//   - loads the one stylesheet, /lilly/lilly.css, and dist/lilly/lilly.css is Lilly's current file;
//   - has the frame: the bar (.lilly-bar) and the footer (.lilly-foot);
//   - uses only lilly- and ct- classes that lilly.css defines (ct- is the consent package's markup);
//   - has no inline <script> (the CSP forbids them everywhere).
// The Astro pages also have no <style> element and no style attribute, and <main> has no tabindex;
// the interactive pages may keep their inline styles (their own CSP block in public/_headers).

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = fileURLToPath(new URL('../lilly.css', import.meta.url));
const problems = [];
const fail = (message) => problems.push(message);
const read = (path) => readFileSync(path, 'utf8');
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const css = read(SOURCE);
const known = new Set([...css.matchAll(/\.((?:lilly|ct)-[a-z0-9_-]+)/g)].map((m) => m[1]));

if (!existsSync('dist')) fail('dist/ does not exist: run `npm run build` first');
else {
  if (!existsSync('dist/lilly/lilly.css'))
    fail('dist/lilly/lilly.css is missing: add lilly() to the integrations');
  else if (read('dist/lilly/lilly.css') !== css)
    fail('dist/lilly/lilly.css is not the current packages/lilly/lilly.css: build again');

  for (const file of walk('dist').filter((f) => f.endsWith('.html'))) {
    const where = relative('dist', file);
    const html = read(file);
    const tool = where.startsWith('interaktiv/');
    if (!/<link[^>]*rel="?stylesheet"?[^>]*href="\/lilly\/lilly\.css"/.test(html))
      fail(`${where}: does not load /lilly/lilly.css`);
    if (!/class="lilly-bar"/.test(html)) fail(`${where}: no .lilly-bar`);
    if (!/class="lilly-foot"/.test(html)) fail(`${where}: no .lilly-foot`);
    if (/<script(?![^>]*\ssrc=)[^>]*>/.test(html)) fail(`${where}: inline <script>`);
    if (/<script[^>]*\ssrc="data:/.test(html)) fail(`${where}: script from a data: URL`);
    if (!tool) {
      if (/\sstyle="/.test(html)) fail(`${where}: style attribute`);
      if (/<style[\s>]/.test(html)) fail(`${where}: <style> element`);
      if (/<main[^>]*\stabindex/.test(html)) fail(`${where}: <main> has a tabindex`);
    }
    for (const attr of html.matchAll(/\sclass="?([^">]*)"?/g))
      for (const name of attr[1].split(/\s+/))
        if (/^(lilly|ct)-/.test(name) && !known.has(name))
          fail(`${where}: class "${name}" is not in lilly.css`);
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s):\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exit(1);
}
console.log('dist/ is CSP-clean, has the Lilly frame on every page and uses only Lilly classes.');
