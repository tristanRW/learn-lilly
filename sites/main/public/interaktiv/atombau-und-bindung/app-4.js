(function(){
  const $ = id => document.getElementById(id);
  const cv = $("bond"), slide = $("folie3");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { bg:"#ffffff", fg:"#1b1f27", muted:"#5b6372", na:"#c27a07", cl:"#3f8a22", e:"#2f5fd0", hot:"#d9481c" };
  const T = 15;                // Gesamtdauer in Sekunden
  let t = reduce ? 4.8 : 0, playing = !reduce, G = null, last = performance.now();

  const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
  const seg = (t,a,b)=>clamp((t-a)/(b-a),0,1);
  const ease = x=> x<.5 ? 2*x*x : 1-Math.pow(-2*x+2,2)/2;
  const lerp = (a,b,k)=>a+(b-a)*k;

  function fit(){ const r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); if(!r.width) return; cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d); const ctx=cv.getContext("2d"); ctx.setTransform(d,0,0,d,0,0); G={ctx,w:r.width,h:r.height}; }

  const FR = [0.36,0.68,1];   // Schalenradien relativ zum Atomradius
  function ring(ctx,x,y,r,color,alpha){ ctx.globalAlpha=alpha; ctx.strokeStyle=color; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.stroke(); ctx.globalAlpha=1; }
  function electron(ctx,x,y,color,alpha=1,big=false){
    ctx.globalAlpha=alpha;
    if(big){ const g=ctx.createRadialGradient(x,y,0,x,y,12); g.addColorStop(0,"rgba(217,72,28,0.35)"); g.addColorStop(1,"rgba(217,72,28,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,12,0,7); ctx.fill(); }
    ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,big?4.6:3.6,0,7); ctx.fill(); ctx.globalAlpha=1;
  }
  function shellsElectrons(counts, skipOuterSlot){
    // liefert Winkel je Schale; bei Cl bleibt der Platz zum Na hin (Winkel π) frei
    return counts.map((c,n)=>{
      const out=[];
      if(n===2 && skipOuterSlot){ for(let k=1;k<=c;k++) out.push(Math.PI + k*2*Math.PI/8); }
      else for(let k=0;k<c;k++) out.push(n*0.55 + Math.PI/2 + k*2*Math.PI/c);
      return out;
    });
  }

  function draw(){
    if(!G) return;
    const {ctx,w,h}=G; ctx.fillStyle=C.bg; ctx.fillRect(0,0,w,h);
    const Ra = Math.min(h*0.30, w*0.15), cx=w/2, cy=h*0.52;
    // Beschriftung in den Ionen-Kugeln
    const ionText=(x,y,r,l)=>{ const fs=Math.max(8, r*0.62); if(r<7) return;
      ctx.fillStyle="#ffffff"; ctx.font=`700 ${fs}px 'IBM Plex Mono', monospace`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(l,x,y+0.5); };

    // Zeitabschnitte
    const kApp = ease(seg(t,2,3.5)), kTr = ease(seg(t,3.5,6)), kIon = ease(seg(t,6,7.5)), kAtt = ease(seg(t,7.5,9.5));
    const kSph = ease(seg(t,9.5,10.5)), kZoom = ease(seg(t,10.5,12.5));

    const sNa = lerp(1, 0.9, kIon), sCl = lerp(0.8, 0.92, kIon);
    const rNa = Ra*sNa, rCl = Ra*sCl;
    const finalHalf = (Ra*0.9*FR[1] + Ra*0.92)/2 + Ra*0.14;   // Abstand, damit sich die Außenschalen nicht überlappen
    let half = lerp(lerp(2.05*Ra, 1.55*Ra, kApp), finalHalf, kAtt);
    const z = lerp(1, 0.32, kZoom);
    const P = (x,y)=>[cx+(x-cx)*z, cy+(y-cy)*z];
    const nx = cx-half, clx = cx+half;

    // Gitter im Hintergrund
    if(kZoom>0){
      const a = 2*finalHalf, rn = Ra*0.9*FR[1], rc = Ra*0.92;
      for(let i=-7;i<=8;i++) for(let j=-5;j<=5;j++){
        if(j===0 && (i===0||i===1)) continue;
        const x = cx + (i-0.5)*a, y = cy + j*a, [px,py]=P(x,y);
        const dist = Math.hypot(i-0.5,j), al = clamp(kZoom*4 - dist*0.35, 0, 1);
        if(al<=0 || px<-60||px>w+60||py<-60||py>h+60) continue;
        const isNa = ((i+j)%2+2)%2===0;
        ctx.globalAlpha = al; ctx.fillStyle = isNa ? C.na : C.cl;
        ctx.beginPath(); ctx.arc(px,py,(isNa?rn:rc)*z*0.98,0,7); ctx.fill();
        ionText(px,py,(isNa?rn:rc)*z, isNa?"Na⁺":"Cl⁻");
        ctx.globalAlpha=1;
      }
    }

    // Ionen als Kugeln (ab Schritt 5)
    const shellA = 1 - kSph;
    if(kSph>0){
      [[nx, Ra*0.9*FR[1], C.na, "Na⁺"],[clx, Ra*0.92, C.cl, "Cl⁻"]].forEach(([x,r,c,l])=>{
        const [px,py]=P(x,cy); ctx.globalAlpha=kSph; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(px,py,r*z*0.98,0,7); ctx.fill();
        ionText(px,py,r*z,l); ctx.globalAlpha=1;
      });
    }

    // Schalen und Elektronen
    if(shellA>0){
      const naE = shellsElectrons([2,8,1], false), clE = shellsElectrons([2,8,7], true);
      // Na
      FR.forEach((f,n)=>{ const al = (n===2 ? 1-kIon : 1)*shellA; if(al>0){ const [px,py]=P(nx,cy); ring(ctx,px,py,rNa*f*z,C.na,al*0.9); } });
      naE.forEach((arr,n)=>{ if(n===2) return; arr.forEach(a=>{ const [px,py]=P(nx+Math.cos(a)*rNa*FR[n], cy+Math.sin(a)*rNa*FR[n]); electron(ctx,px,py,C.e,shellA); }); });
      // Cl
      FR.forEach((f,n)=>{ const [px,py]=P(clx,cy); ring(ctx,px,py,rCl*f*z,C.cl,0.9*shellA); });
      clE.forEach((arr,n)=>arr.forEach(a=>{ const [px,py]=P(clx+Math.cos(a)*rCl*FR[n], cy+Math.sin(a)*rCl*FR[n]); electron(ctx,px,py,C.e,shellA); }));
      // wanderndes Elektron
      const sx = nx + rNa*FR[2], ex = clx - rCl*FR[2];
      const ex0 = lerp(sx, ex, kTr), ey0 = cy - Math.sin(kTr*Math.PI)*Ra*0.45;
      const [px,py]=P(ex0,ey0);
      electron(ctx,px,py,C.hot,shellA,true);
      // Kerne
      [[nx,"11+",C.na],[clx,"17+",C.cl]].forEach(([x,l,c])=>{
        const [qx,qy]=P(x,cy), r=Math.max(9,Ra*0.12)*z;
        ctx.globalAlpha=shellA; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(qx,qy,r,0,7); ctx.fill();
        ctx.fillStyle="#fff"; ctx.font=`600 ${Math.max(9,11*z)}px 'IBM Plex Mono', monospace`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(l,qx,qy+0.5); ctx.globalAlpha=1;
      });
    }

    // Beschriftung über den Teilchen
    const labelA = 1 - kZoom;
    if(labelA>0){
      ctx.globalAlpha = labelA; ctx.textAlign="center"; ctx.textBaseline="bottom";
      const lab = (x,r,name,ion,col,charge)=>{
        const [px,py]=P(x,cy-r-14);
        ctx.font="700 22px 'Spectral', Georgia, serif"; ctx.fillStyle=col;
        ctx.fillText(kIon>0.5 ? ion : name, px, py);
        ctx.font="12px 'IBM Plex Mono', monospace"; ctx.fillStyle=C.muted;
        ctx.fillText(kIon>0.5 ? charge : "neutral", px, py-26);
      };
      lab(nx, Math.max(rNa*(kIon>0.5?FR[1]:1), Ra*0.6), "Na", "Na⁺", C.na, "11 p⁺ · 10 e⁻");
      lab(clx, rCl, "Cl", "Cl⁻", C.cl, "17 p⁺ · 18 e⁻");
      ctx.globalAlpha=1;
    }

    // Anziehungspfeile
    const kArrow = seg(t,7.5,8)*(1-seg(t,9.3,9.8));
    if(kArrow>0){
      ctx.globalAlpha=kArrow; ctx.strokeStyle=C.hot; ctx.fillStyle=C.hot; ctx.lineWidth=2;
      const y = cy + Ra*1.05, x1 = nx+Ra*0.15, x2 = clx-Ra*0.15, m=(x1+x2)/2;
      [[x1,m-6],[x2,m+6]].forEach(([a,b])=>{ ctx.beginPath(); ctx.moveTo(a,y); ctx.lineTo(b,y); ctx.stroke(); const d=Math.sign(b-a); ctx.beginPath(); ctx.moveTo(b,y); ctx.lineTo(b-d*8,y-5); ctx.lineTo(b-d*8,y+5); ctx.fill(); });
      ctx.font="12px 'IBM Plex Mono', monospace"; ctx.textAlign="center"; ctx.textBaseline="top"; ctx.fillText("elektrische Anziehung", m, y+10);
      ctx.globalAlpha=1;
    }

    // Titel im Gitterzustand
    if(kZoom>0.6){
      ctx.globalAlpha = seg(kZoom,0.6,1); ctx.fillStyle="rgba(255,255,255,0.88)";
      const tw=Math.min(w-32, 330); ctx.fillRect(cx-tw/2, 14, tw, 52);
      ctx.fillStyle=C.fg; ctx.textAlign="center"; ctx.textBaseline="top";
      ctx.font="700 20px 'Spectral', Georgia, serif"; ctx.fillText("Ionengitter NaCl", cx, 20);
      ctx.font="12px 'IBM Plex Mono', monospace"; ctx.fillStyle=C.muted; ctx.fillText("Na⁺ (gelb-braun) · Cl⁻ (grün)", cx, 46);
      ctx.globalAlpha=1;
    }
  }

  // Steuerung
  const steps=[...document.querySelectorAll("#steps li")], scrub=$("scrub");
  function ui(){
    scrub.value = Math.round(t/T*1000);
    let cur=0; steps.forEach((li,i)=>{ if(t>=+li.dataset.t) cur=i; });
    steps.forEach((li,i)=>li.classList.toggle("on", i===cur));
    $("bPlay").textContent = playing ? "Pause" : "Abspielen";
  }
  $("bPlay").addEventListener("click",()=>{ playing=!playing; if(playing && t>=T) t=0; ui(); });
  $("bRestart").addEventListener("click",()=>{ t=0; playing=true; ui(); draw(); });
  scrub.addEventListener("input",()=>{ t=+scrub.value/1000*T; playing=false; ui(); draw(); });
  steps.forEach(li=>li.addEventListener("click",()=>{ t=+li.dataset.t+0.01; ui(); draw(); }));

  window.addEventListener("folie",e=>{ if(e.detail==="folie3"){ fit(); draw(); ui(); last=performance.now(); } });
  new ResizeObserver(()=>{ if(!slide.hidden){ fit(); draw(); } }).observe(cv);

  function loop(now){
    const dt=Math.min(0.1,(now-last)/1000); last=now;
    if(!slide.hidden && playing){
      t += dt;
      if(t>T){ t=0; }
      draw(); ui();
    }
    requestAnimationFrame(loop);
  }
  ui(); requestAnimationFrame(loop);
})();
