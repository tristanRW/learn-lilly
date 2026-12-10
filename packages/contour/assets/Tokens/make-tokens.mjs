// make-tokens.mjs — writes tokens.css, tokens.js and tokens.d.ts from tokens.json. tokens.json is
// the source; the three are generated. tokens.css is what the site's styles import; tokens.js is
// the same tokens for code, where CSS variables can't reach: the resolved colours (theme-color,
// Satori's share images, the terrain inks), the font files (which to preload) and the breakpoints
// (media queries can't read custom properties). No dependencies (Node 18+).
//
//   node assets/Tokens/make-tokens.mjs           write ../../tokens.css, tokens.js, tokens.d.ts
//   node assets/Tokens/make-tokens.mjs --check   exit 1 if any of them differs from tokens.json
//
// Edit tokens.json, run this, commit them all. Never edit the outputs by hand: --check fails
// (the repository's CI runs it through `npm run check:contour`).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'));

const colourBlock = (selector, theme) => {
  const lines = tokens.color.tokens.map((t) => `  --${t.name}: ${t.value[theme]};`);
  for (const t of tokens.shadow.tokens) lines.push(`  --${t.name}: ${t.value[theme]};`);
  return `${selector} {\n${lines.join('\n')}\n}`;
};
const list = (group) => tokens[group].tokens.map((t) => `  --${t.name}: ${t.value};`);

const { families, fonts } = tokens.type;
const root_ = [
  ...list('spacing'),
  ...list('radius'),
  ...list('stroke'),
  ...list('layout'),
  ...Object.entries(families).map(([name, value]) => `  --font-${name}: ${value};`),
].join('\n');

const fontFaces = fonts.map(
  (f) =>
    `@font-face { font-family: "${f.family}"; src: url("./${f.file}") format("woff2"); ` +
    `font-weight: ${f.weight}; font-style: ${f.style}; font-display: swap; }`,
);

const css =
  [
    '/* tokens.css — generated from tokens.json by assets/Tokens/make-tokens.mjs. Do not edit by hand. */',
    colourBlock(':root, [data-theme="light"]', 'light'),
    colourBlock('[data-theme="dark"]', 'dark'),
    `:root {\n${root_}\n}`,
    ...fontFaces,
  ].join('\n') + '\n';

// The colour tokens per theme, resolved: { light: { paper: '#f2eee5', … }, dark: { … } }.
const themeIds = tokens.color.themes.map((t) => t.id);
const colours = Object.fromEntries(
  themeIds.map((theme) => [
    theme,
    Object.fromEntries(tokens.color.tokens.map((t) => [t.name, t.value[theme]])),
  ]),
);
// The font files ("fonts/…woff2", relative to this folder) with their face and preload flag.
const fontList = fonts.map((f) => ({
  family: f.family,
  file: f.file,
  weight: f.weight,
  style: f.style,
  preload: f.preload === true,
}));
// The breakpoints as numbers (px): { tablet: 600, landscape: 900, desktop: 1200 }.
const breakpoints = Object.fromEntries(
  tokens.layout.tokens
    .filter((t) => t.name.startsWith('bp-'))
    .map((t) => [t.name.slice(3), Number.parseInt(t.value, 10)]),
);
const js =
  [
    '// tokens.js — generated from tokens.json by assets/Tokens/make-tokens.mjs. Do not edit by hand.',
    '// The tokens that code needs as values, where CSS variables cannot reach.',
    '// Themes: ' + tokens.color.themes.map((t) => `${t.id} (${t.name})`).join(', ') + '.',
    `export const COLORS = ${JSON.stringify(colours, null, 2)};`,
    '// The web fonts; `file` is relative to this folder, `preload` marks the faces to preload.',
    `export const FONTS = ${JSON.stringify(fontList, null, 2)};`,
    '// Breakpoints in px (bp-* tokens); bundle.css writes them out in its media queries.',
    `export const BREAKPOINTS = ${JSON.stringify(breakpoints, null, 2)};`,
  ].join('\n') + '\n';
const dts =
  [
    '// tokens.d.ts — generated from tokens.json by assets/Tokens/make-tokens.mjs. Do not edit by hand.',
    `export type ColorTheme = ${themeIds.map((id) => `'${id}'`).join(' | ')};`,
    `export type ColorName =\n${tokens.color.tokens.map((t) => `  | '${t.name}'`).join('\n')};`,
    '/** The colour tokens per theme, resolved (e.g. COLORS.light.paper). */',
    'export declare const COLORS: Record<ColorTheme, Record<ColorName, string>>;',
    'export interface Font {',
    '  family: string;',
    '  /** Relative to packages/contour/, e.g. "fonts/Literata-Variable-latin.woff2". */',
    '  file: string;',
    '  weight: string;',
    "  style: 'normal' | 'italic';",
    '  /** One of the faces every page needs first. */',
    '  preload: boolean;',
    '}',
    '/** The web fonts, as tokens.css declares them. */',
    'export declare const FONTS: readonly Font[];',
    `export type Breakpoint = ${Object.keys(breakpoints).map((k) => `'${k}'`).join(' | ')};`,
    '/** Breakpoints in px (the bp-* tokens). */',
    'export declare const BREAKPOINTS: Record<Breakpoint, number>;',
  ].join('\n') + '\n';

const outputs = { 'tokens.css': css, 'tokens.js': js, 'tokens.d.ts': dts };
if (process.argv.includes('--check')) {
  const stale = Object.entries(outputs)
    .filter(([file, text]) => {
      try {
        return readFileSync(join(root, file), 'utf8') !== text;
      } catch {
        return true;
      }
    })
    .map(([file]) => file);
  if (stale.length) {
    console.error(
      `${stale.join(', ')} out of date with tokens.json. Run: node assets/Tokens/make-tokens.mjs`,
    );
    process.exit(1);
  }
  console.log('tokens.css, tokens.js and tokens.d.ts match tokens.json.');
} else {
  for (const [file, text] of Object.entries(outputs)) writeFileSync(join(root, file), text);
  console.log('Wrote tokens.css, tokens.js and tokens.d.ts.');
}
