(function(){
  const $ = id => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { fg:"#1b1f27", muted:"#5b6372", k:"#c27a07", a:"#3f8a22", e:"#2f5fd0", hot:"#d9481c" };
  const SUP = {1:"⁺",2:"²⁺",3:"³⁺","-1":"⁻","-2":"²⁻"};
  const D = [
    {s:"Li", name:"Lithium",   Z:3,  sh:[2,1],   q:1,  noble:"Helium"},
    {s:"Na", name:"Natrium",   Z:11, sh:[2,8,1], q:1,  noble:"Neon"},
    {s:"Mg", name:"Magnesium", Z:12, sh:[2,8,2], q:2,  noble:"Neon"},
    {s:"Al", name:"Aluminium", Z:13, sh:[2,8,3], q:3,  noble:"Neon"},
    {s:"O",  name:"Sauerstoff",Z:8,  sh:[2,6],   q:-2, noble:"Neon"},
    {s:"F",  name:"Fluor",     Z:9,  sh:[2,7],   q:-1, noble:"Neon"},
    {s:"S",  name:"Schwefel",  Z:16, sh:[2,8,6], q:-2, noble:"Argon"},
    {s:"Cl", name:"Chlor",     Z:17, sh:[2,8,7], q:-1, noble:"Argon"},
  ];
  D.forEach(d=>{ const ion=d.sh.slice(); if(d.q>0) ion.pop(); else ion[ion.length-1]+= -d.q; d.ion=ion; d.ionName=d.s+SUP[d.q]; });
  const TEND = 3.0;
  let cur = D[1], t = reduce ? TEND : 0, G=null, last=performance.now();
  const btns=[];
  D.forEach(d=>{ const b=document.createElement("button"); b.textContent=d.s; b.title=d.name; b.addEventListener("click",()=>{ cur=d; t=reduce?TEND:0; ui(); }); $(d.q>0?"pickK":"pickA").appendChild(b); btns.push([b,d]); });
  $("ionReplay").addEventListener("click",()=>{ t=reduce?TEND:0; });
  function ui(){
    btns.forEach(([b,d])=>b.setAttribute("aria-pressed", d===cur?"true":"false"));
    const n=Math.abs(cur.q);
    $("iName").textContent = `${cur.ionName} (${cur.name}-Ion)`;
    $("iKind").textContent = cur.q>0 ? `Kation, gibt ${n} e⁻ ab` : `Anion, nimmt ${n} e⁻ auf`;
    $("iE").textContent = `${cur.Z} → ${cur.Z-cur.q}`;
    $("iSh").textContent = `${cur.sh.join("·")} → ${cur.ion.join("·")}`;
    $("iNoble").textContent = cur.noble;
  }
  const cv=$("ionCv"), slide=$("ionen");
  function fit(){ const r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); if(!r.width) return; cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d); const ctx=cv.getContext("2d"); ctx.setTransform(d,0,0,d,0,0); G={ctx,w:r.width,h:r.height}; }
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), seg=(t,a,b)=>clamp((t-a)/(b-a),0,1), ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
  const SR=[0.42,0.7,0.98];
  function slots(c,n){ const out=[]; for(let j=0;j<c;j++) out.push(-Math.PI/2 + n*0.4 + j*2*Math.PI/Math.max(c, n===0?2:8)); return out; }
  function atom(ctx,x,y,u,sh,col,Z,alpha,highlight,outerGrow=1){
    // highlight: {shell, from} – Elektronen, die gehen oder kommen, werden separat gezeichnet
    // outerGrow: Faktor für den Radius der äußersten Schale
    const rad = n => u*SR[n]*(n===sh.length-1 ? outerGrow : 1);
    ctx.globalAlpha=alpha;
    sh.forEach((c,n)=>{ ctx.strokeStyle=col; ctx.globalAlpha=alpha*0.55; ctx.lineWidth=1.3; ctx.beginPath(); ctx.arc(x,y,rad(n),0,7); ctx.stroke(); });
    ctx.globalAlpha=alpha;
    sh.forEach((c,n)=>{
      slots(c,n).forEach((a,j)=>{
        const ex=x+Math.cos(a)*rad(n), ey=y+Math.sin(a)*rad(n);
        if(highlight && n===highlight.shell && j>=highlight.from) return;
        ctx.fillStyle=C.e; ctx.beginPath(); ctx.arc(ex,ey,3.6,0,7); ctx.fill();
      });
    });
    const kr=Math.max(11,u*0.15); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,kr,0,7); ctx.fill();
    ctx.fillStyle="#fff"; ctx.font="600 11px 'IBM Plex Mono', monospace"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(Z+"+",x,y+0.5);
    ctx.globalAlpha=1;
  }
  function hotDot(ctx,x,y,alpha=1){ ctx.globalAlpha=alpha; const g=ctx.createRadialGradient(x,y,0,x,y,12); g.addColorStop(0,"rgba(217,72,28,0.35)"); g.addColorStop(1,"rgba(217,72,28,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,12,0,7); ctx.fill(); ctx.fillStyle=C.hot; ctx.beginPath(); ctx.arc(x,y,4.4,0,7); ctx.fill(); ctx.globalAlpha=1; }
  function draw(){
    if(!G) return; const {ctx,w,h}=G, d=cur;
    ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,w,h);
    const u=Math.min(w*0.17, h*0.3), cy=h*0.46, ax=w*0.25, ix=w*0.75, col=d.q>0?C.k:C.a, n=Math.abs(d.q);
    const kMove=ease(seg(t,0.3,1.4));
    const outer=d.sh.length-1, outC=d.sh[outer];
    // Anionen: Elektronen kommen nacheinander an, mit jedem wächst die Außenschale
    const arrive = j => ease(seg(t, 0.3+j*0.6, 1.1+j*0.6));
    const tDone = d.q<0 ? 1.1+(n-1)*0.6 : 1.4;
    let grown = 0; if(d.q<0){ for(let j=0;j<n;j++) grown += ease(seg(t, 0.9+j*0.6, 1.5+j*0.6)); grown /= n; }
    const GROW = 0.15, og = 1 + GROW*grown;
    const kIon = d.q<0 ? ease(seg(t, tDone+0.3, tDone+1.0)) : ease(seg(t,1.0,1.8));
    // Pfeil in der Mitte
    ctx.strokeStyle=C.muted; ctx.fillStyle=C.muted; ctx.lineWidth=2;
    const a1=w*0.44, a2=w*0.56; ctx.beginPath(); ctx.moveTo(a1,cy); ctx.lineTo(a2,cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a2,cy); ctx.lineTo(a2-9,cy-5); ctx.lineTo(a2-9,cy+5); ctx.fill();
    ctx.font="12px 'IBM Plex Mono', monospace"; ctx.textAlign="center"; ctx.textBaseline="bottom";
    ctx.fillStyle=C.hot; ctx.fillText(d.q>0?`gibt ${n} e⁻ ab`:`nimmt ${n} e⁻ auf`, w/2, cy-10);
    // Atom links
    if(d.q>0){
      atom(ctx,ax,cy,u,d.sh,col,d.Z,1,{shell:outer,from:0});
      // ausgehende Elektronen auf der Außenschale ziehen nach oben weg
      slots(outC,outer).forEach((a,j)=>{
        const sx=ax+Math.cos(a)*u*SR[outer], sy=cy+Math.sin(a)*u*SR[outer];
        const tx=w/2+(j-(outC-1)/2)*16, ty=h*0.1;
        hotDot(ctx, sx+(tx-sx)*kMove, sy+(ty-sy)*kMove, 1-seg(t,1.4,1.9)*0.6);
      });
    } else {
      atom(ctx,ax,cy,u,d.sh,col,d.Z,1,null);
    }
    // Ion rechts
    if(d.q>0){
      atom(ctx,ix,cy,u*0.92,d.ion,col,d.Z,kIon,null);
    } else {
      const io=d.ion.length-1, total=d.ion[io];
      // ursprüngliche Größe der Außenschale gestrichelt zum Vergleich
      if(grown>0){
        ctx.globalAlpha=Math.min(1,grown*3)*0.8; ctx.setLineDash([4,4]); ctx.strokeStyle=C.muted; ctx.lineWidth=1;
        ctx.beginPath(); ctx.arc(ix,cy,u*SR[io],0,7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1;
      }
      atom(ctx,ix,cy,u,d.ion,col,d.Z,1,{shell:io,from:total-n},og);
      const ro = u*SR[io]*og;
      slots(total,io).forEach((a,j)=>{
        if(j<total-n) return;
        const k = arrive(j-(total-n));
        const tx=ix+Math.cos(a)*ro, ty=cy+Math.sin(a)*ro;
        const sx=w/2+(j-(total-n)-(n-1)/2)*16, sy=h*0.1;
        hotDot(ctx, sx+(tx-sx)*k, sy+(ty-sy)*k);
      });
      // Hinweis zur wachsenden Schale
      if(grown>0.05){
        ctx.globalAlpha=Math.min(1,grown*2); ctx.font="12px 'IBM Plex Mono', monospace"; ctx.fillStyle=C.hot; ctx.textAlign="left"; ctx.textBaseline="middle";
        const la=Math.PI*0.22; ctx.fillText("Außenschale wird größer", Math.min(w-150, ix+Math.cos(la)*ro+10), cy+Math.sin(la)*ro);
        ctx.globalAlpha=1;
      }
    }
    // Beschriftungen
    const lab=(x,y,big,small,colr,alpha)=>{ ctx.globalAlpha=alpha; ctx.textAlign="center"; ctx.textBaseline="top"; ctx.font="700 22px 'Spectral', Georgia, serif"; ctx.fillStyle=colr; ctx.fillText(big,x,y); ctx.font="12px 'IBM Plex Mono', monospace"; ctx.fillStyle=C.muted; ctx.fillText(small,x,y+28); ctx.globalAlpha=1; };
    const ly = cy+u*SR[2]*(1+GROW)+12;
    lab(ax, ly, `${d.s}-Atom`, `${d.Z} p⁺ · ${d.Z} e⁻ · neutral`, col, 1);
    lab(ix, ly, `${d.ionName}-Ion`, `${d.Z} p⁺ · ${d.Z-d.q} e⁻ · Ladung ${d.q>0?"+":"−"}${n}`, col, Math.max(kIon,0.25));
    if(kIon>0.5){
      ctx.globalAlpha=seg(kIon,0.5,1); ctx.font="700 26px 'Spectral', Georgia, serif"; ctx.fillStyle=col; ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText(d.q>0?(n>1?n+"+":"+"):(n>1?n+"−":"−"), ix+u*0.98, cy-u*0.98); ctx.globalAlpha=1;
    }
  }
  window.addEventListener("folie",e=>{ if(e.detail==="ionen"){ fit(); draw(); last=performance.now(); } });
  new ResizeObserver(()=>{ if(!slide.hidden){ fit(); draw(); } }).observe(cv);
  function loop(now){ const dt=Math.min(0.1,(now-last)/1000); last=now; if(!slide.hidden && t<TEND){ t=Math.min(TEND,t+dt); draw(); } requestAnimationFrame(loop); }
  ui(); requestAnimationFrame(loop);
})();
