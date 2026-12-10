# Wordmark

The site's name set in type: a trig-point symbol in the accent ink, "Tristan" in Literata and a small "RW" in Atkinson.

There is no drawn logo. The trig point (the triangle-with-dot that marks a survey point on a map) is the only brand mark and appears nowhere else.

```html
<a class="ct-wordmark" href="/" aria-label="TristanRW, home">
  <svg class="ct-wordmark__trig" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 20.5 19h-17z"/><circle cx="12" cy="14" r="1.7"/></svg>
  <span class="ct-wordmark__name">Tristan</span><span class="ct-wordmark__suffix">RW</span>
</a>
```
- `ct-wordmark--lg` for the footer of a very short page or a 404.
- `ct-wordmark__site` (before the name, in muted ink): a site other than tristanrw.info names itself in its footer, e.g. `<span class="ct-wordmark__site">legames</span>` for "legames TristanRW"; the link's `aria-label` says the same.
- Keep the `aria-label`; otherwise screen readers read "Tristan R W".
