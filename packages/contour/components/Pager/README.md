# Pager

Previous and next links at the foot of an article.

```html
<nav class="ct-pager" aria-label="More notes">
  <a href="…" rel="prev" class="ct-focusable"><span class="ct-pager__dir">← Previous</span><span class="ct-pager__title">Title</span></a>
  <a href="…" rel="next" class="ct-pager__next ct-focusable"><span class="ct-pager__dir">Next →</span><span class="ct-pager__title">Title</span></a>
</nav>
```
- The arrows are the arrow-left / arrow-right icons; this is one of the few places arrows belong.
- A lone next link keeps `ct-pager__next` so it stays on the right. On phones both stack, left-aligned.
