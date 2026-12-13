# Design system: Lilly (and what is left of Contour)

learn.lilly has its own design system, **Lilly** (`packages/lilly/`, `@tristanrw/lilly`). It was worked out from the interactive pages, where the look was first built, and every page of the site uses it: the list at `/`, the interactive pages, the privacy policy, the legal notice, the cookie declaration, the Cookie settings dialog and the 404 page. Its `README.md` is the source of truth for tokens, classes and markup; `preview.html` shows every component.

| Package                    | Folder                    | What it is                                                                                                                                                             |
| -------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tristanrw/lilly`         | `packages/lilly/`         | Lilly: `lilly.css` (tokens light and dark, frame, type, components, the consent markup), the Astro integration that serves it at `/lilly/lilly.css`, and `lilly-check` |
| `@tristanrw/contour`       | `packages/contour/`       | The skeleton's design system, copied from tristanrw.info. No page uses its look any more; `contourConfig()` still takes its Shiki config                               |
| `@tristanrw/contour-astro` | `packages/contour-astro/` | `contourConfig()` (static output, trailing slash, CSS as files) and `contour-serve` (serves `dist/` with the real headers)                                             |

## Lilly (`packages/lilly/`)

- One stylesheet, one address: `lilly()` in the site's integrations serves `packages/lilly/lilly.css` at `/lilly/lilly.css` (dev server and build). The Astro pages link it in `BaseHead`, the interactive pages in their own `<head>`. Never copy the file into a site.
- Classes start with `lilly-`, custom properties with `--l-`. Never write a colour value in a page; use the tokens. A class a page needs and Lilly lacks goes into `lilly.css`, its README and `preview.html`, in the same change.
- Light and dark follow the device (`prefers-color-scheme`); `data-theme` on `<html>` fixes one. There is no theme switch, so the site stores nothing.
- The consent package renders its own `ct-` markup; Lilly's section 6 styles it. All consent buttons have equal weight.
- `npm run check:dist` runs `lilly-check` after the build: every page (interactive pages included) loads `/lilly/lilly.css` and has the bar and the footer, uses only `lilly-`/`ct-` classes `lilly.css` defines, and has no inline script; the Astro pages also no `<style>`, no `style=""` and no `<main tabindex>`.

The rest of this file describes Contour and the kit as they came from tristanrw.info. They stay because `contourConfig()` and `contour-serve` are still used, and because tristanrw.info may be merged back one day; none of it applies to how learn.lilly looks.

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
