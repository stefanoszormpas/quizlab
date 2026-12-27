/* ==========================================================================
   STEM LAB — κοινή επέκταση MechanicsLab (Φυσική Β΄ Λυκείου) για το κοινό κέλυφος
   Ορμή · ΑΔΟ και κρούσεις · Εκρήξεις: ίδιος κώδικας και ίδια δομή σελίδας.
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις συναρτήσεις των εργαστηρίων
   (showAct, modeSet, render, start, showQ, teacherRender, teacherThemePlot …).
   Πρότυπο: ext-lorentz.js (ίδια οικογένεια εργαστηρίων).
   Κείμενα δράσεων «Πρόβλεψε»: window.SL_ACTIONS (actions-<lab>.json).
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof showAct!=='function'||typeof modeSet!=='function'||typeof showQ!=='function'||typeof activities==='undefined')return;
const KEY='MechanicsLab-'+(document.title.split('|')[1]||document.title).trim();

/* ---------- Δράσεις «Πρόβλεψε» (§3.1) ---------- */
function styleActions(){
  const A=window.SL_ACTIONS||[];
  if(A.length!==activities.length){console.warn('MechanicsLab: '+A.length+' κείμενα δράσεων για '+activities.length+' δράσεις — μένουν τα αρχικά.');return}
  activities.forEach((a,i)=>{a[0]=A[i].title});
  const fmt=()=>{const t=A[ai],el=$id('actTask');if(!t||!el)return;
    const lines=t.prompt.split('\n'),q=lines.pop();
    el.textContent=lines.join('\n');
    const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b);
    $id('actAnswer').textContent=t.answer;
    const s=$id('solution')?.querySelector('summary');if(s)s.textContent='3. Έλεγχος πρόβλεψης'};
  const o=showAct;showAct=function(i){o(i);fmt()};
  showAct(ai);
}

/* ---------- Χειριστήρια: −/+ και «Περισσότερες ρυθμίσεις» ---------- */
function addSteps(){
  $id('controls')?.querySelectorAll('.control').forEach(c=>{
    const inp=c.querySelector('input[type=range]');if(!inp||c.querySelector('.sl-steps'))return;
    const d=document.createElement('div');d.className='sl-steps';
    const name=(c.querySelector('label')?.childNodes[0]?.textContent||'').trim();
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+name);
      b.onclick=()=>{const st=+inp.step||.1,x=Math.round((+inp.value+dir*st)/st)*st;inp.value=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(6)));inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
    d.append(mk('−',-1),mk('+',1));c.append(d);
  });
}
function wrapMore(){
  const sc=$id('scaleControls');if(!sc||sc.closest('.sl-more'))return;
  const det=document.createElement('details');det.className='sl-more';
  det.innerHTML='<summary>Περισσότερες ρυθμίσεις (κλίμακες απεικόνισης)</summary>';
  sc.before(det);det.append(sc);
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + κουμπιά κίνησης ---------- */
function proxy(id,label){const b=document.createElement('button');b.type='button';b.dataset.for=id;b.textContent=label;b.onclick=()=>$id(id)?.click();return b}
function hideBtn(){
  const b=document.createElement('button');b.type='button';const cb=$id('hide');
  const sync=()=>{b.textContent=cb.checked?'Εμφάνιση':'Απόκρυψη';b.classList.toggle('active',cb.checked)};
  b.onclick=()=>{cb.checked=!cb.checked;cb.dispatchEvent(new Event('change',{bubbles:true}));sync()};
  cb.addEventListener('change',sync);sync();return b;
}
const playBtns=[];
/* Ίδιο κείμενο με το κουμπί του εργαστηρίου· κρυφό στις στατικές διατάξεις (όπου κρύβεται και στον μαθητή) */
function playSync(){const src=$id('play'),off=src.classList.contains('hidden');playBtns.forEach(b=>{b.textContent=src.textContent.trim();b.classList.toggle('primary',!running);b.style.display=off?'none':''});if(rewindBtn)rewindBtn.style.display=off?'none':''}
let rewindBtn=null;
function playBtn(){const b=document.createElement('button');b.type='button';b.onclick=()=>{$id('play').click();playSync()};playBtns.push(b);playSync();return b}
function buildSticky(){
  const stage=$id('scene')?.closest('.stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  bar.append(playBtn(),proxy('reset','⟲ Επαναφορά'),hideBtn());
  sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(teacherOpen)return;if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('lab').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
}

/* ==========================================================================
   Teacher Mode: διατάξεις και κίνηση στην εργαλειοθήκη, κάρτα παραμέτρων στο πεδίο
   ========================================================================== */
let modeG=null,tctl=null;
function fillModes(){
  if(!modeG)return;modeG.replaceChildren();
  for(const [k,name] of Object.entries(modes)){const b=SL.tbtn(name,'Διάταξη: '+name,()=>{modeSet(k);buildParams()});b.dataset.mode=k;modeG.append(b)}
  marks();
}
function marks(){modeG?.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode))}
function teacherToolbar(std){
  modeG=SL.group('sl-modes');
  rewindBtn=SL.tbtn('⟲ Αρχή','Αρχή κίνησης',()=>{const t=$id('time');if(t){t.value=0;t.dispatchEvent(new Event('input',{bubbles:true}))}});
  const play=SL.group('sl-play',playBtn(),rewindBtn,hideBtn());playSync();
  const dash=std.draw.querySelector('#teacherDash');if(dash){dash.textContent='- - -';dash.setAttribute('aria-label','Διακεκομμένη')}
  return [std.view,std.draw,std.colors,std.width,std.edit,modeG,play,std.zoom,std.out,std.spacer,std.right];
}
/* Κάρτα «Παράμετροι»: αντίγραφα των ρυθμιστικών της διάταξης· κάθε αλλαγή περνά από τα ίδια ρυθμιστικά */
function buildParams(){
  const main=document.querySelector('#teacherPanel .teacher-main');if(!main)return;
  if(!tctl){
    tctl=document.createElement('div');tctl.id='slTctl';tctl.className='sl-tctl';
    tctl.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body"></div>';
    tctl.querySelector('.sl-tctl-tog').onclick=e=>{tctl.classList.toggle('sl-min');e.currentTarget.textContent=tctl.classList.contains('sl-min')?'▸':'▾'};
    main.append(tctl);
  }
  const body=tctl.querySelector('.sl-tctl-body');body.replaceChildren();
  $id('controls')?.querySelectorAll('.control').forEach(c=>{
    const src=c.querySelector('input[type=range]');if(!src)return;
    const label=(c.querySelector('label')?.childNodes[0]?.textContent||'').trim();
    const r=document.createElement('div');r.className='sl-tctl-row';
    r.innerHTML='<div class="sl-tctl-top"><span class="sl-tctl-l"></span><output></output></div><div class="sl-tctl-ctl"><button type="button" data-d="-1">−</button><input type="range"><button type="button" data-d="1">+</button></div>';
    r.querySelector('.sl-tctl-l').textContent=label;
    const rg=r.querySelector('input');rg.min=src.min;rg.max=src.max;rg.step=src.step;rg.value=src.value;rg.setAttribute('aria-label',label);
    const push=v=>{src.value=v;src.dispatchEvent(new Event('input',{bubbles:true}));if(typeof teacherPause==='function')teacherPause();sync()};
    const sync=()=>{const o=c.querySelector('output');r.querySelector('output').textContent=o?o.textContent:src.value;if(document.activeElement!==rg)rg.value=src.value};
    rg.addEventListener('input',()=>push(rg.value));
    r.querySelectorAll('[data-d]').forEach(b=>{b.setAttribute('aria-label',(b.dataset.d<0?'Μείωση ':'Αύξηση ')+label);
      b.onclick=()=>{const st=+src.step||.1,x=Math.round((+src.value+(+b.dataset.d)*st)/st)*st;push(Math.max(+src.min,Math.min(+src.max,+x.toFixed(6))))}});
    r.sync=sync;body.append(r);sync();
  });
}
function refresh(){tctl?.querySelectorAll('.sl-tctl-row').forEach(r=>r.sync&&r.sync());marks();playSync()}
function teacherBuilt(panel,res){
  for(const id of ['teacherMetrics','teacherFormula']){const el=$id(id);if(el)res.append(el)}
  // το σχήμα του πίνακα στο τρέχον θέμα (η λευκή παλέτα του εργαστηρίου αντικαθίσταται από την κοινή)
  teacherThemePlot=function(){$id('teacherBg')?.setAttribute('fill',SL.isLight()?'#ffffff':'#0b1628');SL.remap($id('teacherDrawing'))};
  const ot=teacherRender;teacherRender=function(){ot();refresh()};
  const om=modeSet;modeSet=function(...a){om(...a);if(teacherOpen){buildParams();marks()}};
  fillModes();
}

/* ==========================================================================
   Εξάσκηση: αποτελέσματα /20 και ανάλυση ανά ενότητα (SL.quizResults)
   ========================================================================== */
function quiz(){
  let endCb=null;
  const next=$id('next'),origNext=next.onclick;
  next.onclick=e=>{if(answered&&index+1>=order.length&&endCb){index++;endCb();return}origNext&&origNext.call(next,e)};
  const origStart=start;
  SL.quizResults({
    key:KEY,
    bankSize:()=>bank.length,
    card:document.querySelector('#quiz .quiz'),progress:$id('progress'),question:$id('question'),answers:$id('answers'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[next,$id('restart'),$id('feedback')],
    index:()=>index,current:()=>bank.indexOf(order[index]),total:()=>order.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>$id('feedback').innerHTML.replace(/^(Σωστά!|Σωστό!|Λάθος\.|Όχι ακριβώς\.)\s*/,''),
    start:pred=>{origStart();if(pred){order=order.filter(q=>pred(bank.indexOf(q)));index=0;score=0;showQ()}},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>activities.map(a=>a[0]),
    goActivity:i=>{tab('lab');showAct(i);$id('initial').click();document.querySelector('.activity')?.scrollIntoView({behavior:'smooth',block:'start'})}
  });
}

/* ==========================================================================
   Ετικέτες διανυσμάτων (27/12/2026): κάθε όνομα μπαίνει σε ελεύθερη θέση δίπλα στο δικό του βέλος, ώστε να
   μην ακουμπά βέλη, σώματα ή άλλες ετικέτες. Αλλάζει μόνο η θέση του κειμένου, όχι τα διανύσματα.
   Η προηγούμενη θέση προτιμάται όσο μένει ελεύθερη, για να μην πηδούν οι ετικέτες στην κίνηση.
   ========================================================================== */
const labelPos={};
window.SL_placeLabels=function(svg){
  const N=(e,a)=>+e.getAttribute(a),W=600,H=330;
  const width=t=>[...t.textContent.normalize('NFD').replace(/[\u0300-\u036f\u20d0-\u20ff]/g,'')].length*(N(t,'font-size')||15)*.64;
  const box=(t,x,y,an)=>{const w=width(t),f=N(t,'font-size')||15,x0=an==='start'?x:an==='end'?x-w:x-w/2;return[x0-2,y-f*1.05,x0+w+2,y+f*.32]};
  const arrows=[],own=new Set();
  svg.querySelectorAll('g').forEach(g=>{const l=g.querySelector(':scope>line'),p=g.querySelector(':scope>path'),t=g.querySelector(':scope>text');
    if(l&&p&&t){arrows.push({t,x:N(l,'x1'),y:N(l,'y1'),ex:N(l,'x2'),ey:N(l,'y2')});own.add(t)}});
  if(!arrows.length)return;
  const boxes=[...svg.querySelectorAll('text')].filter(t=>!own.has(t)).map(t=>box(t,N(t,'x'),N(t,'y'),t.getAttribute('text-anchor')));
  svg.querySelectorAll('circle').forEach(c=>{const r=N(c,'r');if(r>4&&c.getAttribute('fill')!=='none')boxes.push([N(c,'cx')-r,N(c,'cy')-r,N(c,'cx')+r,N(c,'cy')+r])});
  svg.querySelectorAll('rect').forEach(c=>{if(N(c,'width')<200)boxes.push([N(c,'x'),N(c,'y'),N(c,'x')+N(c,'width'),N(c,'y')+N(c,'height')])});
  // λεπτές γραμμές (άξονες, ακτίνα, τροχιά): αποφεύγονται όταν υπάρχει άλλη θέση
  const thin=[];
  svg.querySelectorAll('line,path').forEach(e=>{if(e.parentNode.querySelector(':scope>text')&&e.parentNode!==svg)return;
    if(e.localName==='line'){const x=N(e,'x1'),y=N(e,'y1'),X=N(e,'x2'),Y=N(e,'y2'),n=Math.ceil(Math.hypot(X-x,Y-y)/4)||1;for(let i=0;i<=n;i++)thin.push([x+(X-x)*i/n,y+(Y-y)*i/n])}
    else try{const L=e.getTotalLength();for(let q=0;q<=L;q+=5){const v=e.getPointAtLength(q);thin.push([v.x,v.y])}}catch(_){}});
  const hit=(b,a)=>{const n=Math.max(2,Math.ceil(Math.hypot(a.ex-a.x,a.ey-a.y)/3));let k=0;
    for(let i=0;i<=n;i++){const x=a.x+(a.ex-a.x)*i/n,y=a.y+(a.ey-a.y)*i/n,m=i===n||(n-i)*3<12?6:3;if(x>b[0]-m&&x<b[2]+m&&y>b[1]-m&&y<b[3]+m)k++}return k};
  for(const a of arrows){
    const l=Math.hypot(a.ex-a.x,a.ey-a.y)||1,ux=(a.ex-a.x)/l,uy=(a.ey-a.y)/l,f=N(a.t,'font-size')||15,w=width(a.t);
    let nx=-uy,ny=ux;if(ny>.05||(Math.abs(ny)<=.05&&nx<0)){nx=-nx;ny=-ny}   // πρώτα πάνω· στα κατακόρυφα δεξιά
    const cand=[];
    for(const gap of [8,18,30,44])for(const [k,dx,dy] of [[1,nx,ny],[1,-nx,-ny],[1,ux,uy],[.5,nx,ny],[.5,-nx,-ny],[.75,nx,ny],[.75,-nx,-ny]]){
      // κέντρο του κειμένου: το πλαίσιό του απέχει gap από το σημείο του βέλους
      const d=gap+Math.abs(dx)*w/2+Math.abs(dy)*f*.68;
      cand.push([a.x+(a.ex-a.x)*k+dx*d,a.y+(a.ey-a.y)*k+dy*d+f*.365])}
    let best=null;const key=mode+a.t.textContent;
    cand.forEach(([x,y],i)=>{const b=box(a.t,x,y,'middle');let c=i*.1;
      if(i===labelPos[key])c-=1.2;
      if(b[0]<2||b[2]>W-2||b[1]<2||b[3]>H-2)c+=60;
      for(const o of boxes)if(b[0]<o[2]&&o[0]<b[2]&&b[1]<o[3]&&o[1]<b[3])c+=40;
      if(thin.some(q=>q[0]>b[0]&&q[0]<b[2]&&q[1]>b[1]&&q[1]<b[3]))c+=2;
      for(const o of arrows)c+=Math.min(30,hit(b,o)*8);
      if(!best||c<best.c)best={c,x,y,b,i}});
    labelPos[key]=best.i;boxes.push(best.b);
    a.t.setAttribute('x',best.x.toFixed(1));a.t.setAttribute('y',best.y.toFixed(1));a.t.setAttribute('text-anchor','middle');
  }
};

window.SL_LAB={
  scenes:['scene','graphs'],
  tabs:'.header-right .tabs',
  rerender(){try{render()}catch(e){}try{if(teacherOpen)teacherRender()}catch(e){}},
  openTeacher(){tab('lab');$id('teacherOpen').click();buildParams();marks()},
  teacherTheme(){try{if(teacherOpen)teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){
    wrapMore();addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    const or=render;render=function(){or();playSync()};
    buildSticky();styleActions();quiz();
  }
};
})();
