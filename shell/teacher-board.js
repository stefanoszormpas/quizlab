/* ==========================================================================
   STEM LAB — κοινός πίνακας Teacher Mode (teacher-board) · έκδοση 1
   Για εργαστήρια που δεν έχουν δικό τους πίνακα πλήρους οθόνης.
   Πρότυπο: ο πίνακας του LaplaceLab/LorentzLab (ίδια id, ίδια εργαλεία), ώστε το
   shell.js να τον στήνει ακριβώς όπως εκεί (ομάδες εργαλείων, συρτάρι, κάρτα αποτελεσμάτων,
   Wacom Safe, γόμα στο πλαϊνό κουμπί της γραφίδας).

   Το εργαστήριο δηλώνει (πριν από αυτό το αρχείο) το window.SL_BOARD:
     source   — selector του <g>/<svg> που αντιγράφεται στον πίνακα (π.χ. '#drawing')
     w, h     — διαστάσεις του viewBox της σκηνής του εργαστηρίου
     metrics  — id του πλαισίου με τα αποτελέσματα (.metric: <span>όνομα</span><strong>τιμή</strong>)
     formula  — id του τύπου (προαιρετικό)
     hide     — id του κουμπιού «Απόκρυψη αποτελεσμάτων» (προαιρετικό)
     hidden() — true όταν τα αποτελέσματα είναι κρυμμένα
     reset()  — επαναφορά πειράματος (προαιρετικό)
     file     — όνομα αρχείου PNG
   Ορίζει τα καθολικά ονόματα που περιμένει το shell.js (teacherSelect, teacherLight …).
   Δεν αλλάζει τη φυσική του εργαστηρίου: απλώς αντιγράφει τη σκηνή του.
   ========================================================================== */
var teacherOpen=false,teacherTool='move',teacherMarks=[],teacherHistory=[],teacherFuture=[],teacherCurrent=null,teacherDrag=null,teacherPointer=null,teacherZoom=1,teacherLight=false,teacherW=700,teacherX=.5,teacherY=.5;
var SLB=window.SL_BOARD||{};
(function(){
  const $b=id=>document.getElementById(id);
  const p=document.createElement('div');
  p.id='teacherPanel';p.className='teacher-panel hidden';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label','Λειτουργία διδασκαλίας');
  p.innerHTML='<header><strong>STEM LAB · Λειτουργία διδασκαλίας</strong><div class="buttons"><button id="teacherFull" type="button">⛶ Πλήρης οθόνη</button><button id="teacherClose" type="button">✕ Κλείσιμο</button></div></header>'+
  '<div class="teacher-main"><div class="teacher-visual"><div class="teacher-tools buttons">'+
  '<button id="teacherOrbit" type="button" hidden>Περιστροφή</button><button id="teacherMove" type="button" class="active">Μετακίνηση</button><button id="teacherPen" type="button">Πένα</button><button id="teacherArrow" type="button">Βέλος</button><button id="teacherLine" type="button">Ευθεία</button><button id="teacherDash" type="button">Διακεκομμένη</button><button id="teacherErase" type="button">Γόμα</button>'+
  '<input id="teacherColor" type="color" value="#ffffff" aria-label="Χρώμα πένας"><select id="teacherWidth" aria-label="Πάχος"><option value="1.5">Λεπτή</option><option value="3" selected>Μεσαία</option><option value="5">Παχιά</option></select>'+
  '<span class="teacher-colors"><button type="button" data-ink="#ffffff" title="Λευκό">●</button><button type="button" data-ink="#f44336" title="Κόκκινο">●</button><button type="button" data-ink="#ffd477" title="Κίτρινο">●</button><button type="button" data-ink="#2196f3" title="Μπλε">●</button><button type="button" data-ink="#15966b" title="Πράσινο">●</button><button type="button" data-ink="#111111" title="Μαύρο">●</button></span>'+
  '<button id="teacherUndo" type="button">Αναίρεση</button><button id="teacherRedo" type="button">Επανάληψη</button><button id="teacherClear" type="button">Καθαρισμός</button><button id="teacherTheme" type="button">Λευκό φόντο</button><button id="teacherExport" type="button">PNG</button><button id="teacherCopy" type="button">Αντιγραφή PNG</button>'+
  '<label class="export-option"><input id="teacherTransparent" type="checkbox" checked> Διαφάνεια</label><label class="export-option"><input id="teacherCropExport" type="checkbox" checked> Περικοπή</label><label class="export-option"><input id="teacherNotes" type="checkbox" checked> Σημειώσεις στο PNG</label>'+
  '<button id="teacherZoomOut" type="button">− Zoom</button><button id="teacherZoomIn" type="button">+ Zoom</button></div>'+
  '<div class="teacher-stage"><svg id="teacherScene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 315" preserveAspectRatio="xMidYMid meet"><rect id="teacherBg" width="700" height="315" fill="#0b1628"/><g id="teacherPlot"><g id="teacherDrawing"></g></g><g id="teacherInk"></g></svg></div>'+
  '<p id="teacherHint">Σύρε για μετακίνηση του σχήματος.</p></div>'+
  '<aside class="teacher-side"><div id="teacherSideLab"></div><div id="teacherMetrics" class="teacher-metrics"></div><p id="teacherFormula"></p>'+
  '<button id="teacherPredict" type="button">Απόκρυψη αποτελεσμάτων</button><button id="teacherReset" type="button">Επαναφορά όψης</button><button id="teacherResetExperiment" type="button">Επαναφορά πειράματος</button></aside></div>';
  document.body.append(p);
})();
var teacherSvg=document.getElementById('teacherScene');
function teacherLayout(){if(!teacherOpen)return;const b=teacherSvg.getBoundingClientRect();if(!b.width||!b.height)return;teacherW=315*b.width/b.height;teacherSvg.setAttribute('viewBox','0 0 '+teacherW+' 315');document.getElementById('teacherBg').setAttribute('width',teacherW);const W=SLB.w||640,H=SLB.h||510,s=Math.min(teacherW/W,315/H)*teacherZoom;document.getElementById('teacherPlot').setAttribute('transform',`translate(${teacherW*teacherX} ${315*teacherY}) scale(${s}) translate(${-W/2} ${-H/2})`)}
function teacherInkRender(){const g=document.getElementById('teacherInk');g.replaceChildren();for(const m of [...teacherMarks,...(teacherCurrent?[teacherCurrent]:[])]){if(!m.pts.length)continue;const p=document.createElementNS('http://www.w3.org/2000/svg','path'),a=m.pts[0],b=m.pts.at(-1);let d='M'+a.join(' ');if(m.tool==='arrow'){const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),l=Math.min(12,Math.hypot(b[0]-a[0],b[1]-a[1])*.35);d+=' L'+b.join(' ')+' M'+(b[0]-l*Math.cos(ang-.5))+' '+(b[1]-l*Math.sin(ang-.5))+' L'+b.join(' ')+' L'+(b[0]-l*Math.cos(ang+.5))+' '+(b[1]-l*Math.sin(ang+.5))}else if(m.tool==='line'||m.tool==='dash')d+=' L'+b.join(' ');else{for(const q of m.pts.slice(1))d+=' L'+q.join(' ');if(m.pts.length===1)d+=' l.01 0'}p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',m.color);p.setAttribute('stroke-width',m.width);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');if(m.tool==='dash')p.setAttribute('stroke-dasharray','7 5');g.append(p)}}
function teacherRender(){
  if(!teacherOpen)return;
  const src=document.querySelector(SLB.source||'#scene'),g=document.getElementById('teacherDrawing');
  g.innerHTML=src?src.innerHTML:'';
  const hid=SLB.hidden?SLB.hidden():false,M=document.getElementById(SLB.metrics||'metrics'),F=SLB.formula&&document.getElementById(SLB.formula);
  document.getElementById('teacherMetrics').innerHTML=hid||!M?'':[...M.children].map(el=>{const a=el.querySelector('span')||el.firstElementChild,b=el.querySelector('strong');return a&&b?'<div>'+a.innerHTML+'<strong>'+b.innerHTML+'</strong></div>':''}).join('');
  document.getElementById('teacherFormula').innerHTML=hid||!F?'':F.innerHTML;
  document.getElementById('teacherPredict').textContent=hid?'Αποκάλυψη αποτελεσμάτων':'Απόκρυψη αποτελεσμάτων';
}
function teacherSelect(t){teacherTool=t;for(const [id,k] of [['Orbit','orbit'],['Move','move'],['Pen','pen'],['Arrow','arrow'],['Line','line'],['Dash','dash'],['Erase','erase']])document.getElementById('teacher'+id).classList.toggle('active',t===k);document.getElementById('teacherHint').textContent=t==='move'?'Σύρε για μετακίνηση του σχήματος. Οι σημειώσεις παραμένουν σταθερές.':'Επίλεξε Μετακίνηση για να σύρεις το σχήμα.'}
function teacherCheckpoint(){teacherHistory.push(structuredClone(teacherMarks));if(teacherHistory.length>100)teacherHistory.shift();teacherFuture=[]}
function teacherPoint(e){const p=teacherSvg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(teacherSvg.getScreenCTM().inverse());return [q.x,q.y]}
function teacherEraseAt(p){for(let i=teacherMarks.length-1;i>=0;i--){const pts=teacherMarks[i].pts;for(let j=0;j<pts.length;j++){const a=pts[j],b=pts[Math.min(j+1,pts.length-1)],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)<7){teacherMarks.splice(i,1);teacherInkRender();return}}}}
function teacherSavePNG(blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(SLB.file||'STEMLab')+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
async function teacherPNG(){
  const $b=id=>document.getElementById(id);
  const copy=teacherSvg.cloneNode(true),w=Math.ceil(teacherW*4),h=1260;copy.setAttribute('width',w);copy.setAttribute('height',h);copy.setAttribute('font-family',getComputedStyle(teacherSvg).fontFamily);
  if($b('teacherTransparent').checked){
    copy.querySelector('#teacherBg').remove();
    // διαφανές PNG για χαρτί: τα χρώματα του λευκού θέματος, μαύρο αντί για λευκό μελάνι
    const map=Object.assign({},(window.SL&&SL.LIGHT)||{},{'#ffffff':'#111111','white':'#111111'}),light=document.documentElement.classList.contains('sl-light');
    // 31/12/2026: στο λευκό θέμα το λευκό της σκηνής (περίγραμμα ετικετών) μένει λευκό· μαύρο γίνεται μόνο το λευκό μελάνι
    const keep=(el,c)=>light&&(c==='#ffffff'||c==='white')&&!el.closest('#teacherInk');
    copy.querySelectorAll('*').forEach(el=>{for(const a of ['fill','stroke','color']){const c=el.getAttribute(a);if(c&&map[c.toLowerCase()]&&!keep(el,c.toLowerCase()))el.setAttribute(a,map[c.toLowerCase()])}});
  }
  if(!$b('teacherNotes').checked)copy.querySelector('#teacherInk').remove();
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}));
  try{const im=new Image();im.src=url;await im.decode();let c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);
    if($b('teacherCropExport').checked&&$b('teacherTransparent').checked){const d=ctx.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      if(x1>=0){x0=Math.max(0,x0-24);y0=Math.max(0,y0-24);x1=Math.min(w-1,x1+24);y1=Math.min(h-1,y1+24);const z=document.createElement('canvas');z.width=x1-x0+1;z.height=y1-y0+1;z.getContext('2d').drawImage(c,x0,y0,z.width,z.height,0,0,z.width,z.height);c=z}}
    return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('PNG')),'image/png'))}finally{URL.revokeObjectURL(url)}
}
function teacherOpenBoard(){
  const $b=id=>document.getElementById(id);
  teacherOpen=true;teacherMarks=[];teacherHistory=[];teacherFuture=[];teacherZoom=1;teacherX=.5;teacherY=.5;teacherInkRender();
  $b('teacherPanel').classList.remove('hidden');document.body.classList.add('teacher-open');
  teacherRender();teacherLayout();teacherSelect('move');
}
function teacherClose(){const P=document.getElementById('teacherPanel');teacherOpen=false;P.classList.add('hidden');document.body.classList.remove('teacher-open');if(document.fullscreenElement===P)document.exitFullscreen().catch(()=>{})}
(function(){
  const $b=id=>document.getElementById(id);
  teacherSvg.onpointerdown=e=>{if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;e.preventDefault();teacherPointer=e.pointerId;teacherSvg.setPointerCapture(e.pointerId);if(teacherTool==='move'||teacherTool==='orbit'){teacherDrag=[e.clientX,e.clientY];return}const p=teacherPoint(e);teacherCheckpoint();if(teacherTool==='erase'){teacherEraseAt(p);return}teacherCurrent={tool:teacherTool,color:$b('teacherColor').value,width:+$b('teacherWidth').value,pts:[p]};teacherInkRender()};
  teacherSvg.onpointermove=e=>{if(e.pointerId!==teacherPointer)return;e.preventDefault();if(teacherDrag){const dx=e.clientX-teacherDrag[0],dy=e.clientY-teacherDrag[1],b=teacherSvg.getBoundingClientRect();if(teacherTool==='move'){teacherX=Math.max(.08,Math.min(.92,teacherX+dx/b.width));teacherY=Math.max(.08,Math.min(.92,teacherY+dy/b.height));teacherLayout()}else if(SLB.orbit)SLB.orbit(dx,dy);teacherDrag=[e.clientX,e.clientY];return}const p=teacherPoint(e);if(teacherTool==='erase')teacherEraseAt(p);else if(teacherCurrent){teacherCurrent.pts.push(p);teacherInkRender()}};
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])teacherSvg.addEventListener(ev,e=>{if(e.pointerId!==teacherPointer)return;if(teacherCurrent){teacherMarks.push(teacherCurrent);teacherCurrent=null;teacherInkRender()}teacherPointer=null;teacherDrag=null});
  for(const [id,k] of [['Orbit','orbit'],['Move','move'],['Pen','pen'],['Arrow','arrow'],['Line','line'],['Dash','dash'],['Erase','erase']])$b('teacher'+id).onclick=()=>teacherSelect(k);
  document.querySelectorAll('#teacherPanel [data-ink]').forEach(b=>{b.style.color=b.dataset.ink;b.onclick=()=>{$b('teacherColor').value=b.dataset.ink;$b('teacherColor').dispatchEvent(new Event('input'))}});
  $b('teacherUndo').onclick=()=>{if(teacherHistory.length){teacherFuture.push(structuredClone(teacherMarks));teacherMarks=teacherHistory.pop();teacherInkRender()}};
  $b('teacherRedo').onclick=()=>{if(teacherFuture.length){teacherHistory.push(structuredClone(teacherMarks));teacherMarks=teacherFuture.pop();teacherInkRender()}};
  $b('teacherClear').onclick=()=>{teacherCheckpoint();teacherMarks=[];teacherInkRender()};
  $b('teacherZoomIn').onclick=()=>{teacherZoom=Math.min(2.5,teacherZoom+.15);teacherLayout()};
  $b('teacherZoomOut').onclick=()=>{teacherZoom=Math.max(.4,teacherZoom-.15);teacherLayout()};
  const resetView=(exp)=>{if(teacherPointer!==null&&teacherSvg.hasPointerCapture(teacherPointer))teacherSvg.releasePointerCapture(teacherPointer);teacherPointer=null;teacherDrag=null;teacherCurrent=null;teacherX=.5;teacherY=.5;teacherZoom=1;teacherSelect('move');if(exp&&SLB.reset)SLB.reset();teacherRender();teacherLayout();teacherInkRender();$b('teacherHint').textContent=exp?'Οι παράμετροι και η όψη επανήλθαν. Οι σημειώσεις διατηρούνται.':'Η αρχική όψη επανήλθε. Οι παράμετροι και οι σημειώσεις διατηρούνται.'};
  $b('teacherReset').onclick=()=>resetView(false);$b('teacherResetExperiment').onclick=()=>resetView(true);
  if(!SLB.reset)$b('teacherResetExperiment').hidden=true;
  $b('teacherPredict').onclick=()=>{const h=SLB.hide&&$b(SLB.hide);if(h)h.click();teacherRender()};
  if(!SLB.hide)$b('teacherPredict').hidden=true;
  $b('teacherClose').onclick=teacherClose;
  $b('teacherFull').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $b('teacherPanel').requestFullscreen()}catch(e){$b('teacherHint').textContent='Χρησιμοποίησε F11 για πλήρη οθόνη.'}};
  document.addEventListener('keydown',e=>{if(teacherOpen&&e.key==='Escape'&&!document.fullscreenElement)teacherClose()});
  new ResizeObserver(teacherLayout).observe(teacherSvg);
  $b('teacherExport').onclick=async()=>{try{teacherSavePNG(await teacherPNG());$b('teacherHint').textContent='Το PNG δημιουργήθηκε.'}catch(e){$b('teacherHint').textContent='Η εξαγωγή απέτυχε.'}};
  $b('teacherCopy').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':teacherPNG()})]);$b('teacherHint').textContent='Η εικόνα αντιγράφηκε.'}catch(e){try{teacherSavePNG(await teacherPNG());$b('teacherHint').textContent='Η αντιγραφή δεν επιτράπηκε. Αποθηκεύτηκε PNG.'}catch(err){$b('teacherHint').textContent='Αποτυχία αντιγραφής και εξαγωγής PNG.'}}};
  // η σκηνή του εργαστηρίου ξαναζωγραφίζεται (κίνηση, ρυθμίσεις): ο πίνακας ακολουθεί στο επόμενο καρέ,
  // αφού το κέλυφος έχει ήδη εφαρμόσει τα χρώματα του θέματος
  const src=document.querySelector(SLB.source||'#scene');let raf=0;
  const sched=()=>{if(!teacherOpen||raf)return;raf=requestAnimationFrame(()=>{raf=0;teacherRender()})};
  if(src)new MutationObserver(sched).observe(src,{childList:true,subtree:true,attributes:true});
  const M=document.getElementById(SLB.metrics||'metrics');if(M)new MutationObserver(sched).observe(M,{childList:true,subtree:true,characterData:true});
})();
