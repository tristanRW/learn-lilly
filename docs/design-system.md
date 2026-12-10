# Design system: Contour and the Astro kit

Every site in this repository looks and behaves the same because it uses the same two packages. Neither is published; both are workspace packages, shipped as source and compiled by each site's build.

| Package                    | Folder                    | What it is                                                                                                                                                                                                                                                                    |
| -------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tristanrw/contour`       | `packages/contour/`       | The Contour design system (copied from tristanrw.info, light theme recoloured for learn.lilly; additions below): tokens, `bundle.css`, `bundle.js`, the theme script, fonts, Shiki config, share images, terrain. An export, **replaced as a whole** when the design changes. |
| `@tristanrw/contour-astro` | `packages/contour-astro/` | Contour for Astro: the components and helpers every site renders identically, the shared Astro settings (`contourConfig()`), and the checks (`contour-check`, `contour-serve`). Hand-written; maintained in place.                                                            |

## Contour (`packages/contour/`)

Read its `README.md` and `handoff.md` before any UI work. It is the source of truth for colours, type, spacing, layout, components and behaviour: use its tokens, classes and `bundle.js` as they are; never restyle or approximate. If something a site needs is missing from it, add it to the design system (CSS in `components/bundle.css`, documented in the README and the component's README, shown in its preview), not to the site. A site's own CSS is only `src/styles/global.css`, which imports `@tristanrw/contour/tokens.css` and `@tristanrw/contour/components/bundle.css`.

- Each site's base head loads `components/theme-init.js` and the fonts, its base layout loads `bundle.js`.
- The Shiki config (`contourShikiConfig()`) comes in through the kit's `contourConfig()`; the share-image code (a site's `src/pages/og/`) and the terrain (the kit's `lib/terrain.ts`) import from its `assets/`.
- The kit's `src/lib/tokens.ts` is the one file that reads token values from Contour's generated `tokens.js` (theme colours, terrain inks, the fonts to preload, breakpoints). **Never write a token value in a site or in the kit**: styles use the CSS variables, code imports `@tristanrw/contour-astro/lib/tokens`.
- The entry points that may be imported are listed in Contour's README ("What the site imports") and mirrored by the `exports` map of `packages/contour/package.json`; nothing else can be imported. Import them by package name (`@tristanrw/contour/…`), never by a relative path into the folder. Keep that table, the `exports` map, the imports and this file in step when an entry point changes.
- `import.meta.glob` takes no package names, so the two folders the code globs have Vite aliases set by `contourConfig()`: `@contour-fonts` (Contour's `fonts/`) and `@contour-share` (`assets/Share/`).
- The folder is excluded from ESLint, Prettier and TypeScript.

### Replacing `packages/contour/`

The folder is replaced as a whole when the design changes (it may have been worked on in a Claude chat). Contour's README, "Working on Contour and putting it back", is the procedure. Before committing the replacement:

- **Keep `packages/contour/package.json`.** A chat export does not contain it; without it no site resolves `@tristanrw/contour`.
- `npm run check:contour` fails if an entry point, an export or a type is missing, if `tokens.css` or `tokens.js` no longer matches `tokens.json`, if a media or container query in `bundle.css` uses a width that is not a breakpoint token or a listed component width, or if something removed on purpose came back (the full WOFF2 fonts, site-side CSS such as `design-gaps.css`, a second theme script, Tailwind).
- `npm run check:dist` (after `npm run build`) fails on inline styles or scripts, on a `<main tabindex>`, and on a `ct-` class that `bundle.css` does not define — for every site.
- The behaviours that must not regress are listed in Contour's README, "Working on Contour and putting it back". Test them in the browser, not only by build.
- If an entry point changed shape, update the table in that README, the `exports` map, the import and this file in the same commit.
- Regenerate tokens with `npm run tokens` (root) after changing `tokens.json`; `npm run tokens:check` compares without writing.

A Contour change rebuilds and redeploys **every** site (build watch paths include `packages/**`).

### What learn.lilly changed in Contour

Contour came over from tristanrw.info. Changes made here, so that a later replacement keeps them:

- **Light theme recoloured** (`tokens.json`, then `npm run tokens`): cool white paper, slate ink, a deep teal accent (`#155e75`). Contrast as built: `ink` 12.8–14.9:1, `ink-muted` 6.1–7.1:1, `accent` 6.2–7.3:1, `line` 3.3–3.9:1 on the three grounds. The dark theme (Blueprint) is unchanged.
- **Filters** (`bundle.css`, `bundle.js`; `components/Filters/README.md`): rows of tag buttons above a list, wired by `bindLists()` through `data-list-filter` and `data-value`, kept in the address (`?fach=mathematik&stufe=7`). Rows match on space-separated `data-<facet>` values. `bindLists()` also sorts by `grade` (`data-grade-min`), searches `data-words`, and hides `ct-cards__cell` rows as well as `ct-post` rows.
- **Tables in Prose** (`.ct-prose table`), and a FactSheet inside an article header (`.ct-article-head .ct-facts`).
- **Share image brand** (`assets/Share/share-image.js`): `shareImage({ brand: { name, suffix, site } })`; the default is still TristanRW.

## The Astro kit (`packages/contour-astro/`)

| Export                                          | What                                                                                                                                                                                                                                                                             |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tristanrw/contour-astro/config`               | `contourConfig({ site, integrations, … })`: static output, `trailingSlash: 'always'`, Contour's Shiki config, `build.inlineStylesheets: 'never'`, no source maps, the `@contour-fonts`/`@contour-share` aliases                                                                  |
| `@tristanrw/contour-astro/components/<X>.astro` | `Button`, `DimLine`, `Dropdown`, `EmptyState`, `Field`, `Hero`, `LanguageMenu`, `NavList`, `Prose`, `Section`, `SectionHeading`, `SiteFooter`, `SiteHeader`, `Terrain`, `ThemeSwitch`, `Wordmark`; `content/LegalItem`, `content/LegalList`, `content/Quote`, `content/Sidenote` |
| `@tristanrw/contour-astro/client/<x>.js`        | Browser files a page loads as they are: `language-redirect.js` (first in the `<head>` of a bilingual site's `/`: the language picked, else the browser's)                                                                                                                        |
| `@tristanrw/contour-astro/lib/<x>`              | `tokens` (the design tokens for code), `terrain`, `format` (`isoDate`), `html` (`asBlock`), `reading-time`                                                                                                                                                                       |
| bin `contour-check`                             | `contour-check` checks Contour against the site it runs in; `contour-check --dist` checks the site's `dist/`. Each site runs both as `check:contour` and `check:dist`.                                                                                                           |
| bin `contour-serve`                             | Serves a site's `dist/` with its `_headers` the way the Worker does (`preview:headers`, Lighthouse CI).                                                                                                                                                                          |

`Wordmark`, `SiteHeader` and `SiteFooter` take the wordmark's `name` and `suffix` (default Tristan / RW; here learn / .lilly). `SiteFooter`'s links cell is either the `about` link or the `links` slot (here: the subjects). `contour-serve` understands `! Header` lines in `_headers` (Cloudflare's detach), and `contour-check --dist` skips `dist/interaktiv/` except for inline scripts (`sites/main/README.md`, "Interactive tools").

Rule for what belongs in the kit: **shared only if it must stay identical across sites and needs nothing site-specific** (no page map, no interface words, no content). Components that read a site's `routes.ts`, `i18n.ts`, `site.ts` or content collections (BaseHead, the layouts, Pager, …) stay in the site until a second site needs them; then move them into the kit with their site-specific inputs as props, in their own change. The header and footer went that way when the games site took the main site's look, and the language menu and redirect when it became bilingual too: the kit has `SiteHeader`, `SiteFooter`, `Wordmark`, `ThemeSwitch` and `NavList`, and each site's `Header`/`Footer` (or base layout) passes its own words, links and extra controls (the main site's language Dropdown, its Cookie settings).

Layouts, views and fixed pages always use the components (the kit's or the site's), never Contour's raw markup.
