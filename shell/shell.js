/* ==========================================================================
   STEM LAB — κοινό κέλυφος (shell) · έκδοση 1
   Πρότυπο: πιλοτικό LorentzLab (13/12/2026), γενικευμένο για όλα τα εργαστήρια.
   Φορτώνεται ΜΕΤΑ τον κώδικα του εργαστηρίου και τις επεκτάσεις του.
   Δεν αλλάζει φυσική ή υπολογισμούς: αλλάζει διάταξη, θέμα, χρώματα απεικόνισης,
   Teacher Mode και αποτελέσματα εξάσκησης.

   Κάθε εργαστήριο δηλώνει:
     window.SL_CONFIG  — δεδομένα (λογότυπο, αρχική σελίδα, μάθημα, παλέτα)
     window.SL_LAB     — προσαρμογείς (άνοιγμα Teacher, εργαλειοθήκη, εξάσκηση …)
   ========================================================================== */
(function(){
'use strict';
const $id=id=>document.getElementById(id);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const cfg=window.SL_CONFIG||{};
const SL=window.SL=window.SL||{};

/* ---------- 1. Παλέτα: κάθε χρώμα της σκηνής είναι «ρόλος» ---------- */
const LIGHT=Object.assign({
  '#0b1628':'#ffffff','#0a1323':'#ffffff','#0c1424':'#ffffff','#142238':'#ffffff',
  '#f3f7ff':'#18263a','#ffffff':'#18263a','white':'#18263a',
  '#a8bad1':'#334155','#45607e':'#c3ccd8','#233c55':'#e1e7ef'
},cfg.palette||{});
SL.LIGHT=LIGHT;
const ATTRS=['fill','stroke','color','stop-color'];
function isLight(){return document.documentElement.classList.contains('sl-light')}
SL.isLight=isLight;
/* Αποθηκεύει το αρχικό χρώμα (data-sl-*), ώστε η αλλαγή θέματος να είναι αναστρέψιμη. */
function remapTree(root){
  if(!root||!root.querySelectorAll)return;
  const light=isLight();
  for(const el of root.querySelectorAll('*')){
    for(const a of ATTRS){
      const orig=el.getAttribute('data-sl-'+a);
      if(light){const c=orig||el.getAttribute(a);if(!c)continue;const m=LIGHT[c.toLowerCase()];if(m){if(!orig)el.setAttribute('data-sl-'+a,c);if(el.getAttribute(a)!==m)el.setAttribute(a,m)}}
      else if(orig){el.setAttribute(a,orig);el.removeAttribute('data-sl-'+a)}
    }
  }
}
function unmapTree(root,only){if(!root)return;for(const el of root.querySelectorAll('*'))for(const a of ATTRS){const o=el.getAttribute('data-sl-'+a);if(o&&(!only||only(o.toLowerCase())))el.setAttribute(a,o)}}
SL.remap=remapTree;SL.unmap=unmapTree;
/* Χρώματα inline σε υπομνήματα/ετικέτες κειμένου */
function rgbHex(c){const m=String(c).match(/\d+/g);return m&&/rgb/.test(c)?'#'+m.slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join(''):String(c).toLowerCase()}
const TEXT_LIGHT=Object.assign({},LIGHT,cfg.textPalette||{});
function remapInline(){
  document.querySelectorAll('main [style*="color"]').forEach(el=>{
    if(el.closest('svg'))return;
    if(el.dataset.slColor===undefined)el.dataset.slColor=el.style.color?rgbHex(el.style.color):'';
    const o=el.dataset.slColor;if(!o)return;
    el.style.color=isLight()&&TEXT_LIGHT[o]?TEXT_LIGHT[o]:o;
  });
}

/* ---------- 2. Θέμα ---------- */
function lab(){return window.SL_LAB||{}}
function rerender(){try{lab().rerender&&lab().rerender()}catch(e){console.error(e)}}
function setTheme(t,silent){
  const light=t!=='dark';
  document.documentElement.classList.toggle('sl-light',light);
  document.documentElement.classList.toggle('sl-dark',!light);
  store.set('stemlab-theme',light?'light':'dark');
  const b=$id('slTheme');if(b){b.innerHTML=light?'☾<span> Σκούρο</span>':'☀<span> Λευκό</span>';b.setAttribute('aria-label',light?'Σκούρο φόντο':'Λευκό φόντο')}
  syncTeacherTheme();remapInline();
  for(const id of scenes())remapTree($id(id));
  if(!silent)rerender();
}
SL.setTheme=setTheme;
function scenes(){return cfg.scenes||lab().scenes||[]}

/* ---------- 3. Μπάρα κορυφής ---------- */
function buildBar(){
  const h1=document.querySelector('main>header h1');
  const bar=document.createElement('div');bar.className='sl-bar';const cls=/[ΑΒΓ]΄ Λυκείου/.exec(cfg.subject||'');
  bar.innerHTML='<div class="sl-bar-in"><div class="sl-bar-title"><a href="'+(cfg.home||'../../../index.html')+'">← STEM LAB<span> · '+(cls?'Εργαστήρια '+cls[0]:'Όλα τα εργαστήρια')+'</span></a><b></b></div>'+
    '<div class="sl-bar-right"><button type="button" id="slTeach" class="sl-teach-btn">Teacher Mode</button><button type="button" id="slTheme"></button>'+
    (cfg.logo?'<img class="sl-logo" alt="νεο επικεντρο φροντιστήριο" src="'+cfg.logo+'">':'')+'</div></div>';
  bar.querySelector('b').textContent=(cfg.subject?cfg.subject+' · ':'')+(h1?h1.textContent.trim():document.title);
  document.body.prepend(bar);
  $id('slTheme').onclick=()=>setTheme(isLight()?'dark':'light');
  if(lab().openTeacher)$id('slTeach').onclick=()=>{lab().openTeacher();afterTeacherOpen()};
  else $id('slTeach').remove();
}

/* ---------- 4. Καρτέλες: κάτω μπάρα στο κινητό ---------- */
function markTabs(){const t=lab().tabs&&document.querySelector(lab().tabs);if(t)t.classList.add('sl-tabs')}

/* ---------- 5. Επαναχρωματισμός σκηνών όταν ξανασχεδιάζονται ---------- */
function watchScenes(){
  for(const id of scenes()){const el=$id(id);if(el)new MutationObserver(()=>{if(isLight())remapTree(el)}).observe(el,{childList:true,subtree:true})}
}

/* ==========================================================================
   6. TEACHER MODE — πίνακας σε όλη την οθόνη, Wacom Safe
   ========================================================================== */
let safe=true,prevTool=null;
SL.isSafe=()=>safe;
function hasTeacher(){return !!$id('teacherPanel')&&typeof teacherSelect==='function'}
function syncTeacherTheme(){
  const p=$id('teacherPanel');if(!p||typeof teacherLight==='undefined')return;
  try{teacherLight=isLight()}catch(e){}
  p.classList.toggle('teacher-light',isLight());
  const tb=$id('teacherTheme');if(tb){tb.textContent=isLight()?'☾':'☀';tb.setAttribute('aria-label',isLight()?'Σκούρο φόντο':'Λευκό φόντο')}
  const bg=$id('teacherBg');if(bg)bg.setAttribute('fill',isLight()?'#ffffff':'#0b1628');
  try{const from=isLight()?'#ffffff':'#111111',to=isLight()?'#111111':'#ffffff';let ch=false;
    for(const m of teacherMarks)if(m.color===from){m.color=to;ch=true}
    if(typeof tBooks==='object')for(const k in tBooks)for(const m of tBooks[k].marks||[])if(m.color===from)m.color=to;
    if(ch)teacherInkRender()}catch(e){}
  const col=$id('teacherColor');if(col&&['#ffffff','#111111'].includes(col.value)){col.value=isLight()?'#111111':'#ffffff';markColor()}
  try{lab().teacherTheme&&lab().teacherTheme()}catch(e){}
}
function markColor(){const v=$id('teacherColor')?.value;document.querySelectorAll('#teacherPanel .teacher-colors button').forEach(b=>b.classList.toggle('sl-on',b.dataset.ink===v));setCursor()}
function setCursor(){
  const svg=$id('teacherScene');if(!svg||typeof teacherTool==='undefined')return;
  const col=($id('teacherColor')?.value||'#111111'),w=+($id('teacherWidth')?.value||3);
  let cur='crosshair';
  if(teacherTool==='pen'){const r=Math.max(2,w);const s=`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='12' cy='12' r='${r+1.5}' fill='${isLight()?'#ffffff':'#0b1628'}' opacity='.8'/><circle cx='12' cy='12' r='${r}' fill='${col}'/></svg>`;cur=`url("data:image/svg+xml,${encodeURIComponent(s)}") 12 12, crosshair`}
  else if(teacherTool==='erase'){const s=`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><circle cx='16' cy='16' r='12' fill='none' stroke='#ffffff' stroke-width='3'/><circle cx='16' cy='16' r='12' fill='none' stroke='#d32f2f' stroke-width='1.5'/></svg>`;cur=`url("data:image/svg+xml,${encodeURIComponent(s)}") 16 16, cell`}
  else if(teacherTool==='move')cur='grab';
  else if(teacherTool==='orbit')cur='default';
  svg.style.setProperty('--sl-cursor',cur);
}
function group(cls,...els){const g=document.createElement('div');g.className='sl-grp '+(cls||'');for(const e of els)if(e)g.append(e);return g}
function tbtn(label,aria,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',aria);b.onclick=fn;return b}
SL.group=group;SL.tbtn=tbtn;
let resBtn=null;
function buildTeacher(){
  if(!hasTeacher())return;
  const panel=$id('teacherPanel');
  panel.classList.add('sl-teacher');
  const tools=panel.querySelector('.teacher-tools'),side=panel.querySelector('.teacher-side'),main=panel.querySelector('.teacher-main');
  // χωρίς tooltips (αναδυόμενα κουτάκια όταν η πένα αιωρείται)
  const noTips=()=>panel.querySelectorAll('[title]').forEach(e=>{e.setAttribute('aria-label',e.getAttribute('title'));e.removeAttribute('title')});
  noTips();new MutationObserver(noTips).observe(panel,{subtree:true,childList:true,attributes:true,attributeFilter:['title']});
  // πάχος: τρία κουμπιά αντί για αναδυόμενη λίστα
  const wsel=$id('teacherWidth'),wg=group('sl-w');
  [['1.5','Λεπτή',2],['3','Μεσαία',4],['5','Παχιά',7]].forEach(([v,n,h])=>{const b=tbtn('',n,()=>{wsel.value=v;wg.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));setCursor()});b.innerHTML='<i style="height:'+h+'px"></i>';if(wsel.value===v)b.classList.add('active');wg.append(b)});
  // χρώματα: γεμάτοι κύκλοι
  panel.querySelectorAll('.teacher-colors button').forEach(b=>{b.style.background=b.dataset.ink;b.style.color=b.dataset.ink;b.addEventListener('click',()=>setTimeout(markColor,0))});
  // κουμπιά δεξιά
  const drawerBtn=tbtn('⚙ Παράμετροι','Άνοιγμα παραμέτρων',()=>{panel.classList.toggle('sl-drawer-open');drawerBtn.classList.toggle('active',panel.classList.contains('sl-drawer-open'))});
  resBtn=tbtn('📊 Αποτελέσματα','Εμφάνιση αποτελεσμάτων στον πίνακα',()=>{panel.classList.toggle('sl-results-on');resBtn.classList.toggle('active',panel.classList.contains('sl-results-on'))});
  const fullBtn=$id('teacherFull'),closeBtn=$id('teacherClose');
  fullBtn.textContent='⛶';fullBtn.setAttribute('aria-label','Πλήρης οθόνη');closeBtn.textContent='✕';closeBtn.setAttribute('aria-label','Κλείσιμο');
  const E=id=>$id(id);
  const colors=panel.querySelector('.teacher-colors');
  const opts=[...tools.querySelectorAll('.export-option')];
  const spacer=()=>{const s=document.createElement('span');s.className='sl-spacer';return s};
  const std={
    view:group('',E('teacherOrbit'),E('teacherMove')),
    draw:group('',E('teacherPen'),E('teacherArrow'),E('teacherLine'),E('teacherDash'),E('teacherErase')),
    colors:group('',colors,E('teacherColor'),wsel),width:wg,
    edit:group('',E('teacherUndo'),E('teacherRedo'),E('teacherClear')),
    zoom:group('',E('teacherZoomOut'),E('teacherZoomIn')),
    out:group('',E('teacherTheme'),E('teacherExport'),E('teacherCopy')),
    spacer:spacer(),
    right:group('',resBtn,drawerBtn,fullBtn,closeBtn)
  };
  const frag=lab().teacherToolbar?lab().teacherToolbar(std):[std.view,std.draw,std.colors,std.width,std.edit,std.zoom,std.out,std.spacer,std.right];
  tools.replaceChildren(...frag.filter(Boolean));
  E('teacherUndo').textContent='↶';E('teacherUndo').setAttribute('aria-label','Αναίρεση');
  E('teacherRedo').textContent='↷';E('teacherRedo').setAttribute('aria-label','Επανάληψη');
  E('teacherZoomOut').textContent='−🔍';E('teacherZoomOut').setAttribute('aria-label','Σμίκρυνση');
  E('teacherZoomIn').textContent='+🔍';E('teacherZoomIn').setAttribute('aria-label','Μεγέθυνση');
  E('teacherCopy').textContent='⧉ PNG';E('teacherCopy').setAttribute('aria-label','Αντιγραφή PNG');
  // συρτάρι: τίτλος, εξαγωγή, Wacom Safe
  const head=document.createElement('div');head.className='sl-drawer-head';
  head.append(Object.assign(document.createElement('span'),{textContent:'Παράμετροι πειράματος'}),tbtn('✕','Κλείσιμο παραμέτρων',()=>{panel.classList.remove('sl-drawer-open');drawerBtn.classList.remove('active')}));
  side.prepend(head);
  const sec=document.createElement('div');sec.className='sl-drawer-sec';
  sec.append(Object.assign(document.createElement('strong'),{textContent:'Εξαγωγή PNG'}),...opts);
  const sl=document.createElement('label');sl.innerHTML='<input type="checkbox" id="slSafe" checked> Ασφαλής λειτουργία γραφίδας (Wacom Safe)';
  sec.append(Object.assign(document.createElement('strong'),{textContent:'Γραφίδα'}),sl);
  side.append(sec);
  $id('slSafe').onchange=e=>{safe=e.target.checked};
  // κάρτα αποτελεσμάτων πάνω στον πίνακα (δεν εμποδίζει την πένα)
  const res=document.createElement('div');res.className='sl-results';res.id='slResultsCard';main.append(res);
  // ύψος εργαλειοθήκης → θέση συρταριού/καρτών
  new ResizeObserver(()=>panel.style.setProperty('--sl-tools-h',tools.offsetHeight+'px')).observe(tools);

  /* ---- Wacom Safe: τίποτα δεν «πετάγεται» ---- */
  const block=e=>{if(safe&&panel.contains(e.target)&&!e.target.closest('.teacher-side input,.teacher-side select,.teacher-side textarea'))e.preventDefault()};
  for(const ev of ['contextmenu','selectstart','dragstart','gesturestart'])panel.addEventListener(ev,block,{capture:true});
  panel.addEventListener('wheel',e=>{if(safe&&e.ctrlKey)e.preventDefault()},{passive:false,capture:true});
  panel.addEventListener('touchmove',e=>{if(safe&&!e.target.closest('.teacher-side,.sl-tctl,.teacher-tools'))e.preventDefault()},{passive:false});
  const svg=$id('teacherScene');
  svg.addEventListener('pointerdown',()=>{panel.classList.remove('sl-drawer-open');drawerBtn.classList.remove('active');if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur()},{capture:true});
  for(const ev of ['pointerup','pointercancel'])svg.addEventListener(ev,()=>setTimeout(restoreTool,0));

  /* ---- Κλείσιμο: έξοδος από πλήρη οθόνη ---- */
  closeBtn.addEventListener('click',()=>{panel.classList.remove('sl-drawer-open');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})});
  document.addEventListener('fullscreenchange',()=>{fullBtn.classList.toggle('active',!!document.fullscreenElement)});

  /* ---- Θέμα: το κουμπί του teacher αλλάζει το κοινό θέμα ---- */
  E('teacherTheme').onclick=()=>setTheme(isLight()?'dark':'light');

  /* ---- Άγκιστρο στην επιλογή εργαλείου (χωρίς αλλαγή της λογικής της) ---- */
  const origSelect=teacherSelect;teacherSelect=function(t){origSelect(t);setCursor()};
  $id('teacherColor').addEventListener('input',markColor);
  try{lab().teacherBuilt&&lab().teacherBuilt(panel,res)}catch(e){console.error(e)}
}
/* Άνοιγμα: πλήρης οθόνη (μέσα στο ίδιο άγγιγμα/κλικ του χρήστη) */
function afterTeacherOpen(){
  const panel=$id('teacherPanel');if(!panel)return;
  syncTeacherTheme();markColor();
  if(safe&&!document.fullscreenElement&&panel.requestFullscreen)panel.requestFullscreen().catch(()=>{});
}
SL.afterTeacherOpen=afterTeacherOpen;
/* Πλαϊνό κουμπί πένας → γόμα όσο το κρατάς · άκρη γόμας Wacom → γόμα */
window.slPenButton=function(e){
  if(e.button===0)return true;
  if(safe&&e.pointerType==='pen'&&(e.button===2||e.button===5)){if(teacherTool!=='erase'){prevTool=teacherTool;teacherSelect('erase')}return true}
  return false;
};
function restoreTool(){if(prevTool){const t=prevTool;prevTool=null;teacherSelect(t)}}

/* ==========================================================================
   7. ΕΞΑΣΚΗΣΗ — αποτελέσματα /20, ανασκόπηση, ανάλυση ανά ενότητα (§15.7)
   Ο προσαρμογέας (adapter) του εργαστηρίου δίνει τα στοιχεία και τις συναρτήσεις.
   ========================================================================== */
SL.quizResults=function(ad){window.SL_LINK_ADAPTER=ad;
  const META=window.SL_QUIZ_META&&Array.isArray(window.SL_QUIZ_META.tags)&&window.SL_QUIZ_META.tags.length===ad.bankSize()?window.SL_QUIZ_META:null;
  if(window.SL_QUIZ_META&&!META)console.warn('SL_QUIZ_META: ο αριθμός ετικετών δεν ταιριάζει με την τράπεζα ερωτήσεων — η ανάλυση ανά ενότητα απενεργοποιήθηκε.');
  const KEY='stemlab-best:'+(ad.key||document.title);
  const jstore={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  let log=[],done=false,filter='';
  const catOf=bi=>META?META.cats.find(c=>c.id===META.tags[bi][0]):null;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const card=ad.card;
  ad.question.classList.add('sl-q');
  for(const el of ad.hideOnDone||[])el.classList.add('sl-hide-done');

  /* επιλογή ενότητας */
  let pick=null;
  if(META){
    pick=document.createElement('div');pick.className='sl-pick';
    const counts={};META.tags.forEach(([c])=>counts[c]=(counts[c]||0)+1);
    const mainN=META.tags.filter(([c])=>!META.cats.find(x=>x.id===c)?.separate).length;
    pick.innerHTML='<label for="slCat">Εξάσκηση σε:</label><select id="slCat"><option value="">Όλες τις ενότητες ('+mainN+' ερωτήσεις)</option>'+
      META.cats.filter(c=>counts[c.id]).map(c=>'<option value="'+c.id+'">'+esc(c.name)+(c.separate?' — ξεχωριστά':'')+' ('+counts[c.id]+')</option>').join('')+'</select>';
    ad.progress.before(pick);
    $id('slCat').onchange=e=>{filter=e.target.value;restart()};
  }

  /* καταγραφή κάθε απάντησης (μετά τον χειριστή του εργαστηρίου) */
  ad.answers.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||done)return;
    const n=ad.index()+1;if(log.some(r=>r.n===n))return;
    const right=[...ad.answers.children].find(a=>ad.isCorrect(a));
    log.push({n,bi:ad.current(),q:ad.question.innerHTML,mine:b.innerHTML,right:right?right.innerHTML:'',ok:b===right,why:ad.why()});
  });

  /* «Τέλος και αποτελέσματα» */
  const endBtn=document.createElement('button');endBtn.type='button';endBtn.id='slQuizEnd';endBtn.textContent='Τέλος και αποτελέσματα';endBtn.classList.add('sl-hide-done');
  endBtn.onclick=()=>{if(log.length)showResults(true)};
  ad.restartBtn.before(endBtn);
  ad.restartBtn.onclick=()=>restart();
  ad.onEnd(()=>{if(!done)showResults(false)});

  function restart(){
    log=[];done=false;card.classList.remove('sl-done');$id('slResults')?.remove();
    const sep=META?META.cats.filter(c=>c.separate).map(c=>c.id):[];
    ad.start(META&&(filter||sep.length)?(bi=>{const c=META.tags[bi][0];return filter?c===filter:!sep.includes(c)}):null);
    if(pick)$id('slCat').value=filter;
  }
  function bar(r,t){const p=t?r/t:0;return '<div class="sl-pbar"><i style="width:'+(p*100)+'%"></i></div>'}
  function breakdown(){
    if(!META)return '';
    const by={},lv={};
    for(const r of log){const [c,l]=META.tags[r.bi];(by[c]=by[c]||{r:0,t:0}).t++;if(r.ok)by[c].r++;(lv[l]=lv[l]||{r:0,t:0}).t++;if(r.ok)lv[l].r++}
    const rows=META.cats.filter(c=>by[c.id]);
    const elig=rows.filter(c=>by[c.id].t>=3);
    let weak=null;for(const c of elig){const p=by[c.id].r/by[c.id].t;if(p<.75&&(!weak||p<by[weak.id].r/by[weak.id].t))weak=c}
    let h='<h3 class="sl-h3">Ανά ενότητα του βιβλίου</h3><div class="sl-cats">'+rows.map(c=>{const s=by[c.id];
      return '<div class="sl-cat'+(weak&&weak.id===c.id?' weak':'')+'"><div class="sl-cat-top"><b>'+esc(c.name)+'</b><span>'+s.r+'/'+s.t+'</span></div>'+bar(s.r,s.t)+(s.t<3?'<div class="sl-cat-few">Λίγες απαντήσεις — χωρίς συμπέρασμα ακόμη</div>':'')+
        '<div class="sl-cat-ref">'+esc(c.ref)+' · '+esc(c.pages)+'</div><button type="button" class="sl-only" data-cat="'+c.id+'">Εξάσκηση μόνο εδώ</button></div>'}).join('')+'</div>';
    h+='<h3 class="sl-h3">Ανά είδος ερώτησης</h3><div class="sl-lvls">'+Object.keys(META.levels).filter(l=>lv[l]).map(l=>{const s=lv[l];
      return '<div class="sl-lvl"><div class="sl-cat-top"><b>Θέματα '+l+' · '+esc(META.levels[l].name)+'</b><span>'+s.r+'/'+s.t+'</span></div>'+bar(s.r,s.t)+'</div>'}).join('')+'</div>';
    const titles=ad.activityTitles?ad.activityTitles():[];
    if(weak){
      const idx=(weak.acts||[]).map(t=>titles.indexOf(t)).filter(i=>i>=0);
      h+='<div class="sl-advice"><b>Τι να κάνεις τώρα</b><ol>'+
        (idx.length?'<li>Γύρνα στο <b>πείραμα</b> και κάνε αυτές τις δράσεις: πρόβλεψε πρώτα, μετά δοκίμασε.<div class="sl-acts">'+idx.map(i=>'<button type="button" class="sl-goact" data-act="'+i+'">▶ Δράση '+(i+1)+': '+esc(titles[i])+'</button>').join('')+'</div></li>':'<li>Γύρνα στο <b>πείραμα</b> και δοκίμασε τις περιπτώσεις αυτής της ενότητας.</li>')+
        '<li>Ξανακάνε την εξάσκηση μόνο σε αυτή την ενότητα.</li>'+
        '<li>Αν χρειαστεί θεωρία: '+esc(weak.ref)+', '+esc(META.book)+' '+esc(weak.pages)+'.</li>'+
        '</ol><button type="button" class="primary sl-only" data-cat="'+weak.id+'">Εξάσκηση: '+esc(weak.name)+'</button></div>';
    }else if(elig.length){h+='<div class="sl-advice good"><b>Καμία αδύναμη ενότητα.</b> Δοκίμασε τις πιο απαιτητικές δράσεις του πειράματος.</div>'}
    return h;
  }
  function showResults(early){
    done=true;
    const total=log.length,right=log.filter(r=>r.ok).length,all=ad.total();
    const pct=total?right/total:0,grade=Math.round(pct*200)/10;
    const k=KEY+(filter?':'+filter:'');
    const best=jstore.get(k);const isBest=total&&(!best||pct>best.pct||(pct===best.pct&&total>best.total));
    if(isBest)jstore.set(k,{pct,right,total,date:new Date().toLocaleDateString('el-GR')});
    const b2=jstore.get(k);
    const msg=pct>=.9?'Εξαιρετικά! Κατέχεις την ενότητα.':pct>=.75?'Πολύ καλά! Λίγες λεπτομέρειες ακόμη.':pct>=.5?'Καλή βάση. Ξαναδές τα λάθη σου και δοκίμασε ξανά.':'Χρειάζεται επανάληψη: γύρισε στο πείραμα και στα flashcards.';
    card.classList.add('sl-done');
    const fc=filter&&META?META.cats.find(c=>c.id===filter):null;
    ad.progress.textContent='ΑΠΟΤΕΛΕΣΜΑΤΑ'+(fc?' · '+fc.name:'');
    ad.question.textContent=early?`Σταμάτησες στις ${total} από ${all} ερωτήσεις`:'Ολοκλήρωσες την εξάσκηση!';
    ad.answers.innerHTML='';ad.feedback.innerHTML='';
    const wrong=log.filter(r=>!r.ok);
    const box=document.createElement('div');box.id='slResults';
    box.innerHTML=`<div class="sl-score">
        <div class="sl-grade"><b>${grade.toLocaleString('el-GR',{minimumFractionDigits:1,maximumFractionDigits:1})}</b><span>/20</span></div>
        <div class="sl-score-txt"><div class="sl-big">${right} / ${total} σωστές · ${Math.round(pct*100)}%</div>
        ${bar(right,total)}
        <div class="sl-msg">${esc(msg)}</div>
        <div class="sl-best">${isBest?'🏆 Νέα καλύτερη επίδοση σε αυτή τη συσκευή':b2?`Καλύτερη επίδοση: ${Math.round(b2.pct*100)}% (${b2.right}/${b2.total}, ${esc(b2.date)})`:''}</div></div></div>
      ${breakdown()}
      <h3 class="sl-h3">Ανασκόπηση</h3>
      <div class="sl-tools"><button type="button" data-f="bad" class="active">Μόνο τα λάθη (${wrong.length})</button><button type="button" data-f="all">Όλες οι απαντήσεις (${total})</button><button type="button" class="primary" id="slAgain">Νέα προσπάθεια</button></div>
      <div class="sl-review"></div>`;
    ad.feedback.after(box);
    const rev=box.querySelector('.sl-review');
    const draw=f=>{const rows=(f==='bad'?wrong:log);rev.innerHTML=rows.length?rows.map(r=>{const c=catOf(r.bi);return `<div class="sl-rv ${r.ok?'ok':'no'}">${c?`<div class="sl-rv-tag">${esc(c.name)} · Θέματα ${META.tags[r.bi][1]}</div>`:''}<div class="sl-rv-q"><span>${r.n}.</span> ${r.q}</div>
        <div class="sl-rv-a">${r.ok?'✓':'✗'} Η απάντησή σου: ${r.mine}</div>${r.ok?'':`<div class="sl-rv-c">✓ Σωστό: ${r.right}</div>`}${r.why?`<div class="sl-rv-w">${r.why}</div>`:''}</div>`}).join(''):'<p class="sl-none">Κανένα λάθος — μπράβο!</p>';
      box.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('active',x.dataset.f===f))};
    box.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>draw(x.dataset.f));
    box.querySelectorAll('.sl-goact').forEach(x=>x.onclick=()=>ad.goActivity(+x.dataset.act));
    box.querySelectorAll('.sl-only').forEach(x=>x.onclick=()=>{filter=x.dataset.cat;restart();card.scrollIntoView({behavior:'smooth',block:'start'})});
    $id('slAgain').onclick=()=>restart();
    draw(wrong.length?'bad':'all');
    card.scrollIntoView({behavior:'smooth',block:'start'});
  }
  restart();
};

/* ---------- Εκκίνηση ---------- */
function init(){
  setTheme(store.get('stemlab-theme')||cfg.theme||'light',true);
  buildBar();markTabs();setTheme(isLight()?'light':'dark',true);
  watchScenes();buildTeacher();
  try{lab().init&&lab().init()}catch(e){console.error(e)}
  remapInline();
  rerender();
  openFromLink();
}
/* Σύνδεσμος κατευθείαν σε δράση: <εργαστήριο>.html#act-27 ανοίγει τη δράση 27 με τις αρχικές ρυθμίσεις.
   Χρησιμοποιείται από τη Μελέτη και από τα QR του βιβλίου. Άγνωστος αριθμός: ανοίγει κανονικά το εργαστήριο. */
function openFromLink(){
  const m=/^#act-(\d{1,3})$/.exec(location.hash);if(!m)return;
  if(window.parent!==window)document.querySelectorAll('.sl-bar a').forEach(a=>{a.target='_blank';a.rel='noopener'});
  const q=window.SL_LINK_ADAPTER;if(!q)return;
  const t=q.activityTitles?q.activityTitles():[],i=+m[1]-1;
  if(i<0||(t.length&&i>=t.length))return;
  try{q.goActivity(i)}catch(e){console.error(e)}
}
addEventListener('hashchange',openFromLink);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
