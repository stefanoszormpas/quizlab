/* ==========================================================================
   STEM LAB — επέκταση WaveLab 01 «Οδεύοντα αρμονικά κύματα» για το κοινό κέλυφος
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις υπάρχουσες συναρτήσεις του
   εργαστηρίου (render, controls, choose, apply, quizRender, teacherBuild, teacherRender)
   και ξαναχρησιμοποιεί τα δικά του χειριστήρια. Πρότυπο: ext-lorentz.js, ext-interference.js.
   Κείμενα δράσεων «Πρόβλεψε» σε αυτοτελή μορφή: window.SL_ACTIONS (actions-traveling.json).
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof render!=='function'||typeof teacherBuild!=='function'||typeof quizRender!=='function'||typeof studyData==='undefined')return;

const MODES=[['trans','Εγκάρσιο'],['long','Διάμηκες'],['steady','Ήδη διαδεδομένο']];
const GRAPHS=[['y','y–t'],['vel','υ–t'],['acc','α–t'],['phase','φ–t'],['space','φ–x']];
/* κουμπιά του #special (ξαναχτίζονται από το controls()): θέση → ετικέτα */
const PLAY=[[0,'▶ / ❚❚'],[1,'t = 0'],[2,'T/4'],[3,'T/2'],[5,'T'],[6,'⇄ φορά']];
const special=i=>$id('special')?.children[i];
const pressSpecial=i=>{const b=special(i);if(b)b.click()};

/* ---------- Κουμπί «απόκρυψη αποτελεσμάτων» που ακολουθεί την κατάσταση ---------- */
function hideToggle(short){
  const b=document.createElement('button');b.type='button';
  const sync=()=>{b.textContent=hideResults?(short?'Εμφάνιση':'Εμφάνιση αποτελεσμάτων'):(short?'Απόκρυψη':'Απόκρυψη αποτελεσμάτων');b.classList.toggle('active',hideResults)};
  b.onclick=()=>{$id('hideResults').click();sync()};
  new MutationObserver(sync).observe($id('hideResults'),{childList:true,characterData:true,subtree:true});
  sync();return b;
}
function playBtn(){
  const b=document.createElement('button');b.type='button';
  const sync=()=>{b.textContent=playing?'❚❚ Παύση':'▶ Έναρξη';b.classList.toggle('primary',!playing)};
  b.onclick=()=>{pressSpecial(0);sync()};b.syncPlay=sync;sync();return b;
}
const playBtns=[];
const or=render;render=function(){or();playBtns.forEach(b=>b.syncPlay())};

/* ==========================================================================
   Δράσεις «Πρόβλεψε» (§3.1): αυτοτελές σκηνικό, ερώτηση «Πρόβλεψε:» σε πλαίσιο
   ========================================================================== */
function styleActions(){
  const A=window.SL_ACTIONS||[];
  if(A.length!==data.length){console.warn('WaveLab 01: '+A.length+' κείμενα δράσεων για '+data.length+' δράσεις — μένουν τα αρχικά.');return}
  data.forEach((a,i)=>{a[0]=A[i].title;const o=$id('act').options[i];if(o)o.textContent=(i+1)+'. '+A[i].title});
  const fmt=()=>{const t=A[act],el=$id('task');if(!t||!el)return;
    const lines=t.prompt.split('\n'),q=lines.pop();
    el.removeAttribute('data-math-source');el.textContent=lines.join('\n');
    const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b);
    const ex=$id('explain');ex.removeAttribute('data-math-source');ex.textContent=t.answer;
    $id('explanation').querySelector('summary').textContent='3. Έλεγχος πρόβλεψης'};
  const oc=choose;choose=function(i){oc(i);fmt()};
  choose(act);
}

/* ==========================================================================
   Χειριστήρια: −/+ κάτω από τα ρυθμιστικά, «Περισσότερες ρυθμίσεις»
   ========================================================================== */
function addSteps(){
  $id('controls')?.querySelectorAll('.control').forEach(c=>{
    const inp=c.querySelector('input[type=range]');if(!inp||c.querySelector('.sl-steps'))return;
    const d=document.createElement('div');d.className='sl-steps';
    const name=(c.querySelector('label')?.textContent||'').trim().split(/\s+/).slice(0,2).join(' ');
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+name);
      b.onclick=()=>{const st=+inp.step||.1,x=Math.round((+inp.value+dir*st)/st)*st;inp.value=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(4)));inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
    d.append(mk('−',-1),mk('+',1));c.append(d);
  });
}
function wrapMore(){
  const sc=$id('studentScales')?.closest('details');if(sc){sc.classList.add('sl-more');sc.querySelector('summary').textContent='Περισσότερες ρυθμίσεις (κλίμακες απεικόνισης)'}
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + κουμπιά κίνησης ---------- */
function buildSticky(){
  const stage=$id('stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  const pb=playBtn();playBtns.push(pb);
  const t0=document.createElement('button');t0.type='button';t0.textContent='t = 0';t0.onclick=()=>pressSpecial(1);
  bar.append(pb,t0,hideToggle(true));sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(teacherOpen)return;if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('lab').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
}

/* ==========================================================================
   Teacher Mode: διάταξη, προβολή (σκηνή / γραφική), χρόνος, απόκρυψη στην εργαλειοθήκη
   ========================================================================== */
let modeG=null,viewG=null,tctl=null;
function setLabMode(m){const s=$id('mode');s.value=m;s.onchange({target:s});teacherBuild();marks()}
function showGraph(kind){
  if(kind){$id('graphType').value=kind;buildScales('student');if(teacherOpen)buildScales('teacher')}
  teacherGraph=!!kind;render();marks();
}
function marks(){
  modeG?.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
  const cur=teacherGraph?$id('graphType').value:'scene';
  viewG?.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===cur));
}
function teacherToolbar(std){
  modeG=SL.group('sl-modes');
  for(const [m,name] of MODES){const b=SL.tbtn(name,'Διάταξη: '+name,()=>setLabMode(m));b.dataset.mode=m;modeG.append(b)}
  viewG=SL.group('sl-views');
  const sb=SL.tbtn('Σκηνή','Προβολή: πειραματική σκηνή',()=>showGraph(null));sb.dataset.view='scene';viewG.append(sb);
  for(const [k,l] of GRAPHS){const b=SL.tbtn(l,'Γραφική '+l,()=>showGraph(k));b.dataset.view=k;viewG.append(b)}
  const play=SL.group('sl-play');
  const pb=playBtn();playBtns.push(pb);play.append(pb);
  for(const [i,l] of PLAY.slice(1))play.append(SL.tbtn(l,l,()=>pressSpecial(i)));
  play.append(hideToggle(true));
  const orb=std.view.querySelector('#teacherOrbit');if(orb){orb.textContent='Σημείο Μ';orb.setAttribute('aria-label','Επιλογή σημείου Μ στη σκηνή')}
  const dash=std.draw.querySelector('#teacherDash');if(dash){dash.textContent='- - -';dash.setAttribute('aria-label','Διακεκομμένη')}
  return [std.view,std.draw,std.colors,std.width,std.edit,modeG,viewG,play,std.zoom,std.out,std.spacer,std.right];
}
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: κάθε αλλαγή περνά από το changeParameter() του εργαστηρίου */
const SYM={A:['A','m'],f:['f','Hz'],u:['υ','m/s'],L:['λ','m'],t:['t','s'],M:['x_Μ','m'],N:['x_Ν','m'],p:['φ₀','π rad']};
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
    const [n]=SYM[k];
    const r=document.createElement('div');r.className='sl-tctl-row';r.dataset.k=k;
    r.innerHTML='<div class="sl-tctl-top"><span class="sl-tctl-n"></span><output></output></div><div class="sl-tctl-ctl"><button type="button" data-d="-1">−</button><input type="range" step="0.1"><button type="button" data-d="1">+</button></div>';
    r.querySelector('.sl-tctl-n').textContent=n.replace('_','');
    const rg=r.querySelector('input');rg.setAttribute('aria-label',n);
    rg.addEventListener('input',()=>{changeParameter(k,+rg.value)});
    r.querySelectorAll('[data-d]').forEach(b=>{b.setAttribute('aria-label',(b.dataset.d<0?'Μείωση ':'Αύξηση ')+n);
      b.onclick=()=>{const lo=+rg.min,hi=+rg.max,x=Math.round((parameter(k)+(+b.dataset.d)*.1)*10)/10;changeParameter(k,Math.max(lo,Math.min(hi,x)))}});
    body.append(r);
  }
  refresh();
}
function refresh(){
  if(!tctl)return;
  tctl.querySelectorAll('[data-k]').forEach(r=>{const k=r.dataset.k,rg=r.querySelector('input');
    syncParameter(k,rg,r.querySelector('output'));
    if(k!=='L'){rg.min=specs[k][2];rg.max=specs[k][3]}});
}
function teacherBuilt(panel,res){
  for(const id of ['teacherMetrics','teacherFormula']){const el=$id(id);if(el)res.append(el)}
  const ob=teacherBuild;teacherBuild=function(){ob();buildParams(panel.querySelector('.teacher-main'));marks()};
  const ot=teacherRender;teacherRender=function(){ot();refresh();marks()};
  // PNG: η εξαγωγή του εργαστηρίου εφαρμόζει τη δική της λευκή παλέτα στα αρχικά χρώματα
  const op=teacherPNG;teacherPNG=function(){const d=$id('teacherDrawing');SL.unmap(d);try{return op()}finally{if(SL.isLight())SL.remap(d)}};
}

/* ==========================================================================
   Εξάσκηση: αποτελέσματα /20 και ανάλυση ανά ενότητα (SL.quizResults)
   ========================================================================== */
function quiz(){
  let endCb=null;
  const orig=quizRender;
  quizRender=function(){if(questions.length&&qi>=questions.length&&endCb){endCb();return}orig()};
  SL.quizResults({
    key:'WaveLab01-traveling',
    bankSize:()=>studyData.length,
    card:$id('quiz'),progress:$id('progress'),question:$id('question'),answers:$id('answers'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[$id('nextQ'),$id('restart'),$id('feedback')],
    index:()=>qi,current:()=>studyData.indexOf(questions[qi]),total:()=>questions.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>questions[qi]?mathHTML(questions[qi][5]):'',
    start:pred=>{questions=shuffle(pred?studyData.filter((_,i)=>pred(i)):studyData);qi=0;score=0;quizRender()},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>data.map(a=>a[0]),
    goActivity:i=>{tab('lab');choose(i);apply(false);document.querySelector('.activity')?.scrollIntoView({behavior:'smooth',block:'start'})}
  });
}

window.SL_LAB={
  scenes:['scene','graph'],
  tabs:'main>header .tabs',
  rerender(){try{render()}catch(e){}},
  openTeacher(){tab('lab');$id('teacher').click();marks()},
  teacherTheme(){try{if(teacherOpen)teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){
    $id('mode')?.classList.add('sl-modeselect');
    wrapMore();addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    buildSticky();styleActions();quiz();
  }
};
})();
