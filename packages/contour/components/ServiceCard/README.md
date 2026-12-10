# ServiceCard

One service for the future Services page: a Literata title, a sentence, two facts (length and format), what's included, and one action.

```html
<div class="ct-services">
  <article class="ct-service ct-framed">
    <h3>Static sites that stay fast</h3>
    <p class="ct-service__desc">…</p>
    <dl class="ct-service__facts"><div><dt>Typical length</dt><dd>2–4 weeks</dd></div><div><dt>Format</dt><dd>Fixed scope</dd></div></dl>
    <ul class="ct-list"><li>…</li></ul>
    <a class="ct-btn ct-framed ct-focusable" href="/contact?service=static-sites"><span class="ct-btn__sheet">Ask about this</span></a>
  </article>
  <article class="ct-service ct-service--planned ct-framed ct-framed--dashed">
    <p class="ct-service__status">Planned</p>
    …
  </article>
</div>
```
- A planned service has a dashed frame on the bare page and the italic status "Planned".
- One column on phones and tablets in portrait, two from 900px.
- No prices unless every service shows one.
