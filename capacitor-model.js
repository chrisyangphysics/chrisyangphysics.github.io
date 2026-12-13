// Orthographic teaching models. The plate gap and charge symbols are exaggerated.
const capacitorModel=(()=>{
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const gradient=(id,stops,axis='x2="1" y2=".45"')=>`<linearGradient id="${id}" ${axis}>${stops.map(([offset,color])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient>`;
 function apparatus(id,mini=false){
   const paint=n=>`url(#${id}${n})`;
   const metal=(i,colors)=>gradient(id+i,colors.map((c,j)=>[j/(colors.length-1),c]));
   const frame=`<defs>
    ${metal(0,['#83331d','#c55329','#f78a54','#fbb079','#db5e2a','#af3918','#ec7442'])}
    ${metal(1,['#063c44','#11737a','#2f9b9b','#79ccc1','#23908c','#086364','#118081'])}
    ${gradient(id+'lead',[[0,'#435351'],[.22,'#a5b4aa'],[.38,'#fffff3'],[.65,'#839694'],[1,'#344544']],'x2="0" y2="1"')}
    ${gradient(id+'field',[[0,'#e3642b'],[.5,'#ccac70'],[1,'#128e90']],'gradientUnits="userSpaceOnUse" x1="-60" x2="60" y2="0"')}
    <radialGradient id="${id}shade"><stop stop-color="#143737" stop-opacity=".32"/><stop offset="1" stop-color="#173432" stop-opacity="0"/></radialGradient>
    <pattern id="${id}grain" width="3" height="4" patternUnits="userSpaceOnUse"><path d="M0 .5h3" stroke="#fff" stroke-opacity=".22" stroke-width=".55"/><path d="M0 3h3" stroke="#000" stroke-opacity=".14" stroke-width=".5"/></pattern>
   </defs>`;
   function plate(i){
     const rim=i?'#06484d':'#8b3519',gleam=i?'#b9fff4':'#ffe3b9';
     return `<g stroke-linejoin="round">
     <path d="M-70 -78L54 -154l16 5V84l-124 76-16-5Z" fill="${rim}" stroke="${rim}" stroke-width="3"/>
     <path d="M-70 -78L54 -154l16 5-124 76Z" fill="${gleam}" stroke="${rim}"/>
     <path d="M-68 -78l15 5v231l-15-4Z" fill="${paint(i)}"/>
     <g transform="matrix(1 -.613 0 1 -54 -73)">
      <rect width="124" height="232" rx="2" fill="${paint(i)}" stroke="${gleam}" stroke-width="2"/>
      <rect width="124" height="232" fill="${paint('grain')}"/>
      <rect x="5" y="5" width="114" height="222" rx="2" stroke="${gleam}" stroke-opacity=".6" fill="none"/>
      <g class="polarity">${repeat(15,j=>`<g transform="translate(${24+j%3*38} ${30+43*Math.floor(j/3)})">
       <circle r="12.5" fill="${rim}" opacity=".75"/><circle r="12.5" cy="-1" stroke="${gleam}" fill="none" stroke-opacity=".56"/>
       <path d="M-6 0h12${i?'':'M0 -6V6'}" stroke="#fffcf0" stroke-linecap="round" stroke-width="3.2"/></g>`)}</g>
     </g></g>`;
   }
   const dial=`<g fill="none" stroke="currentColor" opacity=".48">
    <circle r="197" stroke-dasharray="2 6"/><circle r="175" opacity=".35"/>
    ${repeat(96,j=>`<path transform="rotate(${j*3.75})" d="M0 -209v${j%4?5:12}"/>`)}
    <path d="M0 -217V188M-285 0h570" stroke-dasharray="5 6"/>
    <path d="M-245 -147h16m-8 -8v16M229 147h16m-8 -8v16"/></g>`;
   const lead=`<rect x="0" y="-6" width="130" height="12" rx="5" fill="${paint('lead')}"/>
    <ellipse rx="12" ry="24" fill="#283e3d"/><rect x="0" y="-18" width="21" height="36" fill="${paint('lead')}"/><ellipse cx="21" rx="6" ry="18" fill="#62736f"/><rect x="19" y="-6" width="19" height="12" fill="${paint('lead')}"/>`;
   return `<svg viewBox="0 0 600 444" aria-hidden="true"><g transform="translate(300 218)">${frame}${mini?'':dial}
    <ellipse cy="181" rx="229" ry="23" fill="${paint('shade')}"/>
    <g data-left><g transform="translate(-31 0) scale(-1 1)">${lead}</g>${plate(0)}</g>
    <g data-right>${plate(1)}<g transform="translate(8 0)">${lead}</g></g>
    <g class="field">${repeat(5,j=>`<g transform="translate(0 ${j*42-83})"><path d="M-60 0H60" stroke="${paint('field')}" stroke-width="2.8"/><path d="M-7 -6L6 0 -7 6Z" fill="var(--ink)"/></g>`)}</g>
    </g></svg>`;
 }
 function setGap(el,gap,charge=1,area=200){
   const scale=.64+.36*Math.sqrt(area/200);
   const spread=95+gap*10;
   el.querySelector('[data-left]').setAttribute('transform',`translate(-${spread} 0) scale(1 ${scale})`);
   el.querySelector('[data-right]').setAttribute('transform',`translate(${spread} 0) scale(1 ${scale})`);
   const field=el.querySelector('.field');
   field.setAttribute('transform',`translate(8 0) scale(${(spread-62)/60} ${scale})`);
   field.style.opacity=charge?Math.min(1,.45+charge):0;
   el.querySelectorAll('.polarity').forEach(g=>g.style.opacity=charge?Math.min(1,.55+charge):0);
 }
 function sphere(r,q){
   const a=48+r*4;
   return `<svg viewBox="0 0 600 444" aria-hidden="true"><defs><radialGradient id="metal" cx=".32" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".38" stop-color="#ade3d7"/><stop offset=".75" stop-color="#36938c"/><stop offset=".94" stop-color="#15565b"/><stop offset="1" stop-color="#6fa8a8"/></radialGradient></defs>
   <g transform="translate(300 220)">
   ${q?repeat(16,i=>`<g transform="rotate(${i*22.5})" stroke="var(--rust)" stroke-width="2.6"><path d="M${a} 0H207M183 -6l10 6-10 6" fill="none"/></g>`):''}
   <circle r="${a}" fill="url(#metal)" stroke="var(--teal)" stroke-width="2"/>
   ${q?repeat(16,i=>`<g transform="rotate(${i*22.5}) translate(${a-12} 0) rotate(${-i*22.5})"><circle r="8" fill="#194946"/><path d="M-5 0h10m-5-5v10" stroke="white" stroke-width="2"/></g>`):''}
   <path d="M0 0L${.981*a} ${.195*a}" stroke="#123e42" stroke-width="3"/><circle r="5" fill="#123e42"/>
   <text x="20" y="2" font-size="26" fill="#123e42" font-style="italic">r</text></g></svg>`;
 }
 return {apparatus,setGap,sphere};
})();
