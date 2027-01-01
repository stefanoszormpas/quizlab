/* STEM LAB · Μελέτη — μηχανή. Ο μαθητής λύνει στο χαρτί, γράφει αποτελέσματα,
   παίρνει μία υπόδειξη τη φορά και στο τέλος ανοίγει το πείραμα. Δεδομένα: window.ST_EX. */
{
/* Μία άσκηση (ST_EX) ή φυλλάδιο με πολλές (ST_SET). Κάθε θέμα έχει δική του αποθηκευμένη πρόοδο και διεύθυνση #b1, #a1 … */
const SET=window.ST_SET||null,ITEMS=SET?SET.items:[window.ST_EX],$=i=>document.getElementById(i);
let X=ITEMS[0],S;
const blank=x=>({cur:0,p:x.parts.map(()=>({v:{},res:null,tries:0,help:0,pick:{},done:0,seen:0}))});
const mem={};
function load(x){if(mem[x.id])return mem[x.id];let o;try{o=JSON.parse(localStorage.getItem('stemlab-study:'+x.id))}catch(e){}
  return mem[x.id]=o&&o.p&&o.p.length===x.parts.length?o:blank(x)}
S=load(X);
const save=()=>{try{localStorage.setItem('stemlab-study:'+X.id,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* δεκτά: 0,83 · 0.83 · 5/6 · −5 · 40,8% */
function num(s){
  s=String(s).replace(/\s|%/g,'').replace(/[−–—]/g,'-').replace(/,/g,'.').replace(/^\+/,'');
  const q=/^(-?)(\d*\.?\d*)√\(?(\d+\.?\d*)\)?(?:\/(\d+\.?\d*))?$/.exec(s);
  if(q)return(q[1]?-1:1)*(q[2]?+q[2]:1)*Math.sqrt(+q[3])/(q[4]?+q[4]:1);
  const m=/^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?$/.exec(s);if(!m)return NaN;
  return m[2]===undefined?+m[1]:+m[2]?+m[1]/+m[2]:NaN}
function judge(f,raw){
  if(!String(raw||'').trim())return{s:'empty',t:'Γράψε πρώτα το αποτέλεσμά σου.'};
  const x=num(raw);
  if(!isFinite(x))return{s:'bad',t:'Δεν το διαβάζω ως αριθμό. Γράψε π.χ. −3, 0,5 ή 1/2, χωρίς μονάδα.'};
  if(f.ok.some(a=>Math.abs(x-a)<=f.tol))return{s:'ok',t:''};
  if(f.alt&&Math.abs(x-f.alt[0])<=f.alt[1])return{s:'ok',t:f.alt[2]};
  const w=f.wrong.find(a=>Math.abs(x-a[0])<=Math.max(.006,Math.abs(a[0])*.004,f.tol>.1?.06:0));
  return{s:'no',t:w?w[1]:'Δεν είναι αυτό. Έλεγξε ξανά τις πράξεις σου ή ζήτησε μια υπόδειξη.'}}
const status=p=>p.done?(p.seen?'με τη λύση':p.help||p.slip?'με βοήθεια':'χωρίς βοήθεια'):p.res||p.help||p.slip?'σε εξέλιξη':'δεν λύθηκε';
const all=()=>S.p.every(p=>p.done);

function stepHTML(st,j,p){
  let h=`<div class="st"><h3>Υπόδειξη ${j+1}</h3>`;
  if(st.q){const pk=p.pick[j]||[],won=pk.some(i=>st.o[i][1]);
    h+=`<p>${st.q}</p>`+st.o.map((o,i)=>`<button type="button" class="op ${pk.includes(i)?(o[1]?'ok':'no'):''}" data-op="${j},${i}" ${won||pk.includes(i)?'disabled':''}>${o[0]}</button>`+(pk.includes(i)?`<p class="msg ${o[1]?'ok':'no'}">${o[2]}</p>`:'')).join('');
    if(won&&j===p.help-1)h+='<p class="paper">Συνέχισε στο χαρτί σου.</p>'}
  else h+=`<p>${st.h}</p>`+(st.m||[]).map(m=>`<div class="eq">$${m}$</div>`).join('')+(st.e?`<p>${st.e}</p>`:'')+(j===p.help-1?'<p class="paper">Συνέχισε στο χαρτί σου.</p>':'');
  return h+'</div>'}
const solHTML=P=>P.sol.map(s=>s[0]==='@'?`<div class="scroll" tabindex="0">${window.ST_SVG[s.slice(1)]}</div><p class="small">Σύρε το σχήμα προς τα αριστερά για να το δεις ολόκληρο.</p>`:`<p>${s}</p>`).join('');
const pending=(P,p)=>{const j=p.help-1;return j>=0&&P.steps[j].q&&!(p.pick[j]||[]).some(i=>P.steps[j].o[i][1])};

function draw(){
  const i=S.cur,P=X.parts[i],p=S.p[i];
  $('tabs').innerHTML=X.parts.map((q,n)=>`<button type="button" role="tab" id="tab${n}" aria-selected="${n===i}" data-tab="${n}"><b>${q.k}</b><span>${status(S.p[n])}</span></button>`).join('');
  let h=`<p class="ask">${P.k}. ${P.ask}</p>`;
  if(P.need&&i&&!S.p[i-1].done)h+=`<p class="small">${P.need}</p>`;
  if(!p.done)h+=`<p class="small">${P.note}</p>`;
  if(P.ch)h+=P.ch.map((c,n)=>{const k=(p.sel||[]).includes(n);return `<button type="button" class="op ${k?(c[1]?'ok':'no'):''}" data-ch="${n}" ${k||p.done?'disabled':''}>${c[0]}</button>`+(k&&c[2]?`<p class="msg no">${c[2]}</p>`:'')}).join('');
  for(const f of P.fields||[]){const r=p.res&&p.res[f.id];
    h+=`<div class="f ${r?(r.s==='ok'?'ok':'no'):''}"><label for="${f.id}">${f.label}</label><input id="${f.id}" data-f="${f.id}" aria-label="${f.name}" inputmode="decimal" autocomplete="off" enterkeyhint="done" maxlength="14" value="${esc(p.v[f.id]||'')}" ${p.done?'readonly':''}><span>${f.unit}</span>`+
      (p.done?'':`<button type="button" class="key" data-k="-" data-for="${f.id}" aria-label="Αλλαγή προσήμου">±</button>`+(f.frac?`<button type="button" class="key" data-k="/" data-for="${f.id}" aria-label="Γραμμή κλάσματος">/</button>`:'')+(f.root?`<button type="button" class="key" data-k="√" data-for="${f.id}" aria-label="Ρίζα">√</button>`:''))+'</div>';
    if(r&&r.t)h+=`<p class="msg ${r.s==='ok'?'ok':'no'}">${r.t}</p>`}
  if(p.done){
    h+=`<p class="msg ok"><b>Σωστό${p.help||p.seen||p.slip?'.':', και χωρίς βοήθεια!'}</b></p>`;
    h+=`<details class="sol"><summary>Δες πώς γράφεται η λύση</summary>${solHTML(P)}</details>`;
    const n=S.p.findIndex(q=>!q.done);
    h+=`<div class="act">${n>=0?`<button type="button" class="pri" data-tab="${n}">Πήγαινε στο ${X.parts[n].k}</button>`:`<button type="button" class="pri" data-go="end">Δες τι κρατάς</button>`}</div>`;
  }else{
    const wait=pending(P,p),left=P.steps.length-p.help;
    h+=`<div class="act">${P.ch?'':'<button type="button" class="pri" data-go="check">Έλεγξε το αποτέλεσμα</button>'}`+
      (left&&!wait?`<button type="button" data-go="help">${p.help?'Κόλλησα πάλι, άλλη υπόδειξη':'Κόλλησα, θέλω υπόδειξη'}</button>`:'')+'</div>';
    if(!left&&!wait)h+=p.seen?`<div class="st sol"><h3>Η λύση</h3>${solHTML(P)}<p class="paper">Γράψε την στο χαρτί σου και συμπλήρωσε το αποτέλεσμα.</p></div>`:
      '<div class="act"><button type="button" data-go="sol">Δεν βγαίνει, δείξε μου τη λύση</button></div>';
    /* η πιο πρόσφατη υπόδειξη πρώτη, κοντά στα κουτάκια */
    h+=P.steps.slice(0,p.help).map((s,j)=>stepHTML(s,j,p)).reverse().join('');
  }
  $('part').innerHTML=h;
  $('fig').innerHTML=X.fig?window.ST_SVG[X.fig]:window.ST_FIG&&!SET?window.ST_FIG(i,S.p.map(q=>q.done)):'';
  const e=$('end');e.hidden=!all();
  if(all()){const n=S.p.length,c=S.p.filter(q=>!q.help&&!q.seen&&!q.slip).length,w=X.fin?'βήματα':'ερωτήματα',nx=ITEMS.find(x=>x!==X&&!load(x).p.every(q=>q.done));
    e.innerHTML=`<h2>Το ολοκλήρωσες</h2><p>${c===n?`Έλυσες όλα τα ${w} χωρίς βοήθεια.`:c?`Χωρίς βοήθεια έλυσες ${c} από τα ${n} ${w}. Ξαναλύσε τα υπόλοιπα αύριο, χωρίς υποδείξεις.`:`Χρειάστηκες βοήθεια σε όλα τα ${w}. Ξαναλύσε το αύριο, χωρίς υποδείξεις.`}</p>
    ${X.fin?`<h3>${X.fin[0]}</h3><div class="sol">${X.fin[1].map(t=>`<p>${t}</p>`).join('')}</div>`:''}
    <h3>Τι κρατάς</h3><ul>${X.keep.map(k=>`<li>${k}</li>`).join('')}</ul>
    ${X.lab?`<p>${X.lab.text}</p>`:''}<div class="act">${X.lab?'<button type="button" class="pri" data-go="lab">Άνοιξε το πείραμα</button>':''}${SET?(nx?`<button type="button" data-item="${nx.h}">Επόμενο: ${nx.code}</button>`:'<button type="button" data-item="">Πες μας τη γνώμη σου</button>'):''}</div>`}
  save()}
function check(){const i=S.cur,P=X.parts[i],p=S.p[i];p.res={};
  (P.fields||[]).forEach(f=>p.res[f.id]=judge(f,p.v[f.id]));
  const r=Object.values(p.res);if(r.some(x=>x.s==='no'))p.tries++;
  if(r.every(x=>x.s==='ok'))p.done=1;draw()}
function go(a){const P=X.parts[S.cur],p=S.p[S.cur];
  if(a==='check')check();
  if(a==='help'&&p.help<P.steps.length){p.help++;draw();$('part').querySelector('.st').scrollIntoView({block:'center'})}
  if(a==='sol'){p.seen=1;draw()}
  if(a==='end')$('end').scrollIntoView({block:'start'});
  if(a==='lab'){$('labf').src=(X.lab.file||SET.lab)+'#act-'+X.lab.act;$('lab').hidden=false;document.body.style.overflow='hidden';$('labx').focus()}}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,p=S.p[S.cur];
  if('item' in d)show(d.item,1);
  else if(d.ch){const n=+d.ch;(p.sel=p.sel||[]).push(n);if(X.parts[S.cur].ch[n][1])p.done=1;else p.slip=1;draw()}
  else if(d.rate){const[q,a]=d.rate.split(',');FB[q]=FB[q]===a?'':a;keepFB();home()}
  else if(d.go==='copy')copy(b);
  else if(d.tab){S.cur=+d.tab;draw();$('tabs').scrollIntoView({block:'start'})}
  else if(d.go)go(d.go);
  else if(d.op){const[j,i]=d.op.split(',').map(Number);(p.pick[j]=p.pick[j]||[]).push(i);draw()}
  else if(d.k){const n=$(d.for),v=n.value;n.value=d.k==='/'||d.k==='√'?(v.includes(d.k)?v:v+d.k):/^[-−]/.test(v)?v.slice(1):'−'+v;p.v[d.for]=n.value;save();n.focus()}
  else if(b.id==='labx'){$('lab').hidden=true;$('labf').src='about:blank';document.body.style.overflow=''}
  else if(b.id==='again'){if(b.dataset.sure){S=mem[X.id]=blank(X);delete b.dataset.sure;b.textContent='Ξεκίνα από την αρχή';draw();scrollTo(0,0)}else{b.dataset.sure=1;b.textContent='Θα σβηστούν οι απαντήσεις σου. Πάτα ξανά για σίγουρα.'}}});
addEventListener('input',e=>{if(e.target.id==='fbt'){FB.t=e.target.value;keepFB();rep();return}const f=e.target.dataset.f;if(!f)return;S.p[S.cur].v[f]=e.target.value;save()});
addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f&&!S.p[S.cur].done)check();if(e.key==='Escape'&&!$('lab').hidden)$('labx').click()});
function head(){$('code').textContent=X.code==='Δ1.3'?'Άσκηση Δ1.3':X.code;$('src').textContent=(X.name?X.name+' · ':'')+X.book;$('given').innerHTML=X.given;
  $('opts').innerHTML=(X.opts||[]).map(o=>`<span>${o}</span>`).join('');$('sym').innerHTML=X.symbols||'';$('sym').hidden=!X.symbols;
  $('tabs').style.gridTemplateColumns=`repeat(${X.parts.length},1fr)`}

/* ---------- Φυλλάδιο: κατάλογος θεμάτων και γνώμη μαθητή ---------- */
const QS=[['h','Σε βοήθησαν οι υποδείξεις;',['Ναι','Λίγο','Όχι']],['d','Ήταν εύκολη η σελίδα;',['Ναι','Λίγο','Όχι']],['m','Τη θέλεις και στα υπόλοιπα φυλλάδια;',['Ναι','Δεν ξέρω','Όχι']]];
let FB={};try{FB=JSON.parse(localStorage.getItem('stemlab-study-fb:'+(SET||{}).id))||{}}catch(e){}
const keepFB=()=>{try{localStorage.setItem('stemlab-study-fb:'+SET.id,JSON.stringify(FB))}catch(e){}};
const report=()=>[`${SET.code} ${SET.title}`,...ITEMS.map(x=>`${x.code}: `+load(x).p.map((p,i)=>`${x.parts[i].k} ${status(p)}`).join(', ')),...QS.filter(q=>FB[q[0]]).map(q=>`${q[1]} ${FB[q[0]]}`),...(FB.t?['Σχόλιο: '+FB.t]:[])].join('\n');
const rep=()=>{const r=$('rep');if(r)r.textContent=report()};
function home(){
  $('home').innerHTML=`<h1>${SET.code} ${SET.title}</h1><p class="src">${SET.sub}</p><p>${SET.intro}</p>`+
   ITEMS.map(x=>{const q=load(x).p,d=q.filter(p=>p.done).length,w=q.some(p=>p.done||p.res||p.help||p.slip);return `<button type="button" class="item" data-item="${x.h}"><span><b>${x.code}</b>${x.name}</span><i>${d===q.length?'Έγινε ✓':w?`${d} από ${q.length}`:'Ξεκίνα'}</i></button>`}).join('')+
   `<p class="small">${SET.trial}</p><section class="card"><h2>Πες μας τη γνώμη σου</h2>`+
   QS.map(q=>`<p class="fq">${q[1]}</p><div class="rate">${q[2].map(a=>`<button type="button" data-rate="${q[0]},${a}" aria-pressed="${FB[q[0]]===a}">${a}</button>`).join('')}</div>`).join('')+
   `<p class="fq"><label for="fbt">Πού κόλλησες; Τι δεν κατάλαβε η σελίδα;</label></p><textarea id="fbt" rows="3" maxlength="600">${esc(FB.t||'')}</textarea>
   <p class="small">Το μήνυμα δεν στέλνεται μόνο του. Πάτα αντιγραφή και κάνε επικόλληση στο Class Hub. Γράφει και πώς έλυσες κάθε ερώτημα.</p>
   <pre id="rep"></pre><div class="act"><button type="button" class="pri" data-go="copy">Αντιγραφή μηνύματος</button></div></section>`;rep()}
async function copy(b){let ok=1;try{await navigator.clipboard.writeText(report())}catch(e){ok=0;const r=document.createRange();r.selectNodeContents($('rep'));const g=getSelection();g.removeAllRanges();g.addRange(r)}
  b.textContent=ok?'Αντιγράφηκε ✓':'Επίλεξε και αντίγραψε το κείμενο πιο πάνω';setTimeout(()=>{b.textContent='Αντιγραφή μηνύματος'},3500)}
function show(h,user){const x=ITEMS.find(i=>i.h===h);
  $('home').hidden=!!x;$('work').hidden=!x;
  if(x){X=x;S=load(x);head();draw()}else home();
  if(user){if(location.hash.slice(1)!==h)location.hash=h;scrollTo(0,0)}}
if(SET){$('back').hidden=false;addEventListener('hashchange',()=>{const h=location.hash.slice(1),on=$('work').hidden?'':X.h;if(h!==on)show(h)});show(location.hash.slice(1))}
else{head();draw()}
}
