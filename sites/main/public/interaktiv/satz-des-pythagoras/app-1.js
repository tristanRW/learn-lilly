(() => {
  const AREA = {mm:'mm²', cm:'cm²', dm:'dm²', m:'m²', km:'km²', LE:'FE'};
  const LBL = {a:'K₁', b:'K₂', c:'H'};
  const NAMES = {a:'Kathete K₁', b:'Kathete K₂', c:'Hypotenuse H'};
  const KEYS = ['a','b','c'];
  const PRESETS = [
    {v:[3,4,5], t:'3 · 4 · 5'},
    {v:[6,8,10], t:'6 · 8 · 10'},
    {v:[5,12,13], t:'5 · 12 · 13'},
    {v:[8,15,17], t:'8 · 15 · 17'},
    {v:[7,24,25], t:'7 · 24 · 25'},
    {v:[1,1,Math.SQRT2], t:'1 · 1 · √2'},
  ];
  const state = {mode:'c', vals:{a:3, b:4, c:5}, unit:'cm', grid:true, shown:{a:3, b:4, c:5}, valid:true};

  const $ = s => document.querySelector(s);
  const inputs = {a:$('#in-a'), b:$('#in-b'), c:$('#in-c')};
  const fields = {a:$('#f-a'), b:$('#f-b'), c:$('#f-c')};
  const errBox = $('#err'), eqsEl = $('#eqs'), stepsEl = $('#steps'), answerEl = $('#answer');
  const figWrap = $('#figWrap'), svg = $('#fig'), gDraw = $('#gDraw'), staleMsg = $('#staleMsg');
  const hA = $('#hA'), hB = $('#hB');

  /* ---------- Zahlen ---------- */
  const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
  const isExact = (x, d = 2) => Math.abs(x - round(x, d)) < 1e-9 * Math.max(1, Math.abs(x));
  const fmt = (x, d = 2) => round(x, d).toLocaleString('de-DE', {maximumFractionDigits: d, useGrouping: false});
  const fmtG = x => fmt(x, 3);                         // gegebene Seiten
  const fmtQ = x => fmt(x, 4);                         // Quadrate und Summen
  const fmtArea = x => (isExact(x, 2) ? '' : '≈ ') + fmt(x, 2);
  const unitL = () => state.unit;
  const unitA = () => AREA[state.unit];
  function parse(str){
    const t = String(str).trim().replace(/\s+/g, '').replace(',', '.');
    if (!/^(\d+(\.\d*)?|\.\d+)$/.test(t)) return NaN;
    return parseFloat(t);
  }

  /* ---------- Rechnen ---------- */
  function solve(){
    const m = state.mode, v = state.vals;
    for (const k of KEYS){
      if (k === m) continue;
      if (!Number.isFinite(v[k]) || v[k] <= 0) return {error:`Bitte gib für ${NAMES[k]} eine Zahl größer als 0 ein.`, field:k};
    }
    if (m === 'c') return {a:v.a, b:v.b, c:Math.hypot(v.a, v.b)};
    const k = m === 'a' ? 'b' : 'a';
    if (v.c <= v[k]) return {
      error:`Die Hypotenuse muss länger sein als jede Kathete. Mit H = ${fmtG(v.c)} ${unitL()} und ${LBL[k]} = ${fmtG(v[k])} ${unitL()} gibt es kein rechtwinkliges Dreieck.`,
      field:'c'
    };
    const r = Math.sqrt(v.c * v.c - v[k] * v[k]);
    return m === 'a' ? {a:r, b:v.b, c:v.c} : {a:v.a, b:r, c:v.c};
  }

  function update(){
    const r = solve(), m = state.mode;
    KEYS.forEach(k => fields[k].classList.remove('has-error'));
    if (r.error){
      state.valid = false;
      errBox.textContent = r.error; errBox.hidden = false;
      if (r.field) fields[r.field].classList.add('has-error');
      inputs[m].value = '';
      fields[m].querySelector('.approx').hidden = true;
      figWrap.classList.add('stale'); staleMsg.hidden = false;
      stepsEl.classList.add('muted');
      answerEl.textContent = 'Noch kein Ergebnis. Bitte prüfe die Eingaben.';
      return;
    }
    state.valid = true;
    errBox.hidden = true; figWrap.classList.remove('stale'); staleMsg.hidden = true; stepsEl.classList.remove('muted');
    state.vals[m] = r[m];
    state.shown = r;
    syncFields();
    renderSteps(r);
    render();
    renderCompare(r);
  }

  function syncFields(){
    for (const k of KEYS){
      const el = inputs[k], ap = fields[k].querySelector('.approx');
      if (k === state.mode){
        el.value = fmt(state.vals[k], 2);
        ap.hidden = isExact(state.vals[k], 2);
        continue;
      }
      ap.hidden = true;
      if (el === document.activeElement) continue;
      if (Number.isFinite(state.vals[k])) el.value = fmtG(state.vals[k]);
    }
  }

  function setMode(m){
    state.mode = m;
    for (const k of KEYS){
      const res = k === m;
      fields[k].classList.toggle('is-result', res);
      inputs[k].readOnly = res;
      fields[k].querySelector('.tag').hidden = !res;
    }
    update();
  }

  /* ---------- Rechenweg ---------- */
  const V = k => `<var class="v${k}">${LBL[k]}</var>`;
  const N = (k, x) => `<span class="n${k}">${fmtG(x)}</span>`;
  const rad = inner => `<span class="rad">√<span class="rb">${inner}</span></span>`;
  const rel = (...xs) => xs.every(([x, d]) => isExact(x, d)) ? '=' : '≈';

  function renderSteps(t){
    const m = state.mode;
    let rows;
    if (m === 'c'){
      const A = t.a * t.a, B = t.b * t.b, S = A + B;
      rows = [
        [V('c') + '²', '=', `${V('a')}² + ${V('b')}²`],
        [V('c') + '²', rel([t.a, 3], [t.b, 3]), `${N('a', t.a)}² + ${N('b', t.b)}²`],
        [V('c') + '²', rel([A, 4], [B, 4]), `${fmtQ(A)} + ${fmtQ(B)}`],
        [V('c') + '²', rel([S, 4]), fmtQ(S)],
        [V('c'), rel([S, 4]), rad(fmtQ(S))],
      ];
    } else {
      const k = m === 'a' ? 'b' : 'a';
      const C2 = t.c * t.c, K2 = t[k] * t[k], D = C2 - K2;
      rows = [
        [V('c') + '²', '=', `${V('a')}² + ${V('b')}²`],
        [V(m) + '²', '=', `${V('c')}² − ${V(k)}²`],
        [V(m) + '²', rel([t.c, 3], [t[k], 3]), `${N('c', t.c)}² − ${N(k, t[k])}²`],
        [V(m) + '²', rel([C2, 4], [K2, 4]), `${fmtQ(C2)} − ${fmtQ(K2)}`],
        [V(m) + '²', rel([D, 4]), fmtQ(D)],
        [V(m), rel([D, 4]), rad(fmtQ(D))],
      ];
    }
    const val = t[m], r = rel([val, 2]);
    rows.push([V(m), r, `<span class="x">${fmt(val, 2)} ${unitL()}</span>`, 'final']);
    eqsEl.innerHTML = rows.map(([l, rl, rh, cls]) =>
      `<div class="eq ${cls || ''}" style="--res:var(--${m})"><span class="l">${l}</span><span class="r">${rl}</span><span class="h">${rh}</span></div>`
    ).join('');
    const who = m === 'c' ? 'Die Hypotenuse' : 'Die Kathete';
    answerEl.innerHTML = `${who} ${V(m)} ist ${r === '≈' ? 'ungefähr ' : ''}<b>${fmt(val, 2)} ${unitL()}</b> lang.`;
  }

  /* ---------- Flächenvergleich ---------- */
  function renderCompare(t){
    const A = t.a * t.a, B = t.b * t.b, C = t.c * t.c;
    const u = unitA();
    $('#sum').innerHTML = `<span class="na">${fmtArea(A)} ${u}</span> + <span class="nb">${fmtArea(B)} ${u}</span> = <span class="nc">${fmtArea(C)} ${u}</span>`;
  }

  /* ---------- Zeichnung ---------- */
  let W = 600, H = 480, frame = null, frozen = null, drag = null, gridHidden = false;

  function fit(a, b){
    const pad = 30, wU = a + 2 * b, hU = 2 * a + b;
    const s = Math.min((W - 2 * pad) / wU, (H - 2 * pad) / hU);
    const ex = (W - 2 * pad - wU * s) / 2, ey = (H - 2 * pad - hU * s) / 2;
    return {s, ox: pad + ex + b * s, oy: pad + ey + (a + b) * s};
  }

  function render(){
    const {a, b, c} = state.shown;
    frame = frozen || fit(a, b);
    const {s, ox, oy} = frame;
    const X = x => ox + x * s, Y = y => oy - y * s;
    const P = (x, y) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`;
    const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(p => P(p[0], p[1])).join(' ')}"/>`;
    const fits = []; let fid = 0;
    let o = '';

    // Quadrate über den Seiten
    o += poly([[0,0],[a,0],[a,-a],[0,-a]], 'sq sq-a');
    o += poly([[0,0],[0,b],[-b,b],[-b,0]], 'sq sq-b');
    o += poly([[0,b],[a,0],[a+b,a],[b,a+b]], 'sq sq-c');

    // Einheitsquadrate (Kästchen)
    const gridOn = state.grid && s >= 6 && Math.max(a, b, c) <= 80;
    gridHidden = state.grid && !gridOn;
    if (gridOn){
      const seg = (x1, y1, x2, y2) => `M${X(x1).toFixed(1)} ${Y(y1).toFixed(1)}L${X(x2).toFixed(1)} ${Y(y2).toFixed(1)}`;
      const eps = 1e-6;
      let d = '';
      for (let i = 1; i < a - eps; i++) d += seg(i, 0, i, -a) + seg(0, -i, a, -i);
      o += `<path class="grid grid-a" d="${d}"/>`;
      d = '';
      for (let i = 1; i < b - eps; i++) d += seg(-i, 0, -i, b) + seg(0, i, -b, i);
      o += `<path class="grid grid-b" d="${d}"/>`;
      d = '';
      const ux = a / c, uy = -b / c, nx = b / c, ny = a / c;
      for (let i = 1; i < c - eps; i++){
        d += seg(ux * i, b + uy * i, ux * i + nx * c, b + uy * i + ny * c);
        d += seg(nx * i, b + ny * i, nx * i + ux * c, b + ny * i + uy * c);
      }
      o += `<path class="grid grid-c" d="${d}"/>`;
    }

    // Dreieck und farbige Seiten
    o += `<polygon class="tri" points="${P(0,0)} ${P(a,0)} ${P(0,b)}"/>`;
    o += `<line class="edge e-a" x1="${X(0)}" y1="${Y(0)}" x2="${X(a)}" y2="${Y(0)}"/>`;
    o += `<line class="edge e-b" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(b)}"/>`;
    o += `<line class="edge e-c" x1="${X(0)}" y1="${Y(b)}" x2="${X(a)}" y2="${Y(0)}"/>`;

    // Rechter Winkel (Bogen mit Punkt)
    const r = Math.min(26, 0.3 * Math.min(a, b) * s);
    if (r >= 8){
      o += `<path class="ra" d="M${(X(0) + r).toFixed(1)} ${Y(0).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${X(0).toFixed(1)} ${(Y(0) - r).toFixed(1)}"/>`;
      const q = r * 0.5 / Math.SQRT2;
      o += `<circle class="ra-dot" cx="${(X(0) + q).toFixed(1)}" cy="${(Y(0) - q).toFixed(1)}" r="${Math.max(1.8, r * 0.09).toFixed(1)}"/>`;
    }

    // Seitennamen im Dreieck
    const fs = Math.round(Math.max(12, Math.min(16, Math.min(W, H) / 32)));
    const off = 6 + fs * 0.6, dFar = (off + fs * 0.55) / s;   // Abstand in Einheiten
    const clear = Math.max(r, 0) / s + 4 / s;
    function sideLabel(k, x, y, rot, halfUnits){
      const maxW = 2 * halfUnits * s;
      if (maxW < fs * 0.8) return '';
      const id = 'fit' + (fid++);
      fits.push({id, max:maxW, alts:[`<tspan class="v">${LBL[k]}</tspan>`]});
      const word = k === 'c' ? 'Hypotenuse' : 'Kathete';
      return `<text id="${id}" class="side-label t-${k}" font-size="${fs}" text-anchor="middle" dominant-baseline="central" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)})">${word} <tspan class="v">${LBL[k]}</tspan></text>`;
    }
    // Seite a (unten, waagrecht)
    {
      const f = dFar / b;
      const half = f < 1 ? Math.min(a / 2 - clear, a * (1 - f) - a / 2 - 4 / s) : -1;
      o += sideLabel('a', X(a / 2), Y(0) - off, 0, half);
    }
    // Seite b (links, senkrecht)
    {
      const f = dFar / a;
      const half = f < 1 ? Math.min(b / 2 - clear, b * (1 - f) - b / 2 - 4 / s) : -1;
      o += sideLabel('b', X(0) + off, Y(b / 2), -90, half);
    }
    // Hypotenuse c
    {
      const h = a * b / c, f = dFar / h;
      const half = f < 1 ? Math.min(c / 2 - f * b * b / c, c / 2 - f * a * a / c) - 4 / s : -1;
      const hx = X(a / 2) - (b / c) * off, hy = Y(b / 2) + (a / c) * off;
      o += sideLabel('c', hx, hy, Math.atan2(b, a) * 180 / Math.PI, half);
    }

    // Flächen in den Quadraten
    function cap(k, cx, cy, side, val){
      const L = side * s;
      if (L < 26) return '';
      const fz = Math.max(12, Math.min(28, L * 0.13));
      const id = 'fit' + (fid++);
      const base = `<tspan class="v">${LBL[k]}</tspan>² = ${fmtArea(val)}`;
      fits.push({id, max:L * 0.88, alts:[base, `<tspan class="v">${LBL[k]}</tspan>²`]});
      return `<text id="${id}" class="cap t-${k}" x="${X(cx).toFixed(1)}" y="${Y(cy).toFixed(1)}" font-size="${fz.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${base} ${unitA()}</text>`;
    }
    o += cap('a', a / 2, -a / 2, a, a * a);
    o += cap('b', -b / 2, b / 2, b, b * b);
    o += cap('c', (a + b) / 2, (a + b) / 2, c, c * c);

    // Eckpunkte
    o += `<text class="vtx" font-size="${fs}" text-anchor="middle" dominant-baseline="central" x="${(X(0) - 13).toFixed(1)}" y="${(Y(0) + 15).toFixed(1)}">C</text>`;
    o += `<text class="vtx" font-size="${fs}" text-anchor="middle" dominant-baseline="central" x="${(X(0) - 16).toFixed(1)}" y="${(Y(b) - 15).toFixed(1)}">A</text>`;
    o += `<text class="vtx" font-size="${fs}" text-anchor="middle" dominant-baseline="central" x="${(X(a) + 16).toFixed(1)}" y="${(Y(0) + 16).toFixed(1)}">B</text>`;

    gDraw.innerHTML = o;

    // Beschriftungen kürzen, wenn sie nicht passen
    for (const f of fits){
      const el = document.getElementById(f.id);
      if (!el) continue;
      let i = 0;
      while (el.getComputedTextLength() > f.max && i < f.alts.length) el.innerHTML = f.alts[i++];
      if (el.getComputedTextLength() > f.max) el.remove();
    }

    // Anfasser
    hA.setAttribute('transform', `translate(${X(0).toFixed(1)} ${Y(b).toFixed(1)})`);
    hB.setAttribute('transform', `translate(${X(a).toFixed(1)} ${Y(0).toFixed(1)})`);
    hA.setAttribute('aria-valuenow', b); hA.setAttribute('aria-valuetext', `Kathete K₂ = ${fmtG(b)} ${unitL()}`);
    hB.setAttribute('aria-valuenow', a); hB.setAttribute('aria-valuetext', `Kathete K₁ = ${fmtG(a)} ${unitL()}`);

    svg.setAttribute('aria-label', `Rechtwinkliges Dreieck mit Kathete K₁ = ${fmtG(a)} ${unitL()}, Kathete K₂ = ${fmtG(b)} ${unitL()} und Hypotenuse H = ${fmt(c, 2)} ${unitL()}. Über jeder Seite ist ein Quadrat gezeichnet.`);
    renderNote();
  }

  /* a² + b² = c²: das Quadrat c² wird mit den Kästchen von a² und b² gefüllt */
  function renderNote(){
    const {a, b, c} = state.shown;
    const A = a * a, B = b * b;
    const u = Math.max(6, 200 / c);                                        // c-Quadrat ca. 200 hoch
    const k = c * u / 200;                        // Maßstab für Abstände und Schrift
    const opW = 56 * k, pad = 8 * k, labH = 34 * k;
    const H = c * u + labH + pad * 2;
    const W = (a + b + c) * u + opW * 2 + pad * 2;
    const base = pad + c * u;                     // Unterkante aller Quadrate
    let o = '';
    const x0 = pad, x1 = x0 + a * u + opW, x2 = x1 + b * u + opW;
    const R = (x, y, w, h, cls) => `<rect class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}"/>`;
    const showCells = c <= 40;      // Kästchen (1 × 1 Einheit), solange sie nicht zu winzig werden
    function cellGrid(x, side, cls){
      if (!showCells) return '';
      const y = base - side * u, L = side * u;
      let d = '';
      for (let i = 1; i < side - 1e-6; i++){
        d += `M${(x + i * u).toFixed(1)} ${y.toFixed(1)}v${L.toFixed(1)}`;
        d += `M${x.toFixed(1)} ${(y + i * u).toFixed(1)}h${L.toFixed(1)}`;
      }
      return `<path class="pz-grid ${cls}" d="${d}"/>`;
    }

    o += R(x0, base - a * u, a * u, a * u, 'fill-a') + cellGrid(x0, a, 'g-a');
    o += `<rect class="pz-frame" style="stroke:var(--a)" x="${x0}" y="${base - a * u}" width="${a * u}" height="${a * u}"/>`;
    o += R(x1, base - b * u, b * u, b * u, 'fill-b') + cellGrid(x1, b, 'g-b');
    o += `<rect class="pz-frame" style="stroke:var(--b)" x="${x1}" y="${base - b * u}" width="${b * u}" height="${b * u}"/>`;

    // c²: Zeile für Zeile zuerst mit der Fläche von a² (orange) füllen, der Rest ist b² (grün)
    const top = base - c * u;
    o += R(x2, top, c * u, c * u, 'fill-b');
    const full = Math.min(Math.floor(A / c + 1e-9), Math.floor(c));
    o += R(x2, top, c * u, full * u, 'fill-a');
    const rest = A - full * c;
    if (rest > 1e-9){
      const rowH = Math.min(1, c - full);
      o += R(x2, top + full * u, Math.min(c, rest / rowH) * u, rowH * u, 'fill-a');
    }
    o += cellGrid(x2, c, 'g-c');
    o += `<rect class="pz-frame" style="stroke:var(--c)" x="${x2}" y="${top}" width="${c * u}" height="${c * u}"/>`;

    o += `<text class="op" style="font-size:${30 * k}px" x="${x0 + a * u + opW / 2}" y="${base - a * u / 2}" text-anchor="middle" dominant-baseline="central">+</text>`;
    o += `<text class="op" style="font-size:${30 * k}px" x="${x1 + b * u + opW / 2}" y="${base - b * u / 2}" text-anchor="middle" dominant-baseline="central">=</text>`;
    const ly = base + labH - 10 * k;
    o += `<text style="font-size:${18 * k}px" class="lbl t-a" x="${x0 + a * u / 2}" y="${ly}" text-anchor="middle"><tspan font-style="italic">K₁</tspan>² = ${fmtArea(A)}</text>`;
    o += `<text style="font-size:${18 * k}px" class="lbl t-b" x="${x1 + b * u / 2}" y="${ly}" text-anchor="middle"><tspan font-style="italic">K₂</tspan>² = ${fmtArea(B)}</text>`;
    o += `<text style="font-size:${18 * k}px" class="lbl t-c" x="${x2 + c * u / 2}" y="${ly}" text-anchor="middle"><tspan font-style="italic">H</tspan>² = ${fmtArea(A + B)}</text>`;

    const pz = $('#puzzle');
    pz.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
    pz.innerHTML = o;
    pz.setAttribute('aria-label', `Quadrat K₁² mit ${fmtArea(A)} und Quadrat K₂² mit ${fmtArea(B)} ergeben zusammen das Quadrat H² mit ${fmtArea(A + B)}. Im Quadrat H² sind die Flächen von K₁² und K₂² farbig eingetragen.`);
  }

  new ResizeObserver(() => {
    const rc = figWrap.getBoundingClientRect();
    W = Math.max(220, rc.width); H = Math.max(220, rc.height);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (!drag) render();
  }).observe(figWrap);

  /* ---------- Ziehen ---------- */
  const snap = v => Math.round(v * 2) / 2;
  function applyGeometry(a, b){
    const c = Math.hypot(a, b);
    if (state.mode === 'c'){ state.vals.a = a; state.vals.b = b; }
    else if (state.mode === 'a'){ state.vals.b = b; state.vals.c = c; }
    else { state.vals.a = a; state.vals.c = c; }
    update();
  }

  // Beim Ziehen wird die Zeichnung so verkleinert, dass die gezogene Seite Platz zum Wachsen hat.
  const MAXLEN = 100;
  const room = (x, f) => Math.min(MAXLEN, Math.max(x * f, x + 3));
  function roomFrame(key, f = 1.5){
    const {a, b} = state.shown;
    return key === 'a' ? fit(room(a, f), b) : fit(a, room(b, f));
  }

  // Beim Ziehen nur ganze Zahlen, und erst wechseln, wenn der Zeiger deutlich über die Mitte zum nächsten Wert hinaus ist
  function dragVal(raw, cur, max){
    const hi = Math.max(1, Math.floor(max));
    if (Math.abs(raw - cur) < 0.7) return cur;
    return Math.max(1, Math.min(Math.round(raw), hi));
  }

  svg.addEventListener('pointerdown', e => {
    const h = e.target.closest('.handle');
    if (!h || !state.valid) return;
    e.preventDefault();
    drag = {key:h.dataset.key, id:e.pointerId};
    frozen = frame || fit(state.shown.a, state.shown.b);   // Zeichnung beim Anfassen nicht verkleinern
    drag.lastZoom = performance.now();
    render();
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('dragging');
    h.focus({preventScroll:true});
  });
  svg.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const rc = svg.getBoundingClientRect();
    const x = (e.clientX - rc.left) * (W / rc.width), y = (e.clientY - rc.top) * (H / rc.height);
    const {s, ox, oy} = frozen, m = 6;
    let {a, b} = state.shown;
    let max;
    if (drag.key === 'a'){
      max = Math.min(MAXLEN, (W - m - ox) / s - b, (H - m - oy) / s, (oy - m) / s - b);
      a = dragVal((x - ox) / s, a, max);
    } else {
      max = Math.min(MAXLEN, (ox - m) / s, (W - m - ox) / s - a, (oy - m) / s - a);
      b = dragVal((oy - y) / s, b, max);
    }
    if (a !== state.shown.a || b !== state.shown.b) applyGeometry(a, b);
    // Am Rand angekommen: Zeichnung weiter verkleinern, damit man weiterziehen kann
    const cur = drag.key === 'a' ? a : b;
    // Langsam: nur alle 700 ms um eine Einheit mehr Platz schaffen
    if (cur >= Math.floor(max) && cur < MAXLEN && performance.now() - drag.lastZoom > 700){
      drag.lastZoom = performance.now();
      const sh = state.shown;
      frozen = drag.key === 'a' ? fit(Math.min(MAXLEN, sh.a + 1), sh.b) : fit(sh.a, Math.min(MAXLEN, sh.b + 1));
      render();
    }
  });
  function endDrag(){
    if (!drag) return;
    drag = null; frozen = null;
    svg.classList.remove('dragging');
    render();
  }
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('lostpointercapture', endDrag);

  for (const h of [hA, hB]){
    h.addEventListener('keydown', e => {
      const step = {ArrowUp:0.5, ArrowRight:0.5, ArrowDown:-0.5, ArrowLeft:-0.5, PageUp:5, PageDown:-5}[e.key];
      if (step === undefined || !state.valid) return;
      e.preventDefault();
      let {a, b} = state.shown;
      if (h.dataset.key === 'a') a = Math.max(0.5, snap(a + step));
      else b = Math.max(0.5, snap(b + step));
      applyGeometry(a, b);
    });
  }

  /* ---------- Bedienelemente ---------- */
  for (const k of KEYS){
    inputs[k].addEventListener('input', () => {
      if (k === state.mode) return;
      state.vals[k] = parse(inputs[k].value);
      update();
    });
    inputs[k].addEventListener('blur', () => {
      if (k !== state.mode && Number.isFinite(state.vals[k]) && state.vals[k] > 0) inputs[k].value = fmtG(state.vals[k]);
    });
  }
  document.querySelectorAll('input[name="mode"]').forEach(r => r.addEventListener('change', () => setMode(r.value)));

  $('#unit').addEventListener('change', e => {
    state.unit = e.target.value;
    document.querySelectorAll('.u').forEach(el => el.textContent = state.unit);
    update();
  });
  $('#gridToggle').addEventListener('change', e => { state.grid = e.target.checked; render(); });

  const chips = $('#chips');
  PRESETS.forEach(p => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = p.t;
    btn.setAttribute('aria-label', `Beispiel K₁ = ${p.t.split(' · ')[0]}, K₂ = ${p.t.split(' · ')[1]}, H = ${p.t.split(' · ')[2]}`);
    btn.addEventListener('click', () => {
      [state.vals.a, state.vals.b, state.vals.c] = p.v;
      update();
      KEYS.forEach(k => { if (k !== state.mode) inputs[k].value = fmtG(state.vals[k]); });
    });
    chips.appendChild(btn);
  });

  setMode('c');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!drag) render(); });
})();
