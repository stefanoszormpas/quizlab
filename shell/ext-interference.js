/* ==========================================================================
   STEM LAB — επέκταση WaveLab 02 «Συμβολή κυμάτων» για το κοινό κέλυφος
   Δεν αλλάζει φυσική ή υπολογισμούς. «Αγκιστρώνεται» στις υπάρχουσες συναρτήσεις
   του εργαστηρίου (render, sumRender, axisRender, teacherBuild, mountScene,
   quizRender, teacherPNG) και ξαναχρησιμοποιεί τα δικά του χειριστήρια.
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
if(typeof render!=='function'||typeof teacherBuild!=='function'||typeof quizRender!=='function')return;

const MODES={water:'Επιφάνεια υγρού',axis:'Ευθεία πηγών'};   // η «Επαλληλία» αφαιρέθηκε
/* σύντομες ετικέτες προβολών για τη λεπτή εργαλειοθήκη */
const VIEW_SHORT={scene:'Κάτοψη',graph:'y–t',sumGraph:'y–t',sumVectors:'Διανύσματα',ampGraph:'A′–Δr',axisScene:'Ευθεία',axisGraph:'A′–x'};
/* Κουμπιά κίνησης ανά διάταξη: [id πρωτοτύπου, ετικέτα (null = ίδια με το πρωτότυπο)] */
const PLAY={
  water:[['play',null],['zero','t = 0'],['first','1η άφιξη'],['second','2η άφιξη'],['quarter','+ T/4']],
  sum:[['sumPlay',null],['sumZero','t = 0'],['sumQuarter','+ T/4']],
  axis:[['axisCenter','Μέσο'],['axisOutside','Εκτός πηγών']]
};
const HIDE={water:'hide',sum:'sumHide',axis:'axisHide'};
const RESULTS={water:['metrics','status'],sum:['sumMetrics','sumStatus'],axis:['axisMetrics','axisStatus']};
/* Κάρτα παραμέτρων στο πεδίο: [id ρυθμιστικού, σύμβολο] — οι αλλαγές περνούν από τα ίδια χειριστήρια */
const PARAMS={
  water:[['f','f'],['u','υ'],['d','d'],['A','A']],
  sum:[['sA','A'],['sf','f'],['sp','Δr']],
  axis:[['axd','d'],['axl','λ'],['axx','x'],['axA','A']]
};
const DIST=[['r1','r₁'],['r2','r₂']];
const QUICK={
  water:[['equal','Μεσοκάθετος'],['construct','Ενίσχυση'],['destruct','Απόσβεση']],
  sum:[['[data-phase="0"]','Δr = 0'],['[data-phase="0.5"]','λ/2'],['[data-phase="1"]','λ'],['[data-phase="1.5"]','3λ/2'],['[data-phase="2"]','2λ']],
  axis:[['axisCenter','Μέσο'],['axisOutside','Εκτός πηγών'],['axisReset','Επαναφορά']]
};
const pick=sel=>sel.startsWith('[')?document.querySelector(sel):$id(sel);
const curMode=()=>$id('axisTab').classList.contains('active')?'axis':$id('sumTab').classList.contains('active')?'sum':'water';

/* ---------- Κουμπί-αντίγραφο που ακολουθεί το κείμενο του πρωτοτύπου ---------- */
function proxy(id,label){
  const b=document.createElement('button');b.type='button';b.dataset.for=id;
  const src=()=>pick(id);
  const sync=()=>{const s=src();if(!s)return;b.textContent=label||s.textContent.trim();b.classList.toggle('primary',!label&&s.classList.contains('primary'));b.disabled=s.disabled};
  b.onclick=()=>{src()?.click();setTimeout(sync,0)};
  const s=src();if(s&&!label)new MutationObserver(sync).observe(s,{childList:true,subtree:true,characterData:true,attributes:true});
  sync();return b;
}
function hideToggle(id){
  const b=document.createElement('button');b.type='button';
  const cb=$id(id);
  const sync=()=>{b.textContent=cb.checked?'Εμφάνιση':'Απόκρυψη';b.classList.toggle('active',cb.checked)};
  b.onclick=()=>{cb.checked=!cb.checked;cb.dispatchEvent(new Event('input',{bubbles:true}));cb.dispatchEvent(new Event('change',{bubbles:true}));sync()};
  cb.addEventListener('change',sync);sync();b.syncHide=sync;return b;
}

/* ==========================================================================
   Teacher Mode
   ========================================================================== */
let modeG=null,viewG=null,playG=null,resCard=null,tctl=null;
function teacherToolbar(std){
  modeG=SL.group('sl-modes');
  for(const [m,name] of Object.entries(MODES)){const b=SL.tbtn(name,'Διάταξη: '+name,()=>teacherBuild(m));b.dataset.mode=m;modeG.append(b)}
  viewG=SL.group('sl-views');playG=SL.group('sl-play');
  const orb=std.view.querySelector('#teacherOrbit');if(orb)orb.textContent='Πείραμα';
  const dash=std.draw.querySelector('#teacherDash');if(dash){dash.textContent='- - -';dash.setAttribute('aria-label','Διακεκομμένη')}
  return [std.view,std.draw,std.colors,std.width,std.edit,modeG,viewG,playG,std.zoom,std.out,std.spacer,std.right];
}
function afterBuild(m){
  if(!modeG)return;
  modeG.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));
  // προβολές (χωρίς αναδυόμενη λίστα)
  viewG.replaceChildren();
  if(teacherViews[m].length>1)for(const [id,label] of teacherViews[m]){const b=SL.tbtn(VIEW_SHORT[id]||label,'Προβολή: '+label,()=>{$id('teacherView').value=id;mountScene(id)});b.dataset.view=id;viewG.append(b)}
  markView();
  // κίνηση + απόκρυψη αποτελεσμάτων
  playG.replaceChildren(...PLAY[m].map(([id,l])=>proxy(id,l)),hideToggle(HIDE[m]));
  // αποτελέσματα πάνω στον πίνακα (η αρχική θέση τους επανέρχεται στο κλείσιμο)
  if(resCard)for(const id of RESULTS[m]){const el=$id(id);if(el)resCard.append(el)}
  buildParams(m);
}
function markView(){if(!viewG)return;const cur=typeof tScene!=='undefined'&&tScene?tScene.id:'';viewG.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===cur))}

/* ---------- Κάρτα «Παράμετροι» μέσα στο πεδίο ---------- */
function buildParams(m){
  const main=document.querySelector('#teacherPanel .teacher-main');if(!main)return;
  if(!tctl){
    tctl=document.createElement('div');tctl.id='slTctl';tctl.className='sl-tctl';
    tctl.innerHTML='<div class="sl-tctl-head"><b>Παράμετροι</b><button type="button" class="sl-tctl-tog" aria-label="Σύμπτυξη">▾</button></div><div class="sl-tctl-body"></div>';
    tctl.querySelector('.sl-tctl-tog').onclick=e=>{tctl.classList.toggle('sl-min');e.currentTarget.textContent=tctl.classList.contains('sl-min')?'▸':'▾'};
    main.append(tctl);
    for(const id of ['metrics','sumMetrics','axisMetrics'])new MutationObserver(refresh).observe($id(id),{childList:true,subtree:true,characterData:true});
  }
  const body=tctl.querySelector('.sl-tctl-body');body.replaceChildren();
  for(const [key,sym] of PARAMS[m]){
    const src=$id(key);if(!src)continue;
    const r=document.createElement('div');r.className='sl-tctl-row';r.dataset.key=key;
    r.innerHTML='<div class="sl-tctl-top"><span class="sl-tctl-n"></span><output></output></div><div class="sl-tctl-ctl"><button type="button" data-d="minus">−</button><input type="range"><button type="button" data-d="plus">+</button></div>';
    r.querySelector('.sl-tctl-n').textContent=sym;
    const rg=r.querySelector('input');rg.min=src.min;rg.max=src.max;rg.step=src.step;rg.setAttribute('aria-label',sym);
    rg.addEventListener('input',()=>{src.value=rg.value;src.dispatchEvent(new Event('input',{bubbles:true}))});
    r.querySelectorAll('[data-d]').forEach(b=>{b.setAttribute('aria-label',(b.dataset.d==='minus'?'Μείωση ':'Αύξηση ')+sym);b.onclick=()=>$id(key+b.dataset.d)?.click()});
    body.append(r);
  }
  if(m==='water')for(const [id,sym] of DIST){
    const r=document.createElement('div');r.className='sl-tctl-row';r.dataset.dist=id;
    r.innerHTML='<div class="sl-tctl-top"><span class="sl-tctl-n"></span><output></output><span class="sl-tctl-u">m · βήμα 0,01 m</span></div><div class="sl-tctl-ctl sl-nor"><button type="button" data-d="minus">−</button><button type="button" data-d="plus">+</button></div>';
    r.querySelector('.sl-tctl-n').textContent=sym;
    r.querySelectorAll('[data-d]').forEach(b=>{b.setAttribute('aria-label',(b.dataset.d==='minus'?'Μείωση ':'Αύξηση ')+sym);b.onclick=()=>{$id(id+b.dataset.d)?.click();refresh()}});
    body.append(r);
  }
  const q=document.createElement('div');q.className='sl-tctl-row';
  q.innerHTML='<div class="sl-tctl-q"></div>';
  for(const [sel,label] of QUICK[m]){const b=SL.tbtn(label,label,()=>{pick(sel)?.click();refresh()});q.firstChild.append(b)}
  body.append(q);
  refresh();
}
function refresh(){
  if(!tctl)return;
  tctl.querySelectorAll('[data-key]').forEach(r=>{const k=r.dataset.key,src=$id(k),o=$id('o'+k);if(!src)return;r.querySelector('output').textContent=o?o.textContent:src.value;const rg=r.querySelector('input');if(document.activeElement!==rg)rg.value=src.value});
  tctl.querySelectorAll('[data-dist]').forEach(r=>{r.querySelector('output').textContent=$id(r.dataset.dist+'num')?.value||''});
}

function teacherBuilt(panel,res){
  resCard=res;
  // Οι επιλογές «διάταξη/προβολή» γίνονται κουμπιά στην εργαλειοθήκη
  const ob=teacherBuild;teacherBuild=function(m){ob(m);afterBuild(m)};
  const om=mountScene;mountScene=function(id){om(id);markView()};
  // PNG: η εξαγωγή του εργαστηρίου εφαρμόζει τη δική της εγκεκριμένη λευκή παλέτα στα χρώματα
  // που γνωρίζει· γι' αυτά της δίνουμε τα αρχικά χρώματα (τα υπόλοιπα, π.χ. η κλίμακα «1 m»,
  // μένουν στη λευκή εκδοχή) και αποκαθιστούμε αμέσως μετά την αντιγραφή του σχήματος.
  const KNOWN=['#0a1323','#0c1424','#0b1628','#f3f7ff','#62e4d3','#ffd477','#91b5ff','#a8bad1','#40516a','#61758e','white','#ffffff','#283950'];
  const op=teacherPNG;teacherPNG=function(){const d=$id('teacherDrawing');SL.unmap(d,c=>KNOWN.includes(c));try{return op()}finally{if(SL.isLight())SL.remap(d)}};
}

/* ==========================================================================
   Student Mode: κινητό, «Περισσότερες ρυθμίσεις», εξάσκηση
   ========================================================================== */
const STICKY=[
  {panel:'waterPanel',svg:'scene',bar:[['play','▶ Έναρξη'],['zero','t = 0']],hide:'hide'},
  {panel:'sumPanel',svg:'sumGraph',bar:[['sumPlay','▶ Έναρξη'],['sumZero','t = 0']],hide:'sumHide'},
  {panel:'axisPanel',svg:'axisScene',bar:[['axisCenter','Μέσο'],['axisReset','Επαναφορά']],hide:'axisHide'}
];
function buildSticky(){
  const mq=matchMedia('(max-width:760px)');
  for(const c of STICKY){
    const stage=$id(c.svg)?.closest('.stage'),panel=$id(c.panel);if(!stage||!panel)continue;
    const home=document.createComment('sl-stage-home');stage.before(home);
    const sticky=document.createElement('div');sticky.className='sl-sticky';
    const bar=document.createElement('div');bar.className='sl-playbar';
    bar.append(...c.bar.map(([id,l])=>{const b=proxy(id,null);if(id==='play'||id==='sumPlay'){const s=$id(id);const sync=()=>{b.textContent=(/^[▶❚]/.test(s.textContent.trim())?'':/Παύση/.test(s.textContent)?'❚❚ ':'▶ ')+s.textContent.trim()};new MutationObserver(sync).observe(s,{childList:true,subtree:true,characterData:true});sync()}else b.textContent=l;return b}),hideToggle(c.hide));
    sticky.append(bar);
    const place=()=>{
      if(typeof teacherOpen!=='undefined'&&teacherOpen)return;
      if(mq.matches){if(stage.parentNode!==sticky){sticky.prepend(stage);panel.prepend(sticky)}}
      else if(stage.parentNode===sticky){home.after(stage);sticky.remove()}
    };
    mq.addEventListener('change',place);place();
  }
}
function wrapMore(){
  const items=[$id('waterScale')?.closest('.control'),$id('speed')?.closest('.control')].filter(Boolean);
  if(items.length){const det=document.createElement('details');det.className='sl-more';det.innerHTML='<summary>Περισσότερες ρυθμίσεις</summary>';items[0].before(det);det.append(...items)}
  const ss=$id('sumSpeed')?.closest('.control');
  if(ss){const det=document.createElement('details');det.className='sl-more';det.innerHTML='<summary>Περισσότερες ρυθμίσεις</summary>';ss.before(det);det.append(ss)}
}
function quiz(){
  const allIds=eduCards.map((_,i)=>i);
  let endCb=null;
  const orig=quizRender;
  quizRender=function(){if(qo.length&&qi>=qo.length&&endCb){endCb();return}orig()};
  SL.quizResults({
    key:'WaveLab02-interference',
    bankSize:()=>eduCards.length,
    card:$id('quiz'),progress:$id('qStats'),question:$id('qText'),answers:$id('qAnswers'),feedback:$id('qFeedback'),
    restartBtn:$id('qReset'),hideOnDone:[$id('qNext'),$id('qReset'),$id('qFeedback')],
    index:()=>qi,current:()=>qo[qi],total:()=>qo.length,
    isCorrect:a=>a.dataset.correct==='true',
    why:()=>$id('qFeedback').textContent.replace(/^(Σωστά!|Λάθος\.)\s*/,''),
    start:pred=>{qo=shuffleEdu(pred?allIds.filter(pred):allIds);qi=0;score=0;quizRender()},
    onEnd:cb=>{endCb=cb},
    activityTitles:()=>eduActions.map(a=>a[3]),
    goActivity:i=>{study('experiment');di=i;showAction();applyAction(false);$id('activities').scrollIntoView({behavior:'smooth',block:'start'})}
  });
}


/* ==========================================================================
   Μικρή προβολή της ταλάντωσης του Σ μέσα στην κάτοψη
   Ο φελλός στο Σ ανεβοκατεβαίνει με y(t) και αφήνει ίχνος των δύο τελευταίων
   περιόδων. Χρησιμοποιεί μόνο τις συναρτήσεις wave()/distances() του εργαστηρίου.
   ========================================================================== */
function buildInset(){
  const sc=$id('scene');if(!sc)return;
  const lab=document.createElement('label');lab.className='toggle';
  lab.innerHTML='<input id="slInsetOn" type="checkbox" checked> Μικρή προβολή ταλάντωσης του Σ';
  const g=$id('waterGrid')?.closest('label');if(g){g.before(lab,document.createElement('br'))}
  $id('slInsetOn').onchange=()=>{sc.querySelector('#slInset')?.remove();draw()};
  const draw=()=>{
    if(sc.querySelector('#slInset')||!$id('slInsetOn')?.checked)return;
    const vb=sc.viewBox.baseVal,z=vb.width/640,X0=vb.x+10*z,Y0=vb.y+10*z,W=170*z,H=96*z;
    const [r1,r2]=distances(),tA=Math.min(r1,r2)/s.u,tB=Math.max(r1,r2)/s.u,hidden=$id('hide').checked;
    const y=t=>wave(r1,t)+wave(r2,t),amax=2*s.A||1,win=Math.min(2/s.f,20);
    const cx=X0+W-26*z,mid=Y0+H/2+6*z,sy=v=>mid-(v/amax)*(H/2-16*z),gx0=X0+8*z,gx1=cx-14*z;
    const phase=s.t<tA?'ηρεμία':s.t<tB?'ένα κύμα':'συμβολή';
    let h=`<g id="slInset" pointer-events="none"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="${8*z}" fill="#0a1323" fill-opacity=".9" stroke="#61758e" stroke-width="${z}"/>`+
      `<text x="${X0+8*z}" y="${Y0+14*z}" fill="#ffd477" font-size="${11*z}" font-weight="700">Σ · ${phase}</text>`+
      `<line x1="${gx0}" y1="${mid}" x2="${cx+12*z}" y2="${mid}" stroke="#61758e" stroke-width="${z}" stroke-dasharray="${2*z} ${3*z}"/>`;
    if(!hidden){
      const t0=Math.max(0,s.t-win);let p='';
      for(let i=0;i<=90;i++){const t=t0+(s.t-t0)*i/90,x=gx1-(s.t-t)/win*(gx1-gx0);p+=(i?'L':'M')+x.toFixed(2)+' '+sy(y(t)).toFixed(2)+' '}
      const v=y(s.t);
      h+=`<path d="${p}" fill="none" stroke="#ffd477" stroke-width="${1.6*z}"/>`+
        `<line x1="${cx}" y1="${Y0+20*z}" x2="${cx}" y2="${Y0+H-6*z}" stroke="#a8bad1" stroke-width="${z}"/>`+
        `<line x1="${gx1}" y1="${sy(v)}" x2="${cx}" y2="${sy(v)}" stroke="#ffd477" stroke-width="${z}" stroke-dasharray="${2*z} ${2*z}"/>`+
        `<circle cx="${cx}" cy="${sy(v)}" r="${5*z}" fill="#ffd477"/>`+
        `<text x="${X0+W-6*z}" y="${Y0+14*z}" fill="#a8bad1" font-size="${10*z}" text-anchor="end">y = ${fmt(v)} cm</text>`;
    }else h+=`<text x="${X0+W/2}" y="${mid+4*z}" fill="#a8bad1" font-size="${10*z}" text-anchor="middle">απόκρυψη αποτελεσμάτων</text>`;
    sc.insertAdjacentHTML('beforeend',h+'</g>');
    if(SL.isLight())SL.remap(sc.querySelector('#slInset'));
  };
  new MutationObserver(draw).observe(sc,{childList:true});
  new MutationObserver(()=>{sc.querySelector('#slInset')?.remove();draw()}).observe(sc,{attributes:true,attributeFilter:['viewBox']});
  draw();
}

/* Δράσεις «Πρόβλεψε»: η ερώτηση πρόβλεψης (τελευταία γραμμή) ξεχωρίζει από το σκηνικό */
function styleActions(){
  const fmt=()=>{const el=$id('dPrompt');if(!el)return;const lines=el.textContent.split('\n');if(lines.length<2)return;
    const q=lines.pop();el.textContent=lines.join('\n');const b=document.createElement('div');b.className='sl-predict';b.textContent=q;el.append(b)};
  const o=showAction;showAction=function(){o();fmt()};fmt();
}

/* ---------- Χειριστήρια: −/+ κάτω από τα ρυθμιστικά (όπως στα LorentzLab, LaplaceLab, MassSpecLab) ----------
   Λογικό βήμα ανά μέγεθος· ο χρόνος t και τα κρυμμένα ρυθμιστικά μένουν χωρίς κουμπιά. */
const STEP={u:.5,f:.5,A:.1,d:.5,x:.5,y:.5,axA:.1,axd:.5,axl:.1,axx:.25};
function addSteps(){
  for(const [id,st] of Object.entries(STEP)){
    const inp=$id(id),c=inp&&inp.closest('.control');if(!c||c.querySelector('.sl-steps'))continue;
    const d=document.createElement('div');d.className='sl-steps';
    const name=(c.querySelector('label')?.childNodes[0]?.textContent||id).trim();
    const mk=(s,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',(dir<0?'Μείωση ':'Αύξηση ')+name);
      b.onclick=()=>{let x=Math.round((+inp.value+dir*st)/st)*st;x=Math.max(+inp.min,Math.min(+inp.max,+x.toFixed(4)));inp.value=x;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))};return b};
    d.append(mk('−',-1),mk('+',1));c.append(d);
  }
}

window.SL_LAB={
  scenes:['scene','graph','sumGraph','sumVectors','ampGraph','axisScene','axisGraph'],
  tabs:'#studyNav',
  rerender(){try{mapCache=''}catch(e){}render();sumRender();axisRender()},
  openTeacher(){study('experiment');$id('large').click()},
  teacherToolbar,teacherBuilt,
  init(){
    $id('waterTab')?.parentElement.classList.add('sl-modebar');
    addSteps();wrapMore();buildSticky();quiz();buildInset();styleActions();
  }
};
})();
