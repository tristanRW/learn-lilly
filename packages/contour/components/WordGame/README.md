# WordGame

The parts of the word games on legames.tristanrw.info: a letter grid, an on-screen keyboard, a status line, and a tally of results with bars. Everything is HTML and the classes in `bundle.css`; the game's own script (in the site) fills it in and moves the marks.

```html
<div class="ct-game">
  <div class="ct-game__actions">…buttons: Statistics, practice…</div>   <!-- at the top -->
  <section class="ct-game__panel" id="stats">          <!-- results; [hidden] until the Statistics button opens it -->
    <h2 class="ct-game__subhead">Statistics</h2>
    <label class="ct-game__toggle">
      <span class="ct-switch"><input type="checkbox" role="switch"><span class="ct-switch__track" aria-hidden="true"></span></span>
      Count practice rounds too
    </label>
    <dl class="ct-tally">
      <div class="ct-tally__item"><dt class="ct-tally__k">Played</dt><dd class="ct-tally__n">12</dd></div> …
    </dl>
    <ol class="ct-bars" aria-label="Guesses needed">
      <li class="ct-bars__row ct-bars__row--current"><span class="ct-bars__k">4</span><span class="ct-bars__bar">5</span></li> …
    </ol>
  </section>
  <ol class="ct-letters" aria-label="Guesses">
    <li class="ct-letters__row" aria-label="Guess 1: crane. C not in the word, R in the right place, …">
      <span class="ct-letter ct-framed ct-letter--absent" aria-hidden="true">c</span>
      <span class="ct-letter ct-framed ct-letter--exact" aria-hidden="true">r</span>
      <span class="ct-letter ct-framed ct-letter--present" aria-hidden="true">a</span>
      …
    </li>
    <li class="ct-letters__row" aria-label="Guess 2">
      <span class="ct-letter ct-framed ct-letter--filled" aria-hidden="true">s</span>
      <span class="ct-letter ct-framed" aria-hidden="true"></span>   <!-- empty -->
      …
    </li>
  </ol>
  <p class="ct-game__msg">Not in the word list.</p>   <!-- --error for a rejected entry -->
  <p class="ct-visually-hidden" role="status">Guess 1, crane: …</p>   <!-- the marks in words, for screen readers -->
  <div class="ct-keys" aria-label="Keyboard">
    <div class="ct-keys__row">
      <button type="button" class="ct-key ct-framed ct-key--exact" data-key="q">q</button> …
    </div>
    <div class="ct-keys__row">
      <button type="button" class="ct-key ct-key--wide ct-framed" data-key="Backspace">Delete</button> … <button type="button" class="ct-key ct-key--wide ct-framed" data-key="Enter">Enter</button>
    </div>
  </div>                                               <!-- the keyboard comes last -->
</div>
```

**Marks.** One ink, and nothing depends on telling hues apart:

| class | look | meaning |
| --- | --- | --- |
| `ct-letter` (alone) | `paper-raised`, faint frame | empty tile |
| `ct-letter--filled` | frame in `ink` | typed, not yet scored |
| `ct-letter--exact` | filled `accent`, `on-accent` letter | right letter, right place |
| `ct-letter--present` | bold `accent` frame on `accent-wash` | in the word, elsewhere |
| `ct-letter--absent` | `paper-sunken`, `ink-muted` letter | not in the word |
| `ct-letter--changed` | underlined letter | the letter a ladder step changed |
| `ct-letter--hint` | `accent` frame on `accent-wash`, ringed by an `accent` line |  the letter to change next (a hint) |
| `ct-letters__row--won` (on the row) | letters engraved into the tiles (inset shadow on top, highlight below) | the word reached; on every view of a solved game |
| `ct-letters__row--stamp` (with `--won`) | a stamp face in `accent` comes down over the row and lifts off; the tiles give and are engraved as it hits | the moment the word is reached (set once; plain under reduced motion) |

Keys take the same three marks (`ct-key--exact`, `--present`, `--absent`), the best one a letter has earned so far. The tiles are `aria-hidden`; each row's `aria-label` spells the word and its marks. On screen the marks are shown, never written out: the visible status line only says what went wrong (show, don't tell: no result lines; after a miss, the answer appears as a target row of `ct-letter--exact` tiles), and a visually hidden `role="status"` line announces each scored guess in words.

- `ct-letters__row` holds one word; a target row (a word to reach) uses `ct-framed--dashed` on its tiles: something planned, not yet drawn.
- Tiles are 56px (52px on phones); keys at least 44px wide where there is room, 50–52px tall. `ct-key--wide` is for Delete (left) and Enter (right). Keys show a plain accent outline on focus, not the drafted focus box, which would cover their neighbours.
- `ct-tally` is a row of title-block cells (four, two on phones), number above label (the markup keeps `dt` first). `ct-bars` rows show a key and a bar whose width is `--share` (0–1); the script sets it with `element.style.setProperty('--share', …)` (the CSSOM, which the CSP allows; never a `style` attribute). The bar always carries the count as text. `ct-bars__row--current` marks today's result in accent.
- **Order:** the buttons (`ct-game__actions`) and the results panel at the top, then the grid and the status line, then the keyboard, so that on a phone it sits near the bottom of the page; only a `ct-game__note` (a credit) may follow it.
- `ct-intro` is a game's introduction under the page title: `<details class="ct-intro" open><summary class="ct-intro__toggle">How to play</summary><p class="ct-page-lede">…</p></details>`. The site's script folds it for returning players; so that it never shows open for a frame first, a blocking script in `<head>` sets `<html data-intro-folded>` for them, which shows an open `ct-intro` folded until the script folds it and removes the attribute.
- A `ct-inset` inside `ct-game__panel` (e.g. "Statistics need your consent") loses its article margins; the panel's gap spaces it.
- `ct-cal` is the archive calendar, in a `ct-game__panel`: `ct-cal__head` (two small buttons around `ct-cal__month`), a `ct-cal__grid` of seven `ct-cal__wd` weekday labels (Monday first, `aria-hidden`), and a `ct-cal__grid` of `ct-cal__day` cells. A date that can be picked is a `<button class="ct-cal__day ct-framed ct-cal__day--won">` with `ct-cal__date` (the day, in the corner) and `ct-cal__score` (the result, in the middle) and an `aria-label` that says both in words; dates outside the range are `<span class="ct-cal__day ct-cal__day--off" aria-hidden="true">`. States, marked like the tiles: `--won` (accent frame on `accent-wash`), `--lost` (sunken, the score "–"), `--open` (started: add `ct-framed--dashed`), `--unplayed` (plain); `--today` has a bold frame; `aria-current="true"` rings the puzzle on the board in accent.
- `ct-game__toggle` is a `.ct-switch` with its label in one line, e.g. to switch the statistics between daily puzzles only and all rounds.
- `ct-game__msg--error` turns the status line `error` for a rejected entry, with words that say why.
- No animation beyond the 150ms colour fade, which reduced motion turns off.
