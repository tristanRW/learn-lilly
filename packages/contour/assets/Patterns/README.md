# Patterns

The terrain: contour lines of an invented landscape, stroke only, on a transparent background. Every fifth line is an index contour, drawn at 1.5px.

- `terrain-paper.svg`: the hero terrain (640 × 560) in Paper inks. Contours #cfd6dd (`contour`), index #aebccb (`contour-index`).
- `terrain-blueprint.svg`: the same terrain in Blueprint inks. Contours #27486c, index #3c6690.
- `terrain.py`: the generator that made every terrain in the system (see below).

For the hero, inline the path data instead and give the paths the classes `c` and `ci` (see Hero), so one copy follows both themes. Use the SVG files where inlining isn't possible, such as Open Graph images. Nothing is ever drawn on the terrain, and it never sits behind body text.

## The generator: terrain.py

**Existing terrains.** There are four, each saved as a preset in the script. Running a preset gives exactly the same lines again:

| preset | size | where it's used |
| --- | --- | --- |
| `hero` | 640 × 560 | Hero, `terrain-paper.svg`, `terrain-blueprint.svg` |
| `plate-1` | 320 × 180 | ProjectCard (tristanrw.info), Plate |
| `plate-2` | 320 × 180 | ProjectCard (Contour) |
| `plate-3` | 320 × 180 | ProjectCard (Pocket ledger) |

**Running it.** It needs Python 3.9+ with numpy and scikit-image (`pip install numpy scikit-image`).

```sh
python terrain.py --preset hero > hero.svg               # paths with class="c" / "ci", for inlining
python terrain.py --preset plate-2 --ink blueprint > p.svg  # standalone file in fixed inks
python terrain.py --config '{"w":320,"h":180,"seed":42,"levels":12,"grid":3,"eps":1.1,"peaks":[[160,90,1,60,40,0]]}' > new.svg
python terrain.py --list                                  # print all presets
```

**How it works.**
1. **Height map.** A few hills are placed where you ask (each is a stretched, rotated bell curve: position, height, width, depth, angle). About ten small random bumps and dips and a slow roll are added on top, so the lines wander instead of forming perfect ovals. The `seed` fixes the random part, so the same settings always give the same terrain.
2. **Contours.** Lines are traced at evenly spaced heights (`levels`, e.g. 22 for the hero). Every fifth line is marked as an index contour, as on a real survey map. To stay fast, the work happens on a coarser grid (`grid`: 4 means one sample per 4px).
3. **Clean lines.** Each line is thinned to the points that matter (`eps` is the tolerance in px) and turned into smooth curves, so the files stay small.
4. **SVG.** By default each path gets the class `c` or `ci`, so the stylesheet colours it for both themes. With `--ink paper` or `--ink blueprint`, the path gets fixed colours instead.

**New terrains.** Pick a new `seed` and move the hills; keep `levels` around 20 for large pictures and around 12 for small plates, so the line spacing looks the same. Add the settings to `PRESETS` once you like a result, so it can be reproduced.

## For a JavaScript build: terrain.ts

`terrain.ts` is a TypeScript port of the script for the build of a JavaScript site (Astro runs it while building, so the terrain needs no Python):

```ts
import { generateTerrain, terrainSvg, PRESETS } from '@tristanrw/contour/assets/Patterns/terrain.ts';
const hero = generateTerrain(PRESETS.hero);   // [['c' | 'ci', 'M…'], …]: render <path class={cls} d={d}/> inside the hero <svg>
const { contour, 'contour-index': index } = COLORS.light;   // Paper inks, from tokens.js
const svg = terrainSvg(PRESETS.hero, { contour, index });   // standalone SVG text, e.g. for share images
```

It follows the same steps as the script (hills, bumps and roll → contour lines by marching squares → thinned (Ramer–Douglas–Peucker) → smoothed (Catmull-Rom to Bézier)), has the same presets and no dependencies. The hills are where the preset puts them; the small bumps and rolls use its own seeded random numbers (the script uses numpy's), so the lines are not the same, byte for byte, as `terrain.py` makes for the same seed. Give every project or post its own terrain by using its slug as the seed. `terrain.py` stays the reference and the way to make the static `terrain-*.svg` files.
