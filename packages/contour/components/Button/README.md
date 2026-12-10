# Button

Three weights: the primary button (accent sheet in an accent frame), the secondary button (raised-paper sheet in a `line` frame), and the quiet button (underlined text, no frame). Primary and secondary are built like a project card: the ruled frame is drawn on the page and the fill and label sit on a sheet inside it, which peels up toward the mouse.

```html
<a class="ct-btn ct-btn--primary ct-framed ct-focusable" href="/projects"><span class="ct-btn__sheet">See the projects</span></a>
<a class="ct-btn ct-framed ct-focusable" href="/notes"><span class="ct-btn__sheet">Read the notes</span></a>
<a class="ct-btn ct-btn--quiet ct-focusable" href="/notes">All notes</a>
```
- Always add `ct-framed` (draws the ruled frame) and `ct-focusable` (draws the drafted focus box) — except the quiet button, which only takes `ct-focusable` and has no sheet.
- The label always goes inside `.ct-btn__sheet`: it carries the fill (`accent` for primary, `paper-raised` for secondary) and sits 1px inside the frame.
- One primary button per view. Labels say what happens, in sentence case, with no trailing arrow.
- 44px tall. Disabled: the `disabled` attribute (or `aria-disabled="true"` on a link) and a label that explains ("Sending…"); disabled buttons never peel.

**Small.** `ct-btn--small` is the size of the header's controls (36px, muted 13px label, a drafted frame, no sheet) for a button inside a line of small text: the footer's Cookie settings, the ConsentBanner.

```html
<a class="ct-btn ct-btn--small ct-framed ct-focusable" href="/en/privacy/" data-cookie-settings>Cookie settings</a>
```
- It has no sheet, so it never peels; a link styled this way keeps working without JavaScript.

**The peel.** `bindPeel()` (in `bundle.js`) peels buttons with the same engine as project cards, tuned for their size:

| setting | value | meaning |
| --- | --- | --- |
| `approach` | 20px | how far outside the button the sheet starts to lift |
| `lift` | 60° | bend angle at the lifted edge, at full strength |
| `curl` | 0.25 | the bend reaches 25 % into the button, in the direction of the peel |
| `distance` | 1500px | perspective viewing distance |
| `press` | on | while the mouse button is down the sheet is pressed flat; it lifts again on release |

Pressed (`:active`, mouse, touch or keyboard), a button never moves: its sheet takes `paper-sunken` at once (a primary sheet a paler `accent-strong`) and fades back over .3s on release, so even a short tap shows, as if the paper were pressed in. A small button shades its fill the same way.
| shadow | 60 % · 0.5 · 6px | the same hatching as cards, falling outward and a little more down than sideways |

- Only primary and secondary buttons peel. Quiet buttons, the menu button, tags and the theme switch keep their usual hover: they have no paper to lift.
- Mouse and pen only; nothing peels on touch screens or under `prefers-reduced-motion`.
- Preview only: `data-peel-pin="x y strength"` pins a peel so the preview can show it. Never use it on the site.
