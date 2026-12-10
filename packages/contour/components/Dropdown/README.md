# Dropdown

The one dropdown of the site: a framed button that opens a small panel of choices. It is used by the language menu in the header (SiteHeader) and by the sort menu of the Notes index (NotesPage). A new dropdown is this component, never a restyled `<select>` or a second pattern.

```html
<details class="ct-dropdown">
  <summary class="ct-dropdown__btn ct-framed ct-focusable" aria-label="Change language: English">
    <span aria-hidden="true">EN</span><svg class="ct-icon ct-icon--chevron" …/>
  </summary>
  <ul class="ct-dropdown__panel ct-framed" aria-label="Change language">
    <li><span aria-current="true"><b class="ct-dropdown__code">EN</b>English</span></li>
    <li><a href="/de/projekte/" lang="de" hreflang="de"><b class="ct-dropdown__code">DE</b>Deutsch</a></li>
  </ul>
</details>
```

- **Native `<details>`**, like the mobile menu, so it opens and closes without JavaScript. `window.Contour.bindMenus()` adds Escape (focus returns to the button), a click outside and a click on an item (the current one too) to close it.
- **Button:** a drafted frame (`ct-framed`) like the theme toggle's, 36px high, muted; the frame turns ink on hover and accent while open, and the chevron turns. Give it an accessible name that includes the current choice (`aria-label`, or `aria-labelledby` pointing at a visible label and the shown value).
- **Panel:** a ruled, raised sheet with the floating shadow, items 44px high, separated by faint lines. The current choice is plain text or a button in the accent with `aria-current="true"`. Right-aligned under the button; `ct-dropdown--field` aligns it to the left.
- **Items** show the pointing hand, the current one included (a click on it only closes the panel). They are links (a choice that goes to another page: the language menu) or `<button type="button" data-value="…">` (a choice that sets a value: the Notes sort, wired by `bindLists()`, which updates `aria-current` and the text of `[data-dropdown-value]`). An optional `ct-dropdown__code` before the name is a short code in muted small caps.
- **`ct-dropdown--field`** is the form-sized variant: the height (48px), type and raised ground of an input, at least 220px wide, with a visible label above in a `ct-field`. Use it in forms and bars next to inputs; the plain one in the header.
- Choices only, no nested menus, no checkboxes. Two to six items; for more, use a list or a search.
