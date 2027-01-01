/* ==========================================================================
   STEM LAB — επέκταση WaveLab 04 «Ηλεκτρομαγνητικά κύματα» για το κοινό κέλυφος
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις συναρτήσεις του εργαστηρίου
   (setMode, update, activity, apply, quizStart, quizShow, tab …). Πρότυπο: ext-alternating.js (ΕναλλασσόμενοLab).
   Σύρσιμο φορτίου, δέκτη, σημείων, δείκτη και καρτών και μέσα στον πίνακα, με το εργαλείο «Μετακίνηση».
   Teacher Mode: ο κοινός πίνακας πλήρους οθόνης (teacher-board.js).
   ========================================================================== */
/* Ρυθμίσεις του κοινού πίνακα (διαβάζονται από το teacher-board.js, που φορτώνεται αμέσως μετά) */
window.SL_BOARD={source:'#drawing',w:640,h:460,metrics:'metrics',formula:'formula',hide:'hide',
  hidden:()=>typeof hide!=='undefined'&&hide,reset:()=>setMode(mode),file:'WaveLab04_Ilektromagnitika'};
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof setMode!=='function'||typeof activity!=='function'||typeof quizShow!=='function'||typeof activities==='undefined')return;

/* ---------- Δράσεις «Πρόβλεψε» (§3.1) ---------- */
const T=Array.isArray(window.SL_ACTIONS)&&window.SL_ACTIONS.length===activities.length?window.SL_ACTIONS:null;
function styleActions(){
  if(!T){console.warn('EMWavesLab: τα κείμενα δράσεων δεν ταιριάζουν — κρατήθηκαν τα αρχικά.');return}
  T.forEach((t,i)=>{const a=activities[i];a[0]=t.title;a[4]=t.answer});
  $id('acts').innerHTML=activities.map((a,i)=>`<option value="${i}">${i+1}. ${a[0].replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</option>`).join('');
  const oAct=activity;
  activity=function(){oAct();const i=+$id('acts').value,t=T[i];const el=$id('task'),lines=t.prompt.split('\n'),q=lines.length>1?lines.pop():'';
    el.textContent=lines.join('\n');if(q){const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b)}};
  $id('acts').onchange=activity;
  activity();
}

/* ---------- Χειριστήρια: −/+ ---------- */
/* βήμα −/+: 0,01 μόνο για τιμές κάτω από το 1 (όπου το ρυθμιστικό έχει τέτοιο βήμα) */
const stepOf=k=>{try{const s=defOf(k)[3];return s<.1&&Math.abs(val(k))>=1?.1:s}catch(e){return .1}};
const optSig=()=>mode+'|'+[...document.querySelectorAll('#controls .optrow[data-k]')].map(r=>r.dataset.k+[...r.children].map(b=>b.dataset.v)).join(',')+'|'+[...document.querySelectorAll('#evbar button,#controls .xbtns button')].map(b=>b.id).join(',');
function addSteps(){
  const box=$id('controls');if(!box)return;
  box.querySelectorAll('.control').forEach(c=>{
    if(c.querySelector('.sl-steps'))return;
    const inp=c.querySelector('input[type=range]');if(!inp)return;
    const k=inp.id.replace(/^in/,'');if(c.querySelector('.optrow'))return;
    const d=document.createElement('div');d.className='sl-steps';
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+k);
      b.onclick=()=>{const st=stepOf(k);let x=Math.round((+inp.value+dir*st)/st)*st;x=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(4)));inp.value=x;inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
    d.append(mk('−',-1),mk('+',1));c.append(d);
  });
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + κουμπιά κίνησης ---------- */
function proxy(id,label){const b=document.createElement('button');b.type='button';b.dataset.for=id;b.textContent=label;b.onclick=()=>$id(id)?.click();return b}
function buildSticky(){
  const stage=$id('scene')?.closest('.stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  bar.append(proxy('play','▶ Έναρξη'),proxy('reset','⟲ Αρχή'),proxy('hide','Απόκρυψη'));
  sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('experiment').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
  const sync=()=>{const pl=bar.querySelector('[data-for=play]'),h=bar.querySelector('[data-for=hide]');const t=$id('play').textContent.trim();pl.textContent=t;pl.disabled=$id('play').disabled;h.textContent=/Εμφάνιση/.test($id('hide').textContent)?'Εμφάνιση':'Απόκρυψη'};
  for(const id of ['play','hide'])new MutationObserver(sync).observe($id(id),{childList:true,characterData:true,subtree:true,attributes:true});
  sync();
}

/* ==========================================================================
   Teacher Mode — κοινός πίνακας
   ========================================================================== */
function teacherToolbar(std){
  const prx=(id,label,aria)=>{const b=SL.tbtn(label,aria,()=>$id(id).click());b.dataset.for=id;return b};
  const play=SL.group('sl-play',prx('play','▶ Έναρξη','Έναρξη κίνησης'),prx('reset','⟲ Αρχή','Επαναφορά πειράματος'));
  const sync=()=>{const t=$id('play').textContent.trim(),b=play.querySelector('[data-for=play]');b.textContent=t;b.disabled=$id('play').disabled};
  new MutationObserver(sync).observe($id('play'),{childList:true,characterData:true,subtree:true,attributes:true});sync();
  return [std.view,std.draw,std.colors,std.width,std.edit,play,std.zoom,std.out,std.spacer,std.right];
}
/* Συρτάρι: διάταξη πειράματος και επιλογές της (ίδια κουμπιά με το Student Mode) */
function buildSide(){
  const box=$id('teacherSideLab');if(!box)return;
  const t=document.createElement('strong');t.textContent='Πειραματική διάταξη';
  const row=document.createElement('div');row.className='buttons';
  const btns=[...document.querySelectorAll('.modebar [data-mode]')].map(o=>{const b=SL.tbtn(o.textContent,o.textContent,()=>{o.click();opts();mark()});b.dataset.m=o.dataset.mode;return b});
  const optBox=document.createElement('div');optBox.className='sl-topts';
  let sig='';
  function opts(){const s=optSig();if(sig===s)return;sig=s;optBox.innerHTML='';
    $id('controls').querySelectorAll('.control.opt').forEach(c=>{const h=document.createElement('strong');h.textContent=c.querySelector('label').textContent;const r=document.createElement('div');r.className='buttons';
      c.querySelectorAll('.optrow button').forEach(o=>{const b=SL.tbtn(o.textContent,o.textContent,()=>{o.click();mark()});b.slSrc=o;r.append(b)});optBox.append(h,r)});
    const h=document.createElement('strong');h.textContent='Σχήμα';const r=document.createElement('div');r.className='buttons';document.querySelectorAll('#evbar button,#controls .xbtns button').forEach(o=>r.append(SL.tbtn(o.textContent,o.textContent,()=>{$id(o.id)?.click();mark()})));optBox.append(h,r)}
  const mark=()=>{btns.forEach(b=>b.classList.toggle('active',b.dataset.m===mode));optBox.querySelectorAll('button').forEach(b=>{const src=b.slSrc;b.classList.toggle('active',!!src&&src.isConnected&&src.classList.contains('active'))})};
  row.append(...btns);box.append(t,row,optBox);opts();mark();
  const prev=teacherRender;teacherRender=function(){prev();if(sig!==optSig()){sig='';opts()}mark()};
}
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: τα μεγέθη της τρέχουσας διάταξης (ίδια p και ίδιο update()) */
function buildParams(main){
  if(!main)return;
  const box=document.createElement('div');box.id='slTctl';box.className='sl-tctl';
  box.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body"></div>';
  main.append(box);
  const body=box.querySelector('.sl-tctl-body');
  box.querySelector('.sl-tctl-tog').onclick=e=>{box.classList.toggle('sl-min');e.currentTarget.textContent=box.classList.contains('sl-min')?'▸':'▾'};
  const name=k=>defOf(k)[0].replace(/\s*\(.*\)$/,''),unit=k=>(defOf(k)[0].match(/\(([^)]*)\)$/)||[,''])[1];
  let built='';
  function build(){
    const sig=mode+'|'+keys().map(k=>defOf(k)[0]).join(',');if(built===sig)return;built=sig;
    box.classList.toggle('hidden',!keys().length);
    body.innerHTML=
      keys().map(k=>'<div class="sl-tctl-row" data-k="'+k+'"><div class="sl-tctl-top"><span class="sl-tctl-n">'+name(k)+'</span><output></output><span class="sl-tctl-u">'+unit(k)+'</span></div>'+
      '<div class="sl-tctl-ctl"><button type="button" data-d="-1" aria-label="Μείωση">−</button><input type="range" min="'+defOf(k)[1]+'" max="'+defOf(k)[2]+'" step="'+defOf(k)[3]+'" aria-label="'+name(k)+'"><button type="button" data-d="1" aria-label="Αύξηση">+</button></div></div>').join('');
    body.querySelectorAll('.sl-tctl-row[data-k]').forEach(r=>{
      const k=r.dataset.k,rg=r.querySelector('input');
      const set=x=>{x=Math.max(defOf(k)[1],Math.min(defOf(k)[2],x));const inp=$id('in'+k);if(!inp)return;inp.value=+(+x).toFixed(4);inp.dispatchEvent(new Event('input',{bubbles:true}))};
      rg.addEventListener('input',()=>set(+rg.value));
      r.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const st=stepOf(k),cur=val(k);set(Math.round((cur+(+b.dataset.d)*st)/st)*st)});
    });
  }
  function refresh(){
    if(!teacherOpen)return;build();
    body.querySelectorAll('.sl-tctl-row[data-k]').forEach(r=>{const k=r.dataset.k,v=val(k);r.querySelector('output').textContent=$id('out'+k)?.textContent??fmt(v,dec(v));const inp=r.querySelector('input');inp.min=defOf(k)[1];inp.max=defOf(k)[2];inp.value=secret(k)?defOf(k)[1]:v});
  }
  const prev=teacherRender;teacherRender=function(){prev();refresh()};
}
/* Σύρσιμο μέσα στον πίνακα: με το εργαλείο «Μετακίνηση», πάνω σε στοιχείο που σύρεται */
function boardDrag(){
  const svg=$id('teacherScene'),g=$id('teacherDrawing');if(!svg||!g||typeof hitDrag!=='function')return;let pid=null;
  const pt=e=>{const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const r=q.matrixTransform(g.getScreenCTM().inverse());return [r.x,r.y]};
  svg.addEventListener('pointerdown',e=>{if(teacherTool!=='move'||pid!==null||e.button!==0)return;const [x,y]=pt(e),k=hitDrag(x,y);if(!k)return;
    drag=k;pid=e.pointerId;svg.setPointerCapture(e.pointerId);e.preventDefault();e.stopImmediatePropagation()},true);
  svg.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;e.preventDefault();e.stopImmediatePropagation();const [x,y]=pt(e);dragAt(x,y)},true);
  const end=e=>{if(e.pointerId!==pid)return;e.stopImmediatePropagation();pid=null;onUp();try{teacherRender()}catch(_){}};
  svg.addEventListener('pointerup',end,true);svg.addEventListener('pointercancel',end,true);
}
function teacherBuilt(panel,res){
  for(const id of ['teacherMetrics','teacherFormula'])if($id(id))res.append($id(id));
  buildSide();buildParams(panel.querySelector('.teacher-main'));boardDrag();
}

/* ==========================================================================
   Εξάσκηση: αποτελέσματα /20, ανάλυση ανά ενότητα, σύντομη αιτιολόγηση
   ========================================================================== */
function quizAdapter(){
  const META=window.SL_QUIZ_META,why=i=>(META&&META.why&&META.why[i])||'';
  // αιτιολόγηση και μέσα στην εξάσκηση, κάτω από τη σωστή απάντηση
  $id('options').addEventListener('click',()=>{if(!answered)return;const i=questions.indexOf(quiz[qi]),w=why(i),f=$id('feedback');if(w&&!f.dataset.slWhy){f.dataset.slWhy='1';f.textContent=(f.dataset.raw||f.textContent)+'. '+w}});
  const oShow=quizShow;quizShow=function(){delete $id('feedback').dataset.slWhy;return oShow()};
  let endCb=null;
  const next=$id('nextQ'),origNext=next.onclick;
  next.onclick=e=>{origNext&&origNext.call(next,e);if(qi>=quiz.length&&endCb)endCb()};
  SL.quizResults({
    key:'EMWavesLab',
    bankSize:()=>questions.length,
    card:document.querySelector('#quiz .quiz'),progress:$id('qp'),question:$id('question'),answers:$id('options'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[next,$id('restart'),$id('feedback'),$id('given')],
    index:()=>qi,current:()=>questions.indexOf(quiz[qi]),total:()=>quiz.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>why(questions.indexOf(quiz[qi])),
    start:pred=>{quizStart();if(pred){quiz=quiz.filter(q=>pred(questions.indexOf(q)));qi=0;score=0;quizShow()}},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>activities.map(a=>a[0]),
    goActivity:i=>{tab('experiment');$id('acts').value=i;activity();apply(2);document.getElementById('task')?.closest('.card')?.scrollIntoView({behavior:'smooth',block:'start'})}
  });
}

/* Δύο στήλες με δική τους ροή, για να μη μένει κενό κάτω από τη σκηνή όταν οι ρυθμίσεις είναι πολλές. Στο κινητό η σειρά μένει: σκηνή, ρυθμίσεις, διάγραμμα, δράσεις. */
function columns(){
  const top=document.querySelector('#experiment>.layout'),low=$id('lower');if(!top||!low||top===low)return;
  const [a,b]=top.children,[c,d]=low.children,L=document.createElement('div'),Rr=document.createElement('div');L.className=Rr.className='sl-col';
  [a,b,c,d].forEach((e,i)=>e.style.order=i);L.append(a,c);Rr.append(b,d);top.append(L,Rr);low.remove();
}

window.SL_LAB={
  scenes:['scene','graph'],
  tabs:'#tabs',
  rerender(){try{update()}catch(e){}},
  openTeacher(){tab('experiment');teacherOpenBoard()},
  teacherTheme(){try{teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){
    columns();styleActions();addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    buildSticky();quizAdapter();
  }
};
})();
