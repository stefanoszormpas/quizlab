/* ==========================================================================
   STEM LAB — προσαρμογέας ElectroMagLab 01 «Ο νόμος Biot–Savart» για το κοινό κέλυφος
   Μεταφορά του εγκεκριμένου εργαστηρίου στη ροή shell/ (23/12/2026): ίδιο περιεχόμενο
   και υπολογισμοί, νέο κέλυφος. Αγκιστρώνεται στις συναρτήσεις του εργαστηρίου
   (setMode, showActivity, start, showQ, teacherRender, teacherThemePlot …).
   Πρότυπο: ext-lorentz.js (ίδια οικογένεια εργαστηρίων).
   Κείμενα δράσεων «Πρόβλεψε»: window.SL_ACTIONS (actions-biot-savart.json).
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof setMode!=='function'||typeof showActivity!=='function'||typeof showQ!=='function'||typeof activities==='undefined')return;

/* ---------- Δράσεις «Πρόβλεψε» (§3.1) ---------- */
function styleActions(){
  const A=window.SL_ACTIONS||[];
  if(A.length!==activities.length){console.warn('ElectroMagLab: '+A.length+' κείμενα δράσεων για '+activities.length+' δράσεις — μένουν τα αρχικά.');return}
  activities.forEach((a,i)=>{a[0]=A[i].title});
  const sel=$id('actSelect');if(sel)[...sel.options].forEach((o,i)=>{o.textContent=(i+1)+'. '+A[i].title});
  const o=showActivity;
  showActivity=function(i){o(i);const t=A[i],el=$id('actTask');if(!t||!el)return;
    const lines=t.prompt.split('\n'),q=lines.pop();
    el.textContent=lines.join('\n');
    const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b);
    $id('actExplanation').textContent=t.answer};
  showActivity(typeof actIndex==='number'?actIndex:0);
}

/* ---------- Χειριστήρια: −/+ ---------- */
const STEP={I:.5,I2:.5,l:.1,r:.5,a:5,p:5};
const SYM=k=>({I:mode==='t'?'I₁':'I',I2:'I₂',l:'Δℓ',r:mode==='a'?'R':'r',a:'α',p:'φ'}[k]||k);
function addSteps(){
  $id('controls')?.querySelectorAll('.control').forEach((c,i)=>{
    const inp=c.querySelector('input[type=range]');if(!inp||c.querySelector('.sl-steps'))return;
    const d=document.createElement('div');d.className='sl-steps';
    const name=(c.querySelector('label')?.childNodes[0]?.textContent||'').trim();
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+name);
      b.onclick=()=>{const k=defs[mode][i]?.[0],st=STEP[k]||+inp.step||.1,x=Math.round((+inp.value+dir*st)/st)*st;inp.value=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(6)));inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
    d.append(mk('−',-1),mk('+',1));c.append(d);
  });
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + κουμπιά ---------- */
function proxy(id,label){const b=document.createElement('button');b.type='button';b.dataset.for=id;b.textContent=label;b.onclick=()=>$id(id)?.click();return b}
function buildSticky(){
  const stage=$id('scene')?.closest('.stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  bar.append(proxy('reverse','⇄ −I'),proxy('reset','⟲ Αρχή'),proxy('hide','Απόκρυψη'));
  sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('lab').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
  const sync=()=>{const h=bar.querySelector('[data-for=hide]');h.textContent=/Εμφάνιση/.test($id('hide').textContent)?'Εμφάνιση':'Απόκρυψη'};
  new MutationObserver(sync).observe($id('hide'),{childList:true,characterData:true,subtree:true});sync();
}

/* ==========================================================================
   Teacher Mode
   ========================================================================== */
const MODES=[['teacherE','e','Τμήμα'],['teacherA','a','Τόξο'],['teacherT','t','Επαλληλία']];
let modeGrp=null;
function markModes(){modeGrp?.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.m===mode))}
function teacherToolbar(std){
  modeGrp=SL.group('sl-modes',...MODES.map(([id,m,l])=>{const b=SL.tbtn(l,'Διάταξη: '+l,()=>{$id(id)?.click();setTimeout(()=>{markModes();try{teacherRender()}catch(e){}},0)});b.dataset.m=m;return b}));
  const act=SL.group('sl-play',proxy('teacherReverse','⇄ I'),proxy('teacherPerp','90°'),proxy('teacherParallel','0°'));
  markModes();
  return [std.view,std.draw,std.colors,std.width,std.edit,modeGrp,act,std.zoom,std.out,std.spacer,std.right];
}
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: τα μεγέθη της τρέχουσας διάταξης (ίδια c0…c3 και ίδιο update()) */
function buildParams(main){
  if(!main||$id('slTctl'))return;
  const box=document.createElement('div');box.id='slTctl';box.className='sl-tctl';
  box.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body"></div>';
  main.append(box);
  const body=box.querySelector('.sl-tctl-body');
  box.querySelector('.sl-tctl-tog').onclick=e=>{box.classList.toggle('sl-min');e.currentTarget.textContent=box.classList.contains('sl-min')?'▸':'▾'};
  let built='';
  const setVal=(i,x)=>{const d=defs[mode][i],st=STEP[d[0]]||.1,inp=$id('c'+i);if(!inp)return;x=Math.max(d[3],Math.min(d[4],Math.round(x/st)*st));inp.value=+x.toFixed(4);inp.oninput&&inp.oninput()};
  function build(){
    if(built===mode)return;built=mode;
    body.innerHTML=defs[mode].map((d,i)=>'<div class="sl-tctl-row" data-i="'+i+'"><div class="sl-tctl-top"><span class="sl-tctl-n">'+d[1]+'</span><output></output><span class="sl-tctl-u">'+d[2]+'</span></div>'+
      '<div class="sl-tctl-ctl"><button type="button" data-d="-1" aria-label="Μείωση">−</button><input type="range" min="'+d[3]+'" max="'+d[4]+'" step="'+(STEP[d[0]]||.1)+'" aria-label="'+d[1]+'"><button type="button" data-d="1" aria-label="Αύξηση">+</button></div></div>').join('');
    body.querySelectorAll('.sl-tctl-row').forEach(r=>{const i=+r.dataset.i,rg=r.querySelector('input');
      rg.addEventListener('input',()=>setVal(i,+rg.value));
      r.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const st=STEP[defs[mode][i][0]]||.1;setVal(i,vals[i]+(+b.dataset.d)*st)})});
  }
  function refresh(){
    if(!teacherOpen)return;build();markModes();
    body.querySelectorAll('.sl-tctl-row').forEach(r=>{const i=+r.dataset.i;r.querySelector('output').textContent=Number(vals[i]).toLocaleString('el-GR',{maximumFractionDigits:1});r.querySelector('input').value=vals[i]});
  }
  const prev=teacherRender;teacherRender=function(){prev();refresh()};
}
function teacherBuilt(panel,res){
  for(const id of ['teacherMetrics','teacherFormula'])if($id(id))res.append($id(id));
  // σχήμα του πίνακα στο τρέχον θέμα: η κοινή παλέτα αντί για τη δική του λευκή εκδοχή
  teacherThemePlot=function(){$id('teacherBg')?.setAttribute('fill',SL.isLight()?'#ffffff':'#0b1628');SL.remap($id('teacherDrawing'))};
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
  SL.quizResults({
    key:'ElectroMagLab01-biot-savart',
    bankSize:()=>bank.length,
    card:document.querySelector('#quiz .quiz'),progress:$id('progress'),question:$id('question'),answers:$id('answers'),feedback:$id('feedback'),
    restartBtn:$id('restart'),hideOnDone:[next,$id('restart'),$id('feedback')],
    index:()=>index,current:()=>bank.indexOf(order[index]),total:()=>order.length,
    isCorrect:a=>a.classList.contains('correct'),
    why:()=>$id('feedback').innerHTML.replace(/^(Σωστά!|Όχι ακριβώς\.)\s*/,''),
    start:pred=>{origStart();if(pred){order=order.filter(q=>pred(bank.indexOf(q)));index=0;score=0;showQ()}},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>activities.map(a=>a[0]),
    goActivity:i=>{$id('labTab').click();showActivity(i);$id('actSetup').click();document.querySelector('.activity')?.scrollIntoView({behavior:'smooth',block:'start'})}
  });
}

window.SL_LAB={
  scenes:['scene','graph'],
  tabs:'.header-right .tabs',
  rerender(){try{update()}catch(e){}try{if(teacherOpen)teacherRender()}catch(e){}},
  openTeacher(){const lab=$id('labTab');if(lab&&!lab.classList.contains('active'))lab.click();$id('teacherOpen').click()},
  teacherTheme(){try{if(teacherOpen)teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){
    styleActions();addSteps();
    new MutationObserver(addSteps).observe($id('controls'),{childList:true});
    buildSticky();quiz();
  }
};
})();
