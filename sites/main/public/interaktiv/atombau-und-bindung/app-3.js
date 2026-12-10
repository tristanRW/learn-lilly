(function(){
  const $ = id => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { bg:"#ffffff", fg:"#1b1f27", muted:"#5b6372", na:"#c27a07", cl:"#3f8a22", e:"#2f5fd0", hot:"#d9481c" };
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
  const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, lerp=(a,b,k)=>a+(b-a)*k;
  function dot(ctx,x,y,col,r=3.6,alpha=1,glow=false){
    ctx.globalAlpha=alpha;
    if(glow){ const g=ctx.createRadialGradient(x,y,0,x,y,12); g.addColorStop(0,"rgba(217,72,28,0.3)"); g.addColorStop(1,"rgba(217,72,28,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,12,0,7); ctx.fill(); }
    ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.globalAlpha=1;
  }
  function ring(ctx,x,y,r,col,alpha=1,lw=1.4){ ctx.globalAlpha=alpha; ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.stroke(); ctx.globalAlpha=1; }

  // Gemeinsamer Abspieler: Steuerung, Schieberegler, Schrittliste
  function player(p, slideIdx, T, startT, drawFn){
    const cv=$(p==="m"?"metal":"cov"), slide=cv.closest(".slide");
    let t = reduce ? startT : 0, playing = !reduce, G=null, last=performance.now();
    const steps=[...document.querySelectorAll("#"+p+"Steps li")], scrub=$(p+"Scrub"), btn=$(p+"Play");
    function fit(){ const r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); if(!r.width) return; cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d); const ctx=cv.getContext("2d"); ctx.setTransform(d,0,0,d,0,0); G={ctx,w:r.width,h:r.height}; }
    function draw(){ if(!G) return; G.ctx.fillStyle=C.bg; G.ctx.fillRect(0,0,G.w,G.h); drawFn(G.ctx,G.w,G.h,t); }
    function ui(){ scrub.value=Math.round(t/T*1000); let cur=0; steps.forEach((li,i)=>{ if(t>=+li.dataset.t) cur=i; }); steps.forEach((li,i)=>li.classList.toggle("on",i===cur)); btn.textContent=playing?"Pause":"Abspielen"; }
    btn.addEventListener("click",()=>{ playing=!playing; ui(); });
    $(p+"Restart").addEventListener("click",()=>{ t=0; playing=true; ui(); draw(); });
    scrub.addEventListener("input",()=>{ t=+scrub.value/1000*T; playing=false; ui(); draw(); });
    steps.forEach(li=>li.addEventListener("click",()=>{ t=+li.dataset.t+0.01; ui(); draw(); }));
    window.addEventListener("folie",e=>{ if(e.detail===slideIdx){ fit(); draw(); ui(); last=performance.now(); } });
    new ResizeObserver(()=>{ if(!slide.hidden){ fit(); draw(); } }).observe(cv);
    function loop(now){ const dt=Math.min(0.1,(now-last)/1000); last=now; if(!slide.hidden && playing){ t+=dt; if(t>T) t=0; draw(); ui(); } requestAnimationFrame(loop); }
    ui(); requestAnimationFrame(loop);
  }

  // ---------- Metallbindung ----------
  const COLS=7, ROWS=4;
  const hash = (i,k)=>{ const s=Math.sin(i*127.1+k*311.7)*43758.5453; return s-Math.floor(s); };
  player("m", "folie4", 18, 8, (ctx,w,h,t)=>{
    const a = Math.min((w-48)/COLS, (h-70)/ROWS), cx=w/2, cy=h/2+8;
    const x0 = cx-(COLS-1)*a/2, y0 = cy-(ROWS-1)*a/2;
    const kFree = ease(seg(t,2.5,5)), kIon = ease(seg(t,4,5.5)), kV = ease(seg(t,12,13));
    const rCore=a*0.24, rShell=a*0.42;
    const left=x0-a/2, width=COLS*a;
    // Spannung
    if(kV>0){
      ctx.globalAlpha=kV;
      ctx.fillStyle="rgba(47,95,208,0.06)"; ctx.fillRect(left, y0-a/2, width, ROWS*a);
      ctx.font="700 26px 'Spectral', Georgia, serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillStyle=C.e; ctx.fillText("−", left-14, cy);
      ctx.fillStyle=C.hot; ctx.fillText("+", left+width+14, cy);
      ctx.font="12px 'IBM Plex Mono', monospace"; ctx.fillStyle=C.muted; ctx.textBaseline="top";
      ctx.fillText("Elektronenfluss zum Pluspol  →", cx, y0+(ROWS-1)*a+a*0.55);
      ctx.globalAlpha=1;
    }
    // Atome / Rümpfe
    for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){
      const x=x0+c*a, y=y0+r*a;
      ring(ctx,x,y,rShell,C.na,(1-kFree)*0.7);
      ctx.fillStyle=C.na; ctx.beginPath(); ctx.arc(x,y,rCore,0,7); ctx.fill();
      ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.font=`600 ${Math.max(10,rCore*0.62)}px 'IBM Plex Mono', monospace`;
      ctx.globalAlpha=1-kIon; ctx.fillText("Na",x,y+0.5);
      ctx.globalAlpha=kIon; ctx.font=`700 ${Math.max(12,rCore*0.95)}px 'IBM Plex Mono', monospace`; ctx.fillText("+",x,y+0.5);
      ctx.globalAlpha=1;
    }
    // Elektronen
    const D = 0.9*a*(t<12?0:t<13?(t-12)*(t-12)/2:(t-12.5));
    for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){
      const i=r*COLS+c, x=x0+c*a, y=y0+r*a, ph=hash(i,1)*Math.PI*2;
      const bx=x+Math.cos(ph)*rShell, by=y+Math.sin(ph)*rShell;
      const f1=0.7+hash(i,2)*0.9, f2=0.6+hash(i,3)*0.9, p1=hash(i,4)*7, p2=hash(i,5)*7;
      let fx = x + a/2 + a*0.42*Math.sin(t*f1+p1) + D;
      let fy = y + (r<ROWS-1 ? a/2 : -a/2) + a*0.42*Math.cos(t*f2+p2);
      fx = left + (((fx-left)%width)+width)%width;
      const ex=lerp(bx,fx,kFree), ey=lerp(by,fy,kFree);
      dot(ctx,ex,ey,C.e,3.6);
    }
    // Legende
    ctx.font="12px 'IBM Plex Mono', monospace"; ctx.textAlign="left"; ctx.textBaseline="top";
    ctx.fillStyle=C.na; ctx.fillText(kIon>0.5?"● Atomrumpf Na⁺":"● Natriumatom", 12, 10);
    ctx.fillStyle=C.e; ctx.fillText(kFree>0.5?"● freies Elektron":"● Außenelektron", 12, 26);
  });

  // ---------- Elektronenpaarbindung ----------
  const FR=[0.36,0.68,1];
  player("c", "folie5", 13, 7, (ctx,w,h,t)=>{
    const R=Math.min(h*0.32, w*0.16), cx=w/2, cy=h/2+6;
    const kApp=ease(seg(t,2,4.5)), kPair=ease(seg(t,4.5,6.5)), kL=ease(seg(t,6.5,7.1)), kR=ease(seg(t,7.3,7.9)), kLew=ease(seg(t,8.5,10));
    const HF=0.92;                       // Endabstand: Außenschalen überlappen nur leicht
    const half=lerp(1.9*R, HF*R, kApp), lx=cx-half, rx=cx+half;
    const shellA = 1-kLew;
    if(shellA>0){
      [[lx,1],[rx,-1]].forEach(([x,dir])=>{
        FR.forEach(f=>ring(ctx,x,cy,R*f,C.cl,0.85*shellA));
        // innere Elektronen
        for(let k=0;k<2;k++){ const a=Math.PI/2+k*Math.PI; dot(ctx,x+Math.cos(a)*R*FR[0],cy+Math.sin(a)*R*FR[0],C.e,3.2,shellA); }
        for(let k=0;k<8;k++){ const a=Math.PI/8+k*Math.PI/4; dot(ctx,x+Math.cos(a)*R*FR[1],cy+Math.sin(a)*R*FR[1],C.e,3.2,shellA); }
        // drei Außen-Paare (oben, unten, außen)
        const base = dir>0 ? 0 : Math.PI;
        [Math.PI/2, Math.PI, 3*Math.PI/2].forEach(o=>{ const a=base+o; [-0.2,0.2].forEach(d=>dot(ctx,x+Math.cos(a+d)*R,cy+Math.sin(a+d)*R,C.e,3.6,shellA)); });
        // Kern
        const kr=Math.max(10,R*0.13); ctx.globalAlpha=shellA; ctx.fillStyle=C.cl; ctx.beginPath(); ctx.arc(x,cy,kr,0,7); ctx.fill();
        ctx.fillStyle="#fff"; ctx.font="600 11px 'IBM Plex Mono', monospace"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("17+",x,cy+0.5); ctx.globalAlpha=1;
      });
      // ungepaarte Elektronen → gemeinsames Paar
      // Paar sitzt auf den Schnittpunkten der beiden Außenschalen
      const off=R*Math.sqrt(1-HF*HF);
      const L0=[lx+R,cy], R0=[rx-R,cy], L1=[cx,cy-off], R1=[cx,cy+off];
      if(kPair>0){ const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*0.35); g.addColorStop(0,`rgba(217,72,28,${0.16*kPair*shellA})`); g.addColorStop(1,"rgba(217,72,28,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R*0.35,0,7); ctx.fill(); }
      // Elektronen gleiten entlang der eigenen Außenschale zum Schnittpunkt
      const aL=lerp(0,-Math.atan2(off,cx-lx),kPair), aR=lerp(Math.PI,Math.PI-Math.atan2(off,rx-cx),kPair);
      dot(ctx,lx+Math.cos(aL)*R,cy+Math.sin(aL)*R,C.hot,4.4,shellA,true);
      dot(ctx,rx+Math.cos(aR)*R,cy+Math.sin(aR)*R,C.hot,4.4,shellA,true);
      // Oktett-Markierung
      [[lx,kL],[rx,kR]].forEach(([x,k])=>{
        if(k<=0) return;
        ring(ctx,x,cy,R+5,C.hot,k*0.75*shellA,2.4);
        ctx.globalAlpha=k*shellA; ctx.fillStyle=C.hot; ctx.font="600 13px 'IBM Plex Mono', monospace"; ctx.textAlign="center"; ctx.textBaseline="bottom";
        ctx.fillText("8 Außenelektronen", x, cy-R-12); ctx.globalAlpha=1;
      });
      // Beschriftung
      if(kL<=0){
        ctx.globalAlpha=shellA; ctx.font="700 22px 'Spectral', Georgia, serif"; ctx.textAlign="center"; ctx.textBaseline="bottom"; ctx.fillStyle=C.cl;
        ctx.fillText("Cl",lx,cy-R-12); ctx.fillText("Cl",rx,cy-R-12);
        ctx.font="12px 'IBM Plex Mono', monospace"; ctx.fillStyle=C.muted; ctx.textBaseline="top";
        ctx.fillText(kPair>0.5?"gemeinsames Elektronenpaar":"7 Außenelektronen", kPair>0.5?cx:lx, cy+R+12);
        if(kPair<=0.5) ctx.fillText("7 Außenelektronen", rx, cy+R+12);
        ctx.globalAlpha=1;
      } else {
        ctx.globalAlpha=shellA; ctx.font="12px 'IBM Plex Mono', monospace"; ctx.fillStyle=C.muted; ctx.textAlign="center"; ctx.textBaseline="top";
        ctx.fillText("gemeinsames Elektronenpaar zählt für beide", cx, cy+R+12); ctx.globalAlpha=1;
      }
    }
    // Lewis-Formel
    if(kLew>0){
      const S=Math.max(34, R*0.62), L=S*1.25;
      ctx.globalAlpha=kLew; ctx.fillStyle=C.cl; ctx.strokeStyle=C.cl; ctx.lineCap="round";
      ctx.font=`700 ${S}px 'Spectral', Georgia, serif`; ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText("Cl",cx-L,cy); ctx.fillText("Cl",cx+L,cy);
      ctx.lineWidth=Math.max(2.5,S*0.07);
      const line=(x1,y1,x2,y2,col)=>{ ctx.strokeStyle=col; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); };
      line(cx-L+S*0.62,cy,cx+L-S*0.62,cy,C.hot);           // bindendes Paar
      [-1,1].forEach(s=>{
        const x=cx+s*L;
        line(x-S*0.28,cy-S*0.62,x+S*0.28,cy-S*0.62,C.e);     // oben
        line(x-S*0.28,cy+S*0.62,x+S*0.28,cy+S*0.62,C.e);     // unten
        const ox=x+s*S*0.78; line(ox,cy-S*0.28,ox,cy+S*0.28,C.e); // außen
      });
      ctx.font="12px 'IBM Plex Mono', monospace"; ctx.textBaseline="top";
      ctx.fillStyle=C.hot; ctx.fillText("bindendes Elektronenpaar", cx, cy+S*0.95);
      ctx.fillStyle=C.e; ctx.fillText("freie Elektronenpaare", cx, cy+S*0.95+18);
      ctx.font="700 22px 'Spectral', Georgia, serif"; ctx.fillStyle=C.fg; ctx.textBaseline="bottom";
      ctx.fillText("Chlormolekül Cl₂", cx, cy-S*1.05);
      ctx.globalAlpha=1;
    }
  });
})();
