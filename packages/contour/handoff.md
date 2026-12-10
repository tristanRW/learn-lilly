# Handoff

This is the brief for building tristanrw.info from the Contour design system with Claude Code. It is written for Claude Code; Tristan reviews the result.

## How the handoff works

1. **The system goes into the site's repository**, unchanged, as `packages/contour/` (the export of this design system: this README, `handoff.md`, `tokens.json`, the generated `tokens.css` and `tokens.js`, `components/`, `fonts/`, `assets/` with every icon, pattern and font file). Keeping it in the repo means every Claude Code session — local or in the cloud — reads the same version, and changes to the design show up as diffs.
2. **The repo's `CLAUDE.md` points at it:**
   > Design system: `packages/contour/`. Read its `README.md` and `handoff.md` before any UI work. It is the source of truth for colours, type, spacing, components and behaviour: use its tokens, classes and `bundle.js` as they are; never restyle or approximate. If something the site needs is missing from it, say so instead of inventing it.
3. **Claude Code builds in the order below**, one step per commit, and checks each step against the previews in `packages/contour/components/*/preview.html` (open them in a browser with `tokens.css` and `bundle.css`).
4. **When the design changes later**, the design system is updated first, exported again and the folder replaced in one commit; the site follows. README → "Working on Contour and putting it back" says what the site relies on, what must not come back and what must not regress.

## Order of work

The first build is done. The status column says where each step stands now; the "done when" column is still how to check it.

| # | step | status | done when |
| --- | --- | --- | --- |
| 1 | **Astro project** for the Cloudflare Worker that serves the static output (no adapter, the only target host), `site: 'https://tristanrw.info'`. | done | `npm run build` produces a static site. |
| 2 | **Base layout:** `tokens.css` and `components/bundle.css` imported as they are (the font files are emitted by the build; preload the faces `tokens.json` marks `preload`: the two upright ones and Literata italic), `components/theme-init.js` as a blocking script in `<head>` (a file, imported with `?url&no-inline` so Vite keeps it a file) plus the `color-scheme` meta (README → "Theme switching in Astro"), `bundle.js` with `bindThemeToggles`, `bindMenus`, `bindCodeCopy`, `bindLists`, `bindPeel` (README → "Behaviour in Astro"), `<body class="ct-site">`, the skip link and the footer wrapper. | done | The header, footer and theme switch match SiteHeader / SiteFooter / ThemeSwitch in both themes, with no flash on load or on page changes. |
| 3 | **Content:** collections and the About data file from README → "Content model"; reading time computed from the entry's text by a small helper (Astro 7's default Markdown processor is not remark, so there is no remark plugin); placeholders: the tristanrw.info project and the two notes about its design and its build. | done | Content validates; reading times appear. |
| 4 | **Pages:** landing, Projects, a project, Notes, a note, About, Impressum, privacy, 404 — each assembled from the page recipes and matching its page preview at 1440, 1024, 768 and 390px. `SelectedProjects` takes one to three slugs. | done | Side-by-side with the previews, no differences in layout, type or colour. |
| 5 | **Code highlighting:** Shiki through `contourShikiConfig()` from `assets/Code/shiki-config.js` (CodeBlock README): `markdown: { shikiConfig: contourShikiConfig() }`, nothing else; its transformer writes classes, not style attributes. | done | A TypeScript, an Astro, a titled and a diff block look like the CodeBlock preview; Copy works. |
| 6 | **Contact form:** `/api/contact` as the one server route, working without JavaScript (ContactForm README). | **struck for now**: not built, and the site has no contact form. Waiting on the email service (Still open). | Sent, invalid and failed states all reachable; spam trap works. |
| 7 | **Share images:** Satori and sharp with `assets/Share` (its README lists the steps). | done | One PNG per page; checked against the ShareImage preview. |
| 8 | **Terrain:** `assets/Patterns/terrain.ts` generates the terrain at build time (Patterns README); `terrain.py` stays the reference. | done | The hero terrain looks like the preview (same hills; the small bumps differ). |
| 9 | **RSS feed** for notes (`@astrojs/rss`), linked from the footer; sitemap. | done | Feed validates. |
| 10 | **Checks:** the peel in Chrome, Safari and Firefox, with reduced motion on, and on a touch screen; keyboard through every page; contrast spot-checks in both themes; Lighthouse (every category ≥ 0.95, in CI). | done for Lighthouse and keyboard; browser and touch checks stay with Tristan | No regressions against the previews; no console errors. |

Components in the system that the site does not use yet (no page needs them): ServiceCard, Route, FactSheet, Field, Tag (tags are stored, never shown) and ContactForm, and the viewport-only references LandingPhone and LandingTablet. Their CSS stays in `bundle.css`; build them into a page only when Tristan asks.

## Rules for the build

- Use the system's class names and markup as documented in each component README. Layout glue (spacing between sections, the page frame, where a card stretches) is in `bundle.css` as classes; if a page needs something it does not have, add it to the system, not to the site.
- No inline scripts and no `style` attributes in the site's markup: the system works under a strict Content Security Policy (README → "Content Security Policy").
- Names in the interface: **Projects** and **Notes** — never "work", "writing" or "posts". Tags are stored, never shown.
- Everything in the previews marked `data-peel-pin`, `is-focus` or `ct-preview-ground` is preview-only.
- Placeholders stay in [brackets] until Tristan supplies the text; don't invent biography, legal text or handles.
- The site has no CSS of its own and no CSS framework, and imports from this folder only through the entry points in README → "What the site imports".

## Still open (needs Tristan)

- Which email service `/api/contact` sends through (the contact form is struck until then; the footer has no Email link, since there is no address).
- The About text, the Background entries and the social handles.
- Impressum and privacy wording.
- Site icon and brand marks (the trig point is a placeholder).

## Starting prompt

> Build tristanrw.info from the design system in `packages/contour/`. Read `packages/contour/README.md` and `packages/contour/handoff.md` first, then follow the "Order of work" table one step at a time, committing after each step and checking it against the matching previews before moving on. Stop and ask me if the design system doesn't cover something the site needs, or when you reach an item under "Still open".
