# Prose

Long-form text for blog posts and case studies: Atkinson Hyperlegible Next at 18/30 on a 66ch measure, Literata for headings and quotes, and sidenotes that move into the margin when there is room.

Wrap rendered Markdown in `<article class="ct-article"><div class="ct-prose">…</div></article>`. Styled automatically inside `.ct-prose`: `h2`, `h3`, paragraphs, lists (short dash markers), `blockquote` (Literata italic with an accent quote mark; optional `<footer>`), inline `code`, `pre`, `mark`, `figure` / `figcaption`, and links (↗ on external ones). Use `<hr class="ct-dimline">` for a break.

**Sidenotes**
```html
…glares.<span class="ct-sn-ref">1</span><span class="ct-sidenote" role="note"><span class="ct-sidenote__num">1</span>Note text.</span> Next sentence…
```
- When the article is at least 880px wide (tablet landscape and up) the text column narrows and notes float into a 200px margin column. Narrower, they sit inline under the line with a faint rule on the left.
- Keep notes under about 40 words; longer asides become an Inset.

**Code blocks** — plain `pre` works; for a file name use
```html
<figure class="ct-code"><figcaption class="ct-code__file">tokens.css</figcaption><div class="ct-framed"><pre><code>…</code></pre></div></figure>
```
Syntax colours stay within the system: keywords in `accent`, values in bold `ink`, comments in italic `ink-muted`, punctuation in `ink-muted`. On the site this comes from Astro's Shiki with the Contour theme; see CodeBlock.
