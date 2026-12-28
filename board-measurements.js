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
  function link(a,b,index){
   if(!neighbors.has(a))neighbors.set(a,[]);
   if(!neighbors.has(b))neighbors.set(b,[]);
   neighbors.get(a).push([index,b]);neighbors.get(b).push([index,a])
  }
  function branch(a,b,i){
   // An unknown ideal-branch current cancels if both ends lie on the
   // same side of the cut. Traverse it like an extra wire for KCL only.
   if(i===null){link(a,b,-1);i=0}
   amps.set(a,(amps.get(a)??0)+i);
   amps.set(b,(amps.get(b)??0)-i)
  }
  for(const p of circuit.parts){
   const r=solution.readings[p.id],a=net.get(p.id+':0'),b=net.get(p.id+':1'),tap=net.get(p.id+':2');
   if(r?.voltages){edge(a,tap,r.voltages[0]);edge(tap,b,r.voltages[1])}
   else edge(a,b,r?.v,['ammeter','galvanometer','fuse'].includes(p.type)||p.type==='switch'&&p.closed);
   if(p.type==='junction')amps.set(p.id+':0',0);
   else if(r?.currents){
    branch(p.id+':0',p.id+':2',r.currents[0]);
    branch(p.id+':1',p.id+':2',r.currents[1])
   }else if(r)branch(p.id+':0',p.id+':1',r.i)
  }
  const supply=circuit.parts.find(p=>['cell','battery','supply','ac'].includes(p.type));
  const ground=net.get(zero)||net.get(supply?.id+':1')||solution.nodes[0];
  function relative(base){
   const values=new Map();
   if(base)values.set(base,0);
   for(const [n,val] of values)for(const [m,d] of adj.get(n))if(!values.has(m))values.set(m,val+d);
   return values
  }
  circuit.wires.forEach(([a,b],i)=>link(a,b,i));
  // Apply KCL on the side with less cancellation. For example, a voltmeter
  // lead carries exactly zero even if the rest of the node carries megaamps.
  function wireCurrent(i){
   const [start,end]=circuit.wires[i];
   function cut(from,to){
    const side=new Set([from]);
    let sum=0,total=0;
    for(const t of side){
     // A parallel ideal path leaves the split indeterminate.
     if(to===t)return null;
     if(!Number.isFinite(amps.get(t)))return undefined;
     sum+=amps.get(t);total+=Math.abs(amps.get(t));
     for(const [j,next] of neighbors.get(t))if(j!==i)side.add(next)
    }
    return {sum,total}
   }
   const incoming=cut(end,start),outgoing=cut(start,end);
   if(incoming===null||outgoing===null)return null;
   if(!incoming||!outgoing)return undefined;
   const sum=incoming.total<=outgoing.total?incoming.sum:-outgoing.sum;
   return Math.abs(sum)<1e-12?0:sum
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
  // Keep the numeric accessor for consumers that only animate known flows.
  return {net,volts,relative,contacts,steps,wireCurrent,wireFlow:i=>wireCurrent(i)??0}
 }
 return {analyse}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=boardMeasurements;
