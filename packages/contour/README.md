TristanRW Contour is the design system for tristanrw.info, a personal site with a landing page, work, a blog, an About page and, later, services. It looks like a technical drawing: **Paper** by day (ink on drafting paper) and **Blueprint** by night (pale lines on cyanotype blue). Frames are ruled pen lines that run a few pixels past their corners, the only picture is a contour map of invented terrain, and everything else stays quiet. The goal is sleek and precise, not sketchy — a drawing office, not a note-taking app.

Three rules sit above everything else:

1. **One ink.** The accent (drafting-pen blue on Paper, non-photo cyan on Blueprint) marks everything you can act on: links, the primary button, the current page, the focus box. Nothing else is coloured, except the redline for errors.
2. **Lines, not boxes.** Structure comes from fine ruled lines (`line`, `line-faint`) with square corners. No rounded cards, no gradients, no glow. Depth is drawn too: hatching, not blurred shadows (the open mobile menu is the one exception).
3. **Soft but readable.** Body text sits around 9–13:1, never harsh black on white. Accessibility is a floor we keep (WCAG AA for text), not a reason to make the page ugly.

## Content fundamentals

- **Voice:** first person singular ("I build…", "I'd do this differently"), talking to one reader as "you". Calm, specific, a little dry. Say what happened, then what it means.
- **Casing:** sentence case everywhere — headings, buttons, nav, labels. No tracked all-caps labels, no eyebrows above headings.
- **Dates and times:** ISO dates (`2026-09-27`), 24-hour times (`18:30`).
- **Numbers:** digits; en dash for ranges ("2–4 weeks").
- **Buttons say what happens:** "See the projects", "Send message". No arrows appended to button text; arrows only where direction is the point (previous / next, external links).
- **Headlines are plain:** no single word picked out in italic or colour.
- **No** exclamation marks, emoji, hype words ("seamless", "passionate", "cutting-edge") or filler stats ("10+ years").

In the house voice:
- Hero: "Things I build, and notes on building them." / "I'm Tristan. I make small, sturdy software for the web and write down what I learn along the way."
- Error: "Enter an email address like name@example.com"
- Empty state: "Nothing here yet. The first note goes up when it's worth reading."

## Visual foundations

### Colour

Two themes with the same token names: **Paper** (`light`, the default) and **Blueprint** (`dark`), set with `data-theme` on `<html>`. Five roles, fourteen tokens:

| role | tokens | use |
| --- | --- | --- |
| Grounds | `paper`, `paper-raised`, `paper-sunken` | Page; cards, inputs and the open menu; code and the footer title block. |
| Text | `ink`, `ink-muted` | `ink` for anything to be read; `ink-muted` for dates, captions and help text. |
| Lines | `line`, `line-faint`, `contour`, `contour-index` | `line` draws frames around things you interact with or that stand alone (cards, fields, buttons, the hero sheet). `line-faint` draws construction lines: row dividers, dimension lines, cell rules. `contour*` are only for the terrain. |
| Accent | `accent`, `accent-strong`, `on-accent`, `accent-wash` | Links, the primary button, current nav item, focus box; hover; text on an accent fill; selection and highlights. |
| Error | `error` | Form errors and the Warning inset. Always with words that say what to fix. |

Contrast as built (WCAG 2):

| pair | Paper | Blueprint |
| --- | --- | --- |
| `ink` on the three grounds | 11.3–13.2 | 9.0–12.2 |
| `ink-muted` on the three grounds | 5.1–5.9 | 5.4–7.3 |
| `accent` as text, worst ground | 6.1 | 6.3 |
| `on-accent` on `accent` | 7.1 | 7.5 |
| `error` as text, worst ground | 5.5 | 5.3 |
| `line` (frames), worst ground | 3.4 | 3.8 |

Because there is only one accent plus a redline, nothing depends on telling hues apart: links are also underlined, errors also say what is wrong, and the accent and redline stay distinct under simulated protanopia, deuteranopia and tritanopia (ΔE ≥ 12). No symbols or glyphs are needed on top.

### Type

Two families: Literata for what matters, Atkinson Hyperlegible Next for everything you read through.

- **Literata** (`--font-serif`): `display` (the landing headline only), `title` (h1), `heading` (h2), `subheading` (card, post and h3 titles), `lede`, `quote`. Light weights (320–400) at large sizes so the letters feel drawn with a fine pen; Literata's optical-size axis tightens them automatically (`font-optical-sizing: auto`). Small italic Literata is used for annotations: sheet notes, the "Note" and "Warning" labels, "Planned", figure numbers.
- **Atkinson Hyperlegible Next** (`--font-sans`): `body` 18/29 for all running text including blog articles, `body-sm` for card text and deks, `ui` (semibold) for buttons, nav and form labels, `small` for dates, captions and fine print.
- **Code** (`--font-code`): the system monospace, for code only. Highlighting uses four roles within the palette (keywords `accent`, values bold `ink`, comments italic `ink-muted`, punctuation `ink-muted`) through the Shiki theme in `assets/Code/` (wired by `contourShikiConfig()`); see CodeBlock.

Do: sentence case, `text-wrap: balance` on headings, tabular figures for dates. Don't: set labels in capitals, use more than one `display` per site, or go below 14px.

The fonts are free (SIL Open Font License) and ship with this system: `fonts/` holds the four web fonts the site and previews use (variable WOFF2; Literata is narrowed to the weights 300–500 and optical sizes 14–72 the design uses, about 110 KB each instead of 190 KB, which is what keeps the pages above the Lighthouse performance bar), and the **Fonts** asset group holds the original variable TTF files (the masters), both licences and `make-web-fonts.sh`, which makes the four web fonts in `fonts/`. The `@font-face` rules are in `tokens.css`. On an Astro site, import `tokens.css` (Vite emits the font files with hashed names and long-lived caching) and preload the faces `tokens.json` marks `preload: true` (the upright Literata and Atkinson Hyperlegible Next, and Literata italic, which the hero's sheet note sets above the fold: without its preload the browser finds it only after the stylesheet and the first paint, and the pages score lower); `tokens.js` lists them as `FONTS`, so the site names no font file itself.

### Layout and breakpoints

The site is designed for four situations, with three breakpoints, the `bp-*` tokens (repeated as literals in the stylesheet because media queries can't read custom properties; `check:contour` fails on any width in a media or container query that is neither a `bp-*` value, one pixel below one, nor a listed component width; code gets them as `BREAKPOINTS` from `tokens.js`):

| | width | gutter | hero | cards | article |
| --- | --- | --- | --- | --- | --- |
| Phone, portrait | < 600px | `gutter-phone` 20px | terrain band on top, text below | 1 column | notes inline |
| Tablet, portrait | 600–899px | `gutter-tablet` 32px | terrain band on top, text below | 2 columns; where stretching is on, an odd last card spans both | notes inline |
| Tablet, landscape | 900–1199px | `gutter-tablet` 32px | text left, terrain right | 3 columns | notes in the margin |
| Desktop | ≥ 1200px | `gutter-desktop` 48px | text left, terrain right | 3 columns | notes in the margin |

- Content never exceeds `page-max` (1200px); running text never exceeds `measure` (66ch).
- Page structure uses `.ct-page` (gutters) and `.ct-section` (48 / 64 / 96px vertical rhythm). Where a section sits is a modifier, not a custom style: `ct-section--top` (the first one under the header, 56px), `ct-section--flush-top` (it continues the one above), `ct-section--flush-bottom` (the footer's own top padding is the space after it; used on Projects, Notes, About and the text pages so that the short ones fit one screen), `ct-page--hero` (the landing sheet starts 24px under the header) and `ct-page--solo` (a page that is only a sheet, the 404, also ends 24px above the footer).
- `<body class="ct-site">` is the page frame: a column at least as tall as the window with `<main>` filling it, so the footer sits at the bottom of a short page. The footer is wrapped in `.ct-footer-wrap`, the container its own layout rules respond to (like `.ct-header-wrap` for the header). Put a **skip link** first in `<body>`: `<a class="ct-skip" href="#main">Skip to content</a>`, visible only while focused; `<main id="main">` needs no `tabindex`.
- The scrollbar is hidden (`scrollbar-width: none`); the page still scrolls with wheel, trackpad, touch and keyboard.
- Components that can sit anywhere (hero, header, post list, route, footer, article) switch layout with container queries, so they also work in a sidebar or a narrow column.
- Touch targets are at least 44px; the theme toggle is 32px, above the 24px minimum.

### Lines, corners and depth

- **Drafted frames:** `.ct-framed` draws four ruled lines that overshoot each corner by up to `overshoot` (5px) — a little unevenly, as if laid down with a ruler. Bigger things use a longer overshoot (hero sheet 9px, title block 8px), small things a shorter one (tags 3px).
- **Dashed frame:** `.ct-framed--dashed` for something planned or provisional.
- **Dimension line:** `.ct-dimline` — a faint line with architectural tick marks at both ends; the divider under section headings, article headers and between blocks of prose.
- **Strokes:** `stroke-fine` (1px) for everything; `stroke-bold` (1.5px) for index contours, the current nav underline, focus and errors.
- **Corners:** square (`radius-none`) everywhere. Only timeline pins are round.
- **Depth is drawn:** a project card, a primary button and a secondary button are each a ruled frame on the page with a sheet inside. As the mouse comes near, the sheet peels up toward it, the frame stays where it was, and 45° hatching in `line` marks the shadow under the lifted part, falling outward and a little more down than sideways. Cards curl gently (45°, reaching 25 % into the card); buttons lift more steeply (60°, also 25 %), and pressing a button presses its sheet flat and shades it, as if the paper were pressed in (the button never moves). See ProjectCard and Button for the tuned values. At rest cards lie flat. The only soft shadow, `shadow-float`, is for the open mobile menu, the one thing that really floats.
- **Reading time** is the edge of a drafting scale (ReadingTime): one tick per minute and nothing else, in groups of five that open with a full-height tick, stopping at 30 minutes with a break mark.
- **Preview-only states:** the class `is-focus` (keyboard focus on buttons, fields, cards and post rows) and the attribute `data-peel-pin` (a peeled or flat card) pin a state on so the previews can show it. Never use them on the site.

### Paper grain

The page background (the base layer, `body`) carries a faint newsprint grain, the same on both themes: two seamless transparent tiles laid over each other, `assets/Textures/paper-a.png` (89 × 89 px) and `paper-b.png` (71 × 71 px, both prime), used 1:1 through the last block of `bundle.css`, so the grain only repeats every 6319 px and looks irregular. Their ink is a mid-tone warm grey that darkens Paper and lightens Blueprint; the paper colour still comes from the tokens. Raised surfaces (cards, panels, dialog, consent bar) stay flat, so they read as clean sheets on the grain. The tiles load lazily: a background image is fetched after first paint and never blocks rendering, so the page shows plain paper first and the grain fades in; the kit's `contourConfig()` keeps them from being inlined into the CSS (`assetsInlineLimit`), which would put them back in the render-blocking stylesheet. The grain is painted on `body` itself, not handed on to the viewport (`html` carries the plain paper colour), so it scrolls with the page and the content reads as written on it. Never scale a tile. `assets/Textures/make-paper.py` regenerates both (Python 3, NumPy, Pillow).

### Terrain

The one image: generated contour lines of invented terrain, in `contour` with every fifth line in `contour-index` — blue pencil on Paper, pale lines on Blueprint. It fills the right of the hero sheet on wide screens and becomes a band across the top on tablets and phones; small crops of it stand in as card plates until there are real screenshots. It never sits behind body text, and nothing is drawn on it. All terrains come from `assets/Patterns/terrain.py`; `assets/Patterns/terrain.ts` is a TypeScript port of it for the build of a JavaScript site (same steps and presets, its own random numbers, so only the small bumps differ); the Patterns README explains how both work and lists the settings for each existing terrain.

### Motion

Only in answer to the reader: 150–200ms fades of colour and frame, and the peel of cards and buttons, which follows the mouse on a stiff spring (card stock, no wobble). Changing pages keeps the old page on screen until the new one can be painted (`@view-transition { navigation: auto }`, no JavaScript; browsers without it just navigate) instead of showing a blank frame in between. No entrance animations, no parallax; the one flourish is a word game's win (the word is stamped into its tiles, WordGame). Under `prefers-reduced-motion` fades become instant, the page change has no cross-fade and nothing peels; card frames darken to `ink` on hover instead, and buttons keep their usual hover.

### States

- **Hover** only on devices whose pointer hovers (`@media (hover: hover)`): on a touch screen a tapped button would otherwise keep its hover look until something else is tapped. There, buttons, keys, the theme switch, the dropdown button and switches show the same frame only while pressed (`:active`).
- **Hover:** links thicken their underline and darken or brighten to `accent-strong`; the primary button's sheet turns `accent-strong`; secondary buttons draw their frame in `ink`; project cards and primary and secondary buttons peel up toward the mouse, starting 20px before it reaches them; post rows fill `accent-wash`.
- **Focus:** a drafted box in `accent` at 1.5px, 6px outside the element (`.ct-focusable`). Cards, fields and post rows draw their own frame in `accent` instead. Anything else gets a plain 1.5px accent outline. Never removed.
- **Scrollbars:** the page shows none. A scroll area inside a component (the Cookie settings dialog's body, the consent banner's text) carries `.ct-scroll`: a thin, square scrollbar in `line` on a clear track, `ink-muted` while the pointer or focus is inside, its gutter kept so nothing shifts. The class also sets `overflow-y: auto` and `overscroll-behavior: contain`; the component sets the height.
- **Error:** the field's frame turns `error` at 1.5px and a message below says how to fix it.
- **Disabled:** 50% opacity plus words that explain ("Sending…").

### Imagery

Photos and screenshots go in a Plate: a drafted frame, a narrow `paper-raised` mat, and a caption that starts with an italic "Fig. n". Natural colour, no filters.

## Iconography

A handful of line icons in the **Icons** group (24px grid, 1.5px stroke, round caps): arrows for previous / next, the external-link arrow, menu and close, sun and moon for the theme toggle, RSS and mail for the footer, and the trig point from the wordmark. Inline them as SVG with `stroke="currentColor"` so they follow the text colour. No emoji, no status glyphs, no decorative symbols; brand logos, if ever needed, come from the brand.

## Theme switching in Astro

Astro's static (SSG) output is plain HTML, so the theme has to be chosen in the browser. `components/theme-init.js` does it: it sets `data-theme` on `<html>` from the saved choice, else from the system setting, and adds `class="js"` so that CSS can reserve the room of what only JavaScript shows (the Notes search bar). Load it as a **separate, blocking script in `<head>`**, and tell the browser what the canvas is until the stylesheet applies:

```astro
---
import themeInit from '@tristanrw/contour/components/theme-init.js?url&no-inline';   // a hashed file; plain ?url would inline it as a data: URL (blocked by the CSP)
---
<script is:inline src={themeInit}></script>
<meta name="color-scheme" content="light dark" />
```

- **Why a file and not an inline script:** a Content Security Policy of `script-src 'self'` allows no inline scripts (see *Content Security Policy*). `is:inline` only tells Astro to leave the tag alone.
- **Why in `<head>` and not at the end of `<body>`:** the first paint can overtake a script in the body, and a reader of the Blueprint theme then gets a flash of Paper (and the same on every page change). A blocking script in the head always runs first.
- **Why the `color-scheme` meta:** until `bundle.css` is applied the canvas would be plain white; with it the canvas follows the system theme.

The toggle button (ThemeSwitch) flips `data-theme`, saves the choice for the visit in `sessionStorage` (and for later visits in `localStorage`, but only while `<html>` carries `data-theme-remember`, which the site sets when it may store the choice that long, e.g. after consent), and updates its `aria-label` to name the theme it will switch to. `components/bundle.js` contains this behaviour as plain JavaScript (`window.Contour.toggleTheme()`, `bindThemeToggles()`); it needs no framework. Without JavaScript the site stays in Paper, fully usable. Changing pages needs no `<ClientRouter />`: the view transition (see *Motion*) is CSS.

## Behaviour in Astro

The rest of `bundle.js` (theme toggle, mobile menu, code-block Copy, notes search and sort, peel) is one ordinary script with no dependencies. Load it from the base layout; Astro bundles it and runs it once per page:

```astro
<script>
  import '@tristanrw/contour/components/bundle.js';
  const { bindThemeToggles, bindMenus, bindCodeCopy, bindLists, bindPeel } = window.Contour;
  bindThemeToggles();
  bindMenus();
  bindCodeCopy();   // Copy buttons in code blocks
  bindLists();      // search and sort on the Notes page
  bindPeel();       // cards and buttons, tuned defaults; pass options only to experiment
</script>
```
**Language.** The words `bundle.js` puts on the page itself (the theme toggle's `aria-label`, the code Copy button, the "3 of 5 notes" count) follow `<html lang>`: German for `de`, English for anything else. The nouns of the count come from `data-noun-one` / `data-noun-many` on the list root. Server-rendered text (the toggle's initial `aria-label`, the Copy button's markup) is the page's own to translate; the script replaces the Copy label when it binds.

`bindPeel()` can be called again at any time; elements it already knows are skipped. Without JavaScript, cards and buttons simply stay flat. The peel draws copies of a sheet at the size it has when the peel starts; a size change while it is lifted (a late font, text zoom, a reflowing grid) is noticed and the copies are drawn again.

## Content Security Policy

The system works under `default-src 'self'; script-src 'self'; style-src 'self'` with no `'unsafe-inline'`:

| Part | How it is handled |
| --- | --- |
| Theme script | `components/theme-init.js`, an external blocking script in `<head>` (above). |
| Behaviour | `components/bundle.js`, a same-origin script. It sets styles through the CSSOM (`element.style…`), which a CSP allows. |
| Stylesheets | `tokens.css` and `bundle.css` as files; keep the build from inlining them (`build.inlineStylesheets: 'never'` in Astro). |
| Fonts | Same-origin WOFF2 files (`font-src 'self'`). |
| Reading time | `data-n="12"` on `.ct-readtime__rule` instead of `style="--n:12"` (`bundle.css` has a rule for 1–30). |
| Code colours | Shiki writes `style="color:var(--code-keyword)"`; `contour-code.js` (added by `contourShikiConfig()`) turns these into classes (`ct-tok-keyword` …, defined in `bundle.css`), so no `style-src-attr` exception is needed. |
| Images | Share images are PNG files made at build time; the terrain is inline SVG with classes, not style attributes. |
| Previews | A few preview pages use inline `style` for their own layout; that is preview-only. |

## Page recipes

The site has two kinds of entry, and these are their only names: **projects** (reports of work; nav "Projects", `/projects/…`) and **notes** (blog posts; nav "Notes", `/notes/…`). Never "work", "writing" or "posts" in the interface.

- **Landing:** SiteHeader → Hero → "Selected projects" (SectionHeading + the ProjectCards named in the landing page: `<SelectedProjects slugs={…} />`, one to three slugs, in that order; on the site they come from the home page's frontmatter, `featured`; one card keeps one column's width, as it would among three) → "Recent notes" (SectionHeading + PostList of the four newest) → SiteFooter. See LandingPage, and LandingTablet and LandingPhone for 768px and 390px.
- **Projects:** page title + lede → every ProjectCard in the grid (`ct-cards ct-cards--stretch`), ongoing first, then newest. A single project spans the grid. See ProjectsPage.
- **Project:** ArticleHeader (years instead of a date; links to the live site or source if any) → Prose with Plates → SiteFooter.
- **Notes:** page title + lede → search-and-sort bar → PostList of every note, newest first. See NotesPage.
- **Note:** ArticleHeader → Prose (sidenotes, Insets, Plates, CodeBlocks) → dimension line → Pager → SiteFooter. See ArticlePage.
- **About:** page title + lede → Prose → "Background" (Schedule: focus areas, education, occupations) → "Contact" (ContactForm with Elsewhere) → SiteFooter. No portrait and no timeline. See AboutPage.
- **Services (later):** page title + lede → ServiceCards (planned ones dashed) → Route "How a project runs" → a contact form of Fields. Leave Services out of the nav until at least one service is bookable.
- **Footer on every page:** the title block with the wordmark (a site other than tristanrw.info names itself before it, e.g. "legames TristanRW"), the revision date and, under Elsewhere, the link to the Elsewhere section of the About page on tristanrw.info, then the fine print with the legal links (privacy, Impressum, and the Cookie settings as a small button, see SiteFooter and CookieSettings). While a service that needs consent has no decision, a ConsentBanner sits at the foot of the viewport (with JavaScript only; a site with nothing optional has none). External embeds that need consent wait behind a ConsentEmbed placeholder. All three are rendered by `@tristanrw/consent`. On a site in several languages the language dropdown (a Dropdown, see its README) sits in the header, right of the theme toggle (see SiteHeader).
- **Word games (legames.tristanrw.info):** page title + lede → dimension line → WordGame (letter grid, status line, keyboard; the results tally and bars once a game ends). The overview is a Hero and a grid of ProjectCards, one per game.
- **Plain pages (Impressum, privacy):** TextPage. **404:** NotFoundPage. **Empty lists and searches:** EmptyState. **Link previews:** one ShareImage per page (Satori, see `assets/Share`).
- **Tags** are stored with every note and project but shown nowhere for now.

## Content model

Placeholders in this system: one project (tristanrw.info) and two notes about its design and its technical build. Suggested Astro content collections (`src/content.config.ts`):

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const base = {
  title: z.string(),
  description: z.string().max(160),        // the one line under the title; also the meta description
  tags: z.array(z.string()).default([]),    // internal for now: not displayed
  draft: z.boolean().default(false),        // kept out of the build
};

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    ...base,
    date: z.coerce.date(),                  // published
    updated: z.coerce.date().optional(),    // shown as "Revised 2026-10-02" in the header
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) => z.object({
    ...base,
    date: z.coerce.date(),                  // started
    ended: z.coerce.date().optional(),      // none = ongoing: the card reads "2026 – ongoing"
    url: z.string().url().optional(),       // the live thing, if there is one
    source: z.string().url().optional(),    // repository, if public
    plate: image().optional(),              // card image; without one, a terrain crop
  }),
});

export const collections = { notes, projects };
```
- **Reading time** is not stored: compute it at build time from the word count of the entry's text (words ÷ 220, rounded up; code blocks, raw HTML and link addresses are not read), for notes and projects alike. Astro 7's default Markdown processor is not remark, so a small helper on the entry body does it.
- Notes and projects share `title`, `description`, `tags`, `draft` and a date; projects add only what a card or project page actually shows.
- **Which projects the landing page shows** is not stored on the projects: the landing page passes one to three slugs to its SelectedProjects section (`<SelectedProjects slugs={…} />`), shown in that order. The site keeps them with the landing page's text, as `featured: [tristanrw-info]` in the frontmatter of `src/content/pages/<lang>/index.md`. More than three, or a slug that doesn't exist, fails the build with a message saying which.
- **About** content lives in a data file, e.g. `src/content/about.yaml`, validated like the collections (the site keeps one per language, `src/content/about/about_<lang>.yaml`, and uses the page's `description` as the lede):

```ts
const about = z.object({
  lede: z.string(),
  focus: z.array(z.object({ what: z.string(), details: z.string() })),
  education: z.array(z.object({ what: z.string(), where: z.string(), from: z.number(), to: z.number().optional() })),
  occupation: z.array(z.object({ what: z.string(), where: z.string(), from: z.number(), to: z.number().optional() })), // no `to` = "now"
  elsewhere: z.array(z.object({ name: z.string(), handle: z.string(), url: z.string().url() })),
});
// the paragraphs of the About page are Markdown (src/content/about.md)
```
- Slugs come from file names (`src/content/notes/building-tristanrw-info.md` → `/notes/building-tristanrw-info`). Keep them once published.

## Working on Contour and putting it back

The tristanrw.info repository holds this folder as `packages/contour/`, the workspace package `@tristanrw/contour` that every site of the repository depends on, and replaces it as a whole when the design changes. Work on the folder in a Claude chat, or anywhere else, then put it back in one piece, **keeping the repository's `package.json`** in it (the package's name and `exports` map; a chat export does not contain it). This section is what keeps the two compatible. Read it before changing anything that is not a colour, a size or some text.

### What the site imports

The sites use this folder only through the entry points below, imported by package name (`@tristanrw/contour/<entry point>`); `package.json`'s `exports` lists exactly these files, so nothing else can be imported. Most imports sit in the shared Astro kit `@tristanrw/contour-astro` (`packages/contour-astro/`), the rest in each site (`sites/<name>/`). They are a contract: keep these files, their names and their exports, and change what is behind them. If an entry point has to change shape, change this table, `package.json`'s `exports`, the import and `docs/design-system.md` in the same commit.

| Entry point | Used for | Imported by |
| --- | --- | --- |
| `tokens.css`, `components/bundle.css` | All styling | each site's `src/styles/global.css` (`@import`), nothing else |
| `components/theme-init.js` | Blocking theme script | the site's `BaseHead.astro`, `?url&no-inline` so Vite does not turn it into a `data:` URL (the CSP blocks those) |
| `components/bundle.js` | Behaviour (`bindThemeToggles` …) | the site's `BaseLayout.astro` |
| `components/index.d.ts` | Types of `window.Contour` (what `bundle.js` exports) | the site's `src/env.d.ts` (`@tristanrw/contour/components/index`) |
| `tokens.js` (+ `tokens.d.ts`) | The tokens as values for code, generated from `tokens.json`: `COLORS`, `FONTS` (with the `preload` faces), `BREAKPOINTS` | the kit's `src/lib/tokens.ts`, the only file that reads it (theme-color, terrain inks, font preloads); `share-image.js` builds its `THEMES` from it |
| `fonts/*.woff2` | Web fonts | the kit's `src/lib/tokens.ts` (`import.meta.glob('@contour-fonts/*.woff2')`, `?url`; the alias is set by `contourConfig()`) for the faces `FONTS` marks `preload`; the `@font-face` rules are in `tokens.css` |
| `assets/Code/shiki-config.js` (+ `.d.ts`) | `contourShikiConfig()`: theme, transformer, `wrap`, aliases | the kit's `src/config.mjs` (`contourConfig()`, used by every site's `astro.config.mjs`): `markdown: { shikiConfig: contourShikiConfig() }` |
| `assets/Share/share-image.js` (+ `.d.ts`) and its TTFs | Share images | the site's `src/pages/og/[...slug].png.ts` (TTFs through the alias `@contour-share`) |
| `assets/Patterns/terrain.ts` | Terrain SVG at build time | the kit's `src/lib/terrain.ts` (re-export) |

Imports of other files in this folder (the theme JSON, the transformer) are a bug in the kit or a site: they belong behind an entry point. Everything else here (previews, READMEs, masters, icons, `tokens.json`, `terrain.py`, the scripts) is documentation and source material that the site never loads.

Generated files have a source. Change the source and run the generator; never edit the output:

| Output | Source | Generator |
| --- | --- | --- |
| `tokens.css`, `tokens.js`, `tokens.d.ts` | `tokens.json` | `npm run tokens` at the repository root, or `node assets/Tokens/make-tokens.mjs` here (`npm run tokens:check` / `--check` compares without writing) |
| `fonts/*-latin.woff2` | the masters in `assets/Fonts/` | `assets/Fonts/make-web-fonts.sh` (needs `pip install fonttools brotli`) |
| `bundle.css`'s `.ct-tok-*` rules, `index.d.ts`, `*.d.ts` | `bundle.js`, `contour-code.js`, `share-image.js` | by hand: keep them in step with the code they describe |

### Gone, and must not come back

These existed once and were removed on purpose. If a folder you are about to put back contains one of them, take it out again (`npm run check:contour` at the repository root fails when one is present).

| Removed | Why |
| --- | --- |
| Full, unsubsetted `*-Variable.woff2` in `assets/Fonts/` | The site never used them; the narrowed files in `fonts/` are the ones that keep the pages above the Lighthouse performance bar. |
| Any file of site-side CSS (`design-gaps.css`, `contour-tokens.css`, Tailwind, utilities) | Everything the site needs is a class in `bundle.css`. The site has no CSS of its own beyond importing it. |
| A copy of the theme script anywhere but `components/theme-init.js` | One script, loaded as a file in `<head>`. |
| `style="…"` attributes, inline `<script>`, `<style>` blocks, `data:` URLs for scripts, a `style-src-attr` exception | The CSP (below) allows none of them. Previews may use inline `style` for their own layout; the components may not. |
| Setup steps that say "copy this file into `src/`" | The site imports from this folder directly, through the entry points. |

### Behaviour that must not regress

Each of these was a bug on the site once. They are documented where they live; this is the checklist to test a changed folder against (open the previews and, if you can, the site).

- **No flash.** `theme-init.js` is a blocking external script in `<head>` and also sets `class="js"` on `<html>`; the page declares `<meta name="color-scheme" content="light dark">` and `@view-transition { navigation: auto }` keeps the old page on screen while the next loads.
- **No layout shift on Notes.** `.js .ct-listbar[hidden]` reserves the room of the search bar (visible: hidden) until `bindLists()` shows it.
- **Cards never reflow on hover.** Cards sit in `.ct-cards__cell` (`display: contents`); a card is stretched to its row only with the opt-in `.ct-cards--stretch` (descendant selectors; the lone card and the odd last card on a tablet), and the plate fills its height. The peel guards itself with a `ResizeObserver`, so a resize or a late font does not leave stale strips.
- **Peel.** Curl reach 0.25 for cards and buttons; strips with a flat copy and the hatched shadow; mouse and pen only, and nothing under reduced motion (see ProjectCard, Button).
- **Page frame.** `<body class="ct-site">` is a column at least `100dvh` tall, the footer sits in `.ct-footer-wrap`, the scrollbar is hidden, and the short pages (Projects, Notes, About, the text pages) fit one screen (section modifiers `--top`, `--flush-top`, `--flush-bottom`).
- **No sticky hover on touch.** Every `:hover` rule sits in `@media (hover: hover)`; a tapped button, key or switch shows its frame only while pressed (`:active`), in both themes.
- **Header.** ThemeSwitch comes before the menu button in the markup and on screen on phones; `<main id="main">` has no `tabindex` (the skip link needs none).
- **Code blocks in `.md` and `.mdx`.** `contour-code.js` adds its classes with Shiki's `addClassToHast()`, so the `<pre>` has one `class` attribute that keeps `astro-code` (its background and line styles) in Markdown and MDX alike.
- **CSP.** Reading time uses `data-n` (rules for 1–30 in `bundle.css`); code colours are `ct-tok-*` classes made by `contour-code.js`; stylesheets are files; the terrain is inline SVG with classes.
- **Fonts.** Literata is narrowed (weights 300–500, optical sizes 14–72, English and German); widen the ranges only with a reason, and only in `make-web-fonts.sh`, `tokens.json` and its generated `tokens.css` together.
- **Share images.** `share-image.js` leaves out empty `children` (Satori throws on `[]`); the ShareImage preview keeps its spacer `<div>` for the same layout.
- **Terrain.** `terrain.ts` has the presets `hero` and `plate-1` … `plate-3`; a project without a plate shows a terrain crop (`.ct-plate-terrain`).

### How to change Contour

1. Change the component's CSS in `components/bundle.css`, its markup in the component's README **and** its `preview.html`, and the page previews that contain it. Add a missing class here; never ask the site to style around it.
2. Change `tokens.json`, then run `npm run tokens` at the repository root (or `node assets/Tokens/make-tokens.mjs` in this folder; it writes `tokens.css`, `tokens.js` and `tokens.d.ts`). Never write a token value anywhere else (a colour, a font file, a breakpoint, a spacing step): CSS uses the variables of `tokens.css`, code imports `tokens.js`. Change fonts only through `assets/Fonts/`.
3. If `bundle.js` gets a new export, add it to `components/index.d.ts` and to "Behaviour in Astro" above.
4. Test the previews at 1440, 1024, 768 and 390px, in Paper and Blueprint, with reduced motion on, and run the Behaviour checklist above.
5. Put the folder back whole, with the repository's `package.json` still in it. At the repository root: `npm run check`, `npm run check:contour`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run check:dist` — for every site at once (see `docs/definition-of-done.md`). A Contour change rebuilds and redeploys every site.

## Handover for building the site

The site itself is built by Claude Code from this system. The brief it works from — order of work, what counts as done, what is still open — is the **Handoff** section (`handoff.md`). In short: the system is the source of truth for every visual decision; the site only adds content and wiring.
