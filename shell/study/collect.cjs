/* Μαζεύει όλους τους τύπους μιας σελίδας Μελέτης για το math-table.cjs, και με --check ελέγχει ότι κανένας δεν λείπει.
   Τύπος που λείπει κολλάει τη σελίδα, γι' αυτό ο έλεγχος γίνεται πάντα πριν από τη δημοσίευση. */
const fs=require('fs'),path=require('path'),vm=require('vm'),[ex,chk]=process.argv.slice(2),S=path.resolve(__dirname,'..');
const c=vm.createContext({window:{}});const run=f=>vm.runInContext(fs.readFileSync(path.join(S,f),'utf8'),c);run(`meta-study-${ex}.js`);
const all=new Set(),w=o=>{if(typeof o==='string')for(const m of o.matchAll(/\$([^$]+)\$/g))all.add(m[1]);else if(o&&typeof o==='object'){(o.m||[]).forEach&&o.h&&(o.m||[]).forEach(t=>all.add(t));Object.values(o).forEach(w)}};
w(c.window.ST_SET||c.window.ST_EX);
if(chk){run(`math-study-${ex}.js`);const miss=[...all].filter(t=>!c.window.SL_MATH[t]);console.log(all.size,'τύποι, λείπουν',miss.length,miss);process.exit(miss.length?1:0)}
fs.writeFileSync(path.join(S,`actions-study-${ex}.json`),JSON.stringify([...all].map(t=>'$'+t+'$'),null,1)+'\n');
