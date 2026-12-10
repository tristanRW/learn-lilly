# Hero

The landing page's drawing sheet: a large drafted frame (9px overshoot) holding the headline, a short introduction and two buttons, with the terrain drawing beside them and two small italic notes in the corners.

```html
<section class="ct-hero" aria-labelledby="hero-title">
  <div class="ct-sheet ct-framed">
    <div class="ct-sheet__inner">
      <p class="ct-sheet__note ct-sheet__note--tr">tristanrw.info</p>
      <p class="ct-sheet__note ct-sheet__note--br">Revised 2026-09</p>
      <div class="ct-hero__terrain"><svg class="ct-terrain" viewBox="0 0 640 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">…paths .c / .ci…</svg></div>
      <div class="ct-hero__text">
        <h1 class="ct-hero__title" id="hero-title">Things I build, and notes on building them.</h1>
        <p class="ct-hero__lede">…</p>
        <div class="ct-hero__actions">primary button + framed button</div>
      </div>
    </div>
  </div>
</section>
```
- **Layouts:** from 900px (tablet landscape, desktop) text left and terrain right, fading in from the left. From 600 to 899px (tablet portrait) the terrain becomes a 240px band across the top, fading downward, with the text below. Under 600px (phone) the band is 170px and the bottom note is hidden.
- Terrain: inline the path data from `terrain-paper.svg` (Patterns) with classes `c` and `ci` so one copy follows both themes. Nothing is drawn on the terrain.
- The headline is plain — no highlighted word. Once per site; other pages open with `title` + `lede`.
