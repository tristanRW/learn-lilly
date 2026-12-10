{
const R2=v=>`<span class="rad">√<span>${v}</span></span>`;
const V=(n,c)=>`<var class="${c}">${n}</var>`;
const H=n=>V(n,'hc'),K1=n=>V(n,'ka'),K2=n=>V(n,'kb'),RES=t=>`<span class="res">${t}</span>`;
const SH={
rechteck:{dims:'Rechteck mit <b>a = 8 cm</b> und <b>b = 6 cm</b>',poly:[[0,0],[8,0],[8,6],[0,6]],aux:[[[8,0],[0,6]]],
 tris:[{t:'Diagonale',s:'Seiten a und b, Diagonale d',p:[[0,0],[8,0],[8,6]],e:[['a','8 cm'],['b','6 cm'],['d','10 cm']],
  note:'Im Rechteck sind alle vier Winkel rechte Winkel. Die Diagonale teilt es in zwei gleiche rechtwinklige Dreiecke.',
  eq:[`${H('d')}² = ${K1('a')}² + ${K2('b')}²`,`${H('d')}² = 8² + 6² = 64 + 36 = 100`,RES(`${H('d')} = ${R2(100)} = 10 cm`)]}]},
quadrat:{dims:'Quadrat mit <b>a = 5 cm</b>',poly:[[0,0],[5,0],[5,5],[0,5]],aux:[[[0,0],[5,5]],[[5,0],[0,5]]],
 tris:[{t:'Diagonale',s:'zwei Seiten a, Diagonale d',p:[[0,0],[5,0],[5,5]],e:[['a','5 cm'],['a','5 cm'],['d','≈ 7,07 cm']],
  note:'Zwei Seiten des Quadrats bilden den rechten Winkel, die Diagonale liegt gegenüber.',
  eq:[`${H('d')}² = ${K1('a')}² + ${K2('a')}²`,`${H('d')}² = 5² + 5² = 25 + 25 = 50`,RES(`${H('d')} = ${R2(50)} ≈ 7,07 cm`),`<span style="font-size:16px">allgemein: ${H('d')} = ${V('a','')}·${R2(2)}</span>`]},
 {t:'Halbe Diagonalen',s:'zwei halbe Diagonalen, Seite a',p:[[0,0],[2.5,2.5],[5,0]],e:[['d/2','≈ 3,54 cm'],['d/2','≈ 3,54 cm'],['a','5 cm']],
  note:'Die Diagonalen eines Quadrats stehen senkrecht aufeinander und halbieren sich. Hier ist die Seite a die Hypotenuse.',
  eq:[`${H('a')}² = (${K1('d')}/2)² + (${K2('d')}/2)²`,`${H('a')}² = 12,5 + 12,5 = 25`,RES(`${H('a')} = ${R2(25)} = 5 cm`)]}]},
raute:{dims:'Raute mit den Diagonalen <b>e = 8 cm</b> und <b>f = 6 cm</b>',poly:[[-4,0],[0,-3],[4,0],[0,3]],aux:[[[-4,0],[4,0]],[[0,-3],[0,3]]],
 tris:[{t:'Halbe Diagonalen',s:'e/2 und f/2, Seite a',p:[[4,0],[0,0],[0,3]],e:[['e/2','4 cm'],['f/2','3 cm'],['a','5 cm']],
  note:'Die Diagonalen einer Raute stehen senkrecht aufeinander und halbieren sich. So entstehen vier gleiche rechtwinklige Dreiecke.',
  eq:[`${H('a')}² = (${K1('e')}/2)² + (${K2('f')}/2)²`,`${H('a')}² = 4² + 3² = 16 + 9 = 25`,RES(`${H('a')} = ${R2(25)} = 5 cm`)]},
 {t:'Höhe',s:'Abschnitt x, Höhe h, Seite a',p:[[-4,0],[-2.88,-.84],[0,3]],e:[['x','1,4 cm'],['h','4,8 cm'],['a','5 cm']],
  note:'Die Höhe h steht senkrecht auf der Seite. Hier ist die Seite a = 5 cm die Hypotenuse, gesucht ist die Kathete h.',
  eq:[`${H('a')}² = ${K1('x')}² + ${K2('h')}²`,`${K2('h')}² = ${H('a')}² − ${K1('x')}²`,`${K2('h')}² = 5² − 1,4² = 25 − 1,96 = 23,04`,RES(`${K2('h')} = ${R2('23,04')} = 4,8 cm`)]}]},
parallelogramm:{dims:'Parallelogramm mit <b>a = 10 cm</b>, <b>b = 5 cm</b> und Höhe <b>h = 4 cm</b>',poly:[[0,0],[10,0],[13,4],[3,4]],aux:[],
 tris:[{t:'Seite b und Höhe',s:'Abschnitt x, Höhe h, Seite b',p:[[0,0],[3,0],[3,4]],e:[['x','3 cm'],['h','4 cm'],['b','5 cm']],
  note:'Die Höhe h steht senkrecht auf der Grundseite a. Sie schneidet ein rechtwinkliges Dreieck ab, die Seite b ist seine Hypotenuse. Gesucht ist das Stück x.',
  eq:[`${H('b')}² = ${K1('x')}² + ${K2('h')}²`,`${K1('x')}² = ${H('b')}² − ${K2('h')}²`,`${K1('x')}² = 5² − 4² = 25 − 16 = 9`,RES(`${K1('x')} = ${R2(9)} = 3 cm`)]},
 {t:'Lange Diagonale',s:'a + x, Höhe h, Diagonale e',p:[[0,0],[13,0],[13,4]],aux:[[[10,0],[13,0]]],e:[['a + x','13 cm'],['h','4 cm'],['e','≈ 13,60 cm']],
  note:'Verlängert man die Grundseite um x = 3 cm (Dreieck 1), steht die Höhe von der Ecke C rechtwinklig darauf.',
  eq:[`${H('e')}² = (${K1('a')} + ${K1('x')})² + ${K2('h')}²`,`${H('e')}² = 13² + 4² = 169 + 16 = 185`,RES(`${H('e')} = ${R2(185)} ≈ 13,60 cm`)]},
 {t:'Kurze Diagonale',s:'a − x, Höhe h, Diagonale f',p:[[10,0],[3,0],[3,4]],e:[['a − x','7 cm'],['h','4 cm'],['f','≈ 8,06 cm']],
  note:'Die Höhe von der Ecke D trifft die Grundseite a. Von dort bis zur Ecke B sind es a − x = 10 − 3 = 7 cm (x aus Dreieck 1).',
  eq:[`${H('f')}² = (${K1('a')} − ${K1('x')})² + ${K2('h')}²`,`${H('f')}² = 7² + 4² = 49 + 16 = 65`,RES(`${H('f')} = ${R2(65)} ≈ 8,06 cm`)]}]},
deltoid:{dims:'Deltoid mit <b>f = 8 cm</b> und Symmetrieachse <b>e = 10 cm</b>, geteilt in <b>e₁ = 3 cm</b> und <b>e₂ = 7 cm</b>',poly:[[0,-7],[4,0],[0,3],[-4,0]],aux:[[[0,3],[0,-7]],[[-4,0],[4,0]]],
 tris:[{t:'Obere Seite a',s:'f/2 und e₁, Seite a',p:[[4,0],[0,0],[0,3]],e:[['f/2','4 cm'],['e₁','3 cm'],['a','5 cm']],
  note:'Im Deltoid steht die Diagonale f senkrecht auf der Symmetrieachse e und wird von ihr halbiert.',
  eq:[`${H('a')}² = (${K1('f')}/2)² + ${K2('e₁')}²`,`${H('a')}² = 4² + 3² = 16 + 9 = 25`,RES(`${H('a')} = ${R2(25)} = 5 cm`)]},
 {t:'Untere Seite b',s:'f/2 und e₂, Seite b',p:[[4,0],[0,0],[0,-7]],e:[['f/2','4 cm'],['e₂','7 cm'],['b','≈ 8,06 cm']],
  note:'Unterhalb der Diagonale f ist die Achse länger, deshalb sind die unteren Seiten länger als die oberen.',
  eq:[`${H('b')}² = (${K1('f')}/2)² + ${K2('e₂')}²`,`${H('b')}² = 4² + 7² = 16 + 49 = 65`,RES(`${H('b')} = ${R2(65)} ≈ 8,06 cm`)]}]},
trapez:{dims:'Gleichschenkliges Trapez mit <b>a = 12 cm</b>, <b>c = 6 cm</b> und Höhe <b>h = 4 cm</b>',poly:[[0,0],[12,0],[9,4],[3,4]],aux:[[[9,0],[9,4]]],
 tris:[{t:'Schenkel b',s:'Abschnitt x, Höhe h, Schenkel b',p:[[0,0],[3,0],[3,4]],e:[['x','3 cm'],['h','4 cm'],['b','5 cm']],
  note:'Die Höhen schneiden links und rechts gleich große Stücke ab: x = (a − c) : 2 = (12 − 6) : 2 = 3 cm.',
  eq:[`${H('b')}² = ${K1('x')}² + ${K2('h')}²`,`${H('b')}² = 3² + 4² = 9 + 16 = 25`,RES(`${H('b')} = ${R2(25)} = 5 cm`)]},
 {t:'Diagonale',s:'a − x, Höhe h, Diagonale e',p:[[0,0],[9,0],[9,4]],e:[['a − x','9 cm'],['h','4 cm'],['e','≈ 9,85 cm']],
  note:'Die Höhe von der Ecke C trifft die Grundseite a. Von A bis zu diesem Fußpunkt sind es a − x = 12 − 3 = 9 cm.',
  eq:[`${H('e')}² = (${K1('a')} − ${K1('x')})² + ${K2('h')}²`,`${H('e')}² = 9² + 4² = 81 + 16 = 97`,RES(`${H('e')} = ${R2(97)} ≈ 9,85 cm`)]}]}
};

const $=id=>document.getElementById(id);
const svg=$('svg'),fig=$('fig');
const st={k:'rechteck',t:0,deg:0};
const NS='http://www.w3.org/2000/svg';

function renderPanel(){
  const S=SH[st.k],T=S.tris[st.t];
  $('dims').innerHTML=S.dims;
  $('ptitle').textContent=S.tris.length>1?'Dreieck auswählen':'Dreieck in der Figur';
  $('list').innerHTML=S.tris.map((t,i)=>`<button class="tri" data-i="${i}" aria-pressed="${i===st.t}"><span class="n">${i+1}</span><span><b>${t.t}</b><small>${t.s}</small></span></button>`).join('');
  $('ctitle').textContent=`Dreieck ${st.t+1}: ${T.t}`;
  $('note').textContent=T.note;
  const cls=['ka','kb','hc'],col=['--a','--b','--c'],role=['Kathete','Kathete','Hypotenuse'];
  $('roles').innerHTML=T.e.map((e,i)=>`<li><span class="sw" style="background:var(${col[i]})"></span><span>${role[i]} ${V(e[0],cls[i])} ${e[1].startsWith('≈')?e[1]:'= '+e[1]}</span></li>`).join('');
  $('eqs').innerHTML=T.eq.map(l=>`<div>${l}</div>`).join('');
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===st.k));
}

/* ---------- Zeichnung ---------- */
let geo=null;
function build(){
  const S=SH[st.k],T=S.tris[st.t];
  const W=fig.clientWidth,Hh=fig.clientHeight;
  svg.setAttribute('viewBox',`0 0 ${W} ${Hh}`);
  const all=[...S.poly,...T.p,...(T.aux||[]).flat()];
  const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const rad=Math.max(...all.map(p=>Math.hypot(p[0]-cx,p[1]-cy)));
  const s=(Math.min(W,Hh)/2-(W<520?40:56))/rad;
  const X=p=>[W/2+(p[0]-cx)*s,Hh/2-(p[1]-cy)*s];
  const f=p=>X(p).map(v=>v.toFixed(1)).join(',');
  let o=`<g id="rot">`;
  o+=`<polygon class="shape" points="${S.poly.map(f).join(' ')}"/>`;
  [...S.aux,...(T.aux||[])].forEach(([a,b])=>{const A=X(a),B=X(b);o+=`<line class="aux" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`;});
  const P=T.p.map(X);
  o+=`<polygon class="tfill" points="${P.map(q=>q.join(',')).join(' ')}"/>`;
  // Seiten: 0 = P0–P1 (Kathete), 1 = P1–P2 (Kathete), 2 = P0–P2 (Hypotenuse); rechter Winkel bei P1
  const E=[[0,1],[1,2],[0,2]];
  E.forEach(([i,j],n)=>{o+=`<line class="edge e${n}" pathLength="1" x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}"/>`;});
  const R=P[1],un=q=>{const d=Math.hypot(q[0]-R[0],q[1]-R[1]);return[(q[0]-R[0])/d,(q[1]-R[1])/d];};
  const u=un(P[0]),w=un(P[2]),k=Math.min(32,.3*Math.min(Math.hypot(P[0][0]-R[0],P[0][1]-R[1]),Math.hypot(P[2][0]-R[0],P[2][1]-R[1])));
  const arc=[];for(let i=0;i<=12;i++){const t=Math.PI/2*i/12;arc.push([R[0]+k*(Math.cos(t)*u[0]+Math.sin(t)*w[0]),R[1]+k*(Math.cos(t)*u[1]+Math.sin(t)*w[1])]);}
  const ap=arc.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ');
  o+=`<g class="mark"><polygon class="sec" points="${R.join(',')} ${ap}"/><polyline class="ra" points="${ap}"/><circle class="dot" r="${Math.max(2,k*.09).toFixed(1)}" cx="${(R[0]+k*.4*(u[0]+w[0])).toFixed(1)}" cy="${(R[1]+k*.4*(u[1]+w[1])).toFixed(1)}"/></g>`;
  o+=`</g><g id="labels">`;
  T.e.forEach((e,n)=>{o+=`<text class="sl t${n}" text-anchor="middle" dominant-baseline="central"><tspan>${e[0]}</tspan> ${e[1].startsWith('≈')?e[1]:'= '+e[1]}</text>`;});
  S.poly.forEach((_,i)=>{o+=`<text class="vx" text-anchor="middle" dominant-baseline="central">${'ABCD'[i]}</text>`;});
  o+=`</g>`;
  svg.innerHTML=o;
  const pc=S.poly.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);
  geo={W,Hh,P,E,polyS:S.poly.map(X),pc:X(pc)};
  place();
}
function rotP(q){const a=-st.deg*Math.PI/180,dx=q[0]-geo.W/2,dy=q[1]-geo.Hh/2;return[geo.W/2+dx*Math.cos(a)-dy*Math.sin(a),geo.Hh/2+dx*Math.sin(a)+dy*Math.cos(a)];}
function place(){
  if(!geo)return;
  $('rot').setAttribute('transform',`rotate(${-st.deg} ${geo.W/2} ${geo.Hh/2})`);
  const P=geo.P.map(rotP),c=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3];
  const L=svg.querySelectorAll('#labels .sl');
  geo.E.forEach(([i,j],n)=>{
    const m=[(P[i][0]+P[j][0])/2,(P[i][1]+P[j][1])/2];
    let nx=-(P[j][1]-P[i][1]),ny=P[j][0]-P[i][0];const d=Math.hypot(nx,ny)||1;nx/=d;ny/=d;
    if(nx*(m[0]-c[0])+ny*(m[1]-c[1])<0){nx=-nx;ny=-ny;}
    const bw=L[n].getComputedTextLength?L[n].getComputedTextLength():60;
    const off=14+Math.abs(nx)*bw/2;
    L[n].setAttribute('x',(m[0]+nx*off).toFixed(1));L[n].setAttribute('y',(m[1]+ny*off).toFixed(1));
  });
  const pc=rotP(geo.pc);
  svg.querySelectorAll('#labels .vx').forEach((t,i)=>{const q=rotP(geo.polyS[i]);let dx=q[0]-pc[0],dy=q[1]-pc[1];const d=Math.hypot(dx,dy)||1;
    t.setAttribute('x',(q[0]+dx/d*18).toFixed(1));t.setAttribute('y',(q[1]+dy/d*18).toFixed(1));});
}

/* ---------- Bedienung ---------- */
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.k===st.k)return;st.k=b.dataset.k;st.t=0;renderPanel();build();});
$('list').addEventListener('click',e=>{const b=e.target.closest('.tri');if(!b)return;st.t=+b.dataset.i;renderPanel();build();});
const ro=new ResizeObserver(()=>build());ro.observe(fig);
renderPanel();build();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);
}
