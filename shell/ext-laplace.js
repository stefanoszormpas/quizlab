/* ==========================================================================
   STEM LAB — επέκταση LaplaceLab «Δύναμη Laplace» για το κοινό κέλυφος
   Δεν αλλάζει φυσική ή υπολογισμούς: αγκιστρώνεται στις συναρτήσεις του εργαστηρίου
   (render, controls, choose, apply, quizStart, quizRender, teacherBuild, teacherRender, makePNG …).
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof render!=='function'||typeof choose!=='function'||typeof quizRender!=='function'||typeof data==='undefined')return;

/* ---------- Δράσεις «Πρόβλεψε» (§3.1) ----------
   Τα κείμενα (window.SL_ACTIONS, από actions-laplace.json) αντικαθιστούν τίτλο, ερώτηση και ερμηνεία.
   Οι ρυθμίσεις των κουμπιών «1. Αρχικές ρυθμίσεις» / «2. Δοκίμασε τη μεταβολή» μένουν ίδιες. */
/* Το σωληνοειδές μεταφέρθηκε στο AmpereLab (18/12/2026): οι δράσεις και οι ερωτήσεις του έχουν βγει από τα data/studyData
   (διόρθωση στο build.py)· εδώ βγαίνουν και από τα κείμενα δράσεων και από τον χαρακτηρισμό της εξάσκησης. */
const DROP=window.SL_DROPPED;
if(DROP){const M=window.SL_QUIZ_META;
  if(Array.isArray(window.SL_ACTIONS)&&window.SL_ACTIONS.length===data.length+DROP.acts.length)window.SL_ACTIONS=window.SL_ACTIONS.filter((t,i)=>!DROP.acts.includes(i));
  if(M&&Array.isArray(M.tags)){M.tags=M.tags.filter((t,i)=>!DROP.qs.includes(i));if(M.why)M.why=M.why.filter((t,i)=>!DROP.qs.includes(i));M.cats=M.cats.filter(c=>M.tags.some(t=>t[0]===c.id))}}
function styleActions(){
  const T=window.SL_ACTIONS;
  if(Array.isArray(T)&&T.length===data.length){
    T.forEach((t,i)=>{data[i][0]=t.title;data[i][4]=t.prompt;data[i][5]=t.answer});
    const sel=$id('act');sel.replaceChildren(...data.map((a,i)=>new Option((i+1)+'. '+a[0],i)));
  }else console.warn('LaplaceLab: τα κείμενα δράσεων δεν ταιριάζουν με τις δράσεις — κρατήθηκαν τα αρχικά.');
  const o=choose;
  choose=function(i){o(i);const a=data[act];const el=$id('task'),lines=String(a[4]).split('\n');const q=lines.length>1?lines.pop():'';
    el.textContent=lines.join('\n');if(q){const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b)}
    $id('explain').textContent=a[5]};
  choose(typeof act==='number'?act:0);
}

/* ---------- Χειριστήρια: −/+ με λογικό βήμα ανά μέγεθος ---------- */
const STEP={I:.5,I2:.5,I3:.5,B:.5,L:.5,d:.5,m:.1,p:10,angle:15,az:15,n:1,n2:1};
function stepper(inp,k,cls){
  const d=document.createElement('div');d.className=cls||'sl-steps';
  const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+k);
    b.onclick=()=>{const st=STEP[k]||.1;let x=Math.round((+inp.value+dir*st)/st)*st;x=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(4)));inp.value=x;inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
  d.append(mk('−',-1),mk('+',1));return d;
}
function addSteps(){
  const box=$id('controls');if(!box)return;
  box.querySelectorAll('.control').forEach(c=>{
    if(c.querySelector('.sl-steps'))return;
    const inp=c.querySelector('input[type=range]');if(!inp)return;
    c.append(stepper(inp,inp.id.replace(/^r/,'')));
  });
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + κουμπιά δράσης ---------- */
function proxy(id,label){const b=document.createElement('button');b.type='button';b.dataset.for=id;b.textContent=label;b.onclick=()=>$id(id)?.click();return b}
function buildSticky(){
  const stage=$id('stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  bar.append(proxy('setup','1. Αρχικές'),proxy('change','2. Μεταβολή'),proxy('hideResults','Απόκρυψη'));
  sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('lab').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
  const sync=()=>{const h=bar.querySelector('[data-for=hideResults]');if(h)h.textContent=hideResults?'Εμφάνιση':'Απόκρυψη'};
  new MutationObserver(sync).observe($id('hideResults'),{childList:true,characterData:true,subtree:true});sync();
}

/* ---------- PNG μαθητή: η εξαγωγή του εργαστηρίου ξεκινά από τα αρχικά χρώματα ---------- */
function wrapPNG(){
  if(typeof makePNG!=='function')return;
  const o=makePNG;
  makePNG=function(){const sc=$id('scene');SL.unmap(sc);try{return o.apply(this,arguments)}finally{if(SL.isLight())SL.remap(sc)}};
}

/* ==========================================================================
   Teacher Mode
   ========================================================================== */
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: τα μεγέθη της τρέχουσας διάταξης,
   περνούν από το ίδιο v και το ίδιο render() του εργαστηρίου. */
function buildParams(main){
  if(!main)return;
  const box=document.createElement('div');box.id='slTctl';box.className='sl-tctl';
  box.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body"></div>';
  main.append(box);
  const body=box.querySelector('.sl-tctl-body');
  box.querySelector('.sl-tctl-tog').onclick=e=>{box.classList.toggle('sl-min');e.currentTarget.textContent=box.classList.contains('sl-min')?'▸':'▾'};
  const short={I:'I',I2:'I₂',I3:'I₃',B:'B',L:'ℓ',p:'ℓ εντός',angle:'φ',az:'αζιμούθιο',d:'d',m:'m',n:'n',n2:'n₂'};
  let built='';
  function build(){
    if(built===mode)return;built=mode;
    body.innerHTML=keys[mode].map(k=>'<div class="sl-tctl-row" data-k="'+k+'"><div class="sl-tctl-top"><span class="sl-tctl-n">'+short[k]+'</span><output></output><span class="sl-tctl-u">'+specs[k][1]+'</span></div>'+
      '<div class="sl-tctl-ctl"><button type="button" data-d="-1" aria-label="Μείωση '+short[k]+'">−</button><input type="range" min="'+specs[k][2]+'" max="'+specs[k][3]+'" step="0.1" aria-label="'+short[k]+'"><button type="button" data-d="1" aria-label="Αύξηση '+short[k]+'">+</button></div>'+
      (k==='angle'?'<div class="sl-tctl-q"><button type="button" data-v="0">0°</button><button type="button" data-v="30">30°</button><button type="button" data-v="90">90°</button><button type="button" data-v="180">180°</button></div>':'')+'</div>').join('');
    body.querySelectorAll('.sl-tctl-row').forEach(r=>{
      const k=r.dataset.k,rg=r.querySelector('input');
      const set=x=>{x=Math.max(specs[k][2],Math.min(specs[k][3],x));v[k]=+(+x).toFixed(4);render()};
      rg.addEventListener('input',()=>set(+rg.value));
      r.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const st=STEP[k]||.1;set(Math.round((v[k]+(+b.dataset.d)*st)/st)*st)});
      r.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>set(+b.dataset.v));
    });
  }
  function refresh(){
    if(!teacherOpen)return;build();
    body.querySelectorAll('.sl-tctl-row').forEach(r=>{const k=r.dataset.k;r.querySelector('output').textContent=Number(v[k]).toLocaleString('el-GR',{maximumFractionDigits:1});r.querySelector('input').value=v[k]});
  }
  const prev=teacherRender;teacherRender=function(){prev();refresh()};
}
function teacherBuilt(panel,res){
  const m=$id('teacherMetrics'),f=$id('teacherFormula');if(m)res.append(m);if(f)res.append(f);
  buildParams(panel.querySelector('.teacher-main'));
}

/* ==========================================================================
   Εξάσκηση: αποτελέσματα /20 και ανάλυση ανά ενότητα (SL.quizResults)
   ========================================================================== */
function quiz(){
  let endCb=null;
  const next=$id('nextQ'),origNext=next.onclick;
  next.onclick=e=>{origNext&&origNext.call(next,e);if(qi>=questions.length&&endCb)endCb()};
  SL.quizResults({
    key:'LaplaceLab',
    bankSize:()=>studyData.length,
    card:$id('quiz'),progress:$id('progress'),question:$id('question'),answers:$id('answers'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[next,$id('restart'),$id('feedback')],
    index:()=>qi,current:()=>studyData.indexOf(questions[qi]),total:()=>questions.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>{const q=questions[qi];return q?(typeof richMath==='function'?richMath(q[5]):q[5]):''},
    start:pred=>{quizStart();if(pred){questions=questions.filter(q=>pred(studyData.indexOf(q)));qi=score=0;quizRender()}},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>data.map(a=>a[0]),
    goActivity:i=>{tab('lab');choose(i);apply(false);document.querySelector('.activity')?.scrollIntoView({behavior:'smooth',block:'start'})}
  });
}

window.SL_LAB={
  scenes:['scene','graph'],
  tabs:'main>header .tabs',
  rerender(){try{render()}catch(e){}},
  openTeacher(){tab('lab');$id('teacher').click()},
  teacherTheme(){try{if(teacherOpen)teacherRender()}catch(e){}},
  teacherBuilt,
  init(){
    styleActions();addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    buildSticky();wrapPNG();quiz();
  }
};
})();
