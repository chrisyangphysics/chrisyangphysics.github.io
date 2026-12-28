'use strict';
// Presentation calculations consume the same instantaneous readings as KCL/KVL.
const boardMeasurements=(()=>{
 function analyse(circuit,solution,zero){
  const net=new Map(),adj=new Map(),contacts=new Map(),neighbors=new Map();
  for(const n of solution.nodes){adj.set(n,[]);for(const t of n.terminals)net.set(t,n)}
  function edge(a,b,diff,contact=false){
   if(!a||!b||!Number.isFinite(diff))return;
   adj.get(a).push([b,-diff]);adj.get(b).push([a,diff]);
   if(contact&&diff===0){
    const group=new Set([...(contacts.get(a)||[a]),...(contacts.get(b)||[b])]);
    for(const n of group)contacts.set(n,group)
   }
  }
  const amps=new Map();
  for(const p of circuit.parts){
   const r=solution.readings[p.id],a=net.get(p.id+':0'),b=net.get(p.id+':1'),tap=net.get(p.id+':2');
   if(r?.voltages){edge(a,tap,r.voltages[0]);edge(tap,b,r.voltages[1])}
   else edge(a,b,r?.v,['ammeter','galvanometer','fuse'].includes(p.type)||p.type==='switch'&&p.closed);
   if(r?.currents)r.currents.forEach((i,k)=>amps.set(p.id+':'+k,i));
   else{
    amps.set(p.id+':0',p.type==='junction'?0:r?.i);
    amps.set(p.id+':1',r?.i==null?null:-r.i)
   }
  }
  const supply=circuit.parts.find(p=>['cell','battery','supply','ac'].includes(p.type));
  const ground=net.get(zero)||net.get(supply?.id+':1')||solution.nodes[0];
  function relative(base){
   const values=new Map();
   if(base)values.set(base,0);
   for(const [n,val] of values)for(const [m,d] of adj.get(n))if(!values.has(m))values.set(m,val+d);
   return values
  }
  circuit.wires.forEach((w,i)=>w.forEach((t,k)=>{
   if(!neighbors.has(t))neighbors.set(t,[]);
   neighbors.get(t).push([i,w[1-k]])
  }));
  // Cut one wire and sum currents on its receiving side. Parallel ideal
  // wire paths do not determine a unique current, so leave them still.
  function wireFlow(i){
   const [start,end]=circuit.wires[i],side=new Set([end]);
   let sum=0;
   for(const t of side){
    if(start===t||!Number.isFinite(amps.get(t)))return 0;
    sum+=amps.get(t);
    for(const [j,next] of neighbors.get(t))if(j!==i)side.add(next)
   }
   return Math.abs(sum)<1e-9?0:sum
  }
  const volts=relative(ground);
  function steps(terms){
   const result=[];
   for(const t of terms){
    const end=t.sign===1?0:1;
    const tap=t.id!==t.partId&&t.id.endsWith(end?'a':'b');
    const v=volts.get(net.get(t.partId+':'+(tap?2:end)));
    if(v==null)return [];
    if(!result.length||Math.abs(v-result.at(-1))>1e-9)result.push(v)
   }
   if(result.length&&result.at(-1)!==result[0])result.push(result[0]);
   return result
  }
  return {net,volts,relative,contacts,steps,wireFlow}
 }
 return {analyse}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=boardMeasurements;
