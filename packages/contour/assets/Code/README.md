# Code

`contour.shiki.json` is the syntax-highlighting theme for the site: a Shiki / TextMate theme whose colours are CSS variables (`var(--code-keyword)` and so on), defined in `components/bundle.css` from the colour tokens. It works in Paper and Blueprint without a second theme.

Use it in Astro through `shiki-config.js` (see the CodeBlock component for the full setup, roles and supported languages). It also works in any other Shiki setup, and in VS Code if the variables are replaced with hex values.

`shiki-config.js` exports `contourShikiConfig()`, the complete value for Astro's `markdown.shikiConfig` (theme, transformer, `wrap: false`, language aliases); `shiki-config.d.ts` types it as Astro's `ShikiConfig`, so `astro.config.mjs` needs no cast. The site imports only this file from the folder.

`contour-code.js` is a Shiki transformer that wraps every block in the Contour CodeBlock markup: a title strip with the file name (from `title="…"` on the fence), the language and a Copy button, and line numbers on blocks of 10 lines or more (`lines` / `nolines` on the fence to override).
