'use strict';
const boardFlow=(()=>{
 // Treat overlapping routes only as a display issue. Never add a junction to
 // the solver. Currents are positive to the right or down in each interval.
 function spans(routes){
  const lines=new Map(),runs=[];
  let ambiguous=false;
  for(const {points,amp,net,unknown} of routes){
   for(let k=1;k<points.length;k++){
    const a=points[k-1],b=points[k],vertical=a.x===b.x;
    const axis=vertical?'y':'x',fixed=vertical?a.x:a.y;
    const from=a[axis],to=b[axis];
    if(from===to)continue;
    const key=axis+fixed;
    if(!lines.has(key))lines.set(key,{vertical,fixed,edges:[],cuts:new Set()});
    const line=lines.get(key);
    line.cuts.add(from).add(to);
    line.edges.push({lo:Math.min(from,to),hi:Math.max(from,to),amp:amp*Math.sign(to-from),net,unknown})
   }
  }
  for(const {vertical,fixed,edges,cuts} of lines.values()){
   const coords=[...cuts].sort((a,b)=>a-b);
   const at=v=>vertical?[fixed,v]:[v,fixed];
   for(let j=1;j<coords.length;j++){
    const lo=coords[j-1],hi=coords[j];
    const cover=edges.filter(e=>e.lo<=lo&&e.hi>=hi);
    if(!cover.length)continue;
    if(cover.some(e=>e.net!==cover[0].net)){ambiguous=true;continue}
    if(cover.some(e=>e.unknown))continue;
    const amp=cover.reduce((sum,e)=>sum+e.amp,0);
    if(Math.abs(amp)>=1e-12)runs.push({a:at(lo),b:at(hi),amp,net:cover[0].net})
   }
  }
  return {runs,ambiguous}
 }
 // Carry one continuous trail round elbows. Stop at a branch or a crossing
 // where picking an outgoing path would imply a connection.
 function trails(runs){
  const ends=new Map(),used=new Set(),paths=[];
  for(const r of runs)for(const p of [r.a,r.b]){
   const key=p.join();
   if(!ends.has(key))ends.set(key,[]);
   ends.get(key).push(r)
  }
  function extend(points,r,amp){
   while(true){
    const pos=points.at(-1).join(),pair=ends.get(pos);
    if(pair.length!==2)return;
    const next=pair[0]===r?pair[1]:pair[0],forward=next.a.join()===pos;
    if(used.has(next)||next.net!==r.net||Math.abs((forward?next.amp:-next.amp)-amp)>Math.abs(amp)*1e-8)return;
    used.add(next);points.push(forward?next.b:next.a);r=next
   }
  }
  for(const r of runs){
   if(used.has(r))continue;
   used.add(r);
   const points=[r.a,r.b];
   extend(points,r,r.amp);extend(points.reverse(),r,-r.amp);points.reverse();
   paths.push({d:'M'+points.join('L'),amp:r.amp})
  }
  return paths
 }
 function mount(layer){
  let active=new Map(),frame=0,last=0;
  function move(now){
   const step=Math.min(80,Math.max(0,now-last))*28/900;
   last=now;
   for(const item of active.values()){
    item.offset=(item.offset-step*item.dir)%28;
    item.el.setAttribute('stroke-dashoffset',item.offset)
   }
   frame=requestAnimationFrame(move)
  }
  return (routes,white)=>{
   const {runs,ambiguous}=spans(routes),next=new Map();
   layer.setAttribute('stroke',white?'#984100':'#ffc766');
   // Keep phase across AC redraws and reversals instead of restarting dots.
   for(const {d,amp} of trails(runs)){
    let item=active.get(d);
    if(!item){
     const el=document.createElementNS(layer.namespaceURI,'path');
     el.setAttribute('d',d);layer.append(el);item={el,offset:0}
    }
    item.dir=Math.sign(amp);item.el.dataset.amps=amp;next.set(d,item)
   }
   for(const [d,item] of active)if(!next.has(d))item.el.remove();
   active=next;
   if(active.size&&!frame){last=performance.now();frame=requestAnimationFrame(move)}
   if(!active.size&&frame){cancelAnimationFrame(frame);frame=0}
   return ambiguous
  }
 }
 return {spans,trails,mount}
})();
if(typeof module!=='undefined')module.exports=boardFlow;
