# Plate

A figure framed like a plate in a printed report: a drafted frame, an 8px `paper-raised` mat, and a caption that starts with an italic "Fig. n".

```html
<figure class="ct-plate">
  <div class="ct-plate__frame ct-framed"><img src="/img/portrait.jpg" alt="Describe the picture" width="880" height="660"></div>
  <figcaption><b>Fig. 2</b> — Caption in one or two sentences.</figcaption>
</figure>
```
- For the About portrait, project screenshots and diagrams.
- Real `alt` text; an empty `alt` only when the caption already says everything.
