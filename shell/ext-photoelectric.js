/* ==========================================================================
   STEM LAB — προσαρμογέας QuantumLab 01 «Φωτοηλεκτρικό φαινόμενο» για το κοινό κέλυφος
   Μεταφορά του εγκεκριμένου εργαστηρίου στη ροή shell/ (23/12/2026): ίδιο περιεχόμενο
   και υπολογισμοί, νέο κέλυφος. Το εργαστήριο δεν είχε Teacher Mode: χρησιμοποιεί τον
   κοινό πίνακα (teacher-board.js), όπως τα MassSpecLab/ΒαρυτικόLab.
   Κείμενα δράσεων «Πρόβλεψε»: window.SL_ACTIONS (actions-photoelectric.json).
   ========================================================================== */
// το πλαίσιο αποτελεσμάτων δεν έχει id: του δίνεται εδώ, πριν φορτωθεί ο κοινός πίνακας
(function(){const m=document.querySelector('#lab .metrics');if(m&&!m.id)m.id='metrics'})();
window.SL_BOARD={source:'#scene',w:600,h:375,metrics:'metrics',formula:'equation',hide:'hide',
  hidden:()=>typeof hidden!=='undefined'&&hidden,reset:()=>document.getElementById('reset').click(),file:'QuantumLab-photoelectric'};
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof showActivity!=='function'||typeof showQ!=='function'||typeof update!=='function'||typeof activities==='undefined')return;

/* ---------- Δράσεις «Πρόβλεψε» (§3.1) ---------- */
function styleActions(){
  const A=window.SL_ACTIONS||[];
  if(A.length!==activities.length){console.warn('QuantumLab: '+A.length+' κείμενα δράσεων για '+activities.length+' δράσεις — μένουν τα αρχικά.');return}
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
const STEP={freq:.1,wave:5,work:.1,power:.5,voltage:.1};
function addSteps(){
  document.querySelectorAll('#lab .control').forEach(c=>{
    const inp=c.querySelector('input[type=range]');if(!inp||c.querySelector('.sl-steps'))return;
    const d=document.createElement('div');d.className='sl-steps';
    const name=(c.querySelector('label')?.childNodes[0]?.textContent||'').trim();
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+name);
      b.onclick=()=>{const st=STEP[inp.id]||+inp.step||.1,x=Math.round((+inp.value+dir*st)/st)*st;inp.value=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(6)));inp.dispatchEvent(new Event('input',{bubbles:true}))};return b};
    d.append(mk('−',-1),mk('+',1));
    const small=c.querySelector('.small');(small||inp).before(d);
  });
}

/* ---------- Κινητό: σταθερή σκηνή πάνω + κουμπιά ---------- */
function proxy(id,label){const b=document.createElement('button');b.type='button';b.dataset.for=id;b.textContent=label;b.onclick=()=>$id(id)?.click();return b}
function buildSticky(){
  const stage=$id('scene')?.closest('.stage');if(!stage)return;
  const home=document.createComment('sl-stage-home');stage.before(home);
  const sticky=document.createElement('div');sticky.className='sl-sticky';
  const bar=document.createElement('div');bar.className='sl-playbar';
  bar.append(proxy('pause','❚❚ Παύση'),proxy('reset','⟲ Αρχή'),proxy('hide','Απόκρυψη'));
  sticky.append(bar);
  const mq=matchMedia('(max-width:760px)');
  const place=()=>{if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);$id('lab').prepend(sticky)}}else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}};
  mq.addEventListener('change',place);place();
  const sync=()=>{const p=bar.querySelector('[data-for=pause]'),h=bar.querySelector('[data-for=hide]');
    p.textContent=/Έναρξη/.test($id('pause').textContent)?'▶ Έναρξη':'❚❚ Παύση';
    h.textContent=/Εμφάνιση/.test($id('hide').textContent)?'Εμφάνιση':'Απόκρυψη'};
  for(const id of ['pause','hide'])new MutationObserver(sync).observe($id(id),{childList:true,characterData:true,subtree:true});
  sync();
}

/* ==========================================================================
   Teacher Mode — κοινός πίνακας
   ========================================================================== */
function teacherToolbar(std){
  const pl=SL.tbtn('❚❚ Παύση','Παύση / έναρξη κίνησης',()=>$id('pause').click());pl.dataset.for='pause';
  const play=SL.group('sl-play',pl);
  const sync=()=>{pl.textContent=/Έναρξη/.test($id('pause').textContent)?'▶ Έναρξη':'❚❚ Παύση'};
  new MutationObserver(sync).observe($id('pause'),{childList:true,characterData:true,subtree:true});sync();
  const quick=SL.group('sl-modes',...[['below','Κάτω από f₀'],['threshold','Στο κατώφλι'],['zeroV','V = 0'],['stopV','Στην αποκοπή']].map(([id,l])=>SL.tbtn(l,l,()=>$id(id).click())));
  return [std.view,std.draw,std.colors,std.width,std.edit,play,quick,std.zoom,std.out,std.spacer,std.right];
}
/* Συρτάρι: μέταλλο καθόδου και ορατότητα φωτονίων/ηλεκτρονίων */
function buildSide(){
  const box=$id('teacherSideLab');if(!box)return;
  const t=document.createElement('strong');t.textContent='Κάθοδος';
  const sel=document.createElement('select');sel.innerHTML=$id('material').innerHTML;sel.setAttribute('aria-label','Μέταλλο καθόδου');
  sel.onchange=()=>{$id('material').value=sel.value;$id('material').onchange()};
  const tg=document.createElement('div');
  for(const [id,l] of [['showPhotons','Φωτόνια'],['showElectrons','Ηλεκτρόνια']]){const lb=document.createElement('label');const c=document.createElement('input');c.type='checkbox';
    c.onchange=()=>{$id(id).checked=c.checked;$id(id).dispatchEvent(new Event('change',{bubbles:true}))};lb.append(c,' '+l);tg.append(lb);
    box._sync=(box._sync||[]).concat(()=>{c.checked=$id(id).checked})}
  box.append(t,sel,tg);
  const prev=teacherRender;teacherRender=function(){prev();sel.value=$id('material').value;(box._sync||[]).forEach(f=>f())};
}
/* Κάρτα «Παράμετροι» μέσα στο πεδίο: f, φ, P, V (ίδια ρυθμιστικά, ίδιο update()) */
const ROWS=[['freq','f','× 10¹⁴ Hz'],['work','φ','eV'],['power','P','nW'],['voltage','V','V']];
function buildParams(main){
  if(!main||$id('slTctl'))return;
  const box=document.createElement('div');box.id='slTctl';box.className='sl-tctl';
  box.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body">'+
    ROWS.map(([id,n,u])=>{const s=$id(id);return '<div class="sl-tctl-row" data-id="'+id+'"><div class="sl-tctl-top"><span class="sl-tctl-n">'+n+'</span><output></output><span class="sl-tctl-u">'+u+'</span></div>'+
      '<div class="sl-tctl-ctl"><button type="button" data-d="-1" aria-label="Μείωση '+n+'">−</button><input type="range" min="'+s.min+'" max="'+s.max+'" step="'+STEP[id]+'" aria-label="'+n+'"><button type="button" data-d="1" aria-label="Αύξηση '+n+'">+</button></div></div>'}).join('')+'</div>';
  main.append(box);
  box.querySelector('.sl-tctl-tog').onclick=e=>{box.classList.toggle('sl-min');e.currentTarget.textContent=box.classList.contains('sl-min')?'▸':'▾'};
  const val=id=>id==='freq'?state.f:id==='voltage'?state.V:+$id(id).value;
  const setVal=(id,x)=>{const s=$id(id),st=STEP[id];x=Math.max(+s.min,Math.min(+s.max,Math.round(x/st)*st));s.value=+x.toFixed(4);s.dispatchEvent(new Event('input',{bubbles:true}))};
  box.querySelectorAll('.sl-tctl-row').forEach(r=>{const id=r.dataset.id,rg=r.querySelector('input');
    rg.addEventListener('input',()=>setVal(id,+rg.value));
    r.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>setVal(id,val(id)+(+b.dataset.d)*STEP[id]))});
  let last='';
  function refresh(){
    if(!teacherOpen)return;
    const sig=ROWS.map(([id])=>val(id)).join('|');if(sig===last)return;last=sig;
    box.querySelectorAll('.sl-tctl-row').forEach(r=>{const id=r.dataset.id,v=val(id);
      r.querySelector('output').textContent=Number(v).toLocaleString('el-GR',{maximumFractionDigits:2});r.querySelector('input').value=v});
  }
  const prev=teacherRender;teacherRender=function(){prev();refresh()};
}
/* Αποτελέσματα στον πίνακα με τις μονάδες τους (ο κοινός πίνακας κρατά μόνο όνομα και τιμή) */
function metricsWithUnits(){
  const prev=teacherRender;
  teacherRender=function(){prev();if(hidden)return;
    $id('teacherMetrics').innerHTML=[...$id('metrics').children].map(el=>{const sp=el.querySelectorAll('span'),b=el.querySelector('strong');
      return b?'<div>'+(sp[0]?.innerHTML||'')+'<strong>'+b.innerHTML+(sp[1]?' '+sp[1].innerHTML:'')+'</strong></div>':''}).join('')};
}
function teacherBuilt(panel,res){
  for(const id of ['teacherMetrics','teacherFormula'])if($id(id))res.append($id(id));
  metricsWithUnits();buildSide();buildParams(panel.querySelector('.teacher-main'));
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
    key:'QuantumLab01-photoelectric',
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
  openTeacher(){const lab=$id('labTab');if(lab&&!lab.classList.contains('active'))lab.click();teacherOpenBoard()},
  teacherTheme(){try{teacherRender()}catch(e){}},
  teacherToolbar,teacherBuilt,
  init(){styleActions();addSteps();buildSticky();quiz()}
};
})();
