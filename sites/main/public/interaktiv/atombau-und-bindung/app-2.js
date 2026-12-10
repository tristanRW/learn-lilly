(function(){
  const ISO = {
    isoH: [
      {A:1, Z:1, s:"H", name:"Protium", alt:"normaler Wasserstoff", n:0, ab:"99,98 %", rad:false},
      {A:2, Z:1, s:"H", name:"Deuterium", alt:"schwerer Wasserstoff, D", n:1, ab:"0,015 %", rad:false},
      {A:3, Z:1, s:"H", name:"Tritium", alt:"überschwerer Wasserstoff, T", n:2, ab:"nur Spuren", rad:true, hl:"Halbwertszeit 12,3 Jahre"},
    ],
    isoC: [
      {A:12, Z:6, s:"C", name:"Kohlenstoff-12", alt:"häufigstes Isotop", n:6, ab:"98,9 %", rad:false},
      {A:13, Z:6, s:"C", name:"Kohlenstoff-13", alt:"stabil", n:7, ab:"1,1 %", rad:false},
      {A:14, Z:6, s:"C", name:"Kohlenstoff-14", alt:"für die Altersbestimmung (C-14-Methode)", n:8, ab:"nur Spuren", rad:true, hl:"Halbwertszeit 5730 Jahre"},
    ]
  };
  const SHELLS = {1:[1], 6:[2,4]};
  const cards = [];
  Object.entries(ISO).forEach(([gid, list])=>{
    const grid = document.getElementById(gid);
    const el = document.createElement("article"); el.className="iso iso-one";
    el.innerHTML = `
      <canvas></canvas>
      <div class="iso-info">
        <div class="ctl">
          <label for="${gid}R">Neutronen hinzufügen <output id="${gid}O"></output></label>
          <input id="${gid}R" type="range" min="0" max="${list.length-1}" step="1" value="0" list="${gid}L">
          <div class="ticks">${list.map(d=>`<span>${d.s}-${d.A}</span>`).join("")}</div>
        </div>
        <div class="iso-head">
          <span class="nota"><span class="a"></span><span class="z"></span><span class="s"></span></span>
          <span class="iso-name"><strong></strong><span></span></span>
        </div>
        <table><tbody>
          <tr><td><span class="dot" style="background:#d9481c"></span>Protonen</td><td data-k="p"></td></tr>
          <tr><td><span class="dot" style="background:#8a94a8"></span>Neutronen</td><td data-k="n" style="color:var(--fg);font-weight:600"></td></tr>
          <tr><td><span class="dot" style="background:#2f5fd0"></span>Elektronen</td><td data-k="e"></td></tr>
          <tr><td>Massenzahl</td><td data-k="A"></td></tr>
          <tr><td>Natürlicher Anteil</td><td data-k="ab"></td></tr>
        </tbody></table>
        <div class="btns" data-k="badges"></div>
      </div>`;
    grid.appendChild(el);
    const card = {cv: el.querySelector("canvas"), d: list[0]};
    cards.push(card);
    const q = s=>el.querySelector(s), range=q("input");
    function set(i){
      const d=list[i]; card.d=d;
      q(".nota").setAttribute("aria-label", `${d.s}-${d.A}`);
      q(".nota .a").textContent=d.A; q(".nota .z").textContent=d.Z; q(".nota .s").textContent=d.s;
      q(".iso-name strong").textContent=d.name; q(".iso-name span").textContent=d.alt;
      q('[data-k="p"]').textContent=d.Z; q('[data-k="n"]').textContent=d.n; q('[data-k="e"]').textContent=d.Z;
      q('[data-k="A"]').textContent=d.A; q('[data-k="ab"]').textContent=d.ab;
      q('[data-k="badges"]').innerHTML=`<span class="badge ${d.rad?"rad":""}">${d.rad?"radioaktiv":"stabil"}</span>${d.hl?`<span class="badge">${d.hl}</span>`:""}`;
      q("output").textContent = `${d.n} Neutron${d.n===1?"":"en"}`;
      card.cv.setAttribute("aria-label", `Atommodell von ${d.name}: ${d.Z} Protonen, ${d.n} Neutronen, ${d.Z} Elektronen`);
      [...q(".ticks").children].forEach((s,k)=>s.classList.toggle("on",k===i));
      drawCard(card);
    }
    range.addEventListener("input",()=>set(+range.value));
    set(0);
  });

  function drawCard({cv,d}){
    const r=cv.getBoundingClientRect(); if(!r.width) return;
    const dpr=Math.min(2,devicePixelRatio||1); cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
    const ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0);
    const w=r.width, h=r.height, cx=w/2, cy=h/2, Rmax=Math.min(w,h)/2-14;
    ctx.fillStyle="#f3f5f8"; ctx.fillRect(0,0,w,h);
    const sh = SHELLS[d.Z];
    // Kern: groß dargestellt, damit die Neutronen sichtbar sind
    const N = d.A, br = d.Z===1 ? Rmax*0.11 : Rmax*0.075;
    const pos = [];
    if(N===1) pos.push([0,0]);
    else if(N===2) pos.push([-br*0.95,0],[br*0.95,0]);
    else if(N===3) pos.push([-br*0.95,br*0.55],[br*0.95,br*0.55],[0,-br*1.1]);
    else for(let k=0;k<N;k++){ const rr=br*1.05*Math.sqrt(k+0.4), a=k*2.39996; pos.push([Math.cos(a)*rr, Math.sin(a)*rr]); }
    const rN = Math.max(...pos.map(([x,y])=>Math.hypot(x,y))) + br;
    // Protonen gleichmäßig verteilen
    const isP = pos.map(()=>false); const step = N/d.Z;
    for(let k=0;k<d.Z;k++) isP[Math.floor(k*step)] = true;
    // Schalen
    const r0 = rN + Rmax*0.18;
    sh.forEach((c,n)=>{
      const rad = sh.length===1 ? (r0+Rmax)/2 : r0 + (Rmax-r0)*(n/(sh.length-1));
      ctx.strokeStyle="rgba(47,95,208,0.35)"; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(cx,cy,rad,0,7); ctx.stroke();
      for(let j=0;j<c;j++){ const a=-Math.PI/2+n*0.5+j*2*Math.PI/c; ctx.fillStyle="#2f5fd0"; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*rad, cy+Math.sin(a)*rad, 4, 0, 7); ctx.fill(); }
    });
    // Nukleonen (hinten zuerst)
    pos.map((p,i)=>({p,i})).sort((a,b)=>a.p[1]-b.p[1]).forEach(({p:[x,y],i})=>{
      ctx.fillStyle = isP[i] ? "#d9481c" : "#8a94a8";
      ctx.beginPath(); ctx.arc(cx+x,cy+y,br,0,7); ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,0.85)"; ctx.lineWidth=1.2; ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,0.9)"; ctx.font=`600 ${Math.max(9,br*0.9)}px 'IBM Plex Mono', monospace`; ctx.textAlign="center"; ctx.textBaseline="middle";
      if(br>11) ctx.fillText(isP[i]?"+":"", cx+x, cy+y+0.5);
    });
  }
  const drawAll = ()=>cards.forEach(drawCard);
  window.addEventListener("folie", e=>{ if(e.detail==="isotope") drawAll(); });
  const ro = new ResizeObserver(()=>{ if(!document.getElementById("isotope").hidden) drawAll(); });
  cards.forEach(c=>ro.observe(c.cv));
})();
