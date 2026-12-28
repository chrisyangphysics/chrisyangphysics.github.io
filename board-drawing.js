'use strict';
const boardDrawing=(()=>{
 const {point,shape,spec,ports,meters}=boardParts;
 const forPort=(parts,terminal)=>{
  const [id,n]=terminal.split(':');
  return point(parts.find(p=>p.id===id),+n)
 };
 // Orthogonal paths are for display. Only connected terminal IDs make a net.
 function route(a,b){
  const points=[a],mid=(x,y)=>({x,y});
  if(a.dir&&a.dir===b.dir){
   // Route parallel leads in local coordinates. A wire across the two
   // terminals of a resistor must remain visible even when it shorts it.
   const vertical=a.dir==='v',u=vertical?'y':'x',v=vertical?'x':'y';
   const add=(i,j)=>points.push(vertical?mid(j,i):mid(i,j));
   const da=Math.sign(a['d'+u]),db=Math.sign(b['d'+u]);
   const delta=b[u]-a[u],gap=b[v]-a[v];
   if((da*delta<0||db*delta>0)&&(!gap||da!==db)){
    const side=gap? (a[v]+b[v])/2 : a[v]+(a[v]>(vertical?420:280)?-60:60);
    const start=a[u]+da*20,end=b[u]+db*20;
    add(start,a[v]);add(start,side);add(end,side);add(end,b[v])
   }else if(gap){
    const bend=da===db&&delta?(da>0?Math.max(a[u],b[u])+20:Math.min(a[u],b[u])-20):(a[u]+b[u])/2;
    add(bend,a[v]);add(bend,b[v])
   }
  }else if(a.x!==b.x&&a.y!==b.y){
   const turnBack=a.dx*(b.x-a.x)<0||a.dy*(b.y-a.y)<0||b.dx*(a.x-b.x)<0||b.dy*(a.y-b.y)<0;
   if((a.dir==='v'||b.dir==='h')!==turnBack)points.push(mid(a.x,b.y));
   else points.push(mid(b.x,a.y))
  }
  points.push(b);
  return points
 }
 const path=points=>'M'+points.map(p=>p.x+' '+p.y).join('L');
 function format(n,unit){
  if(n==null||!Number.isFinite(n))return '—';
  const x=Math.abs(n);
  const [k,prefix]=x>=1e6?[1e6,'M']:x>=1e3?[1e3,'k']:x===0||x>=1?[1,'']:x>=.001?[.001,'m']:x>=1e-6?[1e-6,'µ']:x>=1e-9?[1e-9,'n']:[1e-12,'p'];
  return +(n/k).toPrecision(4)+' '+prefix+unit
 }
 const title=(s,x,y,colour,anchor='middle',size=19)=>`<text class="caption" x="${x}" y="${y}" fill="${colour}" text-anchor="${anchor}" font-size="${size}">${s}</text>`;
 // A node can contain several branches. Follow only the actual wires
 // joining consecutive component terminals, including shared leads.
 function loopPath({parts,wires},terms){
  const neighbors=new Map(),segments=[];
  let area=0;
  const cross=(a,b)=>a.x*b.y-b.x*a.y;
  function link(a,b,i){
   if(!neighbors.has(a))neighbors.set(a,[]);
   neighbors.get(a).push({b,i})
  }
  wires.forEach(([a,b],i)=>{link(a,b,i);link(b,a,i)});
  function port(t,exit){
   const end=exit===(t.sign===1)?1:0;
   const tap=t.id!==t.partId&&t.id.endsWith(end?'a':'b');
   return t.partId+':'+(tap?2:end)
  }
  terms.forEach((t,k)=>{
   const from=port(t,true),to=port(terms[(k+1)%terms.length],false);
   const prev=new Map([[from,null]]);
   for(const a of prev.keys()){
    if(prev.has(to))break;
    for(const {b,i} of neighbors.get(a)||[])if(!prev.has(b))prev.set(b,{a,i})
   }
   area+=cross(forPort(parts,port(t,false)),forPort(parts,from));
   // Opposite runs along a common lead cancel. Keep this local to a
   // single node so a crossing or an unrelated branch stays untouched.
   const stack=[];
   function append(a,b,i){
    if(a.x===b.x&&a.y===b.y)return;
    const last=stack.at(-1);
    if(last){
     const p=last.a,dx=a.x-p.x,dy=a.y-p.y;
     if(dx*(b.y-a.y)===dy*(b.x-a.x)&&dx*(b.x-a.x)+dy*(b.y-a.y)<0){
      if(Math.hypot(dx,dy)>Math.hypot(b.x-a.x,b.y-a.y))last.b=b;
      else{stack.pop();append(p,b,i)}
      return
     }
    }
    stack.push({a,b,i})
   }
   const chain=[];
   for(let step=prev.get(to);step;step=prev.get(step.a))chain.unshift(step);
   for(const {a,i} of chain){
    const [s,e]=wires[i],pts=route(forPort(parts,s),forPort(parts,e));
    if(a!==s)pts.reverse();
    for(let j=1;j<pts.length;j++)append(pts[j-1],pts[j],i)
   }
   for(const seg of stack){area+=cross(seg.a,seg.b);segments.push(seg)}
  });
  return {segments,area}
 }
 function orient(sheet,loop,clockwise){
  const {area}=loopPath(sheet,loop.terms);
  if(clockwise===(area>=0))return loop;
  return {terms:loop.terms.slice().reverse().map(t=>({...t,sign:-t.sign,v:t.v==null?null:-t.v||0}))}
 }
 function snapWire({parts,wires},p,at,lockAxis=false){
  if(wires.length>=240||['voltmeter','cro','potentiometer'].includes(p.type))return null;
  if(p.id&&wires.some(w=>w.some(t=>t.startsWith(p.id+':'))))return null;
  const junction=p.type==='junction',margin=junction?16:60,radius=junction?22:28;
  const hits=[];
  wires.forEach(([a,b],i)=>{
   const points=route(forPort(parts,a),forPort(parts,b));
   for(let j=1;j<points.length;j++){
    const s=points[j-1],t=points[j],vertical=s.x===t.x;
    const u=vertical?'y':'x',v=vertical?'x':'y';
    const lo=Math.min(s[u],t[u])+margin,hi=Math.max(s[u],t[u])-margin;
    if(lo>hi||Math.abs(at[v]-s[v])>radius)continue;
    if(lockAxis&&Number(vertical)!==p.turn%2)continue;
    const pos=Math.max(lo,Math.min(hi,at[u]));
    const distance=Math.hypot(at[u]-pos,at[v]-s[v]);
    if(distance>radius)continue;
    const turn=(p.turn>=2?2:0)+Number(vertical);
    const reverse=(s[u]>t[u])!==(turn>=2);
    hits.push({i,[u]:Math.max(lo,Math.min(hi,Math.round(pos/10)*10)),[v]:s[v],turn,reverse,distance})
   }
  });
  hits.sort((a,b)=>a.distance-b.distance);
  if(!hits.length||hits[1]&&hits[1].distance-hits[0].distance<5)return null;
  return hits[0]
 }
 function insertOnWire(sheet,p,hit){
  const [a,b]=sheet.wires[hit.i];
  Object.assign(p,{x:hit.x,y:hit.y,turn:hit.turn});
  const left=p.id+':0',right=p.type==='junction'?left:p.id+':1';
  sheet.wires.splice(hit.i,1,[a,hit.reverse?right:left],[hit.reverse?left:right,b])
 }
 function render({parts,wires},solved,opts){
  const {pick,wire,first,focus,law,show,arrows,white,printing,lang}=opts;
  const mono=printing||opts.exam;
  const ink=white?'#111':'#eefaff',bg=white?'#fff':opts.black?'#000':'#0d2b3b';
  const lead=mono?ink:white?'#354d56':'#b1dae1',gold=mono?ink:white?'#9c4600':'#ffca83',mint=mono?ink:white?'#006962':'#81f2d8';
  const selected=white?'#17528b':'#ffcd80';
  const emphasis=new Set(focus?.terms.map(t=>t.partId));
  const net=new Set(law==='kcl'?focus?.terminals:[]);
  const loop=law==='kvl'&&focus&&!mono;
  const trace=loop?loopPath({parts,wires},focus.terms).segments:[];
  const runs=new Map();
  for(const {a,b,i} of trace)runs.set(i,(runs.get(i)||'')+path([a,b]));
  const accent=white?'#194bc2':'#59ffe0';
  const counts=new Map();
  for(const k of wires.flat())counts.set(k,(counts.get(k)||0)+1);
  const badges=[],symbols=[],contacts=[];
  const cables=wires.map(([a,b],i)=>{
   const d=path(route(forPort(parts,a),forPort(parts,b)));
   const active=law==='kcl'&&net.has(a);
   const color=wire===i?selected:active?(loop?accent:mint):lead;
   if(printing)return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
   return `<g class="cable" data-wire="${i}" role="button" tabindex="0" aria-label="${lang('Wire','导线')} ${a} — ${b}">

    <path class="lead" d="${d}" fill="none" stroke="${color}" stroke-width="${wire===i||active&&loop?6:white?2.4:3.3}" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="transparent" stroke-width="18"/></g>`
  }).join('');
  for(const d of runs.values())symbols.push(`<g pointer-events="none" fill="none" stroke="${accent}" stroke-linecap="round"><path class="loopTrace" d="${d}" opacity=".27" stroke-width="16"/><path d="${d}" stroke-width="6"/></g>`);
  if(opts.loopArrows)for(const {a,b} of trace){
   if(Math.hypot(b.x-a.x,b.y-a.y)<52)continue;
   const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
   symbols.push(`<path class="loopArrow" pointer-events="none" transform="translate(${(a.x+b.x)/2} ${(a.y+b.y)/2}) rotate(${angle})" d="M-10 -8L0 0L-10 8M0 -8L10 0L0 8" stroke="${white?'#8420b6':'#efbaff'}" stroke-width="4" stroke-linejoin="round" fill="none" style="filter:drop-shadow(0 0 2px ${bg})"/>`)
  }
  const relevant=p=>emphasis.has(p.id)||net.has(p.id+':0');
  for(const p of parts){
   const {x,y,id,type,turn}=p,r=solved.readings[id]||{};
   const [en,zh,,,unit]=spec[type],vertical=turn%2===1,isMeter=meters.includes(type),junction=type==='junction';
   const lit=show&&(type==='lamp'||type==='led')&&Math.abs(r.i)>1e-8;
   const marked=loop&&emphasis.has(id);
   const colour=lit||r.overload?gold:marked?accent:relevant(p)?mint:ink;
   const extra=['potentiometer','ldr','led'].includes(type);
   const nextToRight=parts.some(q=>q!==p&&q.x>x&&q.x-x<240&&Math.abs(q.y-y)<58);
   const left=x>670||x>=178&&type!=='cro'&&(extra?turn===1:nextToRight);
   const space=extra&&(left?turn===3:turn===1)?72:36;
   const labelX=vertical?(left?-space:space):0;
   const labelY=vertical?-3:extra?(turn===0?44:-34):type==='rheostat'||type==='thermistor'?49:-35;
   const anchor=vertical?left?'end':'start':'middle';
   let label=id,reading='';
   if(p.value!==undefined){
    label+='  '+format(p.value,unit);
    if(type==='ac'){
     label+=' rms';reading=format(p.frequency,'Hz')+(p.phase?' ∠'+p.phase+'°':'')
     if(!show&&!printing){label=id;reading=''}
    }
    if(p.r)reading+=(reading?' · ':'')+'r = '+format(p.r,'Ω');
    if(type==='potentiometer')reading=Math.round(p.ratio*100)+'%'
   }else if(isMeter&&show){
    const key=type==='voltmeter'?'v':'i',wave=opts.signals;
    reading=format(wave?.frequency?wave.traces[id]?.[key]?.rms:r[key],key==='v'?'V':'A')
   }
   const offset=labelY>0?labelY+24:vertical?22:type==='potentiometer'?-58:51;
   const hit=junction?'':`<rect x="-44" y="-28" width="88" height="56" rx="9" fill="transparent"/>`;
   const halo=pick===id?`<rect x="-48" y="-32" width="96" height="64" rx="10" fill="${selected}" fill-opacity=".08" stroke="${selected}" stroke-width="2" stroke-dasharray="5 4"/>`:'';
   const direction=Math.sign(r.i);
   const arrow=!arrows||junction?'':r.currents?r.currents.map((i,k)=>i?
    `<path transform="rotate(${[180,0,-90][k]}) translate(${k===2?46:42} 0) scale(${-Math.sign(i)} 1)" d="M-6 -6L6 0L-6 6Z" fill="${gold}"/>`:'').join(''):
    direction?`<path transform="scale(${direction} 1)" d="M34 -7L49 0L34 7Z" fill="${gold}"/>`:'';
   const sign=(s,k)=>title(s,vertical?-16:k===0?-38:38,vertical?(k===1?-33:45):-12,ink,'middle',18);
   const polarity=!mono&&(isMeter||type==='cro')?sign('+',turn)+(type==='cro'?sign('−',(turn+2)%4):''):'';
   symbols.push(`<g transform="translate(${x} ${y})">
    <g ${printing?'':`class="part" data-part="${id}" role="button" tabindex="0" aria-label="${id} ${lang(en,zh)}"`} transform="rotate(${90*turn})">
     ${marked?`<rect class="loopPart" x="-60" y="-31" width="120" height="62" rx="16" fill="${accent}" fill-opacity=".14" stroke="${accent}" stroke-width="2"/>`:''}
     ${printing?'':hit+halo}
     ${lit&&!white?'<circle r="31" fill="#ffbc50" opacity=".24"/>':''}
     <g class="symbol" color="${colour}" fill="none" stroke="currentColor" stroke-width="${white?2.4:3}" stroke-linecap="round" stroke-linejoin="round">${junction?'':shape(p)}</g>
     ${arrow}
    </g>${polarity}</g>`);
   if(!junction){
    badges.push(`<g transform="translate(${x} ${y})">${title(label,labelX,labelY,ink,anchor)}
     ${reading?title(reading,labelX,offset,isMeter?gold:ink,anchor,21):''}</g>`)
   }
   for(let n=0;n<ports(p);n++){
    const t=id+':'+n,pos=point(p,n),count=counts.get(t)||0,hot=first===t;
    const dot=junction?count>=3:count>=2,open=junction?count<2:!count;
    if(printing){
     if(dot)contacts.push(`<circle cx="${pos.x}" cy="${pos.y}" r="6" fill="${ink}"/>`);
     continue
    }
    const quiet=!hot&&!dot&&!open;
    const radius=hot?9:dot?5.5:open?5:4;
    const tag=!junction&&count===0?lang('open','待接'):'';
    const highlight=dot&&net.has(t)&&!mono;
    contacts.push(`<g class="port${quiet?' quiet':''}" data-port="${t}" transform="translate(${pos.x} ${pos.y})" role="button" tabindex="0" aria-label="${id} ${n+1} ${tag}">
     ${highlight?'<circle r="14" fill="#8fffe4" fill-opacity=".17"/>':''}
     ${!mono||dot||hot?`<circle class="socket" r="${radius}" fill="${hot?selected:dot?(highlight?mint:ink):open?bg:mint}" stroke="${hot?selected:open?gold:dot?'none':mint}" stroke-width="${open?2:1}"/>`:''}
     <circle fill="transparent" r="15"/></g>`)
   }
  }
  return {cables,symbols:symbols.join('')+badges.join('')+contacts.join('')}
 }
 return {format,forPort,route,path,render,snapWire,insertOnWire,orient,loopPath}
})();
