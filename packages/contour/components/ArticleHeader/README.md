# ArticleHeader

The top of a blog post: the Literata `title`, a one-sentence dek, a line of date and reading time, and a dimension line. Tags are kept in the content but not shown for now.

The column never grows past the page: a title that is one long word (a domain such as `legames.tristanrw.info`) breaks rather than pushing the dek and meta off a phone's screen. Put a `<wbr>` where it should break (before each dot of a domain); without one it breaks wherever it has to.

```html
<header class="ct-article-head">
  <h1>Soft contrast, still accessible</h1>
  <p class="ct-article-head__dek">One sentence.</p>
  <div class="ct-article-head__meta">
    <time class="ct-meta" datetime="2026-08-30">2026-08-30</time>
    <!-- ReadingTime -->
  </div>
  <hr class="ct-dimline">
</header>
```
If a post was revised, add `<span class="ct-meta">Revised 2026-09-02</span>` after the date.
