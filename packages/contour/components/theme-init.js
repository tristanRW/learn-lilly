// theme-init.js — applies the saved theme before the first paint, and marks the page as one with JavaScript
// (<html class="js">, so that CSS can reserve the room of things only JavaScript shows: the Notes search bar).
//
// Load it as a separate, blocking script in <head> (no async, defer or module):
//   <script src="/theme-init.js"></script>
// Not inline, so a Content Security Policy of script-src 'self' needs no exception.
// Not at the end of <body>: a first paint can overtake it and show Paper to a Blueprint reader.
// Same rule as preferred() in bundle.js: the saved choice (this visit's, then a remembered one),
// else the system setting. Where the choice is saved: see bundle.js, setTheme().
(function () {
  var saved = null;
  try {
    saved = sessionStorage.getItem('theme') || localStorage.getItem('theme');
  } catch (e) {
    // storage blocked: fall back to the system setting
  }
  var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.add('js');
  document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : dark ? 'dark' : 'light';
})();
