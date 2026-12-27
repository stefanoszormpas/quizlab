/* ==========================================================================
   STEM LAB — επέκταση DynamicsLab «Δυναμική σε μία διάσταση» (Φυσική Α΄) για το κοινό κέλυφος
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις υπάρχουσες συναρτήσεις του
   εργαστηρίου (render, controls, choose, apply, switchModule, quizRender, teacherBuild,
   teacherRender) και ξαναχρησιμοποιεί τα δικά του χειριστήρια. Πρότυπο: ext-traveling.js.
   Το εργαστήριο έχει 6 ενότητες (modules), η καθεμία με δικές της δράσεις και ερωτήσεις.
   Κείμενα δράσεων «Πρόβλεψε» (73, με τη σειρά των ενοτήτων): window.SL_ACTIONS.
   Η εξάσκηση γίνεται σε ενιαία τράπεζα 148 ερωτήσεων (window.SL_QUIZ_META, meta-dynamics.js):
   προεπιλογή οι ερωτήσεις της τρέχουσας ενότητας· από τη λίστα, όποια ενότητα του βιβλίου.
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof render!=='function'||typeof teacherBuild!=='function'||typeof quizRender!=='function'||typeof switchModule!=='function')return;

const ACTS=[firstActs,secondActs,thirdActs,fourthActs,fifthActs,sixthActs];
const STUDY=[firstStudy,secondStudy,thirdStudy,fourthStudy,fifthStudy,sixthStudy];
const OFF=ACTS.reduce((o,a,i)=>(o.push(i?o[i-1]+ACTS[i-1].length:0),o),[]);
const ALL=[].concat(...STUDY);
/* ενότητες βιβλίου (meta) που ανήκουν σε κάθε ενότητα του εργαστηρίου */
const MODCATS=[['F','H','S'],['N1'],['N2'],['G'],['N3'],['T']];

/* ---------- Κουμπιά που ακολουθούν την κατάσταση του εργαστηρίου ---------- */
function hideToggle(short){
  const b=document.createElement('button');b.type='button';
  const sync=()=>{b.textContent=hideResults?(short?'Εμφάνιση':'Εμφάνιση αποτελεσμάτων'):(short?'Απόκρυψη':'Απόκρυψη αποτελεσμάτων');b.classList.toggle('active',hideResults)};
  b.onclick=()=>{$id('hideResults').click();sync()};
  new MutationObserver(sync).observe($id('hideResults'),{childList:true,characterData:true,subtree:true});
  sync();return b;
}

/* ==========================================================================
   Δράσεις «Πρόβλεψε» (§3.1)
   ========================================================================== */
function styleActions(){
  const A=window.SL_ACTIONS||[];
  const total=ACTS.reduce((s,a)=>s+a.length,0);
  if(A.length!==total){console.warn('DynamicsLab: '+A.length+' κείμενα δράσεων για '+total+' δράσεις — μένουν τα αρχικά.');return}
  ACTS.forEach((acts,m)=>acts.forEach((a,i)=>{a[0]=A[OFF[m]+i].title}));
  [...$id('act').options].forEach((o,i)=>{if(data[i])o.textContent=data[i][0]});
  const fmt=()=>{const t=A[OFF[activeModule]+ai],el=$id('task');if(!t||!el)return;
    const lines=t.prompt.split('\n'),q=lines.pop();
    el.textContent=lines.join('\n');
    const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b);
    $id('explain').textContent=t.answer;
    $id('explanation').querySelector('summary').textContent='3. Έλεγχος πρόβλεψης'};
  const oc=choose;choose=function(i){oc(i);fmt()};
  const os=switchModule;switchModule=function(i){os(i);[...$id('act').options].forEach((o,j)=>{if(data[j])o.textContent=data[j][0]});fmt();afterModule(i)};
  choose(ai);
}

/* ==========================================================================
   Χειριστήρια: −/+ κάτω από τα ρυθμιστικά
   ========================================================================== */
const stepFor=inp=>{const r=(+inp.max)-(+inp.min);return r>=200?10:r>=20?1:.1};
function addSteps(){
  $id('controls')?.querySelectorAll('.control').forEach(c=>{
    const inp=c.querySelector('input[type=range]');if(!inp||c.querySelector('.sl-steps'))return;
    const d=document.createElement('div');d.className='sl-steps';
    const name=(c.querySelector('label')?.childNodes[0]?.textContent||'').trim();
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+name);
      b.onclick=()=>{const st=stepFor(inp),x=Math.round((+inp.value+dir*st)/st)*st;inp.value=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(4)));inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
    d.append(mk('−',-1),mk('+',1));c.append(d);
  });
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + απόκρυψη ---------- */
function buildSticky(){
  const stage=$id('stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  const rs=document.createElement('button');rs.type='button';rs.textContent='⟲ Επαναφορά';rs.onclick=()=>$id('reset').click();
  bar.append(hideToggle(true),rs);sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(teacherOpen)return;if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('lab').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
}

/* ==========================================================================
   Teacher Mode: πειράματα της ενότητας και ειδικά κουμπιά στην εργαλειοθήκη
   ========================================================================== */
let modeG=null,playG=null,tctl=null;
function setLabMode(m){const s=$id('mode');s.value=m;s.onchange({target:s});teacherBuild()}
function fillModes(){
  if(!modeG)return;modeG.replaceChildren();
  for(const o of $id('mode').options){const name=o.textContent.replace(/^\d+\.\s*/,'');const b=SL.tbtn(name,'Πείραμα: '+name,()=>setLabMode(o.value));b.dataset.mode=o.value;modeG.append(b)}
  marks();
}
let playB=null;
function playSync(){if(!playB)return;const t=newtonFrame?'❚❚ Παύση':'▶ Έναρξη';if(playB.textContent!==t)playB.textContent=t}
function fillPlay(){
  if(!playG)return;playG.replaceChildren();playB=null;
  const all=[...$id('special').children],start=all.find(x=>/Έναρξη/.test(x.textContent)),pause=all.find(x=>/Παύση/.test(x.textContent));
  for(const orig of all){
    // Έναρξη και Παύση σε ένα κουμπί, όπως στα υπόλοιπα εργαστήρια
    if(start&&pause&&orig===pause)continue;
    if(start&&pause&&orig===start){playB=SL.tbtn('▶ Έναρξη','Έναρξη / παύση κίνησης',()=>{(newtonFrame?pause:start).click();playSync()});playG.append(playB);playSync();continue}
    const b=SL.tbtn(orig.textContent,orig.textContent,()=>{orig.click();setTimeout(fillPlay,0)});playG.append(b)}
  playG.append(hideToggle(true));
}
function marks(){modeG?.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode))}
function teacherToolbar(std){
  modeG=SL.group('sl-modes');playG=SL.group('sl-play');
  const dash=std.draw.querySelector('#teacherDash');if(dash){dash.textContent='- - -';dash.setAttribute('aria-label','Διακεκομμένη')}
  return [std.view,std.draw,std.colors,std.width,std.edit,modeG,playG,std.zoom,std.out,std.spacer,std.right];
}
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: κάθε αλλαγή περνά από το v του εργαστηρίου και το render() */
function buildParams(main){
  if(!main)return;
  if(!tctl){
    tctl=document.createElement('div');tctl.id='slTctl';tctl.className='sl-tctl';
    tctl.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body"></div>';
    tctl.querySelector('.sl-tctl-tog').onclick=e=>{tctl.classList.toggle('sl-min');e.currentTarget.textContent=tctl.classList.contains('sl-min')?'▸':'▾'};
    main.append(tctl);
  }
  const body=tctl.querySelector('.sl-tctl-body');body.replaceChildren();
  for(const k of keys[mode]){
    const src=$id('tp'+k)||$id('r'+k);if(!src)continue;
    const r=document.createElement('div');r.className='sl-tctl-row';r.dataset.k=k;
    r.innerHTML='<div class="sl-tctl-top"><span class="sl-tctl-l"></span><output></output></div><div class="sl-tctl-ctl"><button type="button" data-d="-1">−</button><input type="range"><button type="button" data-d="1">+</button></div>';
    r.querySelector('.sl-tctl-l').textContent=specs[k][0];
    const rg=r.querySelector('input');rg.min=src.min;rg.max=src.max;rg.step='0.1';rg.setAttribute('aria-label',specs[k][0]);
    const set=x=>{x=Math.max(+rg.min,Math.min(+rg.max,+(+x).toFixed(4)));if(typeof sixthKeys!=='undefined'&&sixthKeys.includes(mode))stopNewton();v[k]=x;render()};
    rg.addEventListener('input',()=>set(+rg.value));
    r.querySelectorAll('[data-d]').forEach(b=>{b.setAttribute('aria-label',(b.dataset.d<0?'Μείωση ':'Αύξηση ')+specs[k][0]);
      b.onclick=()=>{const st=stepFor(rg);set(Math.round((v[k]+(+b.dataset.d)*st)/st)*st)}});
    body.append(r);
  }
  refresh();
}
function refresh(){
  if(!tctl)return;
  tctl.querySelectorAll('[data-k]').forEach(r=>{const k=r.dataset.k,rg=r.querySelector('input');
    r.querySelector('output').textContent=fmt(v[k])+(specs[k][1]?' '+specs[k][1]:'');if(document.activeElement!==rg)rg.value=v[k]});
}
function teacherBuilt(panel,res){
  for(const id of ['teacherMetrics','teacherFormula','teacherScaleWarning']){const el=$id(id);if(el)res.append(el)}
  const ob=teacherBuild;teacherBuild=function(){ob();fillModes();fillPlay();buildParams(panel.querySelector('.teacher-main'))};
  const os=stopNewton;stopNewton=function(){os();playSync()};
  const ot=teacherRender;teacherRender=function(){
    ot();refresh();marks();
    // Στην κίνηση η σκηνή αντιγράφεται πριν προλάβει να περάσει στη λευκή παλέτα: τη χρωματίζουμε εδώ (27/12/2026).
    if(teacherOpen&&SL.isLight())SL.remap($id('teacherDrawing'));
    if(teacherOpen&&!graphView)placeLabels($id('teacherDrawing'));
    // το newtonFrame ενημερώνεται αμέσως μετά το render
    setTimeout(playSync,0);
  };
  // PNG: επαναφέρουμε μόνο τα χρώματα που μετατρέπει η ίδια η εξαγωγή· σώματα και όργανα μένουν στη λευκή παλέτα (27/12/2026).
  const KNOWN=['#f3f7ff','#62e4d3','#ffd477','#ff9cae','#ffffff','#d9e4f5'];
  const op=teacherPNG;teacherPNG=function(){const d=$id('teacherDrawing');SL.unmap(d,c=>KNOWN.includes(c));try{return op()}finally{if(SL.isLight())SL.remap(d)}};
}

/* ==========================================================================
   Εξάσκηση: ενιαία τράπεζα, προεπιλογή η τρέχουσα ενότητα
   ========================================================================== */
const META=()=>window.SL_QUIZ_META;
function curPred(){const cats=MODCATS[activeModule]||[];const M=META();return M?(bi=>cats.includes(M.tags[bi][0])):(bi=>STUDY[activeModule].includes(ALL[bi]))}
function relabel(){
  const sel=$id('slCat');if(!sel)return;
  const n=ALL.filter((_,i)=>curPred()(i)).length;
  sel.options[0].textContent='Η ενότητα «'+modules[activeModule]+'» ('+n+' ερωτήσεις)';
  let all=sel.querySelector('option[value="*"]');
  if(!all){all=document.createElement('option');all.value='*';sel.append(all)}
  all.textContent='Όλο το κεφάλαιο ('+ALL.length+' ερωτήσεις)';
}
let allMode=false;
function afterModule(){
  relabel();
  const sel=$id('slCat');if(sel){sel.value='';sel.dispatchEvent(new Event('change'))}
}
function quiz(){
  let endCb=null;
  const orig=quizRender;
  quizRender=function(){if(questions.length&&qi>=questions.length&&endCb){endCb();return}orig()};
  SL.quizResults({
    key:'DynamicsLab',
    bankSize:()=>ALL.length,
    card:$id('quiz'),progress:$id('progress'),question:$id('question'),answers:$id('answers'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[$id('nextQ'),$id('restart'),$id('feedback')],
    index:()=>qi,current:()=>ALL.indexOf(questions[qi]),total:()=>questions.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>questions[qi]?String(questions[qi][5]).replace(/&/g,'&amp;').replace(/</g,'&lt;'):'',
    start:pred=>{const p=allMode?null:(pred||curPred());questions=shuffle(p?ALL.filter((_,i)=>p(i)):ALL);qi=0;score=0;quizRender()},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>[].concat(...ACTS.map(a=>a.map(x=>x[0]))),
    goActivity:gi=>{let m=OFF.length-1;while(m>0&&gi<OFF[m])m--;if(m!==activeModule)switchModule(m);tab('lab');choose(gi-OFF[m]);apply(false);document.querySelector('.activity')?.scrollIntoView({behavior:'smooth',block:'start'})}
  });
  // «Όλο το κεφάλαιο»: η επιλογή «*» δεν είναι ενότητα· μετατρέπεται σε «όλες»
  const sel=$id('slCat');
  let inner=false;
  if(sel)sel.addEventListener('change',()=>{if(inner)return;if(sel.value==='*'){allMode=true;inner=true;sel.value='';sel.dispatchEvent(new Event('change'));inner=false;sel.value='*'}else allMode=false},true);
  relabel();
  const s=$id('slCat');if(s)s.dispatchEvent(new Event('change'));
}

/* ==========================================================================
   Ετικέτες (27/12/2026): το όνομα/η μάζα ενός σώματος, αν το διασχίζει διάνυσμα, μπαίνει σε ελεύθερη γωνία του
   σώματος ή δίπλα του· ένα όνομα διανύσματος μετακινείται μόνο αν ακουμπά άλλο βέλος ή κείμενο.
   Αλλάζει μόνο η θέση του κειμένου, όχι τα σώματα και τα διανύσματα.
   ========================================================================== */
function placeLabels(svg){
  if(!svg)return;
  const N=(e,a)=>+e.getAttribute(a),W=640,H=410;
  const fs=t=>N(t,'font-size')||17;
  const width=t=>[...t.textContent.trim().normalize('NFD').replace(/[\u0300-\u036f\u20d0-\u20ff]/g,'')].length*fs(t)*.6;
  const box=(t,x,y,an)=>{const w=width(t),f=fs(t),x0=an==='start'?x:an==='end'?x-w:x-w/2;return[x0-2,y-f*.85,x0+w+2,y+f*.25]};
  const cur=t=>box(t,N(t,'x'),N(t,'y'),t.getAttribute('text-anchor')||'start');
  const over=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  const vecs=[...svg.querySelectorAll('g[data-vector]')].map(g=>{const l=g.querySelector('line,path');if(!l)return null;
    const pts=[];try{const L=l.getTotalLength();for(let q=0;q<=L;q+=3){const p=l.getPointAtLength(q);pts.push([p.x,p.y])}}catch(_){}
    return{t:g.querySelector('text'),pts,dx:N(g,'data-dx'),dy:N(g,'data-dy')}}).filter(v=>v&&v.pts.length);
  if(!vecs.length)return;
  const cross=b=>vecs.reduce((k,v)=>k+(v.pts.some(p=>p[0]>b[0]-4&&p[0]<b[2]+4&&p[1]>b[1]-3&&p[1]<b[3]+3)?1:0),0);
  const own=new Set(vecs.map(v=>v.t));
  const rects=[...svg.querySelectorAll('rect')].filter(r=>N(r,'width')<330&&N(r,'width')>30&&N(r,'height')>24).map(r=>[N(r,'x'),N(r,'y'),N(r,'x')+N(r,'width'),N(r,'y')+N(r,'height')]);
  const plain=[...svg.querySelectorAll('text')].filter(t=>!own.has(t)&&t.textContent.trim());
  const set=(t,x,y,an)=>{t.setAttribute('x',x.toFixed(1));t.setAttribute('y',y.toFixed(1));t.setAttribute('text-anchor',an)};
  const pick=(c,cost)=>{let best=null;c.forEach((q,i)=>{const k=cost(q)+i*.05;if(!best||k<best.k)best={k,q}});return best};
  const out=b=>b[0]<3||b[2]>W-3||b[1]<3||b[3]>H-3?50:0;
  // 1. ονόματα σωμάτων
  for(const t of plain){
    const b=cur(t),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,r=rects.filter(q=>cx>q[0]&&cx<q[2]&&cy>q[1]&&cy<q[3]).sort((p,q)=>(p[2]-p[0])*(p[3]-p[1])-(q[2]-q[0])*(q[3]-q[1]))[0];
    if(!r||!cross(b))continue;
    const f=fs(t),m=(r[1]+r[3])/2+f*.33,top=r[1]+f*.95+3,bot=r[3]-f*.3-3,c=[];
    for(const y of [top,bot,m])c.push([r[0]+7,y,'start'],[r[2]-7,y,'end']);
    for(const g of [10,24,44])for(const y of [m,bot,top])c.push([r[0]-g,y,'end'],[r[2]+g,y,'start']);
    const texts=plain.filter(u=>u!==t).map(cur),lab=vecs.filter(v=>v.t).map(v=>cur(v.t));
    const s=pick(c,([x,y,an])=>{const q=box(t,x,y,an),inside=an==='start'&&x<r[2]&&x>r[0]||an==='end'&&x>r[0]&&x<r[2];
      return out(q)+cross(q)*20+(inside&&(q[0]<r[0]+2||q[2]>r[2]-2)?25:0)+texts.filter(u=>over(u,q)).length*20+lab.filter(u=>over(u,q)).length*6+rects.filter(u=>u!==r&&!(r[0]>=u[0]&&r[2]<=u[2]&&r[1]>=u[1]&&r[3]<=u[3])&&over(u,q)).length*8});
    set(t,...s.q);
  }
  // 2. ονόματα διανυσμάτων, μόνο όσα ακουμπούν κάτι
  const fixed=plain.map(cur);
  for(const v of vecs){
    if(!v.t)continue;
    const cost=q=>out(q)+cross(q)*20+fixed.filter(u=>over(u,q)).length*20+vecs.filter(u=>u!==v&&u.t&&over(cur(u.t),q)).length*20;
    const now=cur(v.t);if(!cost(now))continue;
    const a=v.pts[0],e=v.pts[v.pts.length-1],l=Math.hypot(e[0]-a[0],e[1]-a[1])||1,ux=(e[0]-a[0])/l,uy=(e[1]-a[1])/l,f=fs(v.t),w=width(v.t),c=[[N(v.t,'x'),N(v.t,'y'),v.t.getAttribute('text-anchor')||'start']];
    for(const g of [9,20,34,50])for(const [k,dx,dy] of [[1,ux,uy],[1,-uy,ux],[1,uy,-ux],[.5,-uy,ux],[.5,uy,-ux],[.8,-uy,ux],[.8,uy,-ux]]){
      const d=g+Math.abs(dx)*w/2+Math.abs(dy)*f*.55;c.push([a[0]+(e[0]-a[0])*k+dx*d,a[1]+(e[1]-a[1])*k+dy*d+f*.3,'middle'])}
    set(v.t,...pick(c,([x,y,an])=>cost(box(v.t,x,y,an))).q);
  }
}

window.SL_LAB={
  scenes:['scene','graph'],
  tabs:'main>header .tabs',
  rerender(){try{render()}catch(e){}},
  openTeacher(){tab('lab');$id('teacher').click()},
  teacherTheme(){try{if(teacherOpen)teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){
    $id('modules')?.classList.add('sl-modebar');
    const or=render;render=function(){or();if(!graphView)placeLabels($id('scene'))};
    addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    buildSticky();styleActions();quiz();
  }
};
})();
