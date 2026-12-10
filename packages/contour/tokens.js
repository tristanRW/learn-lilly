// tokens.js — generated from tokens.json by assets/Tokens/make-tokens.mjs. Do not edit by hand.
// The tokens that code needs as values, where CSS variables cannot reach.
// Themes: light (Paper), dark (Blueprint).
export const COLORS = {
  "light": {
    "paper": "#f6f8fa",
    "paper-raised": "#ffffff",
    "paper-sunken": "#eaeef3",
    "ink": "#1e2833",
    "ink-muted": "#4d5a68",
    "line": "#77838f",
    "line-faint": "#d5dce4",
    "contour": "#d3e0e6",
    "contour-index": "#a9c2cc",
    "accent": "#155e75",
    "accent-strong": "#0c4357",
    "on-accent": "#ffffff",
    "accent-wash": "#dbeef3",
    "error": "#a3302e"
  },
  "dark": {
    "paper": "#173656",
    "paper-raised": "#1d4166",
    "paper-sunken": "#122c47",
    "ink": "#e8eef4",
    "ink-muted": "#a7bdd3",
    "line": "#7f9fc1",
    "line-faint": "#28496e",
    "contour": "#27486c",
    "contour-index": "#3c6690",
    "accent": "#93d2ee",
    "accent-strong": "#bfe6f7",
    "on-accent": "#173656",
    "accent-wash": "#24506f",
    "error": "#ffa094"
  }
};
// The web fonts; `file` is relative to this folder, `preload` marks the faces to preload.
export const FONTS = [
  {
    "family": "Literata",
    "file": "fonts/Literata-Variable-latin.woff2",
    "weight": "300 500",
    "style": "normal",
    "preload": true
  },
  {
    "family": "Literata",
    "file": "fonts/Literata-Italic-Variable-latin.woff2",
    "weight": "300 500",
    "style": "italic",
    "preload": true
  },
  {
    "family": "Atkinson Hyperlegible Next",
    "file": "fonts/AtkinsonHyperlegibleNext-Variable-latin.woff2",
    "weight": "200 800",
    "style": "normal",
    "preload": true
  },
  {
    "family": "Atkinson Hyperlegible Next",
    "file": "fonts/AtkinsonHyperlegibleNext-Italic-Variable-latin.woff2",
    "weight": "200 800",
    "style": "italic",
    "preload": false
  }
];
// Breakpoints in px (bp-* tokens); bundle.css writes them out in its media queries.
export const BREAKPOINTS = {
  "tablet": 600,
  "landscape": 900,
  "desktop": 1200
};
