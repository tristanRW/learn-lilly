# Elsewhere

Social profiles on the About page, as plain rows: the service in bold, the handle muted, the external arrow. Each row is one link. No brand logos: in this system topics and places are words.

```html
<ul class="ct-elsewhere" aria-label="Elsewhere">
  <li><a href="https://github.com/…" rel="me"><span class="ct-elsewhere__name">GitHub</span><span class="ct-elsewhere__handle">@handle</span><!-- arrow-up-right icon --></a></li>
</ul>
```
- `rel="me"` on every link, so profiles that support it can verify the site.
- Rows fill `accent-wash` on hover, like post rows; the service name turns accent and underlined.
- Order by how you'd like to be reached. Email doesn't go here: the contact form is next to it, and the footer already links it.
