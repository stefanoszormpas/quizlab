/* Σχήμα της Δ1.3: αλλάζει με το ερώτημα και δείχνει μόνο όσα έχει ήδη βρει ο μαθητής. */
window.ST_FIG=(i,done)=>{
  const Y=96,t=(x,y,s,c='#1b2433',a='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="14" font-weight="650">${s}</text>`;
  const arr=(x1,x2,y,c)=>{const d=x2>x1?1:-1;return `<path d="M${x1} ${y}H${x2-d*6}" stroke="${c}" stroke-width="3"/><path d="M${x2} ${y}l${-d*10} -5v10z" fill="${c}"/>`};
  const sub=(a,b,p='')=>`<tspan font-style="italic">${a}</tspan><tspan font-size="10" dy="4">${b}</tspan><tspan dy="-4">${p}</tspan>`;
  const spring=(a,b)=>{const n=9,w=(b-a-16)/n;let p=`M${a} ${Y-20}h8`;for(let k=0;k<n;k++)p+=`l${w/4} -9l${w/2} 18l${w/4} -9`;return `<path d="${p}h8" fill="none" stroke="#3d4a5c" stroke-width="2" stroke-linejoin="round"/>`};
  const bx=i===2?214:186,mx=i===0?52:i===1?(done[0]?140:166):40;
  let o=`<path d="M10 ${Y}H336" stroke="#3d4a5c" stroke-width="2"/>`+Array.from({length:22},(_,k)=>`<path d="M${16+k*15} ${Y}l-6 7" stroke="#8a96a8"/>`).join('')+
   `<path d="M336 ${Y}V44" stroke="#3d4a5c" stroke-width="3"/>`+spring(bx+46,336)+
   `<rect x="${bx}" y="${Y-40}" width="46" height="40" rx="3" fill="#f6c48f" stroke="#a04c00" stroke-width="1.5"/>`+t(bx+23,Y-15,sub('m','2'))+
   `<circle cx="${mx}" cy="${Y-16}" r="16" fill="#a9c8f5" stroke="#1d4fa8" stroke-width="1.5"/>`+t(mx,Y-12,sub('m','1'))+t(i===2?298:292,Y-38,'<tspan font-style="italic">k</tspan>','#3d4a5c');
  const B='#1d4fa8',A='#a04c00';let cap;
  if(i===0){o+=arr(mx+20,mx+84,Y-16,B)+t(mx+52,Y-26,sub('υ','1')+' = 7 m/s',B);cap='Πριν από την κρούση'}
  if(i===1){cap='Αμέσως μετά την κρούση';if(done[0])o+=arr(mx-20,mx-70,Y-16,B)+t(mx-66,Y-30,'5 m/s',B)+arr(bx+23,bx+53,Y-50,A)+t(bx+23,Y-58,'2 m/s',A)}
  if(i===2){cap='Στη μέγιστη συσπείρωση';o+=`<path d="M186 ${Y-52}V${Y+16}" stroke="#566274" stroke-dasharray="4 3"/><path d="M214 ${Y-40}V${Y+16}" stroke="#566274" stroke-dasharray="4 3"/>`+t(200,Y+30,'<tspan font-style="italic">x</tspan> = 0,2 m','#566274')}
  return `<svg viewBox="0 0 350 132" role="img" aria-label="${cap}: σφαίρα m1, σώμα m2 και ελατήριο στερεωμένο σε τοίχο">${t(10,18,cap,'#566274','start')}${o}</svg>`};
