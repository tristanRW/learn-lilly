# ConsentEmbed

The click-to-load placeholder of an external embed (a video, a map) whose service needs consent. A ruled frame on `paper-raised`; inside, the service and the title of what would load, a sentence that loading it sends data to its provider with a link to the provider's privacy policy, and two small buttons: "Load this once" (this embed, this page view, no stored decision) and "Always allow <category>" (grants the category, as the Cookie settings would). **No preview image**: a thumbnail from the provider would already be a request to it.

```html
<figure class="ct-embed ct-framed" data-consent-embed="youtube-nocookie">
  <div class="ct-embed__notice">
    <p class="ct-embed__title"><span lang="en">YouTube</span>: A talk about maps</p>
    <p class="ct-embed__text">Loading this video sends data to Google. <a href="https://policies.google.com/privacy">Privacy policy</a></p>
    <div class="ct-embed__actions">
      <button class="ct-btn ct-btn--small ct-framed ct-focusable" type="button" data-consent-once>Load this once</button>
      <button class="ct-btn ct-btn--small ct-framed ct-focusable" type="button" data-consent-allow="external-media">Always allow External media</button>
    </div>
  </div>
  <iframe class="ct-embed__frame" data-cookie-consent="youtube-nocookie" data-src="https://www.youtube-nocookie.com/embed/…" title="A talk about maps" loading="lazy" allowfullscreen hidden></iframe>
</figure>
```

- Rendered by `@tristanrw/consent` (`components/ConsentEmbed.astro`, in MDX: `<ConsentEmbed service="…" src="…" title="…" lang="en" />`). The iframe keeps its address in `data-src` until the consent manager may load it; then the notice is hidden and the frame shown at 16∶9.
- The buttons are `hidden` in the markup and shown by the manager; without JavaScript a short line says the content needs JavaScript and consent.
- Margins like a figure in prose (`1.5em` above and below).
