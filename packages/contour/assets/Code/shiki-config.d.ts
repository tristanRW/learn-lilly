// Types for shiki-config.js. The theme file is plain JSON, so its `type` is inferred as
// `string` where Shiki wants 'light' | 'dark'; declaring the result as Astro's ShikiConfig
// here is what lets astro.config.mjs (with `// @ts-check`) use it without a cast.

import type { ShikiConfig } from 'astro';

export interface ContourShikiOptions {
  /** Extra Shiki transformers; they run before `contourCode()`, which is always last. */
  transformers?: ShikiConfig['transformers'];
}

export declare function contourShikiConfig(options?: ContourShikiOptions): ShikiConfig;
