// The design system's tokens for the site's code: the one file that reads @tristanrw/contour/tokens.js
// (generated from tokens.json, the only source of the values). Styles take the same tokens as CSS
// variables from tokens.css, imported once in src/styles/global.css. Never write a token value
// (a colour, a font file, a breakpoint) anywhere else in the site.
import { COLORS, FONTS } from '@tristanrw/contour/tokens.js';

export { BREAKPOINTS, COLORS } from '@tristanrw/contour/tokens.js';

/** The browser chrome's colour per theme (<meta name="theme-color">): the page ground. */
export const THEME_COLOR = { light: COLORS.light.paper, dark: COLORS.dark.paper } as const;

/** The terrain's inks in Paper, for drawings made outside CSS (the share images). */
export const PAPER_TERRAIN_INKS = {
  contour: COLORS.light.contour,
  index: COLORS.light['contour-index'],
} as const;

// Every web font as a hashed file URL from the build (the same files tokens.css's @font-face
// rules load), keyed by its path in the package ("fonts/…woff2"). `@contour-fonts` is the Vite alias
// for the package's fonts/ folder (import.meta.glob takes no package names), set by contourConfig().
const fontUrls = import.meta.glob<string>('@contour-fonts/*.woff2', {
  query: '?url',
  import: 'default',
  eager: true,
});
const urlOf = (file: string): string => {
  const url = Object.entries(fontUrls).find(([path]) => path.endsWith(`/${file}`));
  if (!url) throw new Error(`tokens.json names ${file}, which is not in @tristanrw/contour/fonts/`);
  return url[1];
};

/** The fonts every page needs first (`preload` in tokens.json): URLs for <link rel="preload">. */
export const PRELOAD_FONTS: readonly string[] = FONTS.filter((font) => font.preload).map((font) =>
  urlOf(font.file),
);
