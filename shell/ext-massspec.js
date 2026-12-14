/* ==========================================================================
   STEM LAB — επέκταση MassSpecLab «Φασματογράφος μάζας» για το κοινό κέλυφος
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις συναρτήσεις του εργαστηρίου
   (setMode, update, activity, apply, quizStart, quizShow, tab …).
   Το Teacher Mode του εργαστηρίου είναι η δική του λειτουργία διδασκαλίας μέσα στη σελίδα
   (πένα, γόμα, PNG, πλήρης οθόνη)· το κέλυφος το ανοίγει από τη μπάρα.
   ========================================================================== */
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
  const place=()=>{if(mq.matches&&!document.body.classList.contains('teacher')){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('experiment').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
  new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']});
  const sync=()=>{const pl=bar.querySelector('[data-for=play]'),h=bar.querySelector('[data-for=hide]');
    const t=$id('play').textContent.trim();pl.textContent=(/Παύση/.test(t)?'❚❚ ':'▶ ')+t;
    h.textContent=/Εμφάνιση/.test($id('hide').textContent)?'Εμφάνιση':'Απόκρυψη'};
  for(const id of ['play','hide'])new MutationObserver(sync).observe($id(id),{childList:true,characterData:true,subtree:true});
  sync();
}

/* ---------- Teacher Mode (λειτουργία διδασκαλίας του εργαστηρίου) ---------- */
function teacherSync(){
  const b=$id('slTeach');if(!b)return;
  const on=document.body.classList.contains('teacher');
  b.textContent=on?'✕ Κλείσιμο Teacher':'Teacher Mode';b.classList.toggle('active',on);
}
function inkForTheme(){
  // λευκό μελάνι στο σκούρο, μαύρο στο λευκό (όπως το κουμπί «Λευκό φόντο» του εργαστηρίου)
  const light=SL.isLight(),from=light?'#ffffff':'#111111',to=light?'#111111':'#ffffff',c=$id('inkcolor');
  if(c&&c.value===from){c.value=to;try{updateCursor()}catch(e){}}
  try{let ch=false;for(const s of strokes)if(s.color===from){s.color=to;ch=true}if(ch)inkDraw()}catch(e){}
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
  rerender(){inkForTheme();try{update()}catch(e){}},
  openTeacher(){$id('teacher').click()},
  init(){
    styleActions();addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    buildSticky();quizAdapter();
    new MutationObserver(teacherSync).observe(document.body,{attributes:true,attributeFilter:['class']});teacherSync();
  }
};
})();
