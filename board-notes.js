'use strict';
// Annotations live in drawing coordinates. Only plain data is saved with the circuit.
const boardNotes=(()=>{
 const limit=100,maxPoints=400;
 const inks=[['#ffadb2','#ad1843'],['#81edff','#0056ba'],['#d7ff84','#367007']];
 const subscript=text=>text.trim().replace(/\b([IVR])_?(\d+)\b/gi,(_,letter,n)=>letter+n.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]));
 const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,Math.round(x)));
 const point=({x,y})=>[clamp(x,-410,1250),clamp(y,-270,830)];
 function validate(items){
  if(items===undefined)return [];
  if(!Array.isArray(items)||items.length>limit)throw Error('notes');
  return items.map(({kind,ink,points,text})=>{
   if(!['text','arrow','pen'].includes(kind)||!Number.isInteger(ink)||!inks[ink]||
      !Array.isArray(points)||!points.length||points.length>maxPoints||
      (kind==='arrow'&&points.length!==2)||(kind==='text'&&(points.length!==1||typeof text!=='string'||
       !text.trim()||text.length>32||/[\x00-\x1f]/.test(text))))throw Error('note');
   const clean=points.map(p=>{
    if(!Array.isArray(p)||p.length!==2||!p.every(Number.isInteger)||
       p[0]<-410||p[0]>1250||p[1]<-270||p[1]>830)throw Error('point');
    return [...p]
   });
   return {kind,ink,points:clean,...(kind==='text'?{text}:{})}
  })
 }
 function bounds({kind,points,text}){
  const x=points.map(p=>p[0]),y=points.map(p=>p[1]);
  const w=kind==='text'?Math.ceil([...text].reduce((n,c)=>n+(/[^\x20-\x7e₀-₉]/.test(c)?13:8),3)):8;
  const h=kind==='text'?17:8;
  return {left:Math.min(...x)-w,right:Math.max(...x)+w,top:Math.min(...y)-h,bottom:Math.max(...y)+h}
 }
 function move(item,dx,dy){
  const b=bounds(item),x=clamp(dx,-418-b.left,1258-b.right),y=clamp(dy,-278-b.top,838-b.bottom);
  return {...item,points:item.points.map(([a,b])=>[a+x,b+y])}
 }
 // Reserve short stretches of ink, not an entire area circled by a teacher.
 function obstacles(items){
  const boxes=[];
  for(const item of items){
   if(item.kind==='text'||item.points.length===1){boxes.push(bounds(item));continue}
   const pts=item.points;
   if(item.kind==='arrow'){
    const [[x,y],[u,v]]=pts,n=Math.ceil(Math.min(Math.abs(u-x),Math.abs(v-y))/28)||1;
    for(let k=0;k<n;k++)boxes.push(bounds({points:[k,k+1].map(j=>[x+(u-x)*j/n,y+(v-y)*j/n])}))
   }else{
    const step=Math.ceil(pts.length/12);
    for(let k=0;k<pts.length-1;k+=step)boxes.push(bounds({points:pts.slice(k,k+step+1)}))
   }
  }
  return boxes
 }
 function markup(items,background,edit=false){
  const bg=background==='white'?'#fff':background==='black'?'#000':'#0d2b3b';
  return items.map(({kind,points,ink,text},i)=>{
   const color=inks[ink][+(background==='white')],[[x,y],[u,v]=[x,y]]=points;
   const start=edit?`<g data-note="${i}">`:'<g>';
   if(kind==='text')return start+`<text x="${x}" y="${y+8}" fill="${color}" stroke="${bg}" stroke-width="5" paint-order="stroke" stroke-linejoin="round" font-size="26" font-weight="700" text-anchor="middle">${escape(text)}</text></g>`;
   const d='M'+points.join(' L')+(points.length===1?' l0.1 0':'');
   const hit=edit?`<path d="${d}" fill="none" stroke="transparent" stroke-width="18"/>`:'';
   const head=kind==='arrow'?`<path transform="translate(${u} ${v}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})" d="M-13 -7L0 0L-13 7"/>`:'';
   return start+hit+`<g stroke="${color}" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/>${head}</g></g>`
  }).join('')
 }
 return {limit,maxPoints,inks,subscript,point,validate,move,bounds,obstacles,markup}
})();
if(typeof module!=='undefined')module.exports=boardNotes;
