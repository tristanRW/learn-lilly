// Types for share-image.js, so that it can be passed to Satori without casts.

export declare const WIDTH: 1200;
export declare const HEIGHT: 630;

export interface ShareImageTheme {
  paper: string;
  ink: string;
  'ink-muted': string;
  line: string;
  accent: string;
  /** The terrain inks, for terrainSvg(). */
  contour: string;
  'contour-index': string;
}
export declare const THEMES: { paper: ShareImageTheme; blueprint: ShareImageTheme };

export interface ShareFont {
  name: string;
  data: ArrayBuffer | Buffer;
  weight: 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
  style: 'normal' | 'italic';
}
/** The fonts Satori needs; `read(name)` returns the bytes of a file in this folder. */
export declare function shareFonts(read: (name: string) => ArrayBuffer | Buffer): ShareFont[];

export interface ShareImageOptions {
  /** Page or note title (up to four lines at 64px). */
  title: string;
  /** 'Note', 'Project' … shown above the title; empty for the home page and index pages. */
  kind?: string | undefined;
  /** ISO date shown at the foot. */
  date?: string | undefined;
  theme?: 'paper' | 'blueprint';
  /** The terrain as SVG text (assets/Patterns/terrain.ts: terrainSvg()). */
  terrain?: string;
  /** The wordmark (name, suffix set lighter) and the site's address at the foot. Default: TristanRW, tristanrw.info. */
  brand?: { name: string; suffix: string; site: string };
}
/** The Satori element tree (plain objects, not React). */
export declare function shareImage(options: ShareImageOptions): object;
