/* Εξάγει τα δημοσιευμένα κείμενα ενός εργαστηρίου σε Markdown: node shell/tools/export-texts.cjs <lab> <slug> <Όνομα>
   Πηγές: shell/actions-<lab>.json, shell/src/<lab>.html (activities, cards, questions), shell/meta-<lab>.js */
const fs=require('fs'),vm=require('vm');const [lab,slug,name]=process.argv.slice(2);
const src=fs.readFileSync(`shell/src/${lab}.html`,'utf8');
function arr(n){const i=src.search(new RegExp('\\b'+n+'\\s*=\\s*\\['));let s=src.indexOf('[',i),d=0,q=null;
 for(let k=s;k<src.length;k++){const c=src[k];if(q){if(c==='\\')k++;else if(c===q)q=null;continue}
  if(c==='"'||c==="'"||c==='`'){q=c;continue}if(c==='[')d++;if(c===']'&&--d===0)return vm.runInNewContext('('+src.slice(s,k+1)+')')}}
const w={};vm.runInNewContext(fs.readFileSync(`shell/meta-${lab}.js`,'utf8'),{window:w});const M=w.SL_QUIZ_META;
const A=JSON.parse(fs.readFileSync(`shell/actions-${lab}.json`,'utf8')),act=arr('activities'),C=arr('cards'),Q=arr('questions');
if(A.length!==act.length||Q.length!==M.tags.length||Q.length!==M.why.length)throw Error('μήκη');
const head=`> Παράγεται από τη δημοσιευμένη πηγή με \`shell/tools/export-texts.cjs\`. Μην το αλλάζεις με το χέρι.\n\n`;
let a=`# ${name} — Κείμενα δράσεων «Πρόβλεψε» (${A.length})\n\n`+head;
A.forEach((x,i)=>{a+=`**${i+1}. ${x.title}**\n${x.prompt.replace(/^Πρόβλεψε:/m,'**Πρόβλεψε:**')}\n*Ερμηνεία:* ${x.answer}\n*(Διάταξη \`${act[i][1]}\` · αρχικές ${JSON.stringify(act[i][2])} · μεταβολή ${JSON.stringify(act[i][3])})*\n\n`});
let b=`# ${name} — Flashcards (${C.length}) και ερωτήσεις (${Q.length})\n\n`+head+'## Flashcards\n\n';
C.forEach((x,i)=>{b+=`**${i+1}.** ${x[0]}\n→ ${x[1]}\n\n`});b+='## Ερωτήσεις (πρώτη επιλογή = σωστή)\n\n';
Q.forEach((x,i)=>{b+=`**${i+1}** [${M.tags[i].join(' · ')}] ${x[0]}\n`+x.slice(1).map((o,j)=>`- ${j?'':'✓ '}${o}`).join('\n')+`\n\n*Εξήγηση:* ${M.why[i]}\n\n`});
fs.writeFileSync(`shell/texts/${slug}-draseis.md`,a);fs.writeFileSync(`shell/texts/${slug}-kartes-erotiseis.md`,b);console.log(A.length,C.length,Q.length);
