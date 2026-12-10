(function(){
  const css = getComputedStyle(document.documentElement);
  const C = n => css.getPropertyValue(n).trim();
  const col = {bg:"#ffffff", line:C("--line"), fg:C("--fg"), muted:C("--muted"), gold:C("--gold"), alpha:C("--alpha"), scint:C("--scint"), nuc:C("--nucleus")};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Zustand ----------
  let running = !reduce, rate = 40, energy = 5, slow = false;
  const D0 = 0.1395; // so gewählt, dass bei 5 MeV 34,7 % der Teilchen unter 10° gestreut werden
  const Dval = () => D0 * 5 / energy;
  const hist = new Array(18).fill(0);
  const ring = new Array(360).fill(0);
  let nTot = 0, n1 = 0, n2 = 0, n3 = 0, n4 = 0;

  function gauss(){ let u=0,v=0; while(!u)u=Math.random(); while(!v)v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
  // Winkelverteilung: Rutherford-Formel mit Abschirmung durch die Elektronenhülle,
  // N(θ) ∝ 1/(sin²(θ/2) + a²)². Am häufigsten ist θ ≈ 0°, danach fällt die Zahl steil ab.
  // a ist so gewählt, dass bei 5 MeV 34,7 % unter 10° landen; höhere Energie → schmalere Verteilung.
  const A5 = 0.29226, NB = 3600;
  let cdf = new Float64Array(NB+1);
  function buildCdf(){
    const a = A5*5/energy; let s = 0; cdf[0] = 0;
    for(let i=0;i<NB;i++){ const sn = Math.sin((i+0.5)/NB*Math.PI/2); s += 1/Math.pow(sn*sn+a*a,2); cdf[i+1] = s; }
    for(let i=1;i<=NB;i++) cdf[i] /= s;
  }
  buildCdf();
  let qSeq = Math.random();
  function sampleTheta(){
    qSeq = (qSeq + 0.6180339887498949) % 1; // gleichmäßige Folge statt Zufall: Anteile stimmen schon nach wenigen Teilchen
    let lo = 0, hi = NB;
    while(hi-lo>1){ const m=(lo+hi)>>1; if(cdf[m] <= qSeq) lo=m; else hi=m; }
    const frac = (qSeq-cdf[lo])/Math.max(1e-12, cdf[hi]-cdf[lo]);
    return (lo+frac)/NB*Math.PI;
  }
  function record(th, sign){
    const deg = th*180/Math.PI;
    nTot++; if(deg<10) n1++; else if(deg<45) n2++; else if(deg<=90) n4++; else n3++;
    hist[Math.min(17, Math.floor(deg/10))]++;
    let a = Math.round(sign>0 ? deg : 360-deg) % 360;
    ring[a]++;
  }
  function warmup(n){ for(let i=0;i<n;i++) record(sampleTheta(), Math.random()<.5?1:-1); }
  warmup(6000);

  // ---------- Canvas-Helfer ----------
  function fit(cv){
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio||1);
    cv.width = Math.round(r.width*d); cv.height = Math.round(r.height*d);
    const ctx = cv.getContext("2d"); ctx.setTransform(d,0,0,d,0,0);
    return {ctx, w:r.width, h:r.height};
  }

  // ---------- Versuchsaufbau ----------
  const ap = document.getElementById("apparatus");
  let A, geo;
  const parts = [], flashes = [];
  function layoutA(){
    A = fit(ap);
    const R = Math.min(A.w*0.40, A.h*0.42);
    geo = {cx:A.w*0.56, cy:A.h*0.5, R, sx:A.w*0.56 - R*0.78, speed:R/42};
  }
  let emitAcc = 0;
  function stepA(dt){
    emitAcc += rate/60*dt;
    while(emitAcc >= 1 && parts.length < 700){
      emitAcc -= 1;
      parts.push({x:geo.sx+14, y:geo.cy+(Math.random()-.5)*5, vx:1, vy:0, ph:0, th:0, s:1, back: Math.random()*1});
    }
    const sp = geo.speed*dt;
    for(let i=parts.length-1;i>=0;i--){
      const p = parts[i];
      p.x += p.vx*sp; p.y += p.vy*sp;
      if(p.ph===0 && p.x >= geo.cx){
        p.ph = 1; p.x = geo.cx;
        p.th = sampleTheta(); p.s = Math.random()<.5?1:-1;
        p.vx = Math.cos(p.th); p.vy = -Math.sin(p.th)*p.s;
      } else if(p.ph===1){
        const dx=p.x-geo.cx, dy=p.y-geo.cy;
        if(dx*dx+dy*dy >= geo.R*geo.R){
          const ang = Math.atan2(dy,dx);
          flashes.push({ang, life:1, big:p.th>Math.PI/2});
          record(p.th, p.s);
          parts.splice(i,1);
        }
      }
    }
    for(let i=flashes.length-1;i>=0;i--){ flashes[i].life -= 0.035*dt; if(flashes[i].life<=0) flashes.splice(i,1); }
  }
  function drawA(){
    const {ctx,w,h} = A, {cx,cy,R,sx} = geo;
    ctx.fillStyle = col.bg; ctx.fillRect(0,0,w,h);

    // Winkelskala
    ctx.font = "11px 'IBM Plex Mono', monospace"; ctx.fillStyle = col.muted; ctx.textAlign="center"; ctx.textBaseline="middle";
    // Winkelmarken an den Grenzen der Zählbereiche, oben beschriftet, unten gespiegelt
    for(const d of [0,10,45,90,135]){
      for(const s of [-1,1]){
        if(d===0 && s===1) continue;
        const a = s*d*Math.PI/180;
        ctx.strokeStyle = col.muted; ctx.globalAlpha = 0.6; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*(R-8), cy+Math.sin(a)*(R-8)); ctx.lineTo(cx+Math.cos(a)*(R+8), cy+Math.sin(a)*(R+8)); ctx.stroke();
        ctx.globalAlpha = 1;
        if(s===-1) ctx.fillText(d+"°", cx+Math.cos(a)*(R+26), cy+Math.sin(a)*(R+26));
      }
    }

    // Schirm (Lücke für den Strahl)
    const gap = 0.06;
    ctx.strokeStyle = "rgba(19,137,92,0.35)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx,cy,R, -Math.PI+gap, Math.PI-gap); ctx.stroke();

    // aufsummierte Treffer
    let mx = 1; for(const c of ring) if(c>mx) mx=c;
    const lm = Math.log(1+mx);
    for(let i=0;i<360;i++){
      const c = ring[i]; if(!c) continue;
      const a = -i*Math.PI/180, L = 3 + 22*Math.log(1+c)/lm;
      ctx.strokeStyle = i>90 && i<270 ? "rgba(217,72,28,0.85)" : "rgba(19,137,92,0.75)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*(R+2), cy+Math.sin(a)*(R+2)); ctx.lineTo(cx+Math.cos(a)*(R+2+L*0.5), cy+Math.sin(a)*(R+2+L*0.5)); ctx.stroke();
    }

    // Quelle (Bleiblock)
    const bw = Math.max(26, R*0.16), bh = Math.max(38, R*0.26);
    ctx.fillStyle = "#6b7280"; ctx.fillRect(sx-bw, cy-bh/2, bw, bh);
    ctx.fillStyle = "#4b5260"; ctx.fillRect(sx-bw, cy-bh/2, bw, 3);
    ctx.fillStyle = col.bg; ctx.fillRect(sx-bw*0.55, cy-2, bw*0.55+1, 4);
    ctx.fillStyle = col.alpha; ctx.beginPath(); ctx.arc(sx-bw*0.6, cy, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = col.muted; ctx.textAlign="center"; ctx.textBaseline="top";
    ctx.fillText("Radium in", sx-bw/2, cy+bh/2+6); ctx.fillText("Bleiblock", sx-bw/2, cy+bh/2+20);

    // Strahlweg (schwach)
    ctx.strokeStyle = "rgba(217,72,28,0.10)"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(sx, cy); ctx.lineTo(cx, cy); ctx.stroke();

    // Folie
    const fh = R*0.34;
    const g = ctx.createLinearGradient(cx-3,0,cx+3,0); g.addColorStop(0,"#7a5a0c"); g.addColorStop(.5,col.gold); g.addColorStop(1,"#7a5a0c");
    ctx.fillStyle = g; ctx.fillRect(cx-2, cy-fh/2, 4, fh);
    ctx.fillStyle = col.gold; ctx.textBaseline="bottom";
    ctx.fillText("Goldfolie", cx, cy-fh/2-6);
    ctx.fillStyle = col.muted; ctx.textBaseline="top"; ctx.fillText("≈ 0,4 µm", cx, cy+fh/2+6);

    // Schirm-Beschriftung
    ctx.fillStyle = "rgba(19,137,92,0.9)"; ctx.textAlign="left"; ctx.textBaseline="middle";
    const la = Math.PI*0.27; ctx.fillText("ZnS-Leuchtschirm", cx+Math.cos(la)*(R+14), cy+Math.sin(la)*(R+14));

    // Teilchen
    for(const p of parts){
      const t = 7;
      ctx.strokeStyle = "rgba(217,72,28,0.35)"; ctx.lineWidth = 2;
      ctx.beginPath();
      if(p.ph===1){
        const back = Math.min(t, Math.hypot(p.x-cx,p.y-cy)/geo.speed);
        ctx.moveTo(p.x-p.vx*geo.speed*back*0.6, p.y-p.vy*geo.speed*back*0.6);
      } else ctx.moveTo(p.x-geo.speed*t*0.6, p.y);
      ctx.lineTo(p.x,p.y); ctx.stroke();
      ctx.fillStyle = col.alpha; ctx.beginPath(); ctx.arc(p.x,p.y,2.2,0,7); ctx.fill();
    }

    // Lichtblitze
    for(const f of flashes){
      const x = cx+Math.cos(f.ang)*R, y = cy+Math.sin(f.ang)*R, r = (f.big?16:10)*(0.6+f.life*0.6);
      const gg = ctx.createRadialGradient(x,y,0,x,y,r);
      gg.addColorStop(0, `rgba(19,137,92,${f.life})`); gg.addColorStop(.35, `rgba(19,137,92,${f.life*0.4})`); gg.addColorStop(1,"rgba(19,137,92,0)");
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
    }
  }

  // ---------- Histogramm ----------
  let H = null;
  function drawH(){
    if(!H) return;
    const {ctx,w,h} = H;
    ctx.fillStyle = col.bg; ctx.fillRect(0,0,w,h);
    const ml=46, mr=12, mt=14, mb=34, pw=w-ml-mr, ph=h-mt-mb;
    const total = Math.max(1, nTot);
    let mx = 10; for(const c of hist) mx=Math.max(mx,c);
    const top = Math.pow(10, Math.ceil(Math.log10(Math.max(mx, total*0.9))));
    const y = v => mt + ph*(1 - Math.log10(Math.max(v,0.5)/0.5)/Math.log10(top/0.5));
    ctx.font = "11px 'IBM Plex Mono', monospace"; ctx.fillStyle = col.muted; ctx.textAlign="right"; ctx.textBaseline="middle";
    for(let v=1; v<=top; v*=10){
      const yy = y(v); ctx.strokeStyle = col.line; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(ml,yy); ctx.lineTo(w-mr,yy); ctx.stroke();
      ctx.fillText(v>=1000? (v/1000)+"k" : String(v), ml-6, yy);
    }
    const bw = pw/18;
    for(let i=0;i<18;i++){
      const c = hist[i]; if(!c) continue;
      const x = ml + i*bw + 2, yy = y(c);
      ctx.fillStyle = i<1 ? col.fg : (i<9 ? col.scint : col.alpha);
      ctx.globalAlpha = 0.85; ctx.fillRect(x, yy, bw-4, mt+ph-yy); ctx.globalAlpha = 1;
    }
    // Theorie
    const D = Dval(), cot2 = a => { const t = Math.tan(a/2); return 1/(t*t); };
    ctx.fillStyle = col.gold;
    for(let i=1;i<18;i++){
      const lo=i*10*Math.PI/180, hi=(i+1)*10*Math.PI/180;
      const e = total*(D*D/4)*(cot2(lo) - (i===17?0:cot2(hi)));
      if(e < 0.05) continue;
      ctx.beginPath(); ctx.arc(ml+i*bw+bw/2, y(e), 3.2, 0, 7); ctx.fill();
    }
    ctx.textAlign="center"; ctx.textBaseline="top"; ctx.fillStyle = col.muted;
    for(let d=0; d<=180; d+=30) ctx.fillText(d+"°", ml + d/10*bw, mt+ph+8);
    ctx.textAlign="right"; ctx.fillText("Streuwinkel θ", w-mr, mt+ph+20);
  }

  // ---------- Atomansicht ----------
  const at = document.getElementById("atoms");
  let T, nuclei = [], aparts = [], S = 80, v0 = 2.4, K = 1;
  function layoutT(){
    T = fit(at);
    const {w,h} = T;
    S = Math.max(56, Math.min(110, h/3.2));
    nuclei = [];
    const cols = 3, x0 = w*0.5 - S*0.87*(cols-1)/2;
    for(let c=0;c<cols;c++){
      const x = x0 + c*S*0.87, off = (c%2)*S/2;
      for(let yy = -S + off; yy < h + S; yy += S) nuclei.push({x, y:yy});
    }
    setPhys();
  }
  function setPhys(){
    v0 = Math.max(1.6, T.w/420) * Math.sqrt(energy/5);
    const v5 = Math.max(1.6, T.w/420);
    const Dpx = S*0.016;            // Abstand der größten Annäherung bei 5 MeV (klein: nur sehr nahe Treffer prallen zurück)
    K = Dpx*v5*v5/2;
  }
  function fire(yy){ if(aparts.length<180) aparts.push({x:-8, y:yy, vx:v0, vy:0, trail:[]}); }
  let aAcc = 0;
  function stepT(dt){
    aAcc += dt*(rate/40)*0.2;
    while(aAcc>=1){ aAcc-=1; fire(Math.random()*T.h); }
    const sub = 8, h = dt/sub;
    for(let i=aparts.length-1;i>=0;i--){
      const p = aparts[i];
      for(let s=0;s<sub;s++){
        let ax=0, ay=0;
        for(const n of nuclei){
          const dx=p.x-n.x, dy=p.y-n.y, r2=dx*dx+dy*dy+0.3;
          if(r2 > 9*S*S) continue;
          const inv = K/(r2*Math.sqrt(r2)); ax+=dx*inv; ay+=dy*inv;
        }
        p.vx+=ax*h; p.vy+=ay*h; p.x+=p.vx*h; p.y+=p.vy*h;
      }
      p.trail.push(p.x,p.y); if(p.trail.length>120) p.trail.splice(0,2);
      if(p.x<-30||p.x>T.w+30||p.y<-30||p.y>T.h+30){ aparts.splice(i,1); }
    }
  }
  function drawT(){
    const {ctx,w,h} = T;
    ctx.fillStyle = col.bg; ctx.fillRect(0,0,w,h);
    for(const n of nuclei){
      const g = ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,S*0.48);
      g.addColorStop(0,"rgba(47,95,208,0.08)"); g.addColorStop(.75,"rgba(47,95,208,0.05)"); g.addColorStop(1,"rgba(47,95,208,0)");
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(n.x,n.y,S*0.48,0,7); ctx.fill();
    }
    for(const n of nuclei){
      const g = ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,9);
      g.addColorStop(0,"rgba(176,125,10,0.6)"); g.addColorStop(1,"rgba(176,125,10,0)");
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(n.x,n.y,9,0,7); ctx.fill();
      ctx.fillStyle=col.nuc; ctx.beginPath(); ctx.arc(n.x,n.y,2.6,0,7); ctx.fill();
    }
    for(const p of aparts){
      const t = p.trail, m = t.length/2;
      ctx.lineWidth = 1.6;
      // Spur in vier Abschnitten, nach hinten blasser
      const parts=4;
      for(let q=0;q<parts;q++){
        const j0=Math.floor(m*q/parts), j1=Math.floor(m*(q+1)/parts); if(j1-j0<1) continue;
        ctx.strokeStyle = `rgba(217,72,28,${0.1 + 0.5*(q+1)/parts})`;
        ctx.beginPath(); ctx.moveTo(t[2*j0],t[2*j0+1]);
        for(let j=j0+1;j<=Math.min(j1,m-1);j++) ctx.lineTo(t[2*j],t[2*j+1]);
        ctx.stroke();
      }
      ctx.fillStyle = col.alpha; ctx.beginPath(); ctx.arc(p.x,p.y,3,0,7); ctx.fill();
    }
    ctx.font = "11px 'IBM Plex Mono', monospace"; ctx.textAlign="left"; ctx.textBaseline="top";
    ctx.fillStyle = col.muted; ctx.fillText("α →", 10, 10);
    ctx.textAlign="right"; ctx.fillStyle=col.nuc; ctx.fillText("● Au-Kern (+79 e)", w-10, 10);
    ctx.fillStyle="rgba(47,95,208,0.85)"; ctx.fillText("Elektronenhülle", w-10, 26);
  }
  at.addEventListener("click", e => { const r = at.getBoundingClientRect(); fire(e.clientY - r.top); if(!running){ running=true; syncPlay(); } });

  // ---------- Anzeige ----------
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString("de-DE");
  const pct = n => nTot ? (n/nTot*100).toLocaleString("de-DE",{maximumFractionDigits: n/nTot<0.01?2:1})+" %" : "–";
  function updateTable(){
    $("nTot").textContent = fmt(nTot);
    $("n1").textContent = fmt(n1); $("n2").textContent = fmt(n2); $("n3").textContent = fmt(n3); $("n4").textContent = fmt(n4);
    $("p1").textContent = pct(n1); $("p2").textContent = pct(n2); $("p3").textContent = pct(n3); $("p4").textContent = pct(n4);
    $("ratio").textContent = n3 ? `Etwa 1 von ${fmt(Math.round(nTot/n3))} Teilchen kehrt um. (Im Originalversuch mit echter Folie: etwa 1 von 8000.)` : "Noch kein Teilchen zurückgestreut.";
  }
  function resetCounts(){ hist.fill(0); ring.fill(0); nTot=n1=n2=n3=n4=0; updateTable(); drawH(); }

  function syncPlay(){ $("play").textContent = running ? "Pause" : "Abspielen"; }
  $("play").addEventListener("click", ()=>{ running=!running; syncPlay(); });
  $("reset").addEventListener("click", resetCounts);
  $("rate").addEventListener("input", e=>{ rate=+e.target.value; $("rateOut").textContent=rate; });
  $("energy").addEventListener("input", e=>{ energy=+e.target.value; $("energyOut").textContent=energy.toLocaleString("de-DE",{minimumFractionDigits:1})+" MeV"; setPhys(); buildCdf(); resetCounts(); $("ratio").textContent="Energie geändert, Zählung neu gestartet."; });
  $("slow").addEventListener("change", e=>{ slow=e.target.checked; });

  // ---------- Schleife ----------
  function layoutAll(){ layoutA(); layoutT(); drawA(); drawH(); drawT(); }
  new ResizeObserver(()=>layoutAll()).observe(document.querySelector(".wrap"));
  layoutAll(); updateTable(); syncPlay();
  // Startbild der Atomansicht mit einigen Bahnen füllen
  [0.18,0.33,0.47,0.52,0.71,0.86].forEach(f=>fire(T.h*f));
  for(let i=0;i<Math.round(T.w/v0*0.55);i++) stepT(1);
  drawT();

  let last = performance.now(), frame = 0;
  function loop(now){
    let dt = Math.min(3,(now-last)/16.667); last = now;
    if(slow) dt *= 0.25;
    if(running && !document.getElementById("folie1").hidden){
      stepA(dt); stepT(dt);
      drawA(); drawT();
      if(++frame % 10 === 0){ updateTable(); drawH(); }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
