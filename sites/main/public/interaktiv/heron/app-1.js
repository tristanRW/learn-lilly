// Heronsche Flächenformel: the triangle explorer and the live values under the proof steps.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var ia = $('ia'), ib = $('ib'), ic = $('ic');
  var show = { height: true, incircle: false };
  // Numbers the Austrian way: decimal comma.
  function num(x) { return String(x).replace('.', ','); }
  function fmt(x, d) {
    if (!isFinite(x)) return '–';
    d = d === undefined ? 2 : d;
    var p = Math.pow(10, d), v = Math.round(x * p) / p;
    return num(Object.is(v, -0) ? 0 : v);
  }
  function set(el, attrs) { for (var k in attrs) el.setAttribute(k, attrs[k]); }

  function draw() {
    var a = +ia.value, b = +ib.value, c = +ic.value;
    $('oa').textContent = num(a); $('ob').textContent = num(b); $('oc').textContent = num(c);
    var s = (a + b + c) / 2, F = [s, s - a, s - b, s - c], P = F[0] * F[1] * F[2] * F[3];
    var ok = F[1] > 0 && F[2] > 0 && F[3] > 0;

    var labels = ['s', 's − a', 's − b', 's − c'];
    var cols = ['var(--l-ink-3)', 'var(--l-a)', 'var(--l-b)', 'var(--l-c)'];
    var html = '';
    for (var i = 0; i < 4; i++) {
      var w = Math.max(0, (F[i] / s) * 100), bad = F[i] <= 0;
      html += '<span class="lbl">' + labels[i] + '</span><div class="track"><div class="fill" style="width:' + w +
        '%;background:' + (bad ? 'var(--l-err)' : cols[i]) + '"></div></div><span class="val"' +
        (bad ? ' style="color:var(--l-err)"' : '') + '>' + fmt(F[i]) + '</span>';
    }
    $('factors').innerHTML = html;
    $('rs').textContent = fmt(s); $('rp').textContent = fmt(P);

    var st = $('status');
    var g = ['tri', 'sa', 'sb', 'sc', 'la', 'lb', 'lc', 'vA', 'vB', 'vC'];
    if (!ok) {
      var zero = Math.min(F[1], F[2], F[3]) === 0;
      g.forEach(function (id) { $(id).style.display = 'none'; });
      $('g-height').style.display = 'none'; $('g-incircle').style.display = 'none'; $('g-tangent').textContent = '';
      $('flat').textContent = zero ? 'Flach: Das Dreieck fällt zu einer Strecke zusammen' : 'Kein Dreieck: Eine Seite ist zu lang';
      $('rA').textContent = zero ? '0' : 'keine';
      $('rH').textContent = '–'; $('rR').textContent = '–';
      var longest = num(Math.max(a, b, c));
      st.className = 'status bad';
      st.textContent = zero
        ? 'Die längste Seite (' + longest + ') ist genau so lang wie die beiden anderen zusammen. Ein Faktor ist 0, also ist auch die Fläche 0.'
        : 'Die längste Seite (' + longest + ') ist länger als die beiden anderen zusammen. Ein Faktor ist negativ, das Produkt unter der Wurzel auch, und es gibt keine Fläche.';
      updateSteps(a, b, c, false);
      return;
    }
    g.forEach(function (id) { $(id).style.display = ''; });
    $('flat').textContent = '';

    var x = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(Math.max(0, b * b - x * x));
    var minX = Math.min(0, x), maxX = Math.max(c, x), W = maxX - minX;
    var k = Math.min(520 / W, 270 / Math.max(h, 0.001));
    var ox = 300 - (W * k) / 2 - minX * k, oy = 310;
    var A = [ox, oy], B = [ox + c * k, oy], C = [ox + x * k, oy - h * k];
    set($('tri'), { points: [A, B, C].map(function (p) { return p.join(','); }).join(' ') });
    set($('sa'), { x1: B[0], y1: B[1], x2: C[0], y2: C[1] });
    set($('sb'), { x1: A[0], y1: A[1], x2: C[0], y2: C[1] });
    set($('sc'), { x1: A[0], y1: A[1], x2: B[0], y2: B[1] });
    var G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    function put(id, p, q, off) {
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = mx - G[0], dy = my - G[1], L = Math.hypot(dx, dy) || 1;
      set($(id), { x: mx + (dx / L) * off - 5, y: my + (dy / L) * off + 6 });
    }
    put('la', B, C, 18); put('lb', A, C, 18); put('lc', A, B, 18);
    function vput(id, p) {
      var dx = p[0] - G[0], dy = p[1] - G[1], L = Math.hypot(dx, dy) || 1;
      set($(id), { x: p[0] + (dx / L) * 16 - 4, y: p[1] + (dy / L) * 16 + 5 });
    }
    vput('vA', A); vput('vB', B); vput('vC', C);

    // Height on c
    var foot = [C[0], oy];
    set($('hline'), { x1: C[0], y1: C[1], x2: foot[0], y2: foot[1] });
    var q = 8, dir = foot[0] < A[0] + q ? 1 : -1;
    set($('hsq'), { d: 'M' + (foot[0] + dir * q) + ' ' + oy + ' L' + (foot[0] + dir * q) + ' ' + (oy - q) + ' L' + foot[0] + ' ' + (oy - q) });
    set($('hlab'), { x: C[0] + 6, y: (C[1] + oy) / 2 });
    $('g-height').style.display = show.height ? '' : 'none';

    // Incircle and tangent lengths
    var area = Math.sqrt(P), r = area / s;
    var I = [(a * A[0] + b * B[0] + c * C[0]) / (2 * s), (a * A[1] + b * B[1] + c * C[1]) / (2 * s)];
    set($('inc'), { cx: I[0], cy: I[1], r: r * k });
    set($('rline'), { x1: I[0], y1: I[1], x2: I[0], y2: oy });
    set($('rlab'), { x: I[0] + 5, y: (I[1] + oy) / 2 + 5 });
    var tg = $('g-tangent'); tg.textContent = '';
    if (show.incircle) {
      var along = function (p, qq, dist, len) { return [p[0] + ((qq[0] - p[0]) * dist) / len, p[1] + ((qq[1] - p[1]) * dist) / len]; };
      var segs = [
        [A, B, s - a, c, 'var(--l-a)'], [A, C, s - a, b, 'var(--l-a)'],
        [B, A, s - b, c, 'var(--l-b)'], [B, C, s - b, a, 'var(--l-b)'],
        [C, A, s - c, b, 'var(--l-c)'], [C, B, s - c, a, 'var(--l-c)'],
      ];
      var ns = 'http://www.w3.org/2000/svg';
      segs.forEach(function (sg) {
        var e = along(sg[0], sg[1], sg[2], sg[3]);
        var ln = document.createElementNS(ns, 'line');
        set(ln, { x1: sg[0][0], y1: sg[0][1], x2: e[0], y2: e[1], stroke: sg[4], 'stroke-opacity': '.35' });
        tg.appendChild(ln);
      });
    }
    $('g-incircle').style.display = show.incircle ? '' : 'none';

    $('rA').textContent = fmt(area); $('rH').textContent = fmt(0.5 * c * h); $('rR').textContent = fmt(r * s);
    st.className = 'status';
    st.textContent = show.incircle
      ? 'Die breiten Streifen sind die Tangentenabschnitte: bei A s − a = ' + fmt(s - a) + ', bei B s − b = ' + fmt(s - b) +
        ', bei C s − c = ' + fmt(s - c) + '. Inkreisradius r = ' + fmt(r) + '.'
      : 'Alle drei Wege ergeben dieselbe Fläche. Schalte den Inkreis ein, um zu sehen, was s − a, s − b und s − c messen.';
    updateSteps(a, b, c, true);
  }

  function updateSteps(a, b, c, ok) {
    var s = (a + b + c) / 2;
    var cosC = (a * a + b * b - c * c) / (2 * a * b), sin2 = 1 - cosC * cosC;
    var X = 2 * a * b, Y = a * a + b * b - c * c;
    var vals = [
      ok ? 'A = ½ · ' + num(a) + ' · ' + num(b) + ' · ' + fmt(Math.sqrt(Math.max(0, sin2)), 4) + ' = ' + fmt(0.5 * a * b * Math.sqrt(Math.max(0, sin2))) : 'sin γ = 0 oder nicht definiert: kein Dreieck',
      '4 · ' + num(a) + '² · ' + num(b) + '² · ' + fmt(sin2, 4) + ' = ' + fmt(4 * a * a * b * b * sin2),
      fmt(X) + '² − ' + fmt(X * cosC) + '² = ' + fmt(X * X - X * cosC * (X * cosC)),
      fmt(X) + '² − ' + fmt(Y) + '² = ' + fmt(X * X - Y * Y),
      '[' + fmt(X - Y) + '] · [' + fmt(X + Y) + '] = ' + fmt((X - Y) * (X + Y)),
      '[' + fmt(c * c - (a - b) * (a - b)) + '] · [' + fmt((a + b) * (a + b) - c * c) + '] = ' + fmt((c * c - (a - b) * (a - b)) * ((a + b) * (a + b) - c * c)),
      fmt(c - a + b) + ' · ' + fmt(c + a - b) + ' · ' + fmt(a + b - c) + ' · ' + fmt(a + b + c) + ' = ' + fmt((c - a + b) * (c + a - b) * (a + b - c) * (a + b + c)),
      '16 · ' + fmt(s) + ' · ' + fmt(s - a) + ' · ' + fmt(s - b) + ' · ' + fmt(s - c) + ' = ' + fmt(16 * s * (s - a) * (s - b) * (s - c)),
      ok ? '√(' + fmt(s * (s - a) * (s - b) * (s - c)) + ') = ' + fmt(Math.sqrt(s * (s - a) * (s - b) * (s - c))) : 'Produkt ≤ 0: keine Fläche',
    ];
    var els = document.querySelectorAll('#steps .live');
    for (var i = 0; i < els.length; i++) els[i].textContent = 'a = ' + num(a) + ', b = ' + num(b) + ', c = ' + num(c) + ':  ' + vals[i];
  }

  [ia, ib, ic].forEach(function (el) { el.addEventListener('input', draw); });
  document.querySelectorAll('[data-p]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = btn.getAttribute('data-p').split(',');
      ia.value = p[0]; ib.value = p[1]; ic.value = p[2]; draw();
    });
  });
  function toggle(id, key) {
    var btn = $(id);
    btn.addEventListener('click', function () {
      show[key] = !show[key]; btn.setAttribute('aria-pressed', show[key] ? 'true' : 'false'); draw();
    });
  }
  toggle('t-height', 'height'); toggle('t-incircle', 'incircle');
  draw();
})();
