/* ==========================================================================
   STEM LAB — επέκταση LorentzLab «Δύναμη Lorentz» για το κοινό κέλυφος
   Μεταφορά του εγκεκριμένου πιλοτικού (13/12/2026) στη ροή shell/.
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις συναρτήσεις του εργαστηρίου
   (uniformScene, vectorScene, setMode, showActivity, start, teacherRender …).
   ========================================================================== */

/* ---------- Εύρος ύλης ----------
   Ο επιλογέας ταχυτήτων, ο επιταχυντής και ο φασματογράφος μάζας έχουν δικό τους
   εργαστήριο (MassSpecLab). Οι δράσεις τους αφαιρούνται ήδη στο build· εδώ
   αφαιρούνται οι σχετικές ερωτήσεις, τα flashcards και το κουμπί της διάταξης.
   Αριθμοί = θέσεις στις αρχικές τράπεζες (1 = πρώτη). */
(function(){
'use strict';
const DROP_Q=[36,37,38,39,40,41,42,44,50,51];
const DROP_F=[36,37,38,39,40,41,42,44];
if(typeof bank==='undefined'||bank.length!==52||typeof flashCards==='undefined'||flashCards.length!==44){console.warn('LorentzLab: οι τράπεζες δεν είναι οι αναμενόμενες — το εύρος ύλης δεν εφαρμόστηκε.');return}
for(const n of [...DROP_Q].sort((a,b)=>b-a))bank.splice(n-1,1);
for(const n of [...DROP_F].sort((a,b)=>b-a))flashCards.splice(n-1,1);
const b=document.getElementById('selector');if(b)b.style.display='none';
flashRatings.clear();flashStart(flashCards.map((_,i)=>i));
start();
})();

/* ==========================================================================
   STEM LAB — επέκταση LorentzLab: «Κατευθύνσεις Oxyz» για μαθητές
   Ο μαθητής επιλέγει κατεύθυνση υ και B (±x, ±y, ±z) με κουμπιά·
   η σκηνή, η δύναμη Lorentz, η γωνία φ και τα αποτελέσματα ενημερώνονται αυτόματα.
   Χρησιμοποιεί τις υπάρχουσες συναρτήσεις vectorPhysics / vectorScene του εργαστηρίου.
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof vectorScene!=='function'||typeof uniformScene!=='function')return;
let on=false;
const mq=matchMedia('(max-width:760px)');
const names=['+x','−x','+y','−y','+z','−z'];

/* 1. Σκηνή: σε λειτουργία Oxyz η 3D προβολή δίνει τη θέση της στη διανυσματική όψη */
const origUniform=uniformScene;
uniformScene=function(z,t){
  if(!on||(typeof teacherOpen!=='undefined'&&teacherOpen))return origUniform(z,t);
  // το πλαίσιο της διανυσματικής όψης γίνεται όσο όλη η σκηνή και το σχήμα μεγεθύνεται (×1,8)
  const v=vectorScene(t).replace(/^<rect[^>]*\/>/,''),tall=mq.matches;
  return '<rect x="8" y="'+(tall?-104:8)+'" width="584" height="'+(tall?471:359)+'" rx="8" fill="#0b1628" stroke="#45607e"/><g transform="translate(300 187.5) scale(1.8) translate(-390 -186.5)">'+v+'</g>';
};

/* 2. Πίνακας επιλογών */
const panel=document.createElement('div');panel.id='slVec';panel.className='sl-vec';
const row=(key,title)=>'<div class="sl-vec-row"><span class="sl-vec-lab">'+title+'</span><span class="sl-vec-sym">'+(key==='u'?'υ':'B')+'</span><div class="sl-vec-btns" data-k="'+key+'">'+names.map((n,i)=>'<button type="button" data-i="'+i+'" aria-label="'+title+' κατά '+n+'">'+n+'</button>').join('')+'</div></div>';
panel.innerHTML=row('u','Ταχύτητα υ')+row('b','Πεδίο B')+'<div class="sl-vec-out" id="slVecOut" aria-live="polite"></div>';
panel.hidden=true;

/* 3. Διακόπτης όψης: Τροχιά 3D / Κατευθύνσεις Oxyz */
const sw=document.createElement('div');sw.className='sl-vec-switch';
sw.innerHTML='<button type="button" id="slViewOrbit" class="active">Τροχιά 3D</button><button type="button" id="slViewVec">Κατευθύνσεις Oxyz</button>';
const wrap=document.createElement('div');wrap.className='sl-vec-wrap';wrap.append(sw,panel);
const stage=$id('scene').closest('.stage');
function placePanel(){if(stage.nextElementSibling!==wrap)stage.after(wrap)}
placePanel();
new MutationObserver(placePanel).observe(document.getElementById('lab'),{childList:true,subtree:true});

function angleCtl(dis){for(const id of ['c4','minus4','plus4','perp','parallel']){const e=$id(id);if(e)e.disabled=dis}}
function syncAngle(){
  // φ = γωνία υ και B από τις επιλεγμένες κατευθύνσεις → ίδια αποτελέσματα, γραφήματα και περίοδος
  const z=vectorPhysics();if(!Number.isFinite(z.phi))return;
  if(typeof vals!=='undefined'&&mode==='u'){vals[4]=z.phi;const c=$id('c4');if(c)c.value=z.phi;if(vals[3]<0){vals[3]=Math.abs(vals[3]);const b=$id('c3');if(b)b.value=vals[3]}}
}
function readout(){
  const z=vectorPhysics(),mag=Math.hypot(...z.F);
  const idx=names.findIndex((n,i)=>{const d=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]][i];return d.every((v,k)=>Math.abs(v-z.F[k]/(mag||1))<1e-7)});
  const qs=z.q>0?'θετικό':z.q<0?'αρνητικό':'μηδενικό';
  let msg;
  if(z.speed<1e-9)msg='Το σωμάτιο είναι ακίνητο: δεν ασκείται μαγνητική δύναμη.';
  else if(z.B<1e-9)msg='Χωρίς μαγνητικό πεδίο δεν ασκείται δύναμη.';
  else if(z.q===0)msg='Μηδενικό φορτίο: δεν ασκείται δύναμη.';
  else if(mag<1e-12)msg='υ παράλληλη στο B (φ = '+(z.phi>90?'180':'0')+'°): F<sub>L</sub> = 0, ευθύγραμμη ομαλή κίνηση.';
  else msg='φ = 90° · '+qs+' φορτίο → <b>F<sub>L</sub> κατά '+names[idx]+'</b> · κυκλική κίνηση';
  $id('slVecOut').innerHTML=msg;
  document.querySelectorAll('.sl-vec-btns').forEach(g=>{const cur=g.dataset.k==='u'?vectorU:vectorB;g.querySelectorAll('button').forEach(b=>{b.classList.toggle('active',+b.dataset.i===cur)})});
}
function apply(){
  playing=false;phase=0;txt('play','Έναρξη κίνησης');
  syncAngle();try{if(typeof vectorUI==='function')vectorUI()}catch(e){}
  update();readout();
}
function onPick(e){const b=e.target.closest('button[data-i]');if(!b)return;const k=b.parentElement.dataset.k;if(k==='u')vectorU=+b.dataset.i;else vectorB=+b.dataset.i;apply()}
panel.addEventListener('click',onPick);

/* Κινητό: τα κουμπιά κατεύθυνσης μπαίνουν μέσα στη σκηνή, στις άδειες γωνίες
   (υ πάνω αριστερά, B πάνω δεξιά), ώστε να μένει χώρος για τη διερεύνηση. */
const ov=document.createElement('div');ov.className='sl-vec-ov';ov.addEventListener('click',onPick);
const rows=[...panel.querySelectorAll('.sl-vec-row')];
function layout(){
  // στο κινητό η σκηνή ψηλώνει προς τα πάνω: ο επιπλέον χώρος φιλοξενεί τα κουμπιά
  $id('scene').setAttribute('viewBox',mq.matches&&on?'0 -112 600 487':'0 0 600 375');
  // στο κινητό ο διακόπτης όψης μένει στην κάρτα (όχι στη σταθερή περιοχή)
  const mb=$id('uniform')?.closest('.modebar');
  if(mq.matches){if(mb&&sw.previousElementSibling!==mb)mb.after(sw)}else if(sw.parentNode!==wrap)wrap.prepend(sw);
  if(mq.matches&&on){if(ov.parentNode!==stage){stage.append(ov);ov.append(...rows)}}
  else if(ov.parentNode){panel.prepend(...rows);ov.remove()}
}
mq.addEventListener('change',()=>{layout();scene()});

function setOn(v){
  on=v;panel.hidden=!v;
  $id('slViewOrbit').classList.toggle('active',!v);$id('slViewVec').classList.toggle('active',v);
  document.body.classList.toggle('sl-vec-on',v);angleCtl(v);layout();
  if(v){if(mode!=='u')$id('uniform').click();apply()}else{playing=false;phase=0;txt('play','Έναρξη κίνησης');update()}
}
$id('slViewOrbit').onclick=()=>setOn(false);
$id('slViewVec').onclick=()=>setOn(true);
// άλλες διατάξεις (ημιεπίπεδο κ.λπ.) → πίσω στην κανονική όψη
for(const id of ['half','strip','selector'])$id(id)?.addEventListener('click',()=>{if(on)setOn(false)});
// αλλαγή q, υ, B από τα ρυθμιστικά → ενημέρωση του μηνύματος
$id('controls').addEventListener('input',()=>{if(on)readout()});
$id('reverse')?.addEventListener('click',()=>{if(on)setTimeout(readout,0)});
// το κουμπί «Διανυσματική μελέτη» του teacher και η επιλογή στο συρτάρι συγχρονίζονται
const origVectorUI=typeof vectorUI==='function'?vectorUI:null;
if(origVectorUI)vectorUI=function(){origVectorUI();if(on)readout()};
layout();
})();
/* ==========================================================================
   LorentzLab — ξεχωριστή διάταξη «Ελικοειδής κίνηση» με ΣΤΑΘΕΡΟΥΣ άξονες
   Πλάγια (σχολική) προβολή: z προς τα πάνω, y οριζόντια δεξιά, x διαγώνια προς τον
   αναγνώστη. Ο μαθητής επιλέγει την κατεύθυνση του B (x, y, z) και τη γωνία φ της υ
   με το B. Οι τιμές R, T, β προέρχονται από τον υπάρχοντα υπολογισμό calc() του
   εργαστηρίου· εδώ αλλάζει μόνο η απεικόνιση.
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof uniformScene!=='function'||typeof calc!=='function')return;
let on=false,bAxis=2;                       // 0:x 1:y 2:z
const AX=[[1,0,0],[0,1,0],[0,0,1]],NAMES=['x','y','z'];
// αρχική κατεύθυνση της κάθετης συνιστώσας της υ για κάθε B (σταθερή, ευδιάκριτη στην προβολή)
const PERP=[[0,1,0],[1,0,0],[0,1,0]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const add=(...v)=>v.reduce((s,x)=>s.map((c,i)=>c+x[i]),[0,0,0]),mul=(a,k)=>a.map(c=>c*k);
// πλάγια προβολή: x υπό 45° με μισό μήκος (cabinet), όπως στα σχήματα του βιβλίου
const K=.7,C45=Math.SQRT1_2;
const proj=p=>[p[1]-K*p[0]*C45,-(p[2]-K*p[0]*C45)];

/* ---- σκηνή ---- */
function helixScene(t){
  const z=state,speed=z.speed,Bm=Math.abs(z.B),phi=rad(vals[4]);
  const b=AX[bAxis],e1=PERP[bAxis],e2=cross(b,e1);
  const qs=Math.sign(z.q),rot=-qs;          // q>0: δεξιόστροφα κοιτώντας κατά τη φορά του B
  const vpar=speed*Math.cos(phi),vperp=speed*Math.sin(phi);
  const active=qs!==0&&Bm>1e-9&&speed>1e-9;
  // σταθερή κλίμακα για δεδομένα m,q,υ,B: η μέγιστη ακτίνα (φ=90°) = 62 μονάδες σκηνής
  const Rmax=active?10*speed*z.mass/(Math.abs(z.q)*Bm):1;   // cm, ίδιο με calc
  const plen0=Math.hypot(...proj(b));
  const beta0=active?Math.abs(10*speed*Math.cos(phi)*2*Math.PI*z.mass/(Math.abs(z.q)*Bm)):0;
  // κλίμακα: η μέγιστη ακτίνα ≤ 58 μονάδες και τουλάχιστον 1,5 σπείρα να χωρά στη σκηνή
  const S=Math.min(58/Math.max(Rmax,1e-9),beta0>1e-9?250/(1.5*beta0*plen0):Infinity);
  const R=active?10*vperp*z.mass/(Math.abs(z.q)*Bm):0;      // cm
  const T=active?2*Math.PI*z.mass/(Math.abs(z.q)*Bm):Infinity;
  const beta=active?10*vpar*T:0;                            // cm (αλγεβρική, κατά +b)
  const plen=Math.hypot(...proj(b));                         // μήκος προβολής του μοναδιαίου κατά B
  const turns=active?Math.min(4,Math.max(.35,Math.abs(beta)>1e-9?250/(Math.abs(beta)*S*plen):1)):1;
  const w=active?2*Math.PI:0;
  // θέση στο χρόνο u (σε περιόδους), σε cm
  const pos=u=>active?add(mul(b,beta*u),mul(e1,R*Math.sin(w*u)),mul(e2,rot*R*(1-Math.cos(w*u)))):add(mul(b,10*vpar*u*2),mul(e1,10*vperp*u*2));
  const vel=u=>active?add(mul(b,vpar),mul(e1,vperp*Math.cos(w*u)),mul(e2,rot*vperp*Math.sin(w*u))):add(mul(b,vpar),mul(e1,vperp));
  const axisOff=active?mul(e2,rot*R):[0,0,0];
  const N=Math.max(60,Math.ceil(240*turns));
  const ends=[add(axisOff,mul(b,Math.min(0,beta*turns)-Rmax*.5)),add(axisOff,mul(b,Math.max(0,beta*turns)+Rmax*.5))];
  // ό,τι σχεδιάζεται (έλικα, άξονας, βέλος B) χωρά στο πλαίσιο [100..580]×[18..335] και κεντράρεται
  let Sx=S,O=[0,0];
  for(let it=0;it<3;it++){
    const Q=p=>proj(mul(p,Sx));
    const all=Array.from({length:N+1},(_,i)=>Q(pos(turns*i/N))).concat(ends.map(Q));
    const e=Q(ends[1]),dB=proj(mul(b,16*Bm+14));all.push([e[0]+dB[0],e[1]+dB[1]]);
    const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),w0=Math.max(...xs)-Math.min(...xs),h0=Math.max(...ys)-Math.min(...ys);
    O=[340-(Math.max(...xs)+Math.min(...xs))/2,176-(Math.max(...ys)+Math.min(...ys))/2];
    const k=Math.min(1,430/Math.max(w0,1),300/Math.max(h0,1));
    if(k>.99)break;Sx*=k*.97;
  }
  const P=p=>{const q=proj(mul(p,Sx));return [O[0]+q[0],O[1]+q[1]]};
  let s='<rect x="8" y="8" width="584" height="359" rx="8" fill="#0b1628" stroke="#45607e"/>';
  // άξονας της έλικας (διεύθυνση του B) διακεκομμένος
  const A1=P(add(axisOff,mul(b,Math.min(0,beta*turns)-Rmax*.5))),A2=P(add(axisOff,mul(b,Math.max(0,beta*turns)+Rmax*.5)));
  s+=line(A1[0],A1[1],A2[0],A2[1],purple,1.3,'6 5');
  // σταθερή τριάδα αξόνων κάτω αριστερά
  const G=[70,300],L=52;
  for(let i=0;i<3;i++){const d=proj(mul(AX[i],L*(i===0?1.6:1)));s+=arrow(G[0],G[1],d[0],d[1],'#a8bad1',NAMES[i])}
  // πεδίο B: βέλος στον άξονα της έλικας
  if(Bm>1e-9){const dB=proj(mul(b,16*Bm));s+=arrow(A2[0],A2[1],dB[0],dB[1],purple,'B')}
  // τροχιά
  const pts=Array.from({length:N+1},(_,i)=>P(pos(turns*i/N)));
  s+=path(pts,cyan);
  const tt=Math.max(0,Math.min(1,t))*turns;
  if(t>0){const n=Math.max(2,Math.ceil(N*t));s+=path(Array.from({length:n+1},(_,i)=>P(pos(tt*i/n))),gold)}
  // βήμα της έλικας: διάσταση β έξω από την έλικα, παράλληλη στον άξονά της,
  // ανάμεσα σε δύο διαδοχικά περάσματα (u=0 και u=1). Η πλευρά επιλέγεται ώστε να φαίνεται καθαρά.
  if(active&&Math.abs(vpar)>1e-9&&vperp>1e-9){
    const pb=proj(b),nb=Math.hypot(...pb)||1;
    let best=null;
    for(let i=0;i<3;i++){if(i===bAxis)continue;for(const sg of [1,-1]){const d=mul(AX[i],sg),pd=proj(d),nd=Math.hypot(...pd)||1;
      const score=Math.abs(pb[0]*pd[1]-pb[1]*pd[0])/(nb*nd)+(pd[0]<-1e-6?.01:0)+(pd[1]>1e-6?.005:0);
      if(!best||score>best.score)best={d,pd:[pd[0]/nd,pd[1]/nd],score}}}
    const off=mul(best.d,(bAxis===0?2.2:1.6)*R),q0=pos(0),q1=pos(1);
    const d0=P(add(axisOff,off)),d1=P(add(axisOff,mul(b,beta),off)),h0=P(q0),h1=P(q1);
    s+=line(h0[0],h0[1],d0[0],d0[1],gold,1,'3 3')+line(h1[0],h1[1],d1[0],d1[1],gold,1,'3 3');
    s+=line(d0[0],d0[1],d1[0],d1[1],gold,1.8,'');
    const dx=d1[0]-d0[0],dy=d1[1]-d0[1],L0=Math.hypot(dx,dy)||1,ux=dx/L0,uy=dy/L0;
    const head=(x,y,sx,sy)=>`<path d="M${x-8*sx+4*sy} ${y-8*sy-4*sx} L${x} ${y} L${x-8*sx-4*sy} ${y-8*sy+4*sx}" stroke="${gold}" stroke-width="1.8" fill="none"/>`;
    s+=head(d1[0],d1[1],ux,uy)+head(d0[0],d0[1],-ux,-uy);
    const mx=(d0[0]+d1[0])/2,my=(d0[1]+d1[1])/2,[ox,oy]=best.pd;
    const horiz=Math.abs(ox)>Math.abs(oy);
    s+=label(mx+ox*(horiz?10:26),my+oy*(horiz?10:26)+5,'β = '+fmt(Math.abs(beta))+' cm',gold,horiz?(ox<0?'end':'start'):'middle',17);
  }
  // διανύσματα στο σωματίδιο
  const p=P(pos(tt)),v=vel(tt);
  const vk=14,dv=proj(mul(v,vk));   // ίδια κλίμακα με το εργαστήριο: 14 px ανά 100 m/s
  if($id('components')?.checked&&active){const dpar=proj(mul(b,vk*vpar)),dper=proj(mul(add(mul(e1,Math.cos(w*tt)),mul(e2,rot*Math.sin(w*tt))),vk*vperp));
    if(Math.abs(vpar)>1e-9)s+=arrow(p[0],p[1],dpar[0],dpar[1],'#b7a6ff','υ∥');if(vperp>1e-9)s+=arrow(p[0],p[1],dper[0],dper[1],'#e9b65d','υ⊥')}
  if(speed>1e-9)s+=arrow(p[0],p[1],dv[0],dv[1],gold,'υ');
  if(active&&vperp>1e-9){const F=mul(cross(v,b),qs*Bm);const Fm=Math.hypot(...F)||1;const dF=proj(mul(F,(z.F*forceScale)/Fm));s+=arrow(p[0],p[1],dF[0],dF[1],forceC,'Fᴸ')}
  s+=particle(p[0],p[1]);
  // υπόμνημα
  const info=!active?'Χωρίς κυκλική συνιστώσα: ευθύγραμμη κίνηση':(vperp<1e-9?'υ ∥ B: ευθύγραμμη ομαλή κίνηση':(Math.abs(vpar)<1e-9?'φ = 90°: κυκλική κίνηση (β = 0)':'Έλικα · R = '+fmt(R)+' cm · β = '+fmt(Math.abs(beta))+' cm'));
  s+=label(580,352,info+' · B κατά +'+NAMES[bAxis],'#a8bad1','end',13);
  return s;
}

/* ---- ενσωμάτωση στη σκηνή του εργαστηρίου ---- */
const prev=uniformScene;
uniformScene=function(z,t){
  if(!on)return prev(z,t);
  const s=helixScene(t);
  // στο Teacher Mode η σκηνή αντιγράφεται στο πλαίσιο 400×315 της διδασκαλίας
  if(typeof teacherOpen!=='undefined'&&teacherOpen)return '<g transform="translate(190 61) scale(.6667)">'+s+'</g>';
  return s;
};

/* ---- κουμπί διάταξης + επιλογή B ---- */
const modebar=$id('uniform').closest('.modebar');
$id('uniform').textContent='Κυκλική κίνηση';
const hb=document.createElement('button');hb.type='button';hb.id='slHelix';hb.textContent='Ελικοειδής κίνηση';
modebar.append(hb);
const pane=document.createElement('div');pane.className='sl-hx';pane.hidden=true;
pane.innerHTML='<div class="sl-hx-row"><span class="sl-vec-lab">Πεδίο B κατά</span><div class="sl-hx-btns">'+NAMES.map((n,i)=>'<button type="button" data-ax="'+i+'">+'+n+'</button>').join('')+'</div></div>'+
  '<div class="sl-hx-note">Η γωνία φ (υ με το B) ρυθμίζεται από το ρυθμιστικό «Γωνία». Οι άξονες μένουν σταθεροί.</div>';
const stage=$id('scene').closest('.stage');
function place(){if(stage.nextElementSibling!==pane&&!(stage.nextElementSibling&&stage.nextElementSibling.classList.contains('sl-vec-wrap')&&stage.nextElementSibling.nextElementSibling===pane)){const after=stage.nextElementSibling&&stage.nextElementSibling.classList.contains('sl-vec-wrap')?stage.nextElementSibling:stage;after.after(pane)}}
place();new MutationObserver(place).observe($id('lab'),{childList:true,subtree:true});

function sync(){
  pane.querySelectorAll('[data-ax]').forEach(b=>b.classList.toggle('active',+b.dataset.ax===bAxis));
  document.querySelectorAll('.sl-thx [data-ax]').forEach(b=>b.classList.toggle('active',+b.dataset.ax===bAxis));
}
function setAxis(i){bAxis=i;playing=false;phase=0;txt('play','Έναρξη κίνησης');sync();update()}
pane.addEventListener('click',e=>{const b=e.target.closest('[data-ax]');if(b)setAxis(+b.dataset.ax)});

function setOn(v){
  on=v;pane.hidden=!v;document.body.classList.toggle('sl-helix-on',v);
  hb.classList.toggle('active',v);
  if(v){
    if($id('slViewOrbit')&&document.body.classList.contains('sl-vec-on'))$id('slViewOrbit').click();
    if(mode!=='u'||vals[4]===90)setMode('u',[vals[0]||1,vals[1]||1,vals[2]||2,Math.abs(vals[3])||2,60]);
    $id('uniform').classList.remove('active');hb.classList.add('active');
    try{if(typeof teacherOpen!=='undefined'&&teacherOpen&&vectorMode)vectorSwitch(false)}catch(e){}
  }
  sync();update();
}
hb.onclick=()=>setOn(true);
for(const id of ['uniform','half','strip','selector'])$id(id)?.addEventListener('click',()=>{if(on){on=false;pane.hidden=true;document.body.classList.remove('sl-helix-on');hb.classList.remove('active');$id(id).classList.add('active');update()}});
// setMode() ξαναβάζει active στο «Κυκλική»· το διορθώνουμε όσο είμαστε στην έλικα
const origSetMode=setMode;setMode=function(...a){origSetMode(...a);if(on){$id('uniform').classList.remove('active');hb.classList.add('active')}};

/* ---- Teacher Mode: επιλογή B στην εργαλειοθήκη όταν είμαστε στην έλικα ---- */
function addTeacherAxis(){
const tools=document.querySelector('#teacherPanel .teacher-tools');
if(tools&&!tools.querySelector('.sl-thx')){
  const g=document.createElement('div');g.className='sl-grp sl-thx';
  g.innerHTML='<span style="font-weight:700;padding:0 4px">B:</span>'+NAMES.map((n,i)=>'<button type="button" data-ax="'+i+'">+'+n+'</button>').join('');
  g.addEventListener('click',e=>{const b=e.target.closest('[data-ax]');if(b)setAxis(+b.dataset.ax)});
  const anchor=tools.querySelector('.sl-anggrp');(anchor||tools.lastElementChild).after(g);
}
sync();}
window.slLorentzHelix={sync,setAxis};
sync();
})();
/* ==========================================================================
   LorentzLab — προσαρμογέας για το κοινό κέλυφος (window.SL_LAB)
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof update!=='function'||typeof teacherRender!=='function'||typeof showQ!=='function')return;

/* ---------- Δράσεις «Πρόβλεψε» (§3.1) ----------
   Απλό κείμενο Unicode όπως στο βιβλίο· η τελευταία γραμμή («Πρόβλεψε: …») σε πλαίσιο. */
function styleActions(){
  const fmt=()=>{const el=$id('actTask');if(!el)return;const lines=el.textContent.split('\n');if(lines.length<2)return;
    const q=lines.pop();el.textContent=lines.join('\n');const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b)};
  const o=showActivity;showActivity=function(i){o(i);const a=activities[i];if(!a)return;$id('actTask').textContent=a[1];$id('actExplanation').textContent=a[6];fmt()};
  showActivity(typeof actIndex==='number'?actIndex:0);
}

/* ---------- Χειριστήρια: −/+ και «Περισσότερα» ---------- */
function addSteps(){
  const box=$id('controls');if(!box)return;
  box.querySelectorAll('.control').forEach(c=>{
    if(c.querySelector('.angle-fine,.sl-steps'))return;
    const inp=c.querySelector('input[type=range]');if(!inp)return;
    const d=document.createElement('div');d.className='sl-steps';
    const mk=(s,dir,lab)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',lab);
      b.onclick=()=>{const st=+inp.step||1,v=Math.round((+inp.value+dir*st)/st)*st;inp.value=Math.max(+inp.min,Math.min(+inp.max,+v.toFixed(6)));inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
    const name=(c.querySelector('label')?.textContent||'').trim().split(/\s+/)[0];
    d.append(mk('−',-1,'Μείωση '+name),mk('+',1,'Αύξηση '+name));c.appendChild(d);
  });
}
function wrapMore(){
  const fit=$id('studentFit');if(!fit)return;
  const blk=fit.closest('div');if(!blk||blk.closest('.sl-more'))return;
  const det=document.createElement('details');det.className='sl-more';
  det.innerHTML='<summary>Περισσότερες ρυθμίσεις (κλίμακα απεικόνισης)</summary>';
  blk.before(det);det.appendChild(blk);
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + κουμπιά κίνησης ---------- */
function proxy(id,label){const b=document.createElement('button');b.type='button';b.dataset.for=id;b.textContent=label;b.onclick=()=>$id(id)?.click();return b}
function buildSticky(){
  const stage=$id('scene')?.closest('.stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  bar.append(proxy('play','▶ Έναρξη'),proxy('rewind','⟲ Αρχή'),proxy('hide','Απόκρυψη'));
  sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('lab').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
  const sync=()=>{bar.querySelectorAll('button').forEach(b=>{const src=$id(b.dataset.for);if(!src)return;let t=src.textContent.trim();if(b.dataset.for==='play')t=(/Παύση/.test(t)?'❚❚ ':'▶ ')+t.replace(/ κίνησης/,'');if(b.dataset.for==='rewind')t='⟲ Αρχή';if(b.dataset.for==='hide')t=/Εμφάνιση/.test(t)?'Εμφάνιση':'Απόκρυψη';b.textContent=t})};
  for(const id of ['play','hide'])if($id(id))new MutationObserver(sync).observe($id(id),{childList:true,subtree:true,characterData:true});
  sync();
}

/* ==========================================================================
   Teacher Mode
   ========================================================================== */
function teacherToolbar(std){
  const play=SL.group('sl-play',$id('teacherPlay'),$id('teacherStep'),$id('teacherRewind'));
  return [std.view,std.draw,std.colors,std.width,std.edit,play,std.zoom,std.out,std.spacer,std.right];
}
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: φ, υ, B, m (και κατεύθυνση B στην έλικα).
   Κάθε αλλαγή περνά από τα ίδια ρυθμιστικά του εργαστηρίου (c0…c4). */
function buildParams(main){
  if(!main||$id('slTctl')||typeof defs==='undefined')return;
  const ROWS=[[4,'φ','°',.5],[2,'υ','× 10² m/s',.1],[3,'B','T',.1],[0,'m','× 10⁻⁹ kg',.1]];
  const box=document.createElement('div');box.id='slTctl';box.className='sl-tctl';
  box.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body">'+
    ROWS.map(([i,n,u])=>'<div class="sl-tctl-row" data-i="'+i+'"><div class="sl-tctl-top"><span class="sl-tctl-n">'+n+'</span><output></output><span class="sl-tctl-u">'+u+'</span></div>'+
      '<div class="sl-tctl-ctl"><button type="button" data-d="-1" aria-label="Μείωση '+n+'">−</button><input type="range" aria-label="'+n+'"><button type="button" data-d="1" aria-label="Αύξηση '+n+'">+</button></div>'+
      (i===4?'<div class="sl-tctl-q"><button type="button" data-v="0">0°</button><button type="button" data-v="30">30°</button><button type="button" data-v="60">60°</button><button type="button" data-v="90">90°</button><button type="button" data-v="180">180°</button></div>':'')+'</div>').join('')+
    '<div class="sl-tctl-row sl-tctl-ax"><div class="sl-tctl-top"><span class="sl-tctl-n">B κατά</span></div><div class="sl-tctl-q"><button type="button" data-ax="0">+x</button><button type="button" data-ax="1">+y</button><button type="button" data-ax="2">+z</button></div></div></div>';
  main.append(box);
  const st=ROWS.reduce((o,r)=>(o[r[0]]=r[3],o),{});
  const setVal=(i,v)=>{const inp=$id('c'+i);if(!inp)return;const lo=+inp.min,hi=+inp.max;v=Math.max(lo,Math.min(hi,v));v=Math.round(v/st[i])*st[i];inp.value=+v.toFixed(4);inp.dispatchEvent(new Event('input',{bubbles:true}));if(typeof teacherPause==='function')teacherPause();refresh()};
  box.querySelectorAll('.sl-tctl-row[data-i]').forEach(r=>{
    const i=+r.dataset.i,rg=r.querySelector('input'),src=$id('c'+i);
    if(src){rg.min=src.min;rg.max=src.max;rg.step=st[i]}
    rg.addEventListener('input',()=>setVal(i,+rg.value));
    r.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>setVal(i,vals[i]+(+b.dataset.d)*st[i]));
    r.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>setVal(i,+b.dataset.v));
  });
  box.querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>{window.slLorentzHelix?.setAxis(+b.dataset.ax);setTimeout(refresh,0)});
  box.querySelector('.sl-tctl-tog').onclick=e=>{box.classList.toggle('sl-min');e.currentTarget.textContent=box.classList.contains('sl-min')?'▸':'▾'};
  function refresh(){
    if(mode!=='u')return;
    box.querySelectorAll('.sl-tctl-row[data-i]').forEach(r=>{const i=+r.dataset.i,v=vals[i];
      r.querySelector('output').textContent=(i===4?v.toLocaleString('el-GR',{minimumFractionDigits:1,maximumFractionDigits:1}):v.toLocaleString('el-GR',{maximumFractionDigits:1}));
      r.querySelector('input').value=v;
      r.hidden=(i===4&&typeof vectorMode!=='undefined'&&vectorMode)});
    box.querySelector('.sl-tctl-ax').hidden=!document.body.classList.contains('sl-helix-on');
    const cur=document.querySelector('.sl-hx [data-ax].active');box.querySelectorAll('[data-ax]').forEach(b=>b.classList.toggle('active',!!cur&&cur.dataset.ax===b.dataset.ax));
  }
  const prev=teacherRender;teacherRender=function(){prev();refresh()};
  refresh();
}
function teacherBuilt(panel,res){
  const m=$id('teacherMetrics');if(m)res.append(m);
  // σχήμα του πίνακα στο τρέχον θέμα (το λευκό του εργαστηρίου αντικαθίσταται από την κοινή παλέτα)
  teacherThemePlot=function(){const g=$id('teacherDrawing');$id('teacherBg')?.setAttribute('fill',SL.isLight()?'#ffffff':'#0b1628');SL.remap(g)};
  buildParams(panel.querySelector('.teacher-main'));
}

/* ==========================================================================
   Εξάσκηση: αποτελέσματα /20 και ανάλυση ανά ενότητα (SL.quizResults)
   ========================================================================== */
function quiz(){
  let endCb=null;
  const next=$id('next'),origNext=next.onclick;
  next.onclick=e=>{origNext&&origNext.call(next,e);if(index>=order.length&&endCb)endCb()};
  const origStart=start;
  const helixActs=()=>(window.SL_QUIZ_META?.cats.find(c=>c.id==='H')?.acts)||[];
  SL.quizResults({
    key:'LorentzLab',
    bankSize:()=>bank.length,
    card:document.querySelector('#quiz .quiz'),progress:$id('progress'),question:$id('question'),answers:$id('answers'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[next,$id('restart'),$id('feedback')],
    index:()=>index,current:()=>bank.indexOf(order[index]),total:()=>order.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>$id('feedback').innerHTML.replace(/^(Σωστά!|Όχι ακριβώς\.)\s*/,''),
    start:pred=>{origStart();if(pred){order=order.filter(q=>pred(bank.indexOf(q)));index=0;score=0;showQ()}},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>activities.map(a=>a[0]),
    goActivity:i=>{
      $id('labTab').click();showActivity(i);$id('actSetup').click();
      if(helixActs().includes(activities[i][0]))$id('slHelix')?.click();
      document.querySelector('.activity')?.scrollIntoView({behavior:'smooth',block:'start'});
    }
  });
}

window.SL_LAB={
  scenes:['scene','graph','largeScene'],
  tabs:'.header-right .tabs',
  rerender(){try{scene()}catch(e){}try{graph()}catch(e){}try{if(teacherOpen)teacherRender()}catch(e){}},
  openTeacher(){const lab=$id('labTab');if(lab&&!lab.classList.contains('active'))lab.click();if(mode!=='u'&&!document.body.classList.contains('sl-helix-on'))$id('uniform')?.click();$id('teacherOpen').click()},
  teacherTheme(){try{if(teacherOpen)teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){
    wrapMore();addSteps();
    const c=$id('controls');if(c)new MutationObserver(addSteps).observe(c,{childList:true});
    buildSticky();styleActions();quiz();
  }
};
})();
