# sites/main — learn.lilly

Learning pages for school, in German. Each learning page explains one topic and belongs to a subject, a topic, one or more school years (Austrian Schulstufen) and a level. The overview at `/` is a plain list of all of them, filtered by subject and school year; each row links straight to the page with the content: the interactive tool if the learning page has one, else the learning page itself. `/lernen/` redirects to `/` (`public/_redirects`).

Built with Astro on the shared design system (`@tristanrw/contour` and `@tristanrw/contour-astro`, see `docs/design-system.md`). Content is plain Markdown. The build output is static HTML/CSS in `sites/main/dist/`; the only client-side JavaScript on the site's own pages is Contour's `bundle.js` (theme switch, menu, peel), its theme script, the consent manager and the overview's filters (`public/lilly/overview.js`).

**The look of the interactive tools.** The overview and every interactive tool share one look, the one the maths tools were built with: `public/lilly/lilly.css` (colours light and dark, the header bar, the footer, the list). This is the one exception to "only Contour's classes" (`docs/rules.md`): the overview uses `ListLayout` (`lilly-` classes) instead of Contour's page frame, and loads Contour only for the cookie dialog and banner. Learning pages, the legal pages and the cookie declaration stay Contour pages.

Paths below are relative to `sites/main/`.

## Adding a learning page

1. Copy `src/content/_templates/lessons.md` to `src/content/lessons/<kebab-name>.md`. The file name is the URL: `/lernen/<kebab-name>/`.
2. Fill in the frontmatter: `title`, `description` (max 160 characters), `subject`, `topic`, `grades`, `level`, `date`; optional `interactive`, `related`, `tags`, `updated`, `draft`. The template explains each field.
3. Write the text below the frontmatter. Sections start at `##`. A "Merke" box is written as Contour's Inset (the template shows how).
4. Run `npm run check` and `npm run build` (at the root).

Subjects, levels and the range of school years are fixed in `src/lib/taxonomy.ts`; add a subject there first. Topics are free text: learning pages with the same `topic` are grouped in the filter, so spell it the same way.

## Grouping and filters

| Facet      | Frontmatter | In the address     | Values                                      |
| ---------- | ----------- | ------------------ | ------------------------------------------- |
| Fach       | `subject`   | `?fach=mathematik` | `SUBJECTS` in `src/lib/taxonomy.ts`         |
| Schulstufe | `grades`    | `?stufe=7`         | 1–13 (5–8 = 1.–4. Klasse), several per page |

Topic and level are shown on each row and on the learning page's fact sheet. The overview sorts by subject, then the lowest school year, then title. Filters combine (AND) and keep their state in the address, so a filtered list can be linked: the fact sheet on each learning page links its subject and school years that way, and the footer links each subject. Without JavaScript `/` is the full list.

## Interactive tools

`public/interaktiv/<name>/` holds standalone pages, served as they are at `/interaktiv/<name>/` and linked from a learning page with `interactive: <name>`. They started as Claude artifacts and keep their own look; they are not Contour pages.

- `index.html` keeps its styles inline; its scripts are same-origin files (`app-1.js`, `app-2.js`, … in load order). No inline `<script>`, nothing from another host: fonts fall back to the system's, three.js is the vendored copy in `public/interaktiv/vendor/` (r128, MIT licence next to it).
- They share the header bar (`learn.lilly` and "← Alle Lernseiten", both to `/`), the footer (Datenschutz, Impressum, Cookie-Erklärung) and `/lilly/lilly.css` with the overview; `src/components/LillyBar.astro` and `LillyFooter.astro` are the overview's copies, keep them in step. Inside, each tool keeps its own styles, written to match: the colours, type, cards and segmented tabs of the maths tools.
- Their CSP (`public/_headers`, `/interaktiv/*`) is the site's with one exception, `style-src 'unsafe-inline'`, because they draw with inline styles. Scripts stay same-origin only. `contour-check --dist` skips this folder except for inline scripts; ESLint, Prettier and `astro check` ignore it.

To add one: take the artifact's HTML, move each inline `<script>` into a file next to it, remove links to other hosts (Google Fonts, CDNs: self-host what is needed), add the shared header bar, footer and stylesheet link (copy them from an existing tool), restyle it to match the others, and set `interactive:` on the learning page.

## Where things live

| What               | Where                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Learning pages     | `src/content/lessons/<name>.md(x)`; template `src/content/_templates/lessons.md`                                        |
| Other pages        | `src/content/pages/<slug>.md`: `index` (home text), `lernen` (list title), `datenschutz`, `impressum`, `cookies`, `404` |
| Collection schemas | `src/content.config.ts`                                                                                                 |
| Page map           | `src/lib/routes.ts` — the only place that writes an internal URL                                                        |
| Subjects, levels   | `src/lib/taxonomy.ts`                                                                                                   |
| Interface words    | `src/lib/words.ts`; site name, wordmark and legal links: `src/lib/site.ts`                                              |
| Layouts, views     | `src/layouts/` (`BaseLayout` → `PageLayout` / `PostLayout` / `TextPageLayout`), `src/views/`                            |
| Components         | `src/components/` (the site's own); shared ones from `@tristanrw/contour-astro/components/…`                            |
| Routes             | `src/pages/[...slug].astro` (every page from the page map), `404.astro`, `og/[...slug].png.ts` (share images)           |
| Interactive tools  | `public/interaktiv/`                                                                                                    |
| Host config        | `wrangler.jsonc`, `public/_headers`; `npm run preview:headers -w sites/main` serves `dist/` the same way                |

## Deployment

Served by a Cloudflare Worker `learn-lilly` (static assets, no adapter and no server code), production branch `prod`; settings in `docs/sites.md`. The domain is not decided: `SITE_URL` in `astro.config.mjs`, `public/robots.txt` and `SITES` in `packages/consent/src/preset/sites.ts` hold a placeholder.
