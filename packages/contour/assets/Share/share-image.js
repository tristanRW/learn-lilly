// share-image.js — the Contour share image (1200 × 630) as a Satori element
// tree. Mirrors the ShareImage component: a drafted sheet on paper, terrain on
// the right, the wordmark, an optional kind ("Note", "Project"), the title in
// Literata and the site and date at the foot.
//
// Satori draws flexbox layouts only, needs static TTF/OTF fonts (no WOFF2,
// no variable fonts) and cannot read CSS variables, so colours come resolved
// from tokens.js (generated from tokens.json) and the fonts are the static instances in this folder.
//
// Use (see README.md in this folder for the Astro endpoint):
//   const svg = await satori(shareImage({ title, kind: 'Note', date: '2026-09-30', terrain }),
//                            { width: 1200, height: 630, fonts: shareFonts(read) });

import { COLORS } from '../../tokens.js';

export const WIDTH = 1200;
export const HEIGHT = 630;

// Paper (light) and Blueprint (dark), resolved from tokens.json through the generated tokens.js:
// never copy a colour value here. `contour` and `contour-index` are the terrain inks.
const pick = (c) => ({
  paper: c.paper,
  ink: c.ink,
  'ink-muted': c['ink-muted'],
  line: c.line,
  accent: c.accent,
  contour: c.contour,
  'contour-index': c['contour-index'],
});
export const THEMES = { paper: pick(COLORS.light), blueprint: pick(COLORS.dark) };

// fonts: `read(name)` returns the file's bytes (Buffer / ArrayBuffer)
export function shareFonts(read) {
  return [
    { name: 'Literata', data: read('Literata-Share-360.ttf'), weight: 300, style: 'normal' },
    { name: 'Literata', data: read('Literata-Share-460.ttf'), weight: 500, style: 'normal' },
    { name: 'Literata', data: read('Literata-Share-Italic-400.ttf'), weight: 400, style: 'italic' },
    { name: 'Atkinson Hyperlegible Next', data: read('AtkinsonHyperlegibleNext-Share-400.ttf'), weight: 400, style: 'normal' },
    { name: 'Atkinson Hyperlegible Next', data: read('AtkinsonHyperlegibleNext-Share-600.ttf'), weight: 600, style: 'normal' },
  ];
}
// (Satori matches weights to the nearest registered one: 300 → the 360 cut,
//  500 → the 460 cut. The files keep their true weights.)

// Satori reads `children: []` as "several children" and then insists on display: flex, so an element
// without children gets no `children` at all.
const h = (type, style, ...children) => {
  const kids = children.flat().filter((c) => c !== null && c !== false && c !== '');
  return { type, props: kids.length ? { style, children: kids } : { style } };
};
const img = (src, width, height, style = {}) => ({ type: 'img', props: { src, width, height, style } });
const svgUri = (svg) => 'data:image/svg+xml;base64,' + (typeof Buffer !== 'undefined' ? Buffer.from(svg).toString('base64') : btoa(unescape(encodeURIComponent(svg))));

const trig = (ink, accent) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="30" height="30"><path d="M12 3.5 20.5 19h-17z" fill="none" stroke="${accent}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.7" fill="${accent}"/></svg>`;

// one ruled line of the drafted frame
const rule = (color, x, y, w, hgt) => h('div', { position: 'absolute', left: x, top: y, width: w, height: hgt, backgroundColor: color });

/**
 * @param {object} o
 * @param {string} o.title    page or note title (up to four lines at 64px)
 * @param {string} [o.kind]   'Note', 'Project' … shown above the title; empty for the home page
 * @param {string} [o.date]   ISO date shown at the foot
 * @param {'paper'|'blueprint'} [o.theme]  Paper is the default for link previews
 * @param {string} [o.terrain] the terrain SVG (assets/Patterns/terrain-paper.svg or -blueprint.svg), as text
 */
export function shareImage({ title, kind = '', date = '', theme = 'paper', terrain = '', brand = { name: 'Tristan', suffix: 'RW', site: 'tristanrw.info' } }) {
  const t = THEMES[theme] ?? THEMES.paper;
  // the sheet: 44px inside the image; lines run 6–10px past the corners, a little unevenly
  const S = { x: 44, y: 44, w: WIDTH - 88, h: HEIGHT - 88 };
  return h('div', { position: 'relative', display: 'flex', width: WIDTH, height: HEIGHT, backgroundColor: t.paper, color: t.ink },
    // terrain, clipped to the sheet
    h('div', { position: 'absolute', left: S.x, top: S.y, width: S.w, height: S.h, display: 'flex', overflow: 'hidden' },
      terrain ? img(svgUri(terrain), 744, 651, { position: 'absolute', right: -20, top: -20 }) : null),
    rule(t.line, S.x - 9, S.y, S.w + 16, 1),                 // top
    rule(t.line, S.x - 6, S.y + S.h - 1, S.w + 16, 1),       // bottom
    rule(t.line, S.x, S.y - 8, 1, S.h + 14),                 // left
    rule(t.line, S.x + S.w - 1, S.y - 10, 1, S.h + 18),      // right
    // text column
    h('div', { position: 'absolute', left: S.x + 64, top: S.y + 56, bottom: S.y + 56, width: 640, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
      h('div', { display: 'flex', alignItems: 'center' },
        img(svgUri(trig(t.ink, t.accent)), 30, 30, { marginRight: 14 }),
        h('span', { fontFamily: 'Literata', fontWeight: 500, fontSize: 34, letterSpacing: '-0.01em' }, brand.name),
        h('span', { fontFamily: 'Atkinson Hyperlegible Next', fontWeight: 600, fontSize: 17, letterSpacing: '0.04em', color: t['ink-muted'], marginLeft: 4, marginTop: 10 }, brand.suffix)),
      h('div', { display: 'flex', flexDirection: 'column' },
        kind ? h('span', { fontFamily: 'Literata', fontStyle: 'italic', fontWeight: 400, fontSize: 26, lineHeight: 1.25, color: t['ink-muted'], marginBottom: 18 }, kind) : null,
        h('span', { fontFamily: 'Literata', fontWeight: 300, fontSize: 64, lineHeight: 1.08, letterSpacing: '-0.02em', display: 'block', lineClamp: 4, textWrap: 'balance' }, title)),
      h('div', { display: 'flex', alignItems: 'baseline', fontFamily: 'Atkinson Hyperlegible Next', fontSize: 22, color: t['ink-muted'] },
        h('span', { marginRight: 28 }, brand.site),
        date ? h('span', {}, date) : null)),
  );
}
