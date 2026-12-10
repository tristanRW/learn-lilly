(function(){
  const NAMES = ["Wasserstoff","Helium","Lithium","Beryllium","Bor","Kohlenstoff","Stickstoff","Sauerstoff","Fluor","Neon","Natrium","Magnesium","Aluminium","Silicium","Phosphor","Schwefel","Chlor","Argon","Kalium","Calcium","Scandium","Titan","Vanadium","Chrom","Mangan","Eisen","Cobalt","Nickel","Kupfer","Zink","Gallium","Germanium","Arsen","Selen","Brom","Krypton"];
  const SYMS = ["H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca","Sc","Ti","V","Cr","Mn","Fe","Co","Ni","Cu","Zn","Ga","Ge","As","Se","Br","Kr"];
  const MASS = [1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40,45,48,51,52,55,56,59,58,63,64,69,74,75,80,79,84];
  const AMASS = [1.008,4.0026,6.94,9.0122,10.81,12.011,14.007,15.999,18.998,20.180,22.990,24.305,26.982,28.085,30.974,32.06,35.45,39.948,39.098,40.078,44.956,47.867,50.942,51.996,54.938,55.845,58.933,58.693,63.546,65.38,69.723,72.630,74.922,78.971,79.904,83.798];
  const M4 =[8,8,9,10,11,13,13,14,15,16,18,18,18,18,18,18,18,18]; // M-Schale für Z 19–36
  const EL = NAMES.map((n,i)=>{
    const Z=i+1; let sh;
    if(Z<=2) sh=[Z]; else if(Z<=10) sh=[2,Z-2]; else if(Z<=18) sh=[2,8,Z-10];
    else { const m=M4[Z-19]; sh=[2,8,m,Z-10-m]; }
    return {Z, name:n, sym:SYMS[i], A:MASS[i], m:AMASS[i], sh};
  });
  EL.push({Z:79, name:"Gold", sym:"Au", A:197, m:196.97, sh:[2,8,18,32,18,1]});
  const LET = "KLMNOP";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);

  const sel = $("el");
  EL.forEach((e,i)=>{ const o=document.createElement("option"); o.value=i; o.textContent=`${e.Z} · ${e.sym} · ${e.name}`; sel.appendChild(o); });
  const QUICK = ["H","He","Li","C","O","F","Na","Mg","P","Cl"];
  QUICK.forEach(s=>{ const b=document.createElement("button"); b.textContent=s; b.dataset.i=EL.findIndex(e=>e.sym===s); b.addEventListener("click",()=>choose(+b.dataset.i)); $("quick").appendChild(b); });
  sel.addEventListener("change",()=>choose(+sel.value));

  let cur = 0, nucleons = [];
  function seeded(seed){ return ()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }; }
  function choose(i){
    cur=i; const e=EL[i]; sel.value=i;
    $("elSym").textContent=e.sym; $("elName").textContent=e.name; $("tZ").textContent=e.Z;
    $("tM").textContent=e.m.toLocaleString("de-DE",{maximumFractionDigits:4}); $("tSh").innerHTML=e.sh.join("<br>");
    $("aP").textContent=e.Z; $("aN").textContent=e.A-e.Z; $("aE").textContent=e.Z; $("aA").textContent=e.A;
    $("shellRows").innerHTML = e.sh.map((c,k)=>`<tr><td>${LET[k]}-Schale (n = ${k+1})</td><td>${c} / ${2*(k+1)*(k+1)}</td></tr>`).join("")
      + `<tr><td>Valenzelektronen (äußerste Schale)</td><td>${e.sh[e.sh.length-1]}</td></tr>`;
    [...$("quick").children].forEach(b=>b.setAttribute("aria-pressed", +b.dataset.i===i ? "true":"false"));
    const rnd = seeded(e.Z*7919+e.A), idx=[...Array(e.A).keys()];
    for(let k=idx.length-1;k>0;k--){ const j=Math.floor(rnd()*(k+1)); [idx[k],idx[j]]=[idx[j],idx[k]]; }
    const prot = new Set(idx.slice(0,e.Z));
    nucleons = [...Array(e.A).keys()].map(k=>({k, p:prot.has(k)}));
    draw(performance.now());
  }

  const cv = $("shell"); let G;
  function fit(){ const r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d); const ctx=cv.getContext("2d"); ctx.setTransform(d,0,0,d,0,0); G={ctx,w:r.width,h:r.height}; }
  function draw(now){
    if(!G || !G.w) return;
    const {ctx,w,h}=G, e=EL[cur], cx=w/2, cy=h/2, Rmax=Math.min(w,h)/2-30;
    ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,w,h);
    const rN = Math.min(Rmax*0.2, Rmax*0.055*Math.cbrt(e.A)+6);
    const S = e.sh.length, r0 = rN + Math.max(24, Rmax*0.12);
    const rad = n => S===1 ? (r0+Rmax)/2 : r0 + (Rmax-r0)*(n/(S-1));
    const t = 0; // Elektronen stehen still
    ctx.font="11px 'IBM Plex Mono', monospace"; ctx.textBaseline="middle"; ctx.textAlign="left";
    e.sh.forEach((c,n)=>{
      const r=rad(n);
      ctx.strokeStyle="rgba(47,95,208,0.35)"; ctx.lineWidth=1.2; ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.stroke();
      const om = 0.5/(n+1), off=n*0.9;
      for(let j=0;j<c;j++){
        const a = off + t*om + j*2*Math.PI/c, x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r;
        const g=ctx.createRadialGradient(x,y,0,x,y,7); g.addColorStop(0,"rgba(47,95,208,0.25)"); g.addColorStop(1,"rgba(47,95,208,0)");
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,7,0,7); ctx.fill();
        ctx.fillStyle="#2f5fd0"; ctx.beginPath(); ctx.arc(x,y,3.2,0,7); ctx.fill();
      }
    });
    // Kern
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rN*1.8); g.addColorStop(0,"rgba(217,72,28,0.15)"); g.addColorStop(1,"rgba(217,72,28,0)");
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,rN*1.8,0,7); ctx.fill();
    const A=e.A, br = A===1 ? rN*0.6 : rN/Math.sqrt(A)*1.05;
    for(const q of nucleons){
      const rr = A===1?0:rN*Math.sqrt((q.k+0.5)/A)*0.92, a=q.k*2.39996;
      const x=cx+Math.cos(a)*rr, y=cy+Math.sin(a)*rr;
      ctx.fillStyle = q.p ? "#d9481c" : "#8a94a8"; ctx.beginPath(); ctx.arc(x,y,br,0,7); ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,0.7)"; ctx.lineWidth=0.6; ctx.stroke();
    }
    ctx.textAlign="center"; ctx.fillStyle="#5b6372";
    ctx.fillText(`Kern: ${e.Z} p⁺ · ${e.A-e.Z} n`, cx, h-14);
  }

  // Folien umschalten
  const tabs=[...document.querySelectorAll(".tabs .tab")], slides=tabs.map(b=>$(b.getAttribute("aria-controls")));
  function show(k){
    tabs.forEach((b,i)=>b.setAttribute("aria-selected", i===k?"true":"false"));
    slides.forEach((s,i)=>s.hidden = i!==k);
    if(slides[k].id==="folie2"){ fit(); draw(performance.now()); }
    window.dispatchEvent(new CustomEvent("folie",{detail:slides[k].id}));
    try{ history.replaceState(null,"", "#"+slides[k].id); }catch(_){}
  }
  tabs.forEach((b,i)=>b.addEventListener("click",()=>show(i)));
  new ResizeObserver(()=>{ if(!$("folie2").hidden){ fit(); draw(performance.now()); } }).observe(cv);
  choose(cur);
  const hk = slides.findIndex(s=>"#"+s.id===location.hash); if(hk>0) show(hk);
})();
