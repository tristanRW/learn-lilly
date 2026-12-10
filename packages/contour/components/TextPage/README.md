# TextPage

The layout for plain text pages: Impressum, a privacy page, or anything else that is just words. Title, a "Last updated" date, a dimension line, then the same article styles as the blog.

```html
<article class="ct-textpage">
  <h1>Impressum</h1>
  <p class="ct-meta ct-textpage__meta">Last updated 2026-09-30</p>
  <hr class="ct-dimline">
  <div class="ct-prose">
    <p>…</p>
    <dl class="ct-legal">
      <dt>Owner and publisher</dt><dd>…</dd>
      <dt>Address</dt><dd>…</dd>
    </dl>
    <h2>…</h2><p>…</p>
  </div>
</article>
```
- `ct-legal` is a two-column list of facts (label, value) with faint rules; it stacks on phones.
- The preview's entries are placeholders in [brackets]. Which details an Impressum must contain depends on your situation, so have them checked before launch.
- Link the page from the footer's fine print; it doesn't belong in the main nav.
