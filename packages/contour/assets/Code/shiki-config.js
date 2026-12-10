// shiki-config.js — the complete Shiki setup for Astro's `markdown.shikiConfig`:
// the Contour theme, the CodeBlock transformer, and the options the design depends on.
//
// Use (astro.config.mjs):
//   import { contourShikiConfig } from '@tristanrw/contour/assets/Code/shiki-config.js';
//   export default defineConfig({ markdown: { shikiConfig: contourShikiConfig() } });
//
// Keep this the one place that wires the pieces together, so the site never has to know
// about the theme file, the transformer or the aliases (CodeBlock README → "Setup in Astro").

import theme from './contour.shiki.json' with { type: 'json' };
import { contourCode } from './contour-code.js';

/**
 * @param {{ transformers?: unknown[] }} [options]
 *   `transformers`: extra Shiki transformers (for example `transformerNotationDiff()` from
 *   `@shikijs/transformers`). They run before `contourCode()`, which has to come last
 *   because it wraps the finished block.
 */
export function contourShikiConfig({ transformers = [] } = {}) {
  return {
    theme,
    wrap: false, // long lines scroll inside the block (CodeBlock)
    langAlias: { sh: 'bash', zsh: 'bash', conf: 'ini' },
    transformers: [...transformers, contourCode()],
  };
}
