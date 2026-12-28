'use strict';
// Traces are functions of time in cycles. Keep RMS and instantaneous data
// separate: adding unsigned RMS magnitudes generally violates Kirchhoff's laws.
const boardSignals=(()=>{
 const solver=typeof module!=='undefined'?require('./board-solver.js'):boardSolver;
 const tau=2*Math.PI;
 const clean=v=>Math.abs(v)<1e-11?0:v;
 function harmonic(mean,re=0,im=0){
  if(mean==null||re==null||im==null)return null;
  const peak=Math.SQRT2*Math.hypot(re,im);
  return {mean,peak,min:mean-peak,max:mean+peak,rms:Math.hypot(mean,re,im),
   phase:peak?Math.atan2(im,re)*360/tau:null,
   at:t=>clean(mean+Math.SQRT2*(re*Math.sin(tau*t)+im*Math.cos(tau*t)))}
 }
 function sampled(values){
  if(values.some(v=>v==null))return null;
  const n=values.length,mean=values.reduce((a,b)=>a+b,0)/n;
  const min=Math.min(...values),max=Math.max(...values);
  // A symmetric bridge produces the same voltages in both half-cycles.
  // Compare the traces so rewiring the bridge changes the CRO reading too.
  const span=max-min;
  const repeats=span<1e-10?0:values.slice(0,n/2).every((v,i)=>Math.abs(v-values[i+n/2])<=span*1e-7)?2:1;
  return {mean,min,max,repeats,peak:Math.max(Math.abs(min),Math.abs(max)),phase:null,
   rms:Math.sqrt(values.reduce((sum,v)=>sum+v*v,0)/n),
   at(t){
    const pos=(t-Math.floor(t))*n,j=Math.floor(pos)%n;
    return clean(values[j]+(pos-Math.floor(pos))*(values[(j+1)%n]-values[j]))
   }}
 }
 const failed=(frequency,error)=>({frequency,traces:{},at:()=>({error,readings:{},nodes:[],loops:[]})});
 function analyse(parts,wires){
  const sources=parts.filter(p=>p.type==='ac'),frequency=sources[0]?.frequency||0;
  if(!sources.length){
   const dc=solver.solve(parts,wires),traces={};
   for(const [id,r] of Object.entries(dc.readings))traces[id]={v:harmonic(r.v),i:harmonic(r.i)};
   return {frequency:0,traces,at:()=>dc}
  }
  if(!frequency||sources.some(p=>p.frequency!==frequency))return failed(frequency,'frequency');
  if(parts.some(p=>p.type==='diode'||p.type==='led'))return rectifier(parts,wires,frequency);
  const ph=solver.solve(parts,wires,frequency);
  if(ph.error&&ph.error!=='indeterminate')return failed(frequency,ph.error);
  const bias=parts.some(p=>['battery','supply','cell','current'].includes(p.type)&&p.value!==0);
  const dc=bias?solver.solve(parts,wires):null;
  if(dc?.error&&dc.error!=='indeterminate')return failed(frequency,dc.error);
  const traces={};
  for(const p of parts){
   const id=p.id,r=ph.readings[id],b=dc?.readings[id];
   if(p.type==='junction')continue;
   const v=harmonic(b?b.v:0,r.v,r.qv),i=harmonic(b?b.i:0,r.i,r.qi);
   const power=!i||!v||r.currents?null:clean(v.mean*i.mean+r.v*r.i+r.qv*r.qi);
   const t=traces[id]={v,i,power,shorted:r.shorted||b?.shorted};
   if(r.currents){
    for(const key of ['currents','voltages']){
     t[key]=r[key].map((val,k)=>harmonic(b?b[key][k]:0,val,r['q'+key][k]))
    }
   }
   if(p.type==='fuse')t.overload=i&&i.rms>p.value+1e-12
  }
  function at(t){
   const readings={};
   for(const [id,r] of Object.entries(traces)){
    const now=readings[id]={i:r.i?.at(t)??null,v:r.v?.at(t)??null,overload:r.overload,shorted:r.shorted};
    if(r.currents){
     now.currents=r.currents.map(i=>i?.at(t)??null);
     now.voltages=r.voltages.map(v=>v?.at(t)??null)
    }
   }
   function term(s,k){
    const r=readings[s.partId],a=s.id.endsWith('a');
    const value=s.id===s.partId?r[k]:k==='v'?r.voltages[+!a]:
     a?r.currents[0]:r.currents[1]===null?null:-r.currents[1];
    return {...s,[k]:value===null?null:value*s.sign||0}
   }
   const nodes=ph.nodes.map(({id,terminals,terms})=>({id,terminals,terms:terms.map(s=>term(s,'i'))}));
   const loops=ph.loops.map(({terms})=>({terms:terms.map(s=>term(s,'v'))}));
   return {readings,nodes,loops,error:ph.error||dc?.error||null}
  }
  return {frequency,traces,at}
 }

 // A diode with purely resistive loads has no memory. Solve the same
 // piecewise-linear circuit at each phase, including reverse bias.
 function rectifier(parts,wires,frequency){
  if(parts.some(p=>p.type==='capacitor'||p.type==='inductor'))return failed(frequency,'nonlinear');
  const frames=[],n=180,traces={};
  const instant=t=>solver.solve(parts.map(p=>p.type==='ac'?
   {...p,type:'supply',value:clean(Math.SQRT2*p.value*Math.sin(tau*(t+(p.phase??0)/360)))}:p),wires);
  for(let k=0;k<n;k++){
   const s=instant(k/n);
   if(s.error&&s.error!=='indeterminate')return failed(frequency,s.error);
   frames.push(s.readings)
  }
  for(const {type,id} of parts){
   if(type==='junction')continue;
   const v=sampled(frames.map(r=>r[id].v)),i=sampled(frames.map(r=>r[id].i));
   const power=!v||!i||type==='potentiometer'?null:frames.reduce((sum,r)=>sum+r[id].i*r[id].v,0)/n;
   traces[id]={v,i,power}
  }
  return {frequency,traces,sampled:true,at(t){
   const s=instant(t);
   for(const p of parts)if(p.type==='fuse'&&s.readings[p.id])s.readings[p.id].overload=traces[p.id].i?.rms>p.value;
   return s
  }}
 }
 return {analyse}
})();
if(typeof module!=='undefined')module.exports=boardSignals;
