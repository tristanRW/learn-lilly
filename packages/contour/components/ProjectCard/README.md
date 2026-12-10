# ProjectCard

A project: an optional plate image, the years, a Literata title and one sentence. Tags stay in the content and aren't shown for now. The whole card is one link. The card is a ruled frame drawn on the page with a sheet of paper inside it; as the mouse comes near, the sheet peels up toward it while the frame stays behind. On keyboard focus the frame turns accent.

```html
<div class="ct-cards">
  <div class="ct-cards__cell"><article class="ct-card">
    <div class="ct-card__sheet">
      <div class="ct-card__plate"><img src="…" alt=""></div>   <!-- optional, 16:9 -->
      <p class="ct-card__meta">2026 – ongoing</p>
      <h3 class="ct-card__title"><a class="ct-card__link" href="/projects/tristanrw-info">tristanrw.info</a></h3>
      <p class="ct-card__desc">One sentence.</p>
    </div>
  </article></div>
</div>
<script>Contour.bindPeel();</script>   <!-- once per page, after bundle.js; also binds buttons -->
```

**The peel.** `bindPeel()` (in `bundle.js`) runs it with the tuned values (buttons share it with steeper settings, see Button):

| setting | value | meaning |
| --- | --- | --- |
| `approach` | 20px | how far outside the card the sheet starts to lift |
| strength | 0 → ½ → 1 | nothing at 20px out, half lifted at the edge, fully lifted at the centre |
| `lift` | 45° | bend angle at the lifted edge, at full strength |
| `curl` | 0.25 | the bend reaches 25 % into the card, measured in the direction of the peel |
| `distance` | 1500px | perspective viewing distance |
| paper | card stock | spring stiffness 320, damping 34: follows the mouse with a slight lag, no wobble |
| shadow | 60 % · 0.5 · 6px | hatching in `line` at 60 % opacity, offset 0.5 × lift height outward from the lifted edge and a little more down than sideways, lines 6px apart |

The sheet always curls toward the side the mouse is on. It is drawn as copies of the sheet cut into eight thin strips and bent in 3D; the real sheet is only hidden meanwhile, so links, focus and screen readers keep working. Text inside the curl softens slightly while it is lifted.

- No cut edge on the lifted paper and no shading: the hatched shadow and the gap to the frame line carry the lift.
- Mouse and pen only; touch screens have no hover, so cards stay flat there. Under `prefers-reduced-motion` there is no peel; the frame darkens to `ink` on hover instead.
- The card draws its own ruled frame (no `ct-framed` class). The frame never moves; only the sheet does.
- `ct-cards` lays out 1 column on phones, 2 on tablets in portrait and 3 from 900px. Keep cards inside it: it leaves room for the frame overshoot. Every card sits in a `ct-cards__cell`, a wrapper that is only there so that no layout rule depends on the card being the only or last child (the peel's copies of the sheet would not match such a rule).
- Plates without a screenshot: a crop of the terrain (`<svg class="ct-plate-terrain">`, paths from `terrain.py --preset plate-1` or `terrain.ts`), as in the preview.
- The link's `::after` covers the sheet, so the whole card is one link.
- Stretching is opt-in: on `ct-cards ct-cards--stretch` (the Projects page) a single project spans the whole grid with the plate on the left (from 600px), and on tablets in portrait an odd last card spans both columns, so an early Projects page doesn't look empty. The plate then fills the height of the text and the terrain slices to fit. Without `--stretch` (the landing page's Selected projects) one card keeps one column's width, as it would among three.
- Preview only: `data-peel-pin="x y strength"` pins a peel toward direction (x, y) so the preview can show it; `data-peel-pin="0 1 0"` pins a card flat. Never use it on the site.
