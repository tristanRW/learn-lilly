# ShareImage

The image that appears when a page is shared (Open Graph / social preview): 1200 × 630, the drafted sheet with the terrain on the right, the wordmark, an optional italic label ("Note"), the page title in Literata, and the domain and date at the bottom.

```html
<div class="ct-og" data-theme="light">
  <div class="ct-og__sheet ct-framed"><div class="ct-og__inner">
    <div class="ct-og__terrain">…terrain svg (class ct-terrain)…</div>
    <div class="ct-og__text">
      <div><!-- Wordmark --></div>
      <div><p class="ct-og__kind">Note</p><h1 class="ct-og__title">Page title</h1></div>
      <div class="ct-og__foot"><span>tristanrw.info</span><span>2026-09-27</span></div>
    </div>
  </div></div>
</div>
```
- Share images must be PNG or JPEG files, so this page is the design reference, not something to embed. On the site they are made with Satori at build time from `assets/Share/share-image.js`, which rebuilds this layout for Satori (static fonts, resolved colours); `assets/Share/README.md` has the setup.
- Use Paper (`data-theme="light"`) for share images: it reads better in link previews, which are mostly light.
- Titles are clamped to four lines. Label "Note" or "Project"; no label on the start page and the index pages.
- Each post can later get its own terrain (see the terrain generator in Patterns).
