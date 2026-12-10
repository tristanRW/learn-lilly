# ReadingTime

Reading time drawn as the edge of a drafting scale: one tick for each minute and nothing else, in groups of five that open with a full-height tick (minutes 1, 6, 11 …) — the rest are half height, and a last, incomplete group just stops — then the minutes. 5 minutes is `L s s s s`, 6 is `L s s s s L`, 13 is `L s s s s L s s s s L s s`.

```html
<span class="ct-readtime" role="img" aria-label="12 minute read">
  <span class="ct-readtime__rule" data-n="12" aria-hidden="true"></span>
  <span aria-hidden="true">12 min</span>
</span>

<!-- over 30 minutes: the rule stops at 30 and gets a break mark -->
<span class="ct-readtime ct-readtime--long" role="img" aria-label="42 minute read">
  <span class="ct-readtime__rule" data-n="30" aria-hidden="true"></span>
  <span aria-hidden="true">42 min</span>
</span>
```
- Compute minutes at build time (words ÷ 220, rounded up). Set `data-n` to the minutes, at most 30 (`bundle.css` has a rule for each of 1–30, so no inline style is needed under a Content Security Policy; `style="--n:12"` works too); above 30 add `ct-readtime--long`. The break mark (two slashes in a gap) is the drafting sign for "not to scale".
- Ticks are 4px apart and 10px / 5px tall, joined by a baseline, so an n-minute rule is 4n − 3 px wide: 17px for 5 minutes, 117px for 30. There are no start or end marks that aren't minutes.
- The rule is drawn in `currentColor` (`ink-muted`), with CSS only. Keep `role="img"` and the label; the ticks are decoration.
- Used in the post list and the article header.
