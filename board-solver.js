'use strict';
// Modified nodal analysis. SI units. Positive branch current goes from
// terminal 0 to terminal 1. At a node it is positive when leaving the node.
const boardSolver=(()=>{
 const failed=error=>({error,readings:{},nodes:[],loops:[]});
 const nearZero=x=>Math.abs(x)<1e-12?0:x;

 function groups(n){
  const parent=Array.from({length:n},(_,i)=>i);
  function find(i){
   while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i]}
   return i
  }
  function join(a,b){
   a=find(a);b=find(b);
   if(a===b)return false;
   parent[b]=a;return true
  }
  return {find,join}
 }

 // Each chord gives one fundamental loop. Follow it from a to b, then
 // follow the unique tree path back to a, retaining the traversal signs.
 function cycles(n,edges){
  const tree=Array.from({length:n},()=>[]),sets=groups(n),result=[];
  for(const edge of edges){
   const {a,b}=edge;
   if(sets.join(a,b)){
    tree[a].push({edge,sign:1,to:b});
    tree[b].push({edge,sign:-1,to:a});
    continue
   }
   const path=[],seen=new Set([a]),queue=[a];
   for(let k=0;k<queue.length&&!seen.has(b);k++){
    const u=queue[k];
    for(const next of tree[u]){
     if(seen.has(next.to))continue;
     seen.add(next.to);queue.push(next.to);
     path[next.to]={edge:next.edge,sign:-next.sign,to:u}
    }
   }
   const loop=[{edge,sign:1}];
   for(let u=b;u!==a;u=path[u].to)loop.push(path[u]);
   result.push(loop)
  }
  return result
 }

 // Partial pivoting with a right-hand side in the final column.
 function linear(matrix){
  const n=matrix.length,x=new Float64Array(n);
  for(let col=0;col<n;col++){
   let p=col;
   for(let j=col+1;j<n;j++)if(Math.abs(matrix[j][col])>Math.abs(matrix[p][col]))p=j;
   if(!matrix[p][col])return null;
   [matrix[col],matrix[p]]=[matrix[p],matrix[col]];
   const pivot=matrix[col];
   for(let j=col+1;j<n;j++){
    const row=matrix[j],factor=row[col]/pivot[col];
    if(!factor)continue;
    for(let k=col+1;k<=n;k++)row[k]-=factor*pivot[k]
   }
  }
  for(let i=n-1;i>=0;i--){
   const row=matrix[i];
   let t=row[n];
   for(let k=i+1;k<n;k++)t-=row[k]*x[k];
   x[i]=t/row[i];
   if(!Number.isFinite(x[i]))return null
  }
  return x
 }

 // One independent reference per voltage-connected island. An ideal
 // current source sets current, not a potential difference between islands.
 function analyse(nodes,edges,on){
  const sets=groups(nodes.length),branches=[];
  for(const e of edges){
   if(e.open||e.fixed!==undefined||e.omit||(e.diode&&!on.has(e)))continue;
   branches.push(e);sets.join(e.a,e.b)
  }
  const refs=new Map(),injection=new Float64Array(nodes.length);
  for(const e of edges){
   if(e.battery&&!refs.has(sets.find(e.b)))refs.set(sets.find(e.b),e.b);
   if(e.fixed!==undefined){
    injection[sets.find(e.a)]-=e.fixed;
    injection[sets.find(e.b)]+=e.fixed
   }
  }
  let dim=0;
  const index=nodes.map((node,k)=>{
   const group=sets.find(k);
   if(!refs.has(group))refs.set(group,k);
   node.island='N'+(refs.get(group)+1);
   return refs.get(group)===k?-1:dim++
  });
  if(injection.some(i=>Math.abs(i)>1e-11))return 'open-current';
  // Include branch currents explicitly. This also works for zero-ohm
  // switches, independent voltage sources and ideal ammeters.
  // For sinusoidal excitation solve the real and imaginary parts of the
  // same MNA system together. V = E + (R + jX) I in passive convention.
  const n=dim+branches.length,complex=branches.some(e=>e.x||e.imag);
  const size=complex?2*n:n;
  const rows=Array.from({length:size},()=>new Float64Array(size+1));
  for(const e of edges){
   if(e.fixed===undefined)continue;
   if(index[e.a]>=0)rows[index[e.a]][size]-=e.fixed;
   if(index[e.b]>=0)rows[index[e.b]][size]+=e.fixed
  }
  branches.forEach((e,k)=>{
   const left=index[e.a],right=index[e.b],j=dim+k;
   if(left>=0){rows[left][j]++;rows[j][left]++}
   if(right>=0){rows[right][j]--;rows[j][right]--}
   rows[j][j]=-e.r;
   rows[j][size]=e.emf
  });
  if(complex){
   for(let i=0;i<n;i++)rows[i+n].set(rows[i].subarray(0,n),n);
   branches.forEach((e,k)=>{
    const j=dim+k;
    rows[j][j+n]=e.x||0;rows[j+n][j]=-rows[j][j+n];
    rows[j+n][size]=e.imag||0
   })
  }
  const x=linear(rows);
  if(!x)return 'numeric';
  nodes.forEach((node,k)=>{
   node.v=index[k]<0?0:nearZero(x[index[k]]);
   node.qv=!complex||index[k]<0?0:nearZero(x[n+index[k]])
  });
  for(const e of edges){
   const a=nodes[e.a],b=nodes[e.b];
   e.v=a.island===b.island?nearZero(a.v-b.v):null;
   e.qv=a.island===b.island?nearZero(a.qv-b.qv):null;
   e.i=e.fixed??0;e.qi=0
  }
  branches.forEach((e,k)=>{
   e.i=nearZero(x[dim+k]);if(complex)e.qi=nearZero(x[n+dim+k])
  });
  return null
 }

 // Inactive diodes between floating islands constrain the otherwise free
 // offsets. The inequalities offset[a] - offset[b] <= Vf - va + vb must
 // have no negative cycle. Do not display an arbitrary offset as a reading.
 function blockedFeasible(nodes,off){
  if(!off.length)return true;
  const offsets=new Map(nodes.map(n=>[n.island,0]));
  for(let i=0;i<offsets.size;i++){
   let changed=false;
   for(const e of off){
    const a=nodes[e.a],b=nodes[e.b];
    const limit=offsets.get(b.island)+e.emf-a.v+b.v;
    if(offsets.get(a.island)>limit+1e-10){
     offsets.set(a.island,limit);changed=true
    }
   }
   if(!changed)return true
  }
  return false
 }

 // Piecewise linear diode model: zero reverse current, Vf plus 10 Ω
 // forward slope. Iterate active sets, with bounded backtracking on ties.
 function operatingPoint(nodes,edges){
  const diodes=edges.filter(e=>e.diode);
  if(!diodes.length)return analyse(nodes,edges,new Set());
  const stack=[new Set(diodes)],visited=new Set();
  let firstError;
  while(stack.length&&visited.size<512){
   const on=stack.pop(),key=diodes.map(e=>+on.has(e)).join('');
   if(visited.has(key))continue;
   visited.add(key);
   const error=analyse(nodes,edges,on);
   if(error){
    if(visited.size===1)return error;
    firstError=firstError||error;continue
   }
   const flip=diodes.filter(e=>on.has(e)?e.i<=0:e.v!==null&&e.v>e.emf+1e-10);
   if(!flip.length&&blockedFeasible(nodes,diodes.filter(e=>e.v===null))){
    for(const e of diodes)e.open=!on.has(e);
    return null
   }
   // Try the simultaneous update before single changes. The latter also
   // cover diode bridges where disabling every negative current breaks a path.
   for(const e of flip){
    const next=new Set(on);
    if(on.has(e))next.delete(e);else next.add(e);
    stack.push(next)
   }
   if(flip.length>1)stack.push(new Set(diodes.filter(e=>on.has(e)!==flip.includes(e))))
  }
  return firstError||'numeric'
 }

 // Zero frequency gives the DC component. At f > 0 these are RMS
 // phasors, with v(t) = sqrt(2) (v sin(wt) + qv cos(wt)).
 function solve(parts,wires,frequency=0){
  if(!Number.isFinite(frequency)||frequency<0)return failed('invalid');
  const omega=2*Math.PI*frequency;
  if(!Array.isArray(parts)||!Array.isArray(wires))return failed('invalid');
  const terminals=new Map(),ids=new Set();
  for(const p of parts){
   if(!p||typeof p.id!=='string'||!/^[a-z]+\d+$/i.test(p.id)||ids.has(p.id))return failed('invalid');
   ids.add(p.id);
   const n=p.type==='junction'?1:p.type==='potentiometer'?3:2;
   for(let k=0;k<n;k++)terminals.set(p.id+':'+k,terminals.size)
  }
  const wireSets=groups(terminals.size);
  for(const pair of wires){
   if(!Array.isArray(pair)||pair.length!==2||!terminals.has(pair[0])||!terminals.has(pair[1]))return failed('invalid');
   wireSets.join(terminals.get(pair[0]),terminals.get(pair[1]))
  }
  const nodes=[],net=new Map(),seen=new Map();
  for(const [terminal,k] of terminals){
   const root=wireSets.find(k);
   if(!seen.has(root)){
    seen.set(root,nodes.length);
    nodes.push({id:'N'+(nodes.length+1),terminals:[],terms:[],v:0})
   }
   const index=seen.get(root);
   nodes[index].terminals.push(terminal);net.set(terminal,index)
  }
  const edges=[],readings={};
  for(const p of parts){
   const {type,id,value}=p;
   const a=net.get(id+':0'),b=net.get(id+':1');
   const e={id,partId:id,a,b,r:0,emf:0};
   switch(type){
    case 'junction':readings[id]={i:0,v:null};continue;
    case 'voltmeter':case 'cro':e.open=true;break;
    case 'capacitor':case 'inductor':
     if(!Number.isFinite(value)||value<=0)return failed('invalid');
     if(type==='capacitor'){
      if(!omega)e.open=true;
      else e.x=-1/(omega*value)
     }else e.x=omega*value;
     break;
    case 'ac':{
     const phase=(p.phase??0)*Math.PI/180;
     e.r=p.r??0;e.battery=true;
     if(omega){e.emf=nearZero(value*Math.cos(phase));e.imag=nearZero(value*Math.sin(phase))}
     break
    }
    case 'switch':e.open=!p.closed;break;
    case 'ammeter':case 'galvanometer':break;
    case 'fuse':
     if(!Number.isFinite(value)||value<=0)return failed('invalid');
     e.rating=value;break;
    case 'resistor':case 'rheostat':case 'lamp':case 'motor':case 'thermistor':case 'ldr':case 'heater':
     e.r=value;break;
    case 'cell':case 'supply':case 'battery':e.emf=omega?0:value;e.r=p.r??0;e.battery=true;break;
    case 'current':
     if(!Number.isFinite(value))return failed('invalid');
     e.fixed=omega?0:value;break;
    case 'diode':case 'led':
     if(omega)return failed('nonlinear');
     e.diode=true;e.r=10;e.emf=value??(type==='led'?2:.7);
     if(e.emf<0)return failed('invalid');
     break;
    case 'potentiometer':{
     const tap=net.get(id+':2'),ratio=p.ratio??.5;
     if(!Number.isFinite(ratio)||ratio<0||ratio>1||!Number.isFinite(value)||value<0)return failed('invalid');
     edges.push({...e,id:id+'a',b:tap,r:value*ratio},{...e,id:id+'b',a:tap,r:value*(1-ratio)});
     continue
    }
    default:return failed('invalid')
   }
   if(!Number.isFinite(e.emf)||!Number.isFinite(e.r)||!Number.isFinite(e.x??0)||!Number.isFinite(e.imag??0)||e.r<0)return failed('invalid');
   edges.push(e)
  }

  const ideal=edges.filter(e=>!e.open&&e.fixed===undefined&&!e.r&&!e.x);
  const shorts=groups(nodes.length);
  for(const e of ideal)if(!e.emf&&!e.imag)shorts.join(e.a,e.b);
  const shorted=e=>shorts.find(e.a)===shorts.find(e.b);
  if(ideal.some(e=>(e.emf||e.imag)&&shorted(e)))return failed('short');
  let error=null;
  for(const loop of cycles(nodes.length,ideal)){
   if(['emf','imag'].some(k=>Math.abs(loop.reduce((sum,t)=>sum+t.sign*(t.edge[k]||0),0))>1e-10))return failed('conflict');
   // Drop the redundant voltage constraint, but never claim its arbitrary
   // zero current is a measurement. All currents around the cycle are free.
   loop[0].edge.omit=true;
   for(const {edge} of loop)edge.ambiguous=true;
   error='indeterminate'
  }
  const issue=operatingPoint(nodes,edges);
  if(issue)return failed(issue);
  const active=[];
  for(const e of edges){
   const {id,partId,a,b,v,qv}=e,i=e.ambiguous?null:e.i,qi=e.ambiguous?null:e.qi;
   if(id===partId){
    readings[id]={i,v};
    if(frequency)Object.assign(readings[id],{qi,qv});
    if(e.rating)readings[id].overload=i===null?null:Math.abs(i)>e.rating+1e-12;
    if(e.battery&&e.r>0)readings[id].shorted=shorted(e)
   }else if(id.endsWith('a')){
    readings[partId]={i,v,currents:[i],voltages:[v]};
    if(frequency)Object.assign(readings[partId],{qi,qv,qcurrents:[qi],qvoltages:[qv]})
   }else{
    const p=readings[partId];
    p.v=nearZero(p.v+v);p.voltages.push(v);
    p.currents.push(i===null?null:-i||0,p.i===null||i===null?null:nearZero(i-p.i));
    if(frequency){
     p.qv=nearZero(p.qv+qv);p.qvoltages.push(qv);
     p.qcurrents.push(qi===null?null:-qi||0,p.qi===null||qi===null?null:nearZero(qi-p.qi))
    }
   }
   if(e.open)continue;
   nodes[a].terms.push({id,partId,i,sign:1});
   nodes[b].terms.push({id,partId,i:i===null?null:-i||0,sign:-1});
   if(v!==null)active.push(e)
  }
  const loops=cycles(nodes.length,active).map(loop=>({
   terms:loop.map(({edge,sign})=>({id:edge.id,partId:edge.partId,v:sign*edge.v||0,sign}))
  }));
  return {error,readings,nodes,loops}
 }
 // Keep the independent basis for solving. Only expand it for the KVL menu,
 // never for each of the waveform samples. Every simple loop has a unique
 // last chord, so trace paths back through previously inserted edges only.
 function loopChoices({nodes,loops}){
  const choices=loops.slice(),limit=Math.max(128,loops.length);
  if(loops.length<2)return {choices};
  const ends=new Map(),adj=nodes.map(()=>[]),added=new Set();
  nodes.forEach((node,i)=>{
   for(const t of node.terms){
    if(!ends.has(t.id))ends.set(t.id,[]);
    ends.get(t.id)[t.sign===1?0:1]=i
   }
  });
  function insert(t){
   if(added.has(t.id))return;
   added.add(t.id);
   const [a,b]=ends.get(t.id);
   if(a===b)return;
   const reverse={...t,sign:-t.sign,v:-t.v||0};
   adj[a].push({to:b,term:t.sign===1?t:reverse});
   adj[b].push({to:a,term:t.sign===1?reverse:t})
  }
  for(const {terms} of loops)terms.slice(1).forEach(insert);
  for(const {terms} of loops){
   const [chord]=terms,[a,b]=ends.get(chord.id);
   if(a===b)continue;
   const path=[chord],visited=new Set(),basis=new Set(terms.map(t=>t.id));
   function visit(u){
    if(u===a){
     if(path.every(t=>basis.has(t.id)))return;
     if(choices.length===limit)return true;
     choices.push({terms:path.slice()});return
    }
    visited.add(u);
    // Prune dead ends before branching, including large disconnected meshes.
    const reachable=new Set([a]);
    for(const v of reachable)for(const {to} of adj[v])if(!visited.has(to))reachable.add(to);
    for(const {to,term} of adj[u]){
     if(!reachable.has(to))continue;
     path.push(term);
     if(visit(to))return true;
     path.pop()
    }
    visited.delete(u)
   }
   if(visit(b))return {choices,truncated:true};
   insert(chord)
  }
  return {choices}
 }
 return {solve,loopChoices}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=boardSolver;
