'use strict';
const boardEquations=(()=>{
 const voltageSources=new Set(['battery','cell','supply','ac']);
 const idealLinks=new Set(['switch','ammeter','galvanometer','fuse']);

 // Preserve the direction of traversal in both lines. For a negative
 // terminal voltage show e.g. 2 − (−4) so the substitution is explicit.
 function expression(items,numeric=false){
  return items.map(({sign,symbol,value},k)=>{
   const op=sign<0?(k?' − ':'−'):(k?' + ':'');
   if(!numeric)return op+symbol;
   if(!k&&value===0)return '0';
   const n=String(Math.abs(value));
   return op+(value<0?(k||sign<0?'(−'+n+')':'−'+n):n)
  }).join('')||'0'
 }
 function kvl(terms,parts,readings){
  const byId=new Map(parts.map(p=>[p.id,p]));
  const left=[],loads=[],internal=[];
  const add=(side,sign,label,id,v)=>side.push({
   sign,symbol:label+'<sub>'+id+'</sub>',value:Number.isFinite(v)?+v.toPrecision(4):null
  });
  for(const {id,partId,sign,v} of terms){
   const p=byId.get(partId);
   if(idealLinks.has(p.type))continue;
   // Each solver term is the signed drop in the chosen traversal.
   // Undo that sign to obtain V from terminal 0 to terminal 1.
   const terminal=v==null?null:sign*v;
   if(voltageSources.has(p.type)){
    // I is positive into the + terminal. V_r = −I r is positive on
    // discharge. Reconstruct instantaneous AC emf instead of using RMS.
    const i=readings[p.id]?.i;
    const loss=!p.r?0:Number.isFinite(i)?-i*p.r:null;
    const emf=terminal==null||loss==null?null:terminal+loss;
    add(left,-sign,'ε',id,emf);
    if(p.r)add(internal,-sign,'V','r,'+id,loss)
   }else if(p.type==='current'){
    add(left,-sign,'V',id,terminal)
   }else add(loads,sign,'V',id,terminal)
  }
  const right=loads.concat(internal);
  const formula=expression(left)+' = '+expression(right);
  if(terms.length===0||[...left,...right].some(t=>t.value==null))return {formula,numeric:'—'};
  const sum=items=>items.reduce((s,t)=>s+t.sign*t.value,0);
  const scale=[...left,...right].reduce((s,t)=>s+Math.abs(t.value),0);
  const relation=Math.abs(sum(left)-sum(right))>scale*1e-12?' ≈ ':' = ';
  return {formula,numeric:expression(left,true)+relation+expression(right,true)}
 }
 return {kvl}
})();
if(typeof module!=='undefined')module.exports=boardEquations;
