# SiteHeader

The top bar: wordmark on the left, the main nav, the small theme toggle and, on a site in several languages, the language dropdown at the far right (on phones the toggle and the language dropdown sit left of the Menu button, which is at the edge). The current page is drawn in the accent with a 1.5px underline.

```html
<div class="ct-header-wrap">
  <header class="ct-header">
    <a class="ct-wordmark" …>…</a>
    <nav class="ct-nav" aria-label="Main"><ul>
      <li><a href="/projects">Projects</a></li>
      <li><a href="/notes" aria-current="page">Notes</a></li>
      <li><a href="/about">About</a></li>
    </ul></nav>
    <!-- ThemeSwitch: before the menu in the markup, so the order on screen and the tab order agree -->
    <!-- Language dropdown (only on a site in several languages), right of the theme toggle; see Dropdown -->
    <details class="ct-dropdown">
      <summary class="ct-dropdown__btn ct-framed ct-focusable" aria-label="Change language: English"><span aria-hidden="true">EN</span><svg class="ct-icon ct-icon--chevron" …/></summary>
      <ul class="ct-dropdown__panel ct-framed" aria-label="Change language">
        <li><span aria-current="true"><b class="ct-dropdown__code">EN</b>English</span></li>
        <li><a href="/de/projekte/" lang="de" hreflang="de"><b class="ct-dropdown__code">DE</b>Deutsch</a></li>
      </ul>
    </details>
    <details class="ct-menu">
      <summary class="ct-btn ct-framed ct-focusable ct-menu__btn" aria-label="Menu"><svg class="ct-icon ct-icon--menu" …/><svg class="ct-icon ct-icon--close" …/></summary>
      <nav class="ct-menu__panel ct-framed" aria-label="Main"><ul>…same links…</ul></nav>
    </details>
  </header>
</div>
```
- **Language dropdown:** a Dropdown (see its README for the button, panel and behaviour) right of the theme toggle. The button shows the current language's code, its `aria-label` names the language in full; the panel lists every language by its own name with the code in front: the current one as plain text (`aria-current="true"`), every other as a link to the *same page* in that language, with `lang` and `hreflang`. Codes and names, never flags: a flag stands for a country, not a language. It stays visible on phones, between the toggle and the Menu button.
- The wrapper is a size container. From 600px the full nav shows (it fits on tablets in portrait); below 600px it is replaced by the Menu button.
- The mobile menu is a native `<details>` element, so it opens and closes without JavaScript. While it's open the button shows the close icon and draws its frame in the accent.
- `window.Contour.bindMenus()` (in `components/bundle.js`) adds what a menu should do on top: Escape closes it and returns focus to the button, and a click outside or on a link closes it. On a static Astro site each page also renders the menu closed.
- Services joins the nav only once something is bookable.
- **Skip link:** the first element in `<body>` is `<a class="ct-skip" href="#main">Skip to content</a>`; it is visible only while focused. `<main id="main">` needs no `tabindex`: browsers continue keyboard focus from the link's target.
