# ConsentBanner

The first layer of consent: a notice at the foot of the viewport that asks for a decision while a service that needs consent has none. A ruled line on top, `paper-raised` ground; on the left a few sentences — that optional services run only with consent, that it is voluntary and can be withdrawn, any transfer outside the EU, links to the privacy policy and the cookie declaration — and on the right three small buttons of **equal weight**: Accept all, Reject all, Settings. On phones the buttons move below the text and wrap onto a second line when their words are long (German). **It names no category, service or cookie**: those are in the dialog behind Settings (CookieSettings) and on the declaration page.

```html
<section class="ct-consent" aria-label="Cookie settings" data-consent-banner hidden>
  <div class="ct-consent__inner">
    <div class="ct-consent__text ct-scroll">
      <p>With your consent, this site uses optional services. Without it, only what is strictly necessary runs.</p>
      <p>Your consent is voluntary and can be withdrawn at any time under “Cookie settings” at the foot of every page. More in the <a href="/en/privacy/">privacy policy</a> and the <a href="/en/cookies/">cookie declaration</a>.</p>
    </div>
    <div class="ct-consent__actions">
      <button class="ct-btn ct-btn--small ct-framed ct-focusable" type="button" data-consent-action="accept-all">Accept all</button>
      <button class="ct-btn ct-btn--small ct-framed ct-focusable" type="button" data-consent-action="reject-all">Reject all</button>
      <button class="ct-btn ct-btn--small ct-framed ct-focusable" type="button" data-consent-action="settings">Settings</button>
    </div>
  </div>
</section>
```

- Rendered by `@tristanrw/consent` (`components/ConsentBanner.astro`) from the site's consent registry, and **only while a category other than strictly necessary is in use**. A site that stores only what is necessary has no banner.
- **The last element in `<body class="ct-site">`**, after the footer and the dialog. It is `position: sticky; bottom: 0`, so while the page scrolls it stays at the foot of the viewport, and at the end of the page it sits below the footer instead of covering the legal links.
- **Hidden in the markup.** The consent manager shows it only while a decision is missing (none stored, expired, a new service, a raised policy version), so without JavaScript — when nothing optional can run anyway — and for a visitor who decided, it never appears and never flashes.
- **No button is pushed:** all three share one style; none is primary. No close icon: the way out is a decision. Not a wall: the page stays fully usable behind it.
- `.ct-consent__text` holds one to three short paragraphs; links in it are underlined. It is at most 40% of the viewport's height and scrolls beyond that (with `.ct-scroll`), so the buttons always stay in reach on a small phone.
