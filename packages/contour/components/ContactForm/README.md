# ContactForm

**Not built on the site yet.** The form is struck until Tristan picks an email service; nothing on the site uses `ct-contact*`. The CSS and this recipe stay so it can be added later.

The Contact section of the About page: a short form on the left ("Write to me": name, email, message, **Send message**) and Elsewhere on the right; stacked below 900px, form first.

```html
<div class="ct-contact">
  <form class="ct-contact__form" action="/api/contact" method="post" novalidate>
    <h3>Write to me</h3>
    <!-- three Fields: name, email, message -->
    <div class="ct-contact__trap" aria-hidden="true"><label for="c-web">Leave this empty</label><input id="c-web" name="website" tabindex="-1" autocomplete="off"></div>
    <div class="ct-contact__foot">
      <button class="ct-btn ct-btn--primary ct-framed ct-focusable" type="submit"><span class="ct-btn__sheet">Send message</span></button>
      <p class="ct-contact__note">I use your address only to reply.</p>
    </div>
    <p class="ct-contact__status" role="status" data-state="sent">Thanks — your message is on its way. I reply within a few days.</p>
  </form>
  <div><h3>Elsewhere</h3><!-- Elsewhere --></div>
</div>
```
**States**
- *Invalid:* each Field shows its error in words under the field ("Enter an email address like name@example.com"), checked on submit, not while typing.
- *Sending:* the button is disabled and reads "Sending…".
- *Sent:* the status line (`data-state="sent"`) appears under the button and the fields are cleared.
- *Failed:* the status line in redline (`data-state="error"`) says what to do instead ("Try again, or write to …").

**Behaviour (for the site build)**
- It must work without JavaScript: the form posts to `/api/contact`, which redirects back to `/about?sent=1#contact` (or `?error=1`); the page shows the matching status line. With JavaScript it submits with `fetch` and shows the same lines without a reload.
- `/api/contact` is the one dynamic route of an otherwise static site: served by the Cloudflare Worker that hosts the site. The site is static with no adapter today, so adding it means an adapter and `export const prerender = false` on that one route (or a small separate Worker); decide that together with the email service. It drops anything with the hidden `website` field filled (a spam trap), checks the three fields, and sends the message by email. Which mail service it uses is still open. Cloudflare Turnstile can be added later if spam gets through.
- The note under the button stays true only if the message is not stored or used for anything else; the privacy page must say the same.
