# Share

Everything for the share images (Open Graph / link previews, 1200 × 630), made with Satori at build time. The design is the ShareImage component; this folder is the same design as Satori needs it.

| file | what |
| --- | --- |
| `share-image.js` | `shareImage({ title, kind, date, theme, terrain })` returns the Satori element tree; `shareFonts(read)` lists the fonts; `THEMES` holds the resolved colours (Paper and Blueprint, including the terrain inks `contour` and `contour-index`), built from `../../tokens.js`. No dependencies. |
| `share-image.d.ts` | Types for the above, so the result can be passed to Satori without casts. |
| `Literata-Share-360.ttf` | Literata, weight 360, optical size 72: the title |
| `Literata-Share-460.ttf` | Literata, weight 460, optical size 36: the wordmark |
| `Literata-Share-Italic-400.ttf` | Literata Italic, weight 400, optical size 28: the kind ("Note") |
| `AtkinsonHyperlegibleNext-Share-400.ttf`, `-600.ttf` | the foot line and the "RW" |

Why these files exist: Satori can't read WOFF2 or variable fonts and doesn't understand CSS variables. The fonts are static instances cut from the variable masters in the Fonts group (Latin subset, same range as the web fonts); the colours come from `tokens.js`, which `assets/Tokens/make-tokens.mjs` generates from `tokens.json`, so a changed token reaches the share images by itself. If the title style changes, re-cut the fonts (`fonttools varLib.instancer …`, see the Fonts README).

Decisions already made:
- **Paper** for every share image: link previews sit on mostly light backgrounds. `theme: 'blueprint'` exists if that ever changes.
- One image per page: the start page (no kind, title "Things I build, and notes on building them."), every note (kind "Note"), every project (kind "Project"), and the Projects and Notes pages (no kind, their page title).
- Titles are clamped to four lines at 64px; keep titles under about 70 characters so they fit in three.

**On an Astro site (as built):**
1. `npm i satori sharp`. Satori draws the element tree to SVG (text becomes paths, so no fonts are needed to turn it into a PNG), and sharp, which Astro's image service already installs, turns the SVG into a PNG. Nothing needs copying: import `share-image.js`, read the TTFs from this folder, and make the terrain with `terrainSvg()` from `assets/Patterns/terrain.ts` (Paper inks: `COLORS.light.contour` and `COLORS.light['contour-index']` from `tokens.js`).
2. Add a static endpoint, `src/pages/og/[...slug].png.ts`. The slug is the page's path without slashes (`home`, `notes`, `notes/<name>`, `projects/<name>`, `about` …), so the layout can derive each page's image URL from its own path. `getStaticPaths()` returns one entry per page with its `{ title, kind, date }`; `GET` calls `satori(shareImage({ title, kind, date, terrain }), { width: WIDTH, height: HEIGHT, fonts: shareFonts(read) })`, then `sharp(Buffer.from(svg)).png().toBuffer()`, and returns it as `image/png`. On a static build this runs once per page.
3. In the base layout set `og:image` (absolute URL, from `Astro.site`), `og:image:width` 1200, `og:image:height` 630, `og:image:alt` (the title), `twitter:card` `summary_large_image`, plus `og:title`, `og:description` (the note's or project's `description`) and `og:type`.
4. Check one image against the ShareImage preview: frame overshoot, the title's weight and wrapping (`lineClamp` and `textWrap` need a recent Satori), and the terrain crop.
