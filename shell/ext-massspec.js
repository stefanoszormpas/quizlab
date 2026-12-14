/* ==========================================================================
   STEM LAB — επέκταση MassSpecLab «Φασματογράφος μάζας» για το κοινό κέλυφος
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις συναρτήσεις του εργαστηρίου
   (setMode, update, activity, apply, quizStart, quizShow, tab …).
   Teacher Mode: ο κοινός πίνακας πλήρους οθόνης (teacher-board.js), όπως στα LorentzLab/LaplaceLab·
   η παλιά λειτουργία διδασκαλίας μέσα στη σελίδα δεν χρησιμοποιείται πια.
   ========================================================================== */
/* Ρυθμίσεις του κοινού πίνακα (διαβάζονται από το teacher-board.js, που φορτώνεται αμέσως μετά) */
window.SL_BOARD={source:'#drawing',w:760,h:520,metrics:'metrics',formula:'formula',hide:'hide',
  hidden:()=>typeof hide!=='undefined'&&hide,reset:()=>setMode(mode),file:'MassSpecLab'};
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof setMode!=='function'||typeof activity!=='function'||typeof quizShow!=='function'||typeof activities==='undefined')return;

/* ---------- Δράσεις «Πρόβλεψε» (§3.1) ---------- */
const T=Array.isArray(window.SL_ACTIONS)&&window.SL_ACTIONS.length===activities.length?window.SL_ACTIONS:null;
function styleActions(){
  if(!T){console.warn('MassSpecLab: τα κείμενα δράσεων δεν ταιριάζουν — κρατήθηκαν τα αρχικά.');return}
  T.forEach((t,i)=>{const a=activities[i];a[0]=t.title;a[4]=t.answer;if(t.from!==undefined)a[2]=t.from;if(t.to!==undefined)a[3]=t.to});
  $id('acts').innerHTML=activities.map((a,i)=>`<option value="${i}">${i+1}. ${a[0].replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</option>`).join('');
  const oAct=activity;
  activity=function(){oAct();const i=+$id('acts').value,t=T[i];const el=$id('task'),lines=t.prompt.split('\n'),q=lines.length>1?lines.pop():'';
    el.textContent=lines.join('\n');if(q){const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b)}};
  // δράσεις με δύο ιόντα: ο φασματογράφος δείχνει και τις δύο μάζες
  const oApply=apply;
  apply=function(which){const i=+$id('acts').value;twoMasses=!!T[i].two;return oApply(which)};
  $id('acts').onchange=activity;
  activity();
}

/* ---------- Χειριστήρια: −/+ ---------- */
const STEP={m:.5,m2:.5,q:.5,v:.5,E:1,B:.5,C:.5,V:5};
function addSteps(){
  const box=$id('controls');if(!box)return;
  box.querySelectorAll('.control').forEach(c=>{
    if(c.querySelector('.sl-steps'))return;
    const inp=c.querySelector('input[type=range]');if(!inp)return;
    const k=inp.id.replace(/^in/,'');
    const d=document.createElement('div');d.className='sl-steps';
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+k);
      b.onclick=()=>{const st=STEP[k]||.1;let x=Math.round((+inp.value+dir*st)/st)*st;x=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(4)));inp.value=x;inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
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
  const sync=()=>{const pl=bar.querySelector('[data-for=play]'),h=bar.querySelector('[data-for=hide]');
    const t=$id('play').textContent.trim();pl.textContent=(/Παύση/.test(t)?'❚❚ ':'▶ ')+t;
    h.textContent=/Εμφάνιση/.test($id('hide').textContent)?'Εμφάνιση':'Απόκρυψη'};
  for(const id of ['play','hide'])new MutationObserver(sync).observe($id(id),{childList:true,characterData:true,subtree:true});
  sync();
}

/* ==========================================================================
   Teacher Mode — κοινός πίνακας
   ========================================================================== */
const STEP_T=STEP;
function teacherToolbar(std){
  const prx=(id,label,aria)=>{const b=SL.tbtn(label,aria,()=>$id(id).click());b.dataset.for=id;return b};
  const play=SL.group('sl-play',prx('play','▶ Έναρξη','Έναρξη κίνησης'),prx('reset','⟲ Αρχή','Επαναφορά πειράματος'));
  const sync=()=>{const t=$id('play').textContent.trim(),b=play.querySelector('[data-for=play]');b.textContent=(/Παύση/.test(t)?'❚❚ ':'▶ ')+t};
  new MutationObserver(sync).observe($id('play'),{childList:true,characterData:true,subtree:true});sync();
  return [std.view,std.draw,std.colors,std.width,std.edit,play,std.zoom,std.out,std.spacer,std.right];
}
/* Συρτάρι: διάταξη πειράματος (επιλογέας / φασματογράφος / επιταχυντής) */
function buildSide(){
  const box=$id('teacherSideLab');if(!box)return;
  const t=document.createElement('strong');t.textContent='Πειραματική διάταξη';
  const row=document.createElement('div');row.className='buttons';
  const btns=[...document.querySelectorAll('.modebar [data-mode]')].map(o=>{const b=SL.tbtn(o.textContent,o.textContent,()=>{o.click();mark()});b.dataset.m=o.dataset.mode;return b});
  const mark=()=>btns.forEach(b=>b.classList.toggle('active',b.dataset.m===mode));
  row.append(...btns);box.append(t,row);mark();
  const prev=teacherRender;teacherRender=function(){prev();mark()};
}
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: τα μεγέθη της τρέχουσας διάταξης (ίδια p και ίδιο update()) */
function buildParams(main){
  if(!main)return;
  const box=document.createElement('div');box.id='slTctl';box.className='sl-tctl';
  box.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body"></div>';
  main.append(box);
  const body=box.querySelector('.sl-tctl-body');
  box.querySelector('.sl-tctl-tog').onclick=e=>{box.classList.toggle('sl-min');e.currentTarget.textContent=box.classList.contains('sl-min')?'▸':'▾'};
  const name=k=>defs[k][0].replace(/\s*\(.*\)$/,''),unit=k=>(defs[k][0].match(/\(([^)]*)\)$/)||[,''])[1];
  let built='';
  function build(){
    const sig=mode+'|'+keys().join(',');if(built===sig)return;built=sig;
    body.innerHTML=(mode==='m'?'<div class="sl-tctl-row"><div class="sl-tctl-q"><button type="button" data-two="0">Μία μάζα</button><button type="button" data-two="1">Δύο μάζες</button></div></div>':'')+
      keys().map(k=>'<div class="sl-tctl-row" data-k="'+k+'"><div class="sl-tctl-top"><span class="sl-tctl-n">'+name(k)+'</span><output></output><span class="sl-tctl-u">'+unit(k)+'</span></div>'+
      '<div class="sl-tctl-ctl"><button type="button" data-d="-1" aria-label="Μείωση">−</button><input type="range" min="'+defs[k][1]+'" max="'+defs[k][2]+'" step="0.1" aria-label="'+name(k)+'"><button type="button" data-d="1" aria-label="Αύξηση">+</button></div></div>').join('');
    body.querySelectorAll('[data-two]').forEach(b=>b.onclick=()=>{const c=$id('massCount');if(c){c.value=b.dataset.two==='1'?'2':'1';c.onchange()}});
    body.querySelectorAll('.sl-tctl-row[data-k]').forEach(r=>{
      const k=r.dataset.k,rg=r.querySelector('input');
      const set=x=>{x=Math.max(defs[k][1],Math.min(defs[k][2],x));const inp=$id('in'+k);if(!inp)return;inp.value=+(+x).toFixed(4);inp.dispatchEvent(new Event('input',{bubbles:true}))};
      rg.addEventListener('input',()=>set(+rg.value));
      r.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const st=STEP_T[k]||.1;set(Math.round((p[k]+(+b.dataset.d)*st)/st)*st)});
    });
  }
  function refresh(){
    if(!teacherOpen)return;build();
    body.querySelectorAll('[data-two]').forEach(b=>b.classList.toggle('active',(b.dataset.two==='1')===twoMasses));
    body.querySelectorAll('.sl-tctl-row[data-k]').forEach(r=>{const k=r.dataset.k;r.querySelector('output').textContent=Number(p[k]).toLocaleString('el-GR',{maximumFractionDigits:1});r.querySelector('input').value=p[k]});
  }
  const prev=teacherRender;teacherRender=function(){prev();refresh()};
}
function teacherBuilt(panel,res){
  for(const id of ['teacherMetrics','teacherFormula'])if($id(id))res.append($id(id));
  buildSide();buildParams(panel.querySelector('.teacher-main'));
}

/* ==========================================================================
   Εξάσκηση: αποτελέσματα /20, ανάλυση ανά ενότητα, σύντομη αιτιολόγηση
   ========================================================================== */
function quizAdapter(){
  const META=window.SL_QUIZ_META,why=i=>(META&&META.why&&META.why[i])||'';
  // αιτιολόγηση και μέσα στην εξάσκηση, κάτω από τη σωστή απάντηση
  $id('options').addEventListener('click',()=>{if(!answered)return;const i=questions.indexOf(quiz[qi]),w=why(i),f=$id('feedback');if(w&&!f.dataset.slWhy){f.dataset.slWhy='1';f.textContent=f.textContent+' — '+w}});
  const oShow=quizShow;quizShow=function(){delete $id('feedback').dataset.slWhy;return oShow()};
  let endCb=null;
  const next=$id('nextQ'),origNext=next.onclick;
  next.onclick=e=>{origNext&&origNext.call(next,e);if(qi>=quiz.length&&endCb)endCb()};
  SL.quizResults({
    key:'MassSpecLab',
    bankSize:()=>questions.length,
    card:document.querySelector('#quiz .quiz'),progress:$id('qp'),question:$id('question'),answers:$id('options'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[next,$id('restart'),$id('feedback')],
    index:()=>qi,current:()=>questions.indexOf(quiz[qi]),total:()=>quiz.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>why(questions.indexOf(quiz[qi])),
    start:pred=>{quizStart();if(pred){quiz=quiz.filter(q=>pred(questions.indexOf(q)));qi=0;score=0;quizShow()}},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>activities.map(a=>a[0]),
    goActivity:i=>{tab('experiment');$id('acts').value=i;activity();apply(2);document.getElementById('task')?.closest('.card')?.scrollIntoView({behavior:'smooth',block:'start'})}
  });
}

window.SL_LAB={
  scenes:['scene','graph'],
  tabs:'#tabs',
  rerender(){try{update()}catch(e){}},
  openTeacher(){tab('experiment');teacherOpenBoard()},
  teacherTheme(){try{teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){
    styleActions();addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    buildSticky();quizAdapter();
  }
};
})();
