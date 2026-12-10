/* @ds-bundle: {"format":4,"namespace":"Contour","components":[]} */
/* Contour — the small amount of behaviour the system needs, as plain
   JavaScript (no framework). Everything visual lives in bundle.css.
   On the site: the saved theme is applied before the first paint by theme-init.js,
   a separate blocking script in <head> (see "Theme switching in Astro" in the
   README); the rest of this file (theme toggle, menu, peel) can be loaded as one
   ordinary script. */
(function () {
  var KEY = 'theme';

  /* The few words this file puts on the page itself. The language is the one of
     <html lang>: German for "de" (also "de-AT"), English for anything else. */
  var WORDS = {
    en: { paper: 'Switch to the Paper theme', blueprint: 'Switch to the Blueprint theme', copy: 'Copy', copied: 'Copied', of: 'of' },
    de: { paper: 'Zum Paper-Design wechseln', blueprint: 'Zum Blueprint-Design wechseln', copy: 'Kopieren', copied: 'Kopiert', of: 'von' }
  };
  function words() {
    return /^de(-|$)/i.test(document.documentElement.lang || '') ? WORDS.de : WORDS.en;
  }

  function saved() {
    try { return window.sessionStorage.getItem(KEY) || window.localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function preferred() {
    var s = saved();
    if (s === 'light' || s === 'dark') return s;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function current() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function label(theme) {
    return theme === 'dark' ? words().paper : words().blueprint;
  }

  function syncToggles() {
    var t = current();
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-label', label(t));
  }

  /* A picked theme holds for the visit (sessionStorage, gone when the tab closes). It is
     remembered for later visits (localStorage) only while <html> has data-theme-remember:
     the site sets that attribute when it may store the choice for longer (on the
     tristanrw.info sites, the consent manager, once "Preferences" are allowed). */
  function setTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    if (persist) {
      try { window.sessionStorage.setItem(KEY, theme); } catch (e) {}
      if (document.documentElement.hasAttribute('data-theme-remember')) {
        try { window.localStorage.setItem(KEY, theme); } catch (e) {}
      }
    }
    syncToggles();
  }

  function toggleTheme() {
    setTheme(current() === 'dark' ? 'light' : 'dark', true);
  }

  function bindThemeToggles() {
    document.addEventListener('click', function (event) {
      var target = event.target;
      var button = target && target.closest ? target.closest('[data-theme-toggle]') : null;
      if (button) toggleTheme();
    });
    syncToggles();
  }

  /* The mobile menu is a native <details>, so it opens and closes without
     JavaScript. These additions make it behave like a menu: Escape closes it
     and returns focus to the button, and a click outside or on a link closes it.
     Dropdowns (details.ct-dropdown) are handled the same way. */
  function bindMenus() {
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      var open = document.querySelectorAll('details.ct-menu[open], details.ct-dropdown[open]');
      for (var i = 0; i < open.length; i++) {
        open[i].removeAttribute('open');
        var summary = open[i].querySelector('summary');
        if (summary) summary.focus();
      }
    });
    document.addEventListener('click', function (event) {
      var open = document.querySelectorAll('details.ct-menu[open], details.ct-dropdown[open]');
      for (var i = 0; i < open.length; i++) {
        var inside = open[i].contains(event.target);
        var onLink = inside && event.target.closest && event.target.closest('a, .ct-dropdown__panel button, .ct-dropdown__panel [aria-current]');
        if (!inside || onLink) open[i].removeAttribute('open');
      }
    });
  }


  /* ---------------------------------------------------------------------
     Peel. A project card, a primary button and a secondary button are each
     a ruled frame on the page with a sheet inside (.ct-card__sheet,
     .ct-btn__sheet). As the mouse comes within `approach` px, the sheet
     starts to curl up toward it: half lifted at the edge, fully lifted at
     the centre. The frame stays where it is, and a hatched shadow falls
     outward from the lifted edge, a little more down than sideways.
     Buttons lift more steeply over a shorter curl, and pressing the mouse
     button presses the sheet flat again.

     How it is drawn: the sheet bends like paper rolled round a cylinder —
     flat up to a fold line, then curved. The curved part is `strips` thin
     rigid strips, each a window (overflow: hidden) holding a copy of the
     sheet, placed with a 3D matrix. While a card moves only transforms and
     window widths change, so nothing is repainted. The real sheet is only
     hidden meanwhile, so links, focus and screen readers keep working.
     Mouse and pen only (touch has no hover); nothing under
     prefers-reduced-motion. */
  var PEEL = {
    card: {
      lift: 45,          // degrees at the lifted edge, at full strength
      curl: 0.25,        // how far the bend reaches, as a share of the sheet in the peel direction
      distance: 1500,    // perspective viewing distance, px
      approach: 20,      // px outside the sheet where lifting starts
      reach: 0.5,        // shadow offset per px of lift height
      press: false,      // pressing the mouse button flattens the sheet
      stiffness: 320,    // spring: "card stock"
      damping: 34,
      strips: 8
    },
    button: {
      lift: 60, curl: 0.25, distance: 1500, approach: 20, reach: 0.5,
      press: true, stiffness: 320, damping: 34, strips: 8
    }
  };
  var SHADOW = [0.4, 0.92];   // the fixed part of the shadow's fall: mostly down, a little right
  var peels = [];
  var pointer = null;
  var listening = false;
  var aimQueued = false;
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function num(n) { return Math.abs(n) < 1e-9 ? '0' : n.toFixed(4); }
  function px(n) { return n.toFixed(2) + 'px'; }

  // the part of the sheet with base <= u·p <= end, as a clip-path
  function band(ux, uy, a, b) {
    var B = 5000, vx = -uy, vy = ux;
    var pts = [[ux * a + vx * B, uy * a + vy * B], [ux * b + vx * B, uy * b + vy * B],
               [ux * b - vx * B, uy * b - vy * B], [ux * a - vx * B, uy * a - vy * B]];
    return 'polygon(' + pts.map(function (p) { return px(p[0]) + ' ' + px(p[1]); }).join(',') + ')';
  }

  // outline of the rectangle beyond the fold line, with points every 6px
  function liftedOutline(W, H, ux, uy, s0) {
    var rect = [[0, 0], [W, 0], [W, H], [0, H]], out = [], dense = [], i, j;
    function g(p) { return ux * p[0] + uy * p[1] - s0; }
    for (i = 0; i < 4; i++) {
      var a = rect[i], b = rect[(i + 1) % 4], ga = g(a), gb = g(b);
      if (ga >= 0) out.push(a);
      if ((ga >= 0) !== (gb >= 0)) { var t = ga / (ga - gb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    for (i = 0; i < out.length; i++) {
      var p = out[i], q = out[(i + 1) % out.length];
      var n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6));
      for (j = 0; j < n; j++) dense.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]);
    }
    return dense;
  }

  function copyOf(sheet) {
    var c = sheet.cloneNode(true);
    c.classList.remove('is-peeling');
    c.classList.add('ct-peel__copy');
    c.setAttribute('aria-hidden', 'true');
    c.inert = true;
    var ids = c.querySelectorAll('[id]');
    for (var i = 0; i < ids.length; i++) ids[i].removeAttribute('id');
    if (c.id) c.removeAttribute('id');
    return c;
  }

  function Peel(card, kind) {
    var tag = kind === 'button' ? 'span' : 'div';   // buttons may only hold phrasing content
    this.card = card;
    this.kind = kind;
    this.cfg = PEEL[kind];
    this.sheet = card.querySelector(kind === 'button' ? ':scope > .ct-btn__sheet' : '.ct-card__sheet');
    this.stage = document.createElement(tag);
    this.stage.className = kind === 'button' ? 'ct-btn__peel' : 'ct-card__peel';
    this.stage.setAttribute('aria-hidden', 'true');
    this.shadow = document.createElement(tag);
    this.shadow.className = 'ct-peel__shadow';
    this.stage.appendChild(this.shadow);
    card.appendChild(this.stage);
    this.s = 0; this.v = 0; this.st = 0;
    this.d = [0.6, 0.8]; this.dv = [0, 0]; this.dt = [0.6, 0.8];
    this.parts = null; this.raf = 0; this.last = 0; this.pinned = false;
    card._ctPeel = this;
    var me = this;
    // The copies have the size the sheet had when the peel started. If the sheet changes size
    // while it is lifted (a late font, text zoom, a reflowing grid) they are drawn again.
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        if (me.parts) { me.teardown(); me.render(); }
      }).observe(this.sheet);
    }
    card.addEventListener('pointerdown', function (e) {
      if (!me.cfg.press || (e.pointerType !== 'mouse' && e.pointerType !== 'pen')) return;
      me.pressed = true; card.classList.add('is-pressed'); me.st = 0; me.go();
    });
    window.addEventListener('pointerup', function () {
      if (!me.pressed) return;
      me.pressed = false; card.classList.remove('is-pressed'); queueAim();
    });
    var pin = card.getAttribute('data-peel-pin');
    if (pin) {
      var v = pin.split(/\s+/).map(Number);
      var l = Math.hypot(v[0], v[1]) || 1;
      this.pinned = true;
      this.d = this.dt = [v[0] / l, v[1] / l];
      this.s = this.st = v.length > 2 ? v[2] : 1;
      var self = this;
      var draw = function () { self.render(); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else draw();
    }
  }

  Peel.prototype.aim = function (x, y) {
    if (this.pinned) return;
    var st = 0, cfg = this.cfg;
    var off = this.pressed || this.card.disabled || this.card.getAttribute('aria-disabled') === 'true';
    if (x != null && !reduceMQ.matches && !off) {
      var r = this.sheet.getBoundingClientRect();
      var dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), t;
      if (dx === 0 && dy === 0) {
        var din = Math.min(x - r.left, r.right - x, y - r.top, r.bottom - y);
        t = 0.5 + 0.5 * Math.min(1, din / (Math.min(r.width, r.height) / 2));
      } else {
        t = cfg.approach > 0 ? 0.5 * (1 - Math.hypot(dx, dy) / cfg.approach) : 0;
      }
      st = t <= 0 ? 0 : smooth(0, 1, t);
      var cx = x - (r.left + r.width / 2), cy = y - (r.top + r.height / 2), l = Math.hypot(cx, cy);
      if (l > 12 && st > 0) this.dt = [cx / l, cy / l];
    }
    if (st !== this.st) { this.st = st; this.go(); }
  };

  Peel.prototype.go = function () {
    var self = this;
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(function (t) { self.tick(t); }); }
  };

  Peel.prototype.tick = function (now) {
    var self = this, dt = Math.min(0.032, (now - this.last) / 1000), k = this.cfg.stiffness, c = this.cfg.damping, n, i;
    this.last = now;
    for (n = 0; n < 4; n++) {
      var h = dt / 4;
      this.v += (k * (this.st - this.s) - c * this.v) * h; this.s += this.v * h;
      for (i = 0; i < 2; i++) {
        this.dv[i] += (k * 0.8 * (this.dt[i] - this.d[i]) - c * 0.9 * this.dv[i]) * h;
        this.d[i] += this.dv[i] * h;
      }
    }
    var settled = Math.abs(this.st - this.s) < 5e-4 && Math.abs(this.v) < 5e-4;
    if (this.s > 0.002 && Math.hypot(this.dt[0] - this.d[0], this.dt[1] - this.d[1]) > 1e-3) settled = false;
    this.render();
    if (settled && this.st === 0) { this.teardown(); this.raf = 0; return; }
    this.raf = settled ? 0 : requestAnimationFrame(function (t) { self.tick(t); });
  };

  Peel.prototype.build = function () {
    // exact (fractional) size: a copy rounded down by even a fraction of a pixel
    // can wrap a label that exactly fits
    var box = this.sheet.getBoundingClientRect(), W = box.width, H = box.height;
    // a one-line button label must stay on one line in every copy
    var oneLine = false;
    if (this.kind === 'button') {
      var range = document.createRange(); range.selectNodeContents(this.sheet);
      var rects = range.getClientRects(), top = rects.length ? rects[0].top : 0;
      oneLine = Array.prototype.every.call(rects, function (r) { return Math.abs(r.top - top) < 2; });
    }
    this.W = W; this.H = H;
    var flat = copyOf(this.sheet);
    flat.classList.add('ct-peel__copy--flat');
    flat.style.width = W + 'px'; flat.style.height = H + 'px';
    if (oneLine) flat.style.whiteSpace = 'nowrap';
    this.stage.appendChild(flat);
    this.parts = [{ win: flat, inner: null }];
    // a see-through sheet has no paper to cast a shadow
    var bg = getComputedStyle(this.sheet).backgroundColor;
    this.clear = bg === 'transparent' || /rgba\(.*,\s*0\)$/.test(bg);
    for (var i = 0; i < this.cfg.strips; i++) {
      var win = document.createElement(this.kind === 'button' ? 'span' : 'div');
      win.className = 'ct-peel__strip';
      var c = copyOf(this.sheet);
      c.style.width = W + 'px'; c.style.height = H + 'px';
      if (oneLine) c.style.whiteSpace = 'nowrap';
      win.appendChild(c);
      this.stage.appendChild(win);
      this.parts.push({ win: win, inner: c });
    }
    this.sheet.classList.add('is-peeling');
  };

  Peel.prototype.teardown = function () {
    if (this.parts) this.parts.forEach(function (p) { p.win.remove(); });
    this.parts = null;
    this.sheet.classList.remove('is-peeling');
    this.shadow.classList.remove('is-on');
  };

  // Window p shows the band base <= u·p <= base + width of the sheet: its box
  // runs along u (width) and across the sheet along v (vmin…vmax); M then bends it.
  Peel.prototype.place = function (p, ux, uy, base, width, vmin, vspan, M) {
    var vx = -uy, vy = ux;
    p.win.style.width = Math.max(0, width).toFixed(2) + 'px';
    p.win.style.height = vspan.toFixed(2) + 'px';
    p.win.style.transform = M + ' matrix(' + [num(ux), num(uy), num(vx), num(vy), num(ux * base + vx * vmin), num(uy * base + vy * vmin)].join(',') + ')';
    p.inner.style.transform = 'matrix(' + [num(ux), num(vx), num(uy), num(vy), num(-base), num(-vmin)].join(',') + ')';
  };

  Peel.prototype.render = function () {
    var s = Math.max(0, this.s);
    if (s < 0.002 && this.st === 0) { this.teardown(); return; }
    if (!this.parts) this.build();
    var cfg = this.cfg;
    this.stage.style.perspective = cfg.distance + 'px';
    var W = this.W, H = this.H;
    var ux = this.d[0], uy = this.d[1], ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    var proj = [0, ux * W, uy * H, ux * W + uy * H];
    var smax = Math.max.apply(null, proj), smin = Math.min.apply(null, proj), span = smax - smin;
    var vproj = [0, -uy * W, ux * H, -uy * W + ux * H];
    var vmin = Math.min.apply(null, vproj) - 2, vspan = Math.max.apply(null, vproj) + 2 - vmin;
    var R = Math.max(8, span * cfg.curl * (0.55 + 0.45 * s));
    var phi = cfg.lift * s * Math.PI / 180;
    var s0 = smax - R, kap = phi / R;
    function Sf(t) { return kap < 1e-6 ? s0 + t : s0 + Math.sin(kap * t) / kap; }
    function Zf(t) { return kap < 1e-6 ? 0 : (1 - Math.cos(kap * t)) / kap; }

    this.parts[0].win.style.clipPath = band(ux, uy, -5000, s0 + 1.5);
    var N = cfg.strips;
    for (var i = 0; i < N; i++) {
      var t0 = R * i / N, t1 = R * (i + 1) / N, dt = t1 - t0;
      var S0 = Sf(t0), Z0 = Zf(t0), S1 = Sf(t1), Z1 = Zf(t1);
      var kc = (S1 - S0) / dt, ks = (Z1 - Z0) / dt, base = s0 + t0;
      var m00 = 1 + (kc - 1) * ux * ux, m01 = (kc - 1) * ux * uy, m11 = 1 + (kc - 1) * uy * uy;
      var T = (S0 - base) - base * (kc - 1), tz = Z0 - base * ks;
      var M = 'matrix3d(' + [num(m00), num(m01), num(ks * ux), 0, num(m01), num(m11), num(ks * uy), 0, 0, 0, 1, 0, num(ux * T), num(uy * T), num(tz), 1].join(',') + ')';
      var ov = i === 0 ? 1 : 0.5, end = i === N - 1 ? smax + 2 : base + dt + 0.5;
      this.place(this.parts[i + 1], ux, uy, base - ov, end - (base - ov), vmin, vspan, M);
    }

    if (phi > 0.002 && !this.clear) {
      var K = cfg.reach, OFF = 80, lx = 0.7 * ux + 0.3 * SHADOW[0], ly = 0.7 * uy + 0.3 * SHADOW[1];
      var pts = liftedOutline(W, H, ux, uy, s0).map(function (p) {
        var t = Math.max(0, ux * p[0] + uy * p[1] - s0), shift = Sf(t) - (s0 + t), z = Zf(t);
        return px(p[0] + ux * shift + lx * z * K + OFF) + ' ' + px(p[1] + uy * shift + ly * z * K + OFF);
      });
      this.shadow.style.clipPath = 'polygon(' + pts.join(',') + ')';
      this.shadow.classList.add('is-on');
    } else {
      this.shadow.classList.remove('is-on');
    }
  };

  function aimAll() {
    aimQueued = false;
    for (var i = 0; i < peels.length; i++) peels[i].aim(pointer ? pointer.x : null, pointer ? pointer.y : null);
  }
  function queueAim() { if (!aimQueued) { aimQueued = true; requestAnimationFrame(aimAll); } }

  function listen() {
    if (listening) return;
    listening = true;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pointer = { x: e.clientX, y: e.clientY };
      queueAim();
    }, { passive: true });
    document.addEventListener('pointerout', function (e) { if (!e.relatedTarget) { pointer = null; queueAim(); } });
    window.addEventListener('scroll', function () { if (pointer) queueAim(); }, { passive: true });
    window.addEventListener('resize', function () {
      peels.forEach(function (p) { if (p.parts) { p.teardown(); p.render(); } });
    });
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', queueAim);
  }

  function bindPeel(options) {
    ['card', 'button'].forEach(function (kind) {
      var o = options && options[kind];
      if (o) for (var k in o) if (Object.prototype.hasOwnProperty.call(PEEL[kind], k)) PEEL[kind][k] = o[k];
    });
    peels = peels.filter(function (p) { return p.card.isConnected; });
    var cards = document.querySelectorAll('.ct-card'), i;
    for (i = 0; i < cards.length; i++) {
      if (!cards[i]._ctPeel && cards[i].querySelector('.ct-card__sheet')) peels.push(new Peel(cards[i], 'card'));
    }
    var sheets = document.querySelectorAll('.ct-btn > .ct-btn__sheet');
    for (i = 0; i < sheets.length; i++) {
      var btn = sheets[i].parentNode;
      if (!btn._ctPeel) peels.push(new Peel(btn, 'button'));
    }
    listen();
  }


  /* Code blocks: the "Copy" button in a code block's title strip copies the
     code without line numbers and without lines a diff marks as removed.
     The button is rendered hidden and only shown here, so without
     JavaScript there is no button that does nothing. */
  function bindCodeCopy() {
    var buttons = document.querySelectorAll('[data-code-copy]');
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      if (b._ctCopy || !(navigator.clipboard && navigator.clipboard.writeText)) continue;
      b._ctCopy = true;
      b.textContent = words().copy;
      b.hidden = false;
      b.setAttribute('aria-live', 'polite');
      b.addEventListener('click', function (event) {
        var btn = event.currentTarget;
        var fig = btn.closest('.ct-code');
        var code = fig && fig.querySelector('pre code');
        if (!code) return;
        var copy = code.cloneNode(true);
        var gone = copy.querySelectorAll('.line.diff.remove');
        for (var j = 0; j < gone.length; j++) {
          var next = gone[j].nextSibling;
          if (next && next.nodeType === 3 && next.nodeValue.charAt(0) === '\n') next.nodeValue = next.nodeValue.slice(1);
          gone[j].remove();
        }
        navigator.clipboard.writeText(copy.textContent.replace(/\n+$/, '')).then(function () {
          btn.textContent = words().copied;
          btn.classList.add('is-done');
          clearTimeout(btn._ctTimer);
          btn._ctTimer = setTimeout(function () { btn.textContent = words().copy; btn.classList.remove('is-done'); }, 1800);
        }, function () {
          var range = document.createRange(); range.selectNodeContents(code);
          var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
        });
      });
    }
  }


  /* Notes index: search and sort. Markup: a root with data-list-root holding
     a bar (data-list-bar, rendered hidden), a search input
     (data-list-search), a sort dropdown (data-list-sort on a details.ct-dropdown whose
     panel buttons carry data-value: newest, oldest, shortest, longest; the
     chosen one is aria-current and its text is shown in [data-dropdown-value]), a count (data-list-count), the list (data-list) of
     rows with data-date (ISO) and data-minutes, and an empty state
     (data-list-empty, with a [data-list-query] span and a
     [data-list-clear] button). Search matches every word, ignoring case and
     accents, in each row's title and description. The query and sort are
     kept in the address (?q=…&sort=…), so a search can be linked. */
  function fold(text) {
    return (text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
  }
  var SORTS = {
    newest: function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; },
    oldest: function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; },
    shortest: function (a, b) { return a.minutes - b.minutes || SORTS.newest(a, b); },
    longest: function (a, b) { return b.minutes - a.minutes || SORTS.newest(a, b); },
    grade: function (a, b) { return a.grade - b.grade || SORTS.newest(a, b); }
  };
  function bindLists() {
    var roots = document.querySelectorAll('[data-list-root]');
    for (var r = 0; r < roots.length; r++) (function (root) {
      if (root._ctList) return;
      root._ctList = true;
      var list = root.querySelector('[data-list]');
      var bar = root.querySelector('[data-list-bar]');
      var search = root.querySelector('[data-list-search]');
      var sort = root.querySelector('[data-list-sort]');
      var count = root.querySelector('[data-list-count]');
      var empty = root.querySelector('[data-list-empty]');
      if (!list || !search || !sort) return;
      var one = root.getAttribute('data-noun-one') || 'note', many = root.getAttribute('data-noun-many') || 'notes';
      var rows = Array.prototype.map.call(list.children, function (el) {
        var title = el.querySelector('.ct-post__title, .ct-card__title'), desc = el.querySelector('.ct-post__dek, .ct-card__desc');
        return { el: el, date: el.getAttribute('data-date') || '', minutes: +el.getAttribute('data-minutes') || 0,
                 grade: +el.getAttribute('data-grade-min') || 0,
                 text: fold((title ? title.textContent : '') + ' ' + (desc ? desc.textContent : '') + ' ' + (el.getAttribute('data-words') || '')) };
      });
      // Facet filters: a row [data-list-filter="<facet>"] of tags with data-value ("" = all); a row
      // matches when its data-<facet> lists the value (space-separated).
      var filterBox = root.querySelector('[data-list-filters]');
      var filters = Array.prototype.map.call(root.querySelectorAll('[data-list-filter]'), function (row) {
        return { name: row.getAttribute('data-list-filter'), row: row, value: '' };
      });
      function setFilter(f, value) {
        var tags = f.row.querySelectorAll('[data-value]'), found = false;
        for (var i = 0; i < tags.length; i++) if (tags[i].getAttribute('data-value') === value) found = true;
        f.value = found ? value : '';
        for (var j = 0; j < tags.length; j++) {
          if (tags[j].getAttribute('data-value') === f.value) tags[j].setAttribute('aria-current', 'true'); else tags[j].removeAttribute('aria-current');
        }
      }
      var sortItems = sort.querySelectorAll('[data-value]'), sortShown = sort.querySelector('[data-dropdown-value]'), sortValue = 'newest';
      function setSort(value) {
        sortValue = SORTS[value] ? value : 'newest';
        for (var i = 0; i < sortItems.length; i++) {
          var on = sortItems[i].getAttribute('data-value') === sortValue;
          if (on) sortItems[i].setAttribute('aria-current', 'true'); else sortItems[i].removeAttribute('aria-current');
          if (on && sortShown) sortShown.textContent = sortItems[i].textContent.trim();
        }
      }
      var params = new URLSearchParams(location.search);
      if (params.get('q')) search.value = params.get('q');
      setSort(params.get('sort'));
      filters.forEach(function (f) { setFilter(f, params.get(f.name) || ''); });
      function apply() {
        var terms = fold(search.value).split(/\s+/).filter(Boolean), shown = 0;
        rows.slice().sort(SORTS[sortValue]).forEach(function (row) {
          var hit = terms.every(function (t) { return row.text.indexOf(t) !== -1; }) &&
            filters.every(function (f) { return !f.value || (' ' + (row.el.getAttribute('data-' + f.name) || '') + ' ').indexOf(' ' + f.value + ' ') !== -1; });
          row.el.hidden = !hit;
          if (hit) shown++;
          list.appendChild(row.el);
        });
        if (count) count.textContent = shown === rows.length ? rows.length + ' ' + (rows.length === 1 ? one : many) : shown + ' ' + words().of + ' ' + rows.length + ' ' + many;
        if (empty) {
          empty.hidden = shown > 0;
          var q = empty.querySelector('[data-list-query]');
          if (q) q.textContent = search.value.trim();
        }
        var p = new URLSearchParams(location.search);
        if (search.value.trim()) p.set('q', search.value.trim()); else p.delete('q');
        if (sortValue !== 'newest') p.set('sort', sortValue); else p.delete('sort');
        filters.forEach(function (f) { if (f.value) p.set(f.name, f.value); else p.delete(f.name); });
        var qs = p.toString();
        try { history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
      }
      search.addEventListener('input', apply);
      sort.addEventListener('click', function (e) {
        var item = e.target.closest && e.target.closest('[data-value]');
        if (!item) return;
        setSort(item.getAttribute('data-value'));
        apply();
        var summary = sort.querySelector('summary');
        if (summary) summary.focus();
      });
      var clear = empty && empty.querySelector('[data-list-clear]');
      if (clear) clear.addEventListener('click', function () { search.value = ''; filters.forEach(function (f) { setFilter(f, ''); }); apply(); search.focus(); });
      filters.forEach(function (f) {
        f.row.addEventListener('click', function (e) {
          var tag = e.target.closest && e.target.closest('[data-value]');
          if (!tag) return;
          setFilter(f, tag.getAttribute('data-value'));
          apply();
        });
      });
      if (bar) bar.hidden = false;
      if (filterBox) filterBox.hidden = false;
      apply();
    })(roots[r]);
  }

  window.Contour = window.Contour || {};
  window.Contour.bindMenus = bindMenus;
  window.Contour.preferredTheme = preferred;
  window.Contour.setTheme = setTheme;
  window.Contour.toggleTheme = toggleTheme;
  window.Contour.bindThemeToggles = bindThemeToggles;
  window.Contour.bindPeel = bindPeel;
  window.Contour.bindCodeCopy = bindCodeCopy;
  window.Contour.bindLists = bindLists;
})();
