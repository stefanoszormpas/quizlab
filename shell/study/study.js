/* STEM LAB · Μελέτη — μηχανή. Ο μαθητής λύνει στο χαρτί, γράφει αποτελέσματα,
   παίρνει μία υπόδειξη τη φορά και στο τέλος ανοίγει το πείραμα. Δεδομένα: window.ST_EX. */
{
const X=window.ST_EX,KEY='stemlab-study:'+X.id,$=i=>document.getElementById(i);
const blank=()=>({cur:0,p:X.parts.map(()=>({v:{},res:null,tries:0,help:0,pick:{},done:0,seen:0}))});
let S=blank();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.p&&o.p.length===X.parts.length)S=o}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* δεκτά: 0,83 · 0.83 · 5/6 · −5 · 40,8% */
function num(s){
  s=String(s).replace(/\s|%/g,'').replace(/[−–—]/g,'-').replace(/,/g,'.').replace(/^\+/,'');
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
const status=p=>p.done?(p.seen?'με τη λύση':p.help?'με βοήθεια':'χωρίς βοήθεια'):p.res?'σε εξέλιξη':'δεν λύθηκε';
const all=()=>S.p.every(p=>p.done);

function stepHTML(st,j,p){
  let h=`<div class="st"><h3>Υπόδειξη ${j+1}</h3>`;
  if(st.q){const pk=p.pick[j]||[],won=pk.some(i=>st.o[i][1]);
    h+=`<p>${st.q}</p>`+st.o.map((o,i)=>`<button type="button" class="op ${pk.includes(i)?(o[1]?'ok':'no'):''}" data-op="${j},${i}" ${won||pk.includes(i)?'disabled':''}>${o[0]}</button>`+(pk.includes(i)?`<p class="msg ${o[1]?'ok':'no'}">${o[2]}</p>`:'')).join('');
    if(won&&j===p.help-1)h+='<p class="paper">Συνέχισε στο χαρτί σου.</p>'}
  else h+=`<p>${st.h}</p>`+(st.m||[]).map(m=>`<div class="eq">$${m}$</div>`).join('')+(st.e?`<p>${st.e}</p>`:'')+(j===p.help-1?'<p class="paper">Συνέχισε στο χαρτί σου.</p>':'');
  return h+'</div>'}
const pending=(P,p)=>{const j=p.help-1;return j>=0&&P.steps[j].q&&!(p.pick[j]||[]).some(i=>P.steps[j].o[i][1])};

function draw(){
  const i=S.cur,P=X.parts[i],p=S.p[i];
  $('tabs').innerHTML=X.parts.map((q,n)=>`<button type="button" role="tab" id="tab${n}" aria-selected="${n===i}" data-tab="${n}"><b>${q.k}</b><span>${status(S.p[n])}</span></button>`).join('');
  let h=`<p class="ask">${P.k}. ${P.ask}</p>`;
  if(P.need&&i&&!S.p[i-1].done)h+=`<p class="small">${P.need}</p>`;
  if(!p.done)h+=`<p class="small">${P.note}</p>`;
  for(const f of P.fields){const r=p.res&&p.res[f.id];
    h+=`<div class="f ${r?(r.s==='ok'?'ok':'no'):''}"><label for="${f.id}">${f.label}</label><input id="${f.id}" data-f="${f.id}" aria-label="${f.name}" inputmode="decimal" autocomplete="off" enterkeyhint="done" maxlength="14" value="${esc(p.v[f.id]||'')}" ${p.done?'readonly':''}><span>${f.unit}</span>`+
      (p.done?'':`<button type="button" class="key" data-k="-" data-for="${f.id}" aria-label="Αλλαγή προσήμου">±</button>`+(f.frac?`<button type="button" class="key" data-k="/" data-for="${f.id}" aria-label="Γραμμή κλάσματος">/</button>`:''))+'</div>';
    if(r&&r.t)h+=`<p class="msg ${r.s==='ok'?'ok':'no'}">${r.t}</p>`}
  if(p.done){
    h+=`<p class="msg ok"><b>Σωστό${p.help||p.seen?'.':', και χωρίς βοήθεια!'}</b></p>`;
    h+=`<details class="sol"><summary>Δες πώς γράφεται η λύση</summary>${P.sol.map(s=>`<p>${s}</p>`).join('')}</details>`;
    const n=S.p.findIndex(q=>!q.done);
    h+=`<div class="act">${n>=0?`<button type="button" class="pri" data-tab="${n}">Πήγαινε στο ${X.parts[n].k}</button>`:'<button type="button" class="pri" data-go="end">Δες το πείραμα</button>'}</div>`;
  }else{
    const wait=pending(P,p),left=P.steps.length-p.help;
    h+=`<div class="act"><button type="button" class="pri" data-go="check">Έλεγξε το αποτέλεσμα</button>`+
      (left&&!wait?`<button type="button" data-go="help">${p.help?'Κόλλησα πάλι, άλλη υπόδειξη':'Κόλλησα, θέλω υπόδειξη'}</button>`:'')+'</div>';
    if(!left&&!wait)h+=p.seen?`<div class="st sol"><h3>Η λύση</h3>${P.sol.map(s=>`<p>${s}</p>`).join('')}<p class="paper">Γράψε την στο χαρτί σου και συμπλήρωσε το αποτέλεσμα.</p></div>`:
      '<div class="act"><button type="button" data-go="sol">Δεν βγαίνει, δείξε μου τη λύση</button></div>';
    /* η πιο πρόσφατη υπόδειξη πρώτη, κοντά στα κουτάκια */
    h+=P.steps.slice(0,p.help).map((s,j)=>stepHTML(s,j,p)).reverse().join('');
  }
  $('part').innerHTML=h;
  $('fig').innerHTML=window.ST_FIG(i,S.p.map(q=>q.done));
  const e=$('end');e.hidden=!all();
  if(all()){const c=S.p.filter(q=>!q.help&&!q.seen).length;
    e.innerHTML=`<h2>Η άσκηση λύθηκε</h2><p>${c===S.p.length?'Έλυσες και τα τρία ερωτήματα χωρίς βοήθεια.':c?`Χωρίς βοήθεια έλυσες ${c} από τα ${S.p.length} ερωτήματα. Ξαναλύσε τα υπόλοιπα αύριο, χωρίς υποδείξεις.`:'Χρειάστηκες βοήθεια σε όλα τα ερωτήματα. Ξαναλύσε την άσκηση αύριο, χωρίς υποδείξεις.'}</p>
    <p><b>Τι κρατάς από αυτή την άσκηση</b></p><ul>${X.keep.map(k=>`<li>${k}</li>`).join('')}</ul>
    <p>${X.lab.text}</p><div class="act"><button type="button" class="pri" data-go="lab">Άνοιξε το πείραμα</button></div>`}
  save()}
function check(){const i=S.cur,P=X.parts[i],p=S.p[i];p.res={};
  P.fields.forEach(f=>p.res[f.id]=judge(f,p.v[f.id]));
  const r=Object.values(p.res);if(r.some(x=>x.s==='no'))p.tries++;
  if(r.every(x=>x.s==='ok'))p.done=1;draw()}
function go(a){const P=X.parts[S.cur],p=S.p[S.cur];
  if(a==='check')check();
  if(a==='help'&&p.help<P.steps.length){p.help++;draw();$('part').querySelector('.st').scrollIntoView({block:'center'})}
  if(a==='sol'){p.seen=1;draw()}
  if(a==='end')$('end').scrollIntoView({block:'start'});
  if(a==='lab'){$('labf').src=X.lab.file+'#act-'+X.lab.act;$('lab').hidden=false;document.body.style.overflow='hidden';$('labx').focus()}}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,p=S.p[S.cur];
  if(d.tab){S.cur=+d.tab;draw();$('tabs').scrollIntoView({block:'start'})}
  else if(d.go)go(d.go);
  else if(d.op){const[j,i]=d.op.split(',').map(Number);(p.pick[j]=p.pick[j]||[]).push(i);draw()}
  else if(d.k){const n=$(d.for),v=n.value;n.value=d.k==='/'?(v.includes('/')?v:v+'/'):/^[-−]/.test(v)?v.slice(1):'−'+v;p.v[d.for]=n.value;save();n.focus()}
  else if(b.id==='labx'){$('lab').hidden=true;$('labf').src='about:blank';document.body.style.overflow=''}
  else if(b.id==='again'){if(b.dataset.sure){S=blank();delete b.dataset.sure;b.textContent='Ξεκίνα από την αρχή';draw();scrollTo(0,0)}else{b.dataset.sure=1;b.textContent='Θα σβηστούν οι απαντήσεις σου. Πάτα ξανά για σίγουρα.'}}});
addEventListener('input',e=>{const f=e.target.dataset.f;if(!f)return;S.p[S.cur].v[f]=e.target.value;save()});
addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f&&!S.p[S.cur].done)check();if(e.key==='Escape'&&!$('lab').hidden)$('labx').click()});
$('code').textContent='Άσκηση '+X.code;$('src').textContent=X.book;$('given').innerHTML=X.given;$('sym').innerHTML=X.symbols;
draw();
}
