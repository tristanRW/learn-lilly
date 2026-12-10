# PostList

The blog index as a list of dated rows: date on the left, Literata title with a one-line dek, and the reading time on the right. Each row is one link.

```html
<ol class="ct-posts" aria-label="Notes">
  <li class="ct-post" data-date="2026-09-27" data-minutes="9">
    <time class="ct-post__date" datetime="2026-09-27">2026-09-27</time>
    <div><h3 class="ct-post__title"><a href="/notes/building-tristanrw-info">Building tristanrw.info with Astro…</a></h3>
         <p class="ct-post__dek">One line.</p></div>
    <div class="ct-post__aside"><!-- ReadingTime --></div>
  </li>
</ol>
```
- Rows are separated by `line-faint`; hovering fills a row with `accent-wash`.
- The list is a size container: under 700px it stacks date, title, dek, then tag and reading time on one line.
- Use `h2` titles when the list is the page's main content, `h3` under a section heading.

- `data-date` and `data-minutes` on each row are what the Notes page's search and sort read; add them everywhere, they cost nothing.
- No tags in the rows for now.
