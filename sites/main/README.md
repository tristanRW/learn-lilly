# sites/main — learn.lilly

Interactive learning pages for school, in German. Each one belongs to a subject, a topic, one or more school years (Austrian Schulstufen) and a level. The page at `/` is a plain list of all of them, filtered by subject and school year; each row links straight to the interactive page. The old text pages under `/lernen/` are gone; their addresses redirect to the interactive pages (`public/_redirects`).

Built with Astro in Lilly, the site's design system (`packages/lilly/`, see its README). Every page loads the one stylesheet `/lilly/lilly.css`: the list, the interactive pages, the privacy policy, the legal notice, the cookie declaration, the Cookie settings dialog and the 404 page. The build output is static HTML in `sites/main/dist/`; the only client-side JavaScript on the site's own pages is the consent manager and the list's filters (`public/overview.js`). Light and dark follow the device; nothing is stored in the browser.

Paths below are relative to `sites/main/`.

## The list and its filters

Each entry is `src/content/tools/<name>.md`, frontmatter only: `title`, `description` (max 160 characters), `subject`, `topic`, `grades`, `level`, `date`; optional `tags`, `updated`, `draft`. The file name is the folder of the interactive page: the build fails if `public/interaktiv/<name>/index.html` is missing.

| Facet      | Frontmatter | In the address     | Values                                      |
| ---------- | ----------- | ------------------ | ------------------------------------------- |
| Fach       | `subject`   | `?fach=mathematik` | `SUBJECTS` in `src/lib/taxonomy.ts`         |
| Schulstufe | `grades`    | `?stufe=7`         | 1–13 (5–8 = 1.–4. Klasse), several per page |

Topic and level are shown on each row. The list sorts by subject, then the lowest school year, then title. Filters combine (AND) and keep their state in the address, so a filtered list can be linked. Without JavaScript `/` is the full list. Subjects, levels and the range of school years are fixed in `src/lib/taxonomy.ts`; topics are free text, so spell a shared topic the same way.

## Interactive pages

`public/interaktiv/<name>/` holds standalone pages, served as they are at `/interaktiv/<name>/` (the sitemap adds them by folder). They started as Claude artifacts.

- They have Lilly's frame: the bar (`learn.lilly` and "← Alle Lernseiten", both to `/`), the footer (rights holder, Datenschutz, Impressum, Cookie-Einstellungen) and the link to `/lilly/lilly.css`, the same markup as `src/components/LillyBar.astro` and `LillyFooter.astro` (keep them in step). Inside, each page keeps its own styles, in Lilly's colours, type, panels and segmented controls. A page without a dark version sets `data-theme="light"` on `<html>`.
- `index.html` keeps its styles inline; its scripts are same-origin files (`app-1.js`, `app-2.js`, … in load order). No inline `<script>`, nothing from another host: fonts fall back to the system's, three.js is the vendored copy in `public/interaktiv/vendor/` (r128, MIT licence next to it). They store nothing in the browser.
- Their CSP (`public/_headers`, `/interaktiv/*`) is the site's with one exception, `style-src 'unsafe-inline'`, because they draw with inline styles. Scripts stay same-origin only. ESLint, Prettier and `astro check` ignore the folder; `lilly-check` (`npm run check:dist`) checks it too.

### Adding an interactive page

1. Take the artifact's HTML into `public/interaktiv/<name>/index.html`. Move each inline `<script>` into a file next to it, remove links to other hosts (Google Fonts, CDNs: self-host what is needed), translate it to German with "du".
2. Add Lilly's bar, footer and stylesheet link (copy them from an existing page) and restyle its content with Lilly's tokens (`--l-…`).
3. Add `src/content/tools/<name>.md` with the facets.
4. Run the definition of done (`docs/definition-of-done.md`); `npm run check:dist` fails if the frame or the stylesheet is missing.

## Where things live

| What               | Where                                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| List entries       | `src/content/tools/<name>.md`                                                                                                 |
| Other pages        | `src/content/pages/<slug>.md`: `index` (list title and lead), `datenschutz`, `impressum`, `cookies`, `404`                    |
| Collection schemas | `src/content.config.ts`                                                                                                       |
| Page map           | `src/lib/routes.ts` — the only place that writes an internal URL                                                              |
| Subjects, levels   | `src/lib/taxonomy.ts`                                                                                                         |
| Interface words    | `src/lib/words.ts`; site name, wordmark, owner and legal links: `src/lib/site.ts`                                             |
| Layout, views      | `src/layouts/Layout.astro` (bar, `main`, footer), `src/views/OverviewView.astro`, `TextView.astro`                            |
| Components         | `src/components/`: `BaseHead`, `LillyBar`, `LillyFooter` (with the Cookie settings dialog)                                    |
| Routes             | `src/pages/[...slug].astro` (every page from the page map), `404.astro`                                                       |
| Interactive pages  | `public/interaktiv/`                                                                                                          |
| Host config        | `wrangler.jsonc`, `public/_headers`, `public/_redirects`; `npm run preview:headers -w sites/main` serves `dist/` the same way |

## Deployment

Served by a Cloudflare Worker `learn-lilly` (static assets, no adapter and no server code), production branch `prod`; settings in `docs/sites.md`. The domain is not decided: `SITE_URL` in `astro.config.mjs`, `public/robots.txt` and `SITES` in `packages/consent/src/preset/sites.ts` hold a placeholder.
