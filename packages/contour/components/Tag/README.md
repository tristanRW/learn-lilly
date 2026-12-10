# Tag

**Not shown on the site for now:** notes and projects keep tags in their content, but no page displays or filters by them yet. This component is ready for when they do.

A topic label: a short word in a small, faint drafted frame. No colours, no symbols — topics are words.

```html
<ul class="ct-tags" aria-label="Topics">
  <li><a class="ct-tag ct-framed" href="/tags/astro">astro</a></li>
</ul>
```
- Lowercase, one or two words.
- In a filter row, mark the active one with `aria-current="true"` (or `ct-tag--on`): its frame and text turn accent.
- Linked tags darken their frame on hover. Tags inside a card sit above the card's click area, so they stay separately clickable.
