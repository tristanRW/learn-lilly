# Link

Links are drawn in the accent ink and underlined; on hover the underline thickens and the colour moves to `accent-strong`, so the change isn't colour alone.

```html
<a class="ct-link" href="/about">about page</a>
<a class="ct-link ct-link--ext" href="https://docs.astro.build">Astro docs</a>
<a class="ct-link ct-link--quiet" href="/notes/building-tristanrw-info">2026-09-27</a>
```
- Inside `.ct-prose`, every link is styled automatically and links starting with `http` get the small ↗ mark.
- `ct-link--quiet` keeps the text colour with a `line`-coloured underline — for dates and metadata only.
- Never remove the underline from links in running text.
