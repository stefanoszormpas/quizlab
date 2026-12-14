/* ==========================================================================
   STEM LAB — απόδοση τύπων (§11). Τα $…$ στα κείμενα δράσεων, flashcards, εξάσκησης
   και ανασκόπησης αντικαθίστανται με τα έτοιμα SVG του window.SL_MATH (MathJax κατά το build).
   Χωρίς σύνδεση στο διαδίκτυο. Η σκηνή του πειράματος, οι ενδείξεις και οι λίστες επιλογής
   μένουν σε απλό κείμενο.
   ========================================================================== */
(function(){
  const M=window.SL_MATH||{},SKIP='svg,script,style,textarea,select,option,#metrics,#formula,#status';
  const RE=/\$([^$]+)\$/g;
  if(window.SL_MATH_DEFS){const d=document.createElement('div');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';d.setAttribute('aria-hidden','true');d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0">'+window.SL_MATH_DEFS+'</svg>';document.body.prepend(d)}
  function fill(t){
    const s=t.nodeValue,p=t.parentNode;if(!p||s.indexOf('$')<0||(p.closest&&p.closest(SKIP)))return;
    RE.lastIndex=0;if(!RE.test(s))return;RE.lastIndex=0;
    const frag=document.createDocumentFragment();let last=0,m;
    while((m=RE.exec(s))){
      if(m.index>last)frag.append(s.slice(last,m.index));
      const svg=M[m[1]];
      last=RE.lastIndex;
      if(svg){const sp=document.createElement('span');sp.className='sl-math';sp.innerHTML=svg;sp.setAttribute('role','img');sp.setAttribute('aria-label',m[1]);
        // η στίξη που ακολουθεί μένει στην ίδια γραμμή με τον τύπο
        const pm=/^[.,;:!·)»]+/.exec(s.slice(last));if(pm){sp.append(pm[0]);last+=pm[0].length;RE.lastIndex=last}
        frag.append(sp)}
      else frag.append(m[0])}
    if(last<s.length)frag.append(s.slice(last));
    p.replaceChild(frag,t);
  }
  function walk(n){
    if(n.nodeType===3){fill(n);return}
    if(n.nodeType!==1||n.closest(SKIP))return;
    const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),list=[];
    while(w.nextNode())if(w.currentNode.nodeValue.indexOf('$')>=0)list.push(w.currentNode);
    list.forEach(fill);
  }
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')fill(m.target);else m.addedNodes.forEach(walk)}})
    .observe(document.body,{childList:true,subtree:true,characterData:true});
  walk(document.body);
})();
