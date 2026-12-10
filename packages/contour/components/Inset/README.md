# Inset

A framed aside inside an article: a drafted frame in the accent ink with an italic Literata label, or in redline for a warning.

```html
<aside class="ct-inset ct-framed" role="note">
  <p class="ct-inset__label">Note</p>
  <p>Drafts live on a separate branch; nothing here is published until it is merged.</p>
</aside>
<aside class="ct-inset ct-framed" data-tone="warning" role="note">
  <p class="ct-inset__label">Warning</p>
  <p>This removes every draft. It cannot be undone.</p>
</aside>
```
- Two tones only: Note (default) and Warning. The label word carries the meaning; there are no icons.
- One or two short paragraphs, no headings inside, and at most one or two per article.
