/* STEM LAB — προαπόδοση τύπων LaTeX με MathJax (§11) για ένα εργαστήριο.
   Μαζεύει κάθε $…$ από την πηγή του εργαστηρίου, το actions-<lab>.json και το meta-<lab>.js
   και γράφει το shell/math-<lab>.js (window.SL_MATH = {LaTeX: SVG}). Η σελίδα δεν φορτώνει MathJax:
   το math-render.js απλώς βάζει τα έτοιμα SVG στη θέση των $…$.
   Χρήση (μία φορά: npm i mathjax-full@3):
     node shell/tools/math-table.cjs faraday shell/src/faraday.html
   Ξανατρέχει κάθε φορά που αλλάζουν τύποι στα κείμενα. */
const fs=require('fs'),path=require('path');
const {mathjax}=require('mathjax-full/js/mathjax.js');
const {TeX}=require('mathjax-full/js/input/tex.js');
const {SVG}=require('mathjax-full/js/output/svg.js');
const {liteAdaptor}=require('mathjax-full/js/adaptors/liteAdaptor.js');
const {RegisterHTMLHandler}=require('mathjax-full/js/handlers/html.js');
const {AllPackages}=require('mathjax-full/js/input/tex/AllPackages.js');
const [lab,src]=process.argv.slice(2);
if(!lab||!src){console.error('Χρήση: node shell/tools/math-table.cjs <lab> <πηγή.html>');process.exit(1)}
const root=path.resolve(__dirname,'..','..');
const files=[src,`shell/actions-${lab}.json`,`shell/meta-${lab}.js`].map(f=>path.join(root,f)).filter(f=>fs.existsSync(f));
const set=new Set();
for(const f of files){let s=fs.readFileSync(f,'utf8');
  // στην πηγή .html κοιτάμε μόνο τα δεδομένα (flashcards, ερωτήσεις), όχι τον κώδικα
  if(f.endsWith('.html')){const a=s.indexOf('const cards='),b=s.indexOf('/* ---------- Βοηθητικά');s=a>=0&&b>a?s.slice(a,b):''}
  // σε JSON/JS οι ανάποδες κάθετοι είναι διπλές μέσα σε συμβολοσειρές
  s=s.replace(/\\\\/g,'\\');
  for(const m of s.matchAll(/\$([^$\n"]+)\$/g))set.add(m[1])}
// Ελληνικά μέσα σε \text: εκτίμηση πλάτους γράμματος
const adaptor=liteAdaptor({unknownCharWidth:.52});RegisterHTMLHandler(adaptor);
const doc=mathjax.document('',{InputJax:new TeX({packages:AllPackages}),OutputJax:new SVG({fontCache:'global',mtextInheritFont:true})});
const out={};
for(const tex of [...set].sort()){
  const node=doc.convert(tex,{display:false,em:16,ex:8,containerWidth:1280});
  let svg=adaptor.innerHTML(node);
  // Ελληνικό κείμενο σε \text (π.χ. τελ, αρχ, συν): ενώνουμε τα γράμματα σε ένα <text>,
  // ώστε ο browser να τα στοιχίσει φυσικά με τη γραμματοσειρά της σελίδας
  svg=svg.replace(/<g data-mml-node="mtext"([^>]*)>((?:<text [^>]*>[^<]*<\/text>)+)<\/g>/g,(all,attr,texts)=>{
    const parts=[...texts.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)];if(parts.length<2)return all;
    return `<g data-mml-node="mtext"${attr}><text ${parts[0][1]}>${parts.map(x=>x[2]).join('')}</text></g>`});
  if(/data-mjx-error|merror/.test(svg))console.warn('Σφάλμα LaTeX:',tex);
  out[tex]=svg;
}
// κοινά σχήματα γραμμάτων (global font cache): μπαίνουν μία φορά στη σελίδα
const defs=adaptor.outerHTML(doc.outputJax.fontCache.getCache());
const dest=path.join(root,'shell',`math-${lab}.js`);
fs.writeFileSync(dest,`/* Παράγεται αυτόματα από shell/tools/math-table.cjs — μην το επεξεργάζεσαι με το χέρι. */\nwindow.SL_MATH=${JSON.stringify(out)};\nwindow.SL_MATH_DEFS=${JSON.stringify(defs)};\n`);
console.log(`${path.relative(root,dest)}: ${Object.keys(out).length} τύποι, ${Math.round(fs.statSync(dest).size/1024)} KB`);
