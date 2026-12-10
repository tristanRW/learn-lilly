# CodeBlock

Highlighted code for blog posts: Astro's built-in Shiki with the Contour theme (`assets/Code/contour.shiki.json`), set in the system monospace on `paper-sunken`, inside a faint drafted frame.

**Four roles, no rainbow.** The theme follows the "one ink" rule, and every role differs in weight or style as well as colour, so nothing depends on telling hues apart:

| role | looks | covers |
| --- | --- | --- |
| keyword | `accent` | control flow, declarations, imports, types like `string`, `this`, HTML tag names, CSS at-rules and selectors |
| value | `ink`, bold | strings, numbers, `true` / `false` / `null`, CSS values and colours, units |
| comment | `ink-muted`, italic | comments, doc comments, diff ranges, terminal output |
| punctuation | `ink-muted` | brackets, operators, separators, tag brackets |
| everything else | `ink` | names, functions, properties, attributes, JSON keys |

Diffs use `accent` for added and `error` for removed lines; invalid code is underlined in `error`. Contrast on `paper-sunken`: at least 5.1:1 for every role in both themes. On highlighted and added lines (`accent-wash`) comments and punctuation switch to `ink`, since `ink-muted` would drop to 4.4:1 there in Blueprint.

**No inline styles.** Shiki writes token colours as `style="color:var(--code-keyword)"` attributes, which a Content Security Policy without `'unsafe-inline'` for styles blocks. `contour-code.js` turns them into classes (`ct-tok-keyword`, `ct-tok-value` + `ct-tok--bold`, `ct-tok-comment` + `ct-tok--italic` …, defined in `bundle.css`), so the page needs no `style-src-attr` exception.

Astro caches the HTML it renders from Markdown, so after changing `contour-code.js` or the theme delete `node_modules/.astro` and `.astro/data-store.json` once, or the old markup stays in the build.

**Why variables.** The theme names CSS variables (`--code-keyword`, `--code-value` …) instead of colours; `bundle.css` maps them to the tokens. One theme therefore serves Paper and Blueprint, switches instantly with `data-theme`, never flashes, and changes when the tokens change. No dual-theme setup is needed.

**The block.** Like a detail on a drawing, each block has a title strip above its frame: the file name on the left; on the right the language as an italic Literata annotation ("TypeScript", "Terminal") and a quiet underlined **Copy**, which says "Copied" for a moment. Longer blocks get line numbers in a narrow margin behind a faint ruled line, like the row numbers down the edge of a drawing sheet. No badges, icons or window chrome.

- **Line numbers** appear on blocks of 10 lines or more; `lines` on the fence forces them on, `nolines` off. They are drawn by CSS, so they are never selected or copied. In a diff, the number takes the added / removed colour.
- **Copy** copies the code without line numbers and without lines a diff marks as removed. It only appears once `Contour.bindCodeCopy()` has run, so without JavaScript there is no dead button. With a keyboard it is a normal button; screen readers hear "Copied".
- **Language names** come from a short list in the transformer (`ts` → TypeScript, `shellsession` → Terminal …); unknown ids show as written, `text` shows none.

**Setup in Astro.** `assets/Code/shiki-config.js` wires everything together (the theme, the `contour-code.js` transformer that builds the title strip and numbering and turns Shiki's colour styles into classes, and the options the design depends on) and `shiki-config.d.ts` types it as Astro's `ShikiConfig`. Import it straight from this folder; there is nothing to copy and nothing to cast:

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import { contourShikiConfig } from '@tristanrw/contour/assets/Code/shiki-config.js';

export default defineConfig({
  markdown: { shikiConfig: contourShikiConfig() },
});
```

`contourShikiConfig()` returns `theme` (`contour.shiki.json`), `wrap: false` (long lines scroll inside the block), `langAlias: { sh: 'bash', zsh: 'bash', conf: 'ini' }` and `transformers: [contourCode()]`. Extra transformers go in as an option and run before `contourCode()`, which has to be last because it wraps the finished block:

```js
import { transformerNotationDiff, transformerNotationHighlight } from '@shikijs/transformers';

markdown: {
  shikiConfig: contourShikiConfig({
    transformers: [transformerNotationDiff(), transformerNotationHighlight()],
  }),
},
```

**Keep it a single entry point.** The site must use `contourShikiConfig()` and not import `contour.shiki.json` or `contour-code.js` on its own: when the design changes (a new option, another alias, a second transformer), `shiki-config.js` changes with it and the site follows by replacing the folder. If you change the options `shiki-config.js` returns, keep `shiki-config.d.ts` in step.

Then call `Contour.bindCodeCopy()` in the layout (see "Behaviour in Astro" in the main README). The `<Code>` component needs the same pieces, which `contourShikiConfig()` also provides: `const { theme, transformers } = contourShikiConfig();` then `<Code code={src} lang="ts" theme={theme} transformers={transformers} />`. `@shikijs/transformers` is optional (`npm i -D @shikijs/transformers`); without it the `// [!code ++]` notes stay as comments.

**In Markdown:**

````md
```ts title="src/lib/reading-time.ts"
export const readingTime = (words: number) => Math.ceil(words / 220); // [!code highlight]
```
````

The transformer wraps Shiki's `<pre class="astro-code">` in the markup below, so there is nothing to write by hand:

```html
<figure class="ct-code">
  <figcaption class="ct-code__bar">
    <span class="ct-code__file">src/lib/reading-time.ts</span>
    <span class="ct-code__lang">TypeScript</span>
    <button type="button" class="ct-code__copy" hidden data-code-copy>Copy</button>
  </figcaption>
  <div class="ct-framed"><pre class="astro-code has-lines">…</pre></div>
</figure>
```

**Line notes** (with `@shikijs/transformers`): `// [!code ++]` and `// [!code --]` mark added and removed lines (a `+` / `−` in the gutter, or a coloured number when numbered; removed lines struck through), `// [!code highlight]` marks a line with an `accent-wash` band and an accent rule on the left.

**Languages.** Shiki loads grammars at build time, so any language costs nothing on the page. The theme's scopes cover `astro`, `ts` / `tsx` / `js` / `jsx`, `css` / `scss`, `html`, `json` / `jsonc`, `md` / `mdx`, `yaml`, `toml`, `bash` and `shellsession` (prompts and output are muted), `diff`, `sql`, `python`. Always write the language on the fence; an unknown or missing one renders as plain ink.

- Tabs render at 2 spaces. Keep excerpts under about 70 columns so they fit the measure without scrolling.
- The code area is focusable (Astro adds `tabindex="0"`), so keyboard users can scroll it; the focus outline stays.
- In the RSS feed the variables don't resolve, so code arrives as plain text in the reader's own colours — fine.
- Checked with Astro 7 and its Shiki: the theme, `contour-code.js` and `this.options.meta` work (`markdown.shikiConfig` is still honoured under Astro 7's default Markdown processor, Sätteri). The diff and highlight notation needs `@shikijs/transformers`; a `diff` fence works without it. The preview is drawn with a stand-in highlighter that emits the same markup; token boundaries can differ slightly.
