// tokens.d.ts — generated from tokens.json by assets/Tokens/make-tokens.mjs. Do not edit by hand.
export type ColorTheme = 'light' | 'dark';
export type ColorName =
  | 'paper'
  | 'paper-raised'
  | 'paper-sunken'
  | 'ink'
  | 'ink-muted'
  | 'line'
  | 'line-faint'
  | 'contour'
  | 'contour-index'
  | 'accent'
  | 'accent-strong'
  | 'on-accent'
  | 'accent-wash'
  | 'error';
/** The colour tokens per theme, resolved (e.g. COLORS.light.paper). */
export declare const COLORS: Record<ColorTheme, Record<ColorName, string>>;
export interface Font {
  family: string;
  /** Relative to packages/contour/, e.g. "fonts/Literata-Variable-latin.woff2". */
  file: string;
  weight: string;
  style: 'normal' | 'italic';
  /** One of the faces every page needs first. */
  preload: boolean;
}
/** The web fonts, as tokens.css declares them. */
export declare const FONTS: readonly Font[];
export type Breakpoint = 'tablet' | 'landscape' | 'desktop';
/** Breakpoints in px (the bp-* tokens). */
export declare const BREAKPOINTS: Record<Breakpoint, number>;
