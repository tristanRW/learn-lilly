# Lilly, the design system of learn.lilly

Lilly is the look of learn.lilly. It started on the interactive pages: squared paper, white panels, dark ink for what is selected, three colours for what belongs together, a legible sans for reading and a serif only for mathematics. Every page of the site uses it now: the list at `/`, the interactive pages, the privacy policy, the legal notice, the cookie declaration, the Cookie settings and the 404 page.

| File                     | What                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| `lilly.css`              | The whole system, one stylesheet: tokens, base, frame, type, components, the consent markup   |
| `integration.mjs`        | An Astro integration that serves `lilly.css` at `/lilly/lilly.css` (dev server and build)     |
| `scripts/check-dist.mjs` | `lilly-check`: checks a site's `dist/` against Lilly (the site's `check:dist`)                |
| `preview.html`           | Every component on one page, in light and dark. Open it in a browser straight from the folder |

## Using it

```js
// astro.config.mjs
import lilly from '@tristanrw/lilly/integration';
integrations: [consent({ registry }), lilly(), …];
```

Every page links the one stylesheet, `<link rel="stylesheet" href="/lilly/lilly.css">`: the Astro pages through `src/components/BaseHead.astro`, the interactive pages (plain HTML in `public/interaktiv/`) in their `<head>`. It is a same-origin file, so the CSP needs nothing new. There is no other CSS on the Astro pages; an interactive page keeps its own inline styles for its own content (its CSP block in `public/_headers` allows them) and takes the frame and the tokens from Lilly.

Names: every class starts with `lilly-`, every custom property with `--l-`, so an interactive page's own names (`--ink`, `.panel`) cannot collide. Write new styles with the tokens, never with colour values.

## Tokens (`--l-…`)

Light and dark follow the system setting (`prefers-color-scheme`). `data-theme="light"` or `"dark"` on `<html>` fixes one; a page whose drawings have no dark version (Atombau) sets `data-theme="light"`. There is no theme switch, so nothing is stored.

| Token                                                  | Use                                                                                                                                                             |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--l-page`, `--l-grid`                                 | The squared paper behind everything, and its 20px lines                                                                                                         |
| `--l-paper`, `--l-paper-2`                             | Panels, list rows, the dialog; wells and hover inside them                                                                                                      |
| `--l-ink`, `--l-ink-2`, `--l-ink-3`                    | Text; secondary text; hints and arrows. `--l-ink` also fills what is selected (with `--l-on-ink` on it)                                                         |
| `--l-line`                                             | Borders                                                                                                                                                         |
| `--l-a`, `--l-b`, `--l-c` (`-text`, `-wash`)           | The three colours (orange, teal, indigo): strokes, text on paper, light fills. A Kathete is `a`, the other `b`, the Hypotenuse `c`                              |
| `--l-err`, `--l-err-wash`                              | A wrong input                                                                                                                                                   |
| `--l-focus`                                            | The focus ring (2px, offset 2px)                                                                                                                                |
| `--l-shadow`                                           | Panels and list rows                                                                                                                                            |
| `--l-f-body`, `--l-f-head`, `--l-f-math`, `--l-f-mono` | Reading, headings, mathematics (`<var>`, `.lilly-math`), numbers in tables. The first-named faces are used where installed; nothing is loaded from another host |
| `--l-t-title` … `--l-t-eyebrow`                        | Type sizes                                                                                                                                                      |
| `--l-s-1` … `--l-s-8`                                  | Space: 4, 8, 12, 16, 20, 28, 40, 64px                                                                                                                           |
| `--l-r-panel`, `--l-r-control`, `--l-r-pill`           | Corner radii                                                                                                                                                    |
| `--l-w-page`, `--l-w-text`                             | Page width; width of running text                                                                                                                               |

## The frame

Every page has the same frame. `body.lilly` sets the paper and the type (an interactive page leaves its `<body>` as it is and still gets the frame's look).

```html
<body class="lilly">
  <a class="lilly-skip" href="#main">Zum Inhalt springen</a>
  <header class="lilly-bar">
    <a class="lilly-bar__brand" href="/" aria-label="learn.lilly, alle Lernseiten"
      >learn<span>.lilly</span></a
    >
    <a class="lilly-bar__back" href="/">← Alle Lernseiten</a>
    <!-- every page but the list -->
  </header>
  <main id="main" class="lilly-wrap">…</main>
  <!-- lilly-wrap--text for running text -->
  <footer class="lilly-foot">
    <span class="lilly-foot__owner">© 2026 Elisabeth Allmer</span>
    <a href="/datenschutz/">Datenschutz</a><a href="/impressum/">Impressum</a>
    <a href="/cookies/" data-cookie-settings>Cookie-Einstellungen</a>
  </footer>
</body>
```

## Type

- `.lilly-head`: a page's title block. In it `.lilly-eyebrow` (subject · topic, small capitals), `h1` (or `.lilly-title`), `.lilly-lead` (one or two sentences), `.lilly-meta` (a date).
- `.lilly-prose`: running text from Markdown on one white sheet (`h2`, `h3`, lists, tables, links).
- `.lilly-legal`: facts as label and value (`<dl>`), in the legal pages. The consent package's `.ct-legal` looks the same.

## Components

| Class                                                                                    | What                                                                                      |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `.lilly-panel`                                                                           | A white sheet for a group of controls or a block of content; its `h2`/`h3` is the heading |
| `.lilly-merke` with `.lilly-merke__tag`                                                  | The one thing to remember, framed in ink with a label tab ("Merke")                       |
| `.lilly-btn` (`--primary`, `--small`)                                                    | A link or button. `--primary` is the one main action of a view                            |
| `.lilly-seg`                                                                             | One choice from a few: `<button aria-pressed>` (or `aria-selected` in a tab list) inside  |
| `.lilly-tag` (`--a`, `--b`, `--c`)                                                       | A short fact as a pill                                                                    |
| `.lilly-filters`, `.lilly-filter`, `.lilly-filter__label`                                | One labelled `.lilly-seg` per facet, above a list                                         |
| `.lilly-count`                                                                           | "4 Lernseiten" above the list                                                             |
| `.lilly-list`, `.lilly-item` (`__body`, `__meta`, `__title`, `__desc`, `__tags`, `__go`) | One row per page, the whole row a link                                                    |
| `.lilly-empty`                                                                           | When nothing matches                                                                      |

The list's filters are wired by the site (`sites/main/public/overview.js`): `data-lilly-filters`, `data-lilly-filter="<facet>"` on each `.lilly-seg`, `data-value` on its buttons, `data-<facet>` on each row, `data-lilly-count`, `data-lilly-empty`, `data-lilly-reset`.

## Cookie consent

`@tristanrw/consent` renders its own markup (`ct-consent`, `ct-dialog…`, `ct-switch…`, `ct-btn`, `ct-legal`, `ct-embed`). Section 6 of `lilly.css` styles it under `.lilly`, so the Cookie settings, the banner and the cookie declaration look like the rest. All consent buttons have the same weight. While learn.lilly has only necessary services the banner never shows, but it is styled for the day it does.

## Checks

`lilly-check` (the site's `npm run check:dist`, after the build) fails when a page in `dist/`, interactive pages included:

- does not load `/lilly/lilly.css`, or `dist/lilly/lilly.css` is not the current file;
- has no `.lilly-bar` or no `.lilly-foot`;
- uses a `lilly-` or `ct-` class that `lilly.css` does not define;
- has an inline `<script>`; an Astro page also fails on a `<style>` element, a `style` attribute or a `<main tabindex>`.

## Changing it

Change `lilly.css` here, never a copy. Add a class when a page needs something the system lacks, document it in this README and show it in `preview.html`. Check light and dark, and a narrow screen (390px).
