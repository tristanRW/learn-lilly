# SiteFooter

The footer as a drawing's title block: a drafted frame on `paper-sunken` with the wordmark and tagline, the revision date and an "Elsewhere" cell (on every site the one link to the Elsewhere section of the About page on tristanrw.info), followed by one line of fine print with the legal links.

```html
<div class="ct-footer-wrap"><footer class="ct-footer">
  <div class="ct-titleblock ct-framed">
    <div class="ct-tb"><!-- Wordmark --><p class="ct-tb__tagline">Things I build, and notes on building them.</p></div>
    <div class="ct-tb"><span class="ct-tb__k">Revised</span><span class="ct-tb__v">2026-09-29</span></div>
    <div class="ct-tb"><span class="ct-tb__k">Elsewhere</span><span class="ct-tb__links"><a href="https://tristanrw.info/en/about/#elsewhere">…About</a></span></div>
  </div>
  <p class="ct-footer__fine"><span>© 2026 Tristan</span><span class="ct-footer__legal"><a href="/datenschutz">Datenschutz</a><a href="/impressum">Impressum</a><a class="ct-btn ct-btn--small ct-framed ct-focusable" href="/datenschutz" data-cookie-settings>Cookie-Einstellungen</a></span></p>
</footer></div>
```
- "Revised" is the date of the newest content (the latest publication or revision date), set at build time; not the build date, so a rebuild of unchanged content keeps it.
- `ct-footer-wrap` is the size container the footer's gutters and columns respond to (a container's own rules cannot respond to itself), like `ct-header-wrap` for the header.
- Three cells from 900px, two below (the wordmark cell spans both), one column on phones.
- If you add a privacy page, its link goes next to Impressum in the fine print. Wrap the legal links in `<span class="ct-footer__legal">` to right-align them (before the language switch, if any).

## Cookie settings

The last item of the fine print is a small button (`ct-btn ct-btn--small ct-framed ct-focusable`, see Button) that opens the Cookie settings dialog (see CookieSettings). It is a link: give it `data-cookie-settings`; its `href` is the privacy page, which is where it leads without JavaScript. The dialog itself sits right after the footer.

The language dropdown is not in the footer: it lives in the header, right of the theme toggle (see SiteHeader).
