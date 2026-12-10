# ThemeSwitch

A small icon button that flips between Paper and Blueprint. Muted, in a quiet drafted frame (`ct-framed`, the same as the language dropdown beside it) and 36px square: easy to find if you look for it, easy to ignore if you don't.

```html
<button class="ct-theme ct-framed ct-focusable" type="button" data-theme-toggle aria-label="Switch to the Blueprint theme">
  <svg class="ct-icon ct-icon--moon" …/><svg class="ct-icon ct-icon--sun" …/>
</button>
```
- The stylesheet shows the moon on Paper and the sun on Blueprint, so no script is needed to swap icons.
- The consumer's script (see *Theme switching in Astro* in the README) toggles `data-theme` on `<html>`, saves the choice, and updates `aria-label` to name the theme it will switch to.
- Place it in the header, left of the language dropdown (if any) and the Menu button. Don't add a text label.
