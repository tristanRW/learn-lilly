# NotFoundPage

The 404 page: header, a smaller drawing sheet with the terrain, and the footer. The sheet note reads "Error 404"; the headline and text say what happened and where to go.

```html
<section class="ct-hero ct-hero--notfound" aria-labelledby="nf-title">
  <div class="ct-sheet ct-framed"><div class="ct-sheet__inner">
    <p class="ct-sheet__note ct-sheet__note--tr">Error 404</p>
    <div class="ct-hero__terrain">…terrain…</div>
    <div class="ct-hero__text">
      <h1 class="ct-hero__title" id="nf-title">This sheet isn't in the set.</h1>
      <p class="ct-hero__lede">The page you followed doesn't exist, or it has moved. …</p>
      <div class="ct-hero__actions">primary "Go to the start page" + "Read the notes"</div>
    </div>
  </div></div>
</section>
```
- In Astro this is `src/pages/404.astro`; Cloudflare (the site is a Worker serving static assets) serves it for unknown paths automatically.
- `ct-hero--notfound` makes the sheet shorter (440px) and the headline smaller than on the landing page, so it doesn't compete with the real hero.
- It reuses the Hero's layouts, so it works at every width without extra rules.
