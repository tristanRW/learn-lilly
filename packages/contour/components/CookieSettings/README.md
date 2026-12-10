# CookieSettings

The second layer of consent: the modal dialog behind the footer's "Cookie settings" button and the banner's Settings. One row per category in use: a head with the category's name and note and, beside them, its switch (strictly necessary is locked "Always active"; every other category has a `.ct-switch`); under the head, across the full width of the row, its services fold out (`.ct-dialog__service`, a `<details>`): provider, purpose, retention and the items they store, as a `.ct-legal` list. Then the visitor's consent ID, and Reject all / Accept all / Save selection of equal weight. While a site has nothing optional the dialog only lists what is stored and has one Close button.

```html
<dialog class="ct-dialog" id="cookie-settings" aria-labelledby="cookie-settings-title">
  <div class="ct-dialog__panel ct-framed">
    <h2 class="ct-dialog__title" id="cookie-settings-title">Cookie settings</h2>
    <div class="ct-dialog__body ct-scroll">
      <p>Choose which services may run. You can change this at any time.</p>
      <section class="ct-dialog__row" aria-labelledby="consent-strictly-necessary">
        <div class="ct-dialog__head">
          <div>
            <p class="ct-dialog__name" id="consent-strictly-necessary">Strictly necessary</p>
            <p class="ct-dialog__note">Needed for the site to work or for a function you asked for.</p>
          </div>
          <span class="ct-dialog__state">Always active</span>
        </div>
        <details class="ct-dialog__service">   <!-- the services: the full width of the row -->
          <summary>Theme</summary>
          <div class="ct-dialog__service-body">
            <dl class="ct-legal">…</dl>
          </div>
        </details>
      </section>
      <section class="ct-dialog__row" aria-labelledby="consent-tracking">
        <div class="ct-dialog__head">
          <div>
            <p class="ct-dialog__name" id="consent-tracking">Statistics</p>
            <p class="ct-dialog__note">Counting visits and how the site is used.</p>
          </div>
          <label class="ct-switch">
            <input type="checkbox" role="switch" data-consent-category="tracking" aria-labelledby="consent-tracking">
            <span class="ct-switch__track" aria-hidden="true"></span>
          </label>
        </div>
      </section>
      <div class="ct-dialog__id" data-consent-id-block hidden>
        <p class="ct-dialog__note">Consent ID (<time></time>): <code></code></p>
        <button class="ct-btn ct-btn--small ct-framed ct-focusable" type="button" data-consent-copy>Copy</button>
      </div>
      <p class="ct-dialog__note"><a href="/en/privacy/">Privacy policy</a> · <a href="/en/cookies/">Cookie declaration</a></p>
    </div>
    <form method="dialog" class="ct-dialog__actions">
      <button class="ct-btn ct-framed ct-focusable" type="submit" data-consent-action="reject-all"><span class="ct-btn__sheet">Reject all</span></button>
      <button class="ct-btn ct-framed ct-focusable" type="submit" data-consent-action="accept-all"><span class="ct-btn__sheet">Accept all</span></button>
      <button class="ct-btn ct-framed ct-focusable" type="submit" data-consent-action="save"><span class="ct-btn__sheet">Save selection</span></button>
    </form>
  </div>
</dialog>
```

- Rendered by `@tristanrw/consent` (`components/CookieSettings.astro`) from the site's consent registry; its behaviour is the consent manager's (`runtime/manager.ts`). The words come from the package, in the page's language.
- A native `<dialog>` opened with `showModal()`: the browser provides the focus trap, Escape to close, the backdrop and focus return. The buttons are in a `<form method="dialog">`, so closing needs no script.
- The `<dialog>` is only the transparent, positioned shell; the drawn panel is `.ct-dialog__panel` (a ruled frame, solid `paper-raised`, the floating shadow). Keep the shell free of padding: a click on the backdrop then has `dialog` itself as its target, which is how the manager closes it.
- **`.ct-dialog__body` scrolls, the title and the buttons stay.** A panel with a body is at most the viewport's height; the body is the scroll container and carries `.ct-scroll`, Contour's drawn scrollbar (see the README, "Scrollbars").
- **No button is pushed:** the three decision buttons share one style, none is primary, and they wrap on narrow screens. Escape or a click on the backdrop close without saving.
- **`.ct-switch`** is a 44 × 24 px toggle over a real checkbox (`role="switch"`), labelled by its category's name; `accent` when on, a visible focus ring, no motion under `prefers-reduced-motion`.
- **What is stored is a list, not prose:** inside a service, one `ct-dialog__list` item per entry, the key in `ct-dialog__key`.
- `.ct-dialog__id` shows the stored consent ID in the code font, broken anywhere; it is `hidden` until a decision exists.
- Opened by every `[data-cookie-settings]` element, the banner's Settings and `#cookie-settings` in the address. Without JavaScript the footer button is a link to the cookie declaration page, which carries the same information.
