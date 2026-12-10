{
const R2=v=>`<span class="rad">√<span>${v}</span></span>`;
const V=(n,c)=>`<var class="${c}">${n}</var>`;
const BODIES={
quader:{dims:'Quader mit <b>a = 6 cm</b>, <b>b = 4 cm</b>, <b>c = 3 cm</b>',view:[.42,-.62],
 geo:()=>new THREE.BoxGeometry(6,3,4),
 tris:[
  {t:'Auf der Grundfläche',s:'Kanten a und b, Diagonale d',p:[[-3,-1.5,2],[3,-1.5,2],[3,-1.5,-2]],r:1,
   e:[[0,1,'a','6 cm'],[1,2,'b','4 cm'],[0,2,'d','≈ 7,21 cm']],
   note:'Die Grundfläche ist ein Rechteck. Die Kanten a und b stehen an der Ecke senkrecht aufeinander.',
   eq:[`${V('d','hc')}² = ${V('a','ka')}² + ${V('b','kb')}²`,`${V('d','hc')}² = 6² + 4² = 36 + 16 = 52`,`<span class="res">${V('d','hc')} = ${R2(52)} ≈ 7,21 cm</span>`]},
  {t:'Auf der Vorderfläche',s:'Kanten a und c, Diagonale e',p:[[-3,-1.5,2],[3,-1.5,2],[3,1.5,2]],r:1,
   e:[[0,1,'a','6 cm'],[1,2,'c','3 cm'],[0,2,'e','≈ 6,71 cm']],
   note:'Die Vorderfläche ist ein Rechteck aus a und c. Ihre Diagonale ist die Hypotenuse.',
   eq:[`${V('e','hc')}² = ${V('a','ka')}² + ${V('c','kb')}²`,`${V('e','hc')}² = 6² + 3² = 36 + 9 = 45`,`<span class="res">${V('e','hc')} = ${R2(45)} ≈ 6,71 cm</span>`]},
  {t:'Auf der Seitenfläche',s:'Kanten b und c, Diagonale f',p:[[3,-1.5,2],[3,-1.5,-2],[3,1.5,-2]],r:1,
   e:[[0,1,'b','4 cm'],[1,2,'c','3 cm'],[0,2,'f','5 cm']],
   note:'Die rechte Seitenfläche ist ein Rechteck aus b und c. Ihre Diagonale ist die Hypotenuse.',
   eq:[`${V('f','hc')}² = ${V('b','ka')}² + ${V('c','kb')}²`,`${V('f','hc')}² = 4² + 3² = 16 + 9 = 25`,`<span class="res">${V('f','hc')} = ${R2(25)} = 5 cm</span>`]},
  {t:'Raumdiagonale',big:1,s:'Diagonale d, Kante c, Raumdiagonale r',p:[[-3,-1.5,2],[3,-1.5,-2],[3,1.5,-2]],r:1,
   e:[[0,1,'d','≈ 7,21 cm'],[1,2,'c','3 cm'],[0,2,'r','≈ 7,81 cm']],
   note:'Die Kante c steht senkrecht auf der Grundfläche und damit auch auf der Diagonale d. Zuerst d berechnen (Dreieck 1), dann r.',
   eq:[`${V('r','hc')}² = ${V('d','ka')}² + ${V('c','kb')}²`,`${V('r','hc')}² = 52 + 3² = 52 + 9 = 61`,`<span class="res">${V('r','hc')} = ${R2(61)} ≈ 7,81 cm</span>`]}]},
wuerfel:{dims:'Würfel mit <b>a = 4 cm</b>',view:[.45,-.7],
 geo:()=>new THREE.BoxGeometry(4,4,4),
 tris:[
  {t:'Auf der Grundfläche',s:'zwei Kanten a, Flächendiagonale d',p:[[-2,-2,2],[2,-2,2],[2,-2,-2]],r:1,
   e:[[0,1,'a','4 cm'],[1,2,'a','4 cm'],[0,2,'d','≈ 5,66 cm']],
   note:'Die Grundfläche ist ein Quadrat. Zwei Kanten bilden den rechten Winkel, die Diagonale liegt gegenüber.',
   eq:[`${V('d','hc')}² = ${V('a','ka')}² + ${V('a','kb')}²`,`${V('d','hc')}² = 4² + 4² = 16 + 16 = 32`,`<span class="res">${V('d','hc')} = ${R2(32)} ≈ 5,66 cm</span>`,`<span style="font-size:16px">allgemein: ${V('d','hc')} = ${V('a','')}·${R2(2)}</span>`]},
  {t:'Auf der Vorderfläche',s:'zwei Kanten a, Flächendiagonale d',p:[[-2,-2,2],[2,-2,2],[2,2,2]],r:1,
   e:[[0,1,'a','4 cm'],[1,2,'a','4 cm'],[0,2,'d','≈ 5,66 cm']],
   note:'Auch die Vorderfläche ist ein Quadrat mit der Seite a. Die Diagonale ist gleich lang wie auf der Grundfläche.',
   eq:[`${V('d','hc')}² = ${V('a','ka')}² + ${V('a','kb')}²`,`${V('d','hc')}² = 4² + 4² = 16 + 16 = 32`,`<span class="res">${V('d','hc')} = ${R2(32)} ≈ 5,66 cm</span>`,`<span style="font-size:16px">allgemein: ${V('d','hc')} = ${V('a','')}·${R2(2)}</span>`]},
  {t:'Auf der Seitenfläche',s:'zwei Kanten a, Flächendiagonale d',p:[[2,-2,2],[2,-2,-2],[2,2,-2]],r:1,
   e:[[0,1,'a','4 cm'],[1,2,'a','4 cm'],[0,2,'d','≈ 5,66 cm']],
   note:'Die rechte Seitenfläche ist ebenfalls ein Quadrat. Alle Flächendiagonalen eines Würfels sind gleich lang.',
   eq:[`${V('d','hc')}² = ${V('a','ka')}² + ${V('a','kb')}²`,`${V('d','hc')}² = 4² + 4² = 16 + 16 = 32`,`<span class="res">${V('d','hc')} = ${R2(32)} ≈ 5,66 cm</span>`,`<span style="font-size:16px">allgemein: ${V('d','hc')} = ${V('a','')}·${R2(2)}</span>`]},
  {t:'Raumdiagonale',big:1,s:'Diagonale d, Kante a, Raumdiagonale r',p:[[-2,-2,2],[2,-2,-2],[2,2,-2]],r:1,
   e:[[0,1,'d','≈ 5,66 cm'],[1,2,'a','4 cm'],[0,2,'r','≈ 6,93 cm']],
   note:'Die senkrechte Kante a steht rechtwinklig auf der Diagonale d der Grundfläche (Dreieck 1). Die Raumdiagonale r geht quer durch den Würfel.',
   eq:[`${V('r','hc')}² = ${V('d','ka')}² + ${V('a','kb')}²`,`${V('r','hc')}² = 32 + 4² = 32 + 16 = 48`,`<span class="res">${V('r','hc')} = ${R2(48)} ≈ 6,93 cm</span>`,`<span style="font-size:16px">allgemein: ${V('r','hc')} = ${V('a','')}·${R2(3)}</span>`]}]},
pyramide:{dims:'Quadratische Pyramide mit <b>a = 6 cm</b> und Höhe <b>h = 4 cm</b>',view:[.3,-.55],
 geo:()=>new THREE.ConeGeometry(Math.sqrt(18),4,4,1,false,Math.PI/4),
 tris:[
  {t:'Höhe der Seitenfläche',s:'h, halbe Grundkante, Seitenhöhe hₐ',p:[[0,-2,3],[0,-2,0],[0,2,0]],r:1,
   e:[[0,1,'a/2','3 cm'],[1,2,'h','4 cm'],[0,2,'h<sub>a</sub>','5 cm']],
   note:'Die Körperhöhe h steht senkrecht auf der Grundfläche. Vom Fußpunkt bis zur Kantenmitte ist es die halbe Grundkante.',
   eq:[`${V('h<sub>a</sub>','hc')}² = (${V('a','ka')}/2)² + ${V('h','kb')}²`,`${V('h<sub>a</sub>','hc')}² = 3² + 4² = 9 + 16 = 25`,`<span class="res">${V('h<sub>a</sub>','hc')} = ${R2(25)} = 5 cm</span>`]},
  {t:'Seitenkante',s:'h, halbe Diagonale, Seitenkante s',p:[[3,-2,3],[0,-2,0],[0,2,0]],r:1,
   e:[[0,1,'d/2','≈ 4,24 cm'],[1,2,'h','4 cm'],[0,2,'s','≈ 5,83 cm']],
   note:'Von der Spitze fällt h senkrecht zur Mitte. Die halbe Diagonale der Grundfläche führt zur Ecke: d/2 = 3·√2, also (d/2)² = 18.',
   eq:[`${V('s','hc')}² = (${V('d','ka')}/2)² + ${V('h','kb')}²`,`${V('s','hc')}² = 18 + 4² = 18 + 16 = 34`,`<span class="res">${V('s','hc')} = ${R2(34)} ≈ 5,83 cm</span>`]},
  {t:'In der Seitenfläche',s:'halbe Grundkante, hₐ, Seitenkante s',p:[[3,-2,3],[0,-2,3],[0,2,0]],r:1,
   e:[[0,1,'a/2','3 cm'],[1,2,'h<sub>a</sub>','5 cm'],[0,2,'s','≈ 5,83 cm']],
   note:'Die Seitenhöhe hₐ trifft die Grundkante in der Mitte im rechten Winkel. Zuerst hₐ berechnen (Dreieck 1).',
   eq:[`${V('s','hc')}² = (${V('a','ka')}/2)² + ${V('h<sub>a</sub>','kb')}²`,`${V('s','hc')}² = 3² + 5² = 9 + 25 = 34`,`<span class="res">${V('s','hc')} = ${R2(34)} ≈ 5,83 cm</span>`]}]},
kegel:{dims:'Kegel mit Radius <b>r = 3 cm</b> und Höhe <b>h = 4 cm</b>',view:[.32,-.5],
 geo:()=>new THREE.ConeGeometry(3,4,72),
 tris:[
  {t:'Mantellinie',s:'Radius r, Höhe h, Mantellinie s',p:[[3,-2,0],[0,-2,0],[0,2,0]],r:1,
   e:[[0,1,'r','3 cm'],[1,2,'h','4 cm'],[0,2,'s','5 cm']],
   note:'Die Höhe h steht senkrecht auf der Grundfläche, also auch auf dem Radius r. Die Mantellinie s läuft von der Spitze zum Rand.',
   eq:[`${V('s','hc')}² = ${V('r','ka')}² + ${V('h','kb')}²`,`${V('s','hc')}² = 3² + 4² = 9 + 16 = 25`,`<span class="res">${V('s','hc')} = ${R2(25)} = 5 cm</span>`]}]}
};

const $=id=>document.getElementById(id);
const stage=$('stage'),msg=$('msg');
let build=()=>{};
const st={body:'quader',tri:0,yaw:-.62,pitch:.42,zoom:1,spin:true,t0:0,sweep:null};
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ---------- Auswahl-Panel ---------- */
function renderPanel(){
  const B=BODIES[st.body];
  $('dims').innerHTML=B.dims;
  $('ptitle').textContent=B.tris.length>1?'Dreieck auswählen':'Dreieck im Kegel';
  $('list').innerHTML=B.tris.map((t,i)=>`<button class="tri" data-i="${i}" aria-pressed="${i===st.tri}"><span class="n">${i+1}</span><span><b>${t.t}</b><small>${t.s}</small></span></button>`).join('');
  const T=B.tris[st.tri];
  $('ctitle').textContent=`Dreieck ${st.tri+1}: ${T.t}`;
  $('note').textContent=T.note;
  const cls=['ka','kb','hc'],col=['--a','--b','--c'],role=['Kathete','Kathete','Hypotenuse'];
  $('roles').innerHTML=T.e.map((e,i)=>`<li><span class="sw" style="background:var(${col[i]})"></span><span>${role[i]} ${V(e[2],cls[i])} = ${e[3].replace('≈ ','≈ ')}</span></li>`).join('').replace(/= ≈/g,'≈');
  $('eqs').innerHTML=T.eq.map(l=>`<div>${l}</div>`).join('');
  $('sweepBox').hidden=st.body!=='kegel';
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===st.body));
}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.k===st.body)return;st.body=b.dataset.k;st.tri=0;st.sweep=null;const v=BODIES[st.body].view;st.pitch=v[0];st.yaw=v[1];st.zoom=1;renderPanel();build();});
$('list').addEventListener('click',e=>{const b=e.target.closest('.tri');if(!b)return;st.tri=+b.dataset.i;st.sweep=null;renderPanel();build();});
renderPanel();

if(typeof THREE==='undefined'){msg.textContent='Das 3D-Modell konnte nicht geladen werden. Bitte Seite neu laden.';}
else{
msg.remove();
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
stage.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(34,1,.1,200);
scene.add(new THREE.AmbientLight(0xffffff,.75));
const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(6,10,8);scene.add(sun);
const root=new THREE.Group();scene.add(root);
const bodyG=new THREE.Group(),triG=new THREE.Group();root.add(bodyG,triG);

const M={
  body:new THREE.MeshStandardMaterial({transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,roughness:.8}),
  edge:new THREE.LineBasicMaterial({transparent:true,opacity:.85}),
  k1:new THREE.MeshBasicMaterial(),k2:new THREE.MeshBasicMaterial(),h:new THREE.MeshBasicMaterial(),
  fill:new THREE.MeshBasicMaterial({transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}),
  mark:new THREE.MeshBasicMaterial(),
  sector:new THREE.MeshBasicMaterial({transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false,depthTest:false})
};
function recolor(){
  M.body.color.set(tok('--body'));M.edge.color.set(tok('--edge'));
  M.k1.color.set(tok('--a'));M.k2.color.set(tok('--b'));M.h.color.set(tok('--c'));
  M.fill.color.set(tok('--c'));M.mark.color.set(tok('--ink'));M.sector.color.set(tok('--ink'));
}
recolor();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',recolor);
const themeObs=new MutationObserver(recolor);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

const UP=new THREE.Vector3(0,1,0);
const cylGeo=new THREE.CylinderGeometry(1,1,1,10);
function rod(mat,r){const m=new THREE.Mesh(cylGeo,mat);m.userData.r=r;return m;}
function place(m,a,b,f){
  const d=new THREE.Vector3().subVectors(b,a),L=d.length()*f;
  if(L<1e-4){m.visible=false;return;}m.visible=true;
  m.position.copy(a).addScaledVector(d,f/2);
  m.quaternion.setFromUnitVectors(UP,d.normalize());
  m.scale.set(m.userData.r,L,m.userData.r);
}
let cur=null,sweepMesh=null;
const disposeAll=g=>{while(g.children.length){const c=g.children.pop();if(c.geometry&&c.geometry!==cylGeo)c.geometry.dispose();}};

build=function(){
  disposeAll(bodyG);disposeAll(triG);stage.querySelectorAll('.lbl').forEach(l=>l.remove());
  if(sweepMesh){root.remove(sweepMesh);sweepMesh.geometry.dispose();sweepMesh=null;}
  bodyG.visible=true;
  const B=BODIES[st.body],geo=B.geo();
  bodyG.add(new THREE.Mesh(geo,M.body));
  bodyG.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),M.edge));
  sweepMesh=null;
  const T=B.tris[st.tri];
  const P=T.p.map(v=>new THREE.Vector3(...v));
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(new Array(9).fill(0),3));
  const fill=new THREE.Mesh(fg,M.fill);triG.add(fill);
  const mats=[M.k1,M.k2,M.h];
  const edges=T.e.map((e,i)=>{const m=rod(mats[i],.065);triG.add(m);
    const l=document.createElement('div');l.className='lbl '+['k1','k2','h'][i];l.innerHTML=`<i>${e[2]}</i> ${e[3].startsWith('≈')?e[3]:'= '+e[3]}`;stage.appendChild(l);
    return{a:e[0],b:e[1],m,l};});
  const marks=Array.from({length:12},()=>rod(M.mark,T.big?.045:.03));marks.forEach(m=>triG.add(m));
  const dot=new THREE.Mesh(new THREE.SphereGeometry(T.big?.12:.075,16,12),M.mark);triG.add(dot);
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(new Array(14*3).fill(0),3));
  const sIdx=[];for(let i=1;i<=12;i++)sIdx.push(0,i,i+1);sg.setIndex(sIdx);
  const sector=new THREE.Mesh(sg,M.sector);triG.add(sector);
  let ang=null;if(T.big){ang=document.createElement('div');ang.className='lbl ang';ang.textContent='90°';stage.appendChild(ang);}
  cur={T,P,fill,edges,marks,dot,sector,ang};st.t0=performance.now();
};

/* ---------- Kegel entstehen lassen ---------- */
$('sweep').addEventListener('click',()=>{if(st.body!=='kegel')return;st.tri=0;build();st.sweep={t:performance.now()};st.t0=-1e9;bodyG.visible=false;});
function doSweep(now){
  const s=st.sweep,f=Math.min(1,(now-s.t)/4200),phi=f*Math.PI*2;
  if(sweepMesh){bodyG.remove(sweepMesh);root.remove(sweepMesh);sweepMesh.geometry.dispose();}
  if(f>0.002){sweepMesh=new THREE.Mesh(new THREE.ConeGeometry(3,4,72,1,true,Math.PI/2,phi),M.body);root.add(sweepMesh);}
  const th=Math.PI/2+phi;cur.P[0].set(3*Math.sin(th),-2,3*Math.cos(th));
  if(f>=1){st.sweep=null;bodyG.visible=true;if(sweepMesh){root.remove(sweepMesh);sweepMesh.geometry.dispose();sweepMesh=null;}cur.P[0].set(3,-2,0);}
}

/* ---------- Dreieck zeichnen + beschriften ---------- */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const v3=new THREE.Vector3();
function proj(p,W,H){v3.copy(p).applyMatrix4(root.matrixWorld).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H];}
function drawTri(now,W,H){
  if(!cur)return;
  const p=clamp((now-st.t0)/1300),{P,T}=cur;
  const pos=cur.fill.geometry.attributes.position;P.forEach((q,i)=>pos.setXYZ(i,q.x,q.y,q.z));pos.needsUpdate=true;
  M.fill.opacity=.26*clamp((p-.7)/.3);
  const cen=new THREE.Vector3().add(P[0]).add(P[1]).add(P[2]).multiplyScalar(1/3);
  const c2=proj(cen,W,H);
  cur.edges.forEach((e,i)=>{
    const f=clamp((p-i*.22)/.3);place(e.m,P[e.a],P[e.b],f);
    const mid=new THREE.Vector3().addVectors(P[e.a],P[e.b]).multiplyScalar(.5);
    const [x,y]=proj(mid,W,H);let dx=x-c2[0],dy=y-c2[1];const d=Math.hypot(dx,dy)||1;
    e.l.style.transform=`translate(${(x+dx/d*24).toFixed(1)}px,${(y+dy/d*20).toFixed(1)}px) translate(-50%,-50%)`;
    e.l.style.opacity=f>.95?1:0;
  });
  /* rechter Winkel: Viertelkreis-Bogen mit Punkt, wie im Schulheft */
  const Rv=P[T.r],o=[0,1,2].filter(i=>i!==T.r),k=T.big?1.15:.6;
  const u=new THREE.Vector3().subVectors(P[o[0]],Rv).normalize(),w=new THREE.Vector3().subVectors(P[o[1]],Rv).normalize();
  const mf=clamp((p-.6)/.25),n=cur.marks.length,arc=t=>Rv.clone().addScaledVector(u,k*Math.cos(t)).addScaledVector(w,k*Math.sin(t));
  cur.marks.forEach((m,i)=>place(m,arc(Math.PI/2*i/n),arc(Math.PI/2*(i+1)/n),mf));
  cur.dot.position.copy(Rv).addScaledVector(u,k*.38).addScaledVector(w,k*.38);cur.dot.visible=mf>.5;
  const sp=cur.sector.geometry.attributes.position;sp.setXYZ(0,Rv.x,Rv.y,Rv.z);
  for(let i=0;i<=12;i++){const q=arc(Math.PI/2*i/12);sp.setXYZ(i+1,q.x,q.y,q.z);}sp.needsUpdate=true;
  M.sector.opacity=(T.big?.4:.22)*mf;
  if(cur.ang){const q=Rv.clone().addScaledVector(u,k*1.15).addScaledVector(w,k*1.15);const [x,y]=proj(q,W,H);
    cur.ang.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;cur.ang.style.opacity=mf>.9?1:0;}
}

/* ---------- Kamera, Drehen, Zoomen ---------- */
let W=1,H=1;
function size(){W=stage.clientWidth;H=stage.clientHeight;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
const ro=new ResizeObserver(size);ro.observe(stage);size();
let drag=null;
stage.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};stage.setPointerCapture(e.pointerId);stage.classList.add('drag');});
stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;st.yaw+=(e.clientX-drag.x)*.008;st.pitch=clamp(st.pitch+(e.clientY-drag.y)*.008,-1.35,1.35);drag.x=e.clientX;drag.y=e.clientY;});
const endDrag=()=>{drag=null;stage.classList.remove('drag');};
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
stage.addEventListener('wheel',e=>{e.preventDefault();st.zoom=clamp(st.zoom*(e.deltaY>0?1.08:.93),.55,1.8);},{passive:false});
stage.addEventListener('keydown',e=>{const k=e.key;
  if(k==='ArrowLeft')st.yaw-=.12;else if(k==='ArrowRight')st.yaw+=.12;
  else if(k==='ArrowUp')st.pitch=clamp(st.pitch-.12,-1.35,1.35);else if(k==='ArrowDown')st.pitch=clamp(st.pitch+.12,-1.35,1.35);
  else if(k==='+')st.zoom=clamp(st.zoom*.9,.55,1.8);else if(k==='-')st.zoom=clamp(st.zoom*1.1,.55,1.8);else return;e.preventDefault();});
$('spin').addEventListener('click',e=>{st.spin=!st.spin;e.currentTarget.setAttribute('aria-pressed',st.spin);});
$('reset').addEventListener('click',()=>{const v=BODIES[st.body].view;st.pitch=v[0];st.yaw=v[1];st.zoom=1;});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(reduce.matches){st.spin=false;$('spin').setAttribute('aria-pressed','false');}

let last=performance.now();
function frame(now){
  const dt=Math.min(50,now-last);last=now;
  if(st.spin&&!drag)st.yaw+=dt*.00025;
  if(st.sweep)doSweep(now);
  const dist=17.5*st.zoom/Math.min(1,cam.aspect*1.05);
  cam.position.set(0,0,dist);cam.lookAt(0,0,0);
  root.rotation.set(st.pitch,st.yaw,0,'XYZ');root.updateMatrixWorld();
  drawTri(reduce.matches?now+1e5:now,W,H);
  renderer.render(scene,cam);
  requestAnimationFrame(frame);
}
build();requestAnimationFrame(frame);
}
}
