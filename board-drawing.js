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
 // Layout in sheet coordinates, independent of the zoom level and DOM. Keep
 // the name and reading together so a value never drifts to another branch.
 function labelWidth(s,size){
  let em=0;
  for(const c of s.replace(/\s+/g,' ')){
   if(/[ .·]/.test(c))em+=.31;
   else if(/[rs]/.test(c))em+=.48;
   else if(/[mMWΩ]/.test(c))em+=.91;
   else em+=/[A-Z∠]/.test(c) ? .73 : .59
  }
  return Math.ceil(em*size)+6
 }
 function segmentBox(a,b,pad=9){
  return {left:Math.min(a.x,b.x)-pad,right:Math.max(a.x,b.x)+pad,
          top:Math.min(a.y,b.y)-pad,bottom:Math.max(a.y,b.y)+pad}
 }
 function overlap(a,b){
  const w=Math.min(a.right,b.right)-Math.max(a.left,b.left);
  return w>0?w*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)):0
 }
 function placeLabel(p,label,reading,blocks,parts){
  const {x,y,type,turn}=p,vertical=turn%2===1;
  // Prefer the inside of the sheet. Keep clear of the wiper and light rays.
  const extra=['potentiometer','ldr','led'].includes(type);
  const crowdedRight=vertical&&x>=178&&type!=='cro'&&parts.some(q=>q.x>x&&q.x-x<240&&Math.abs(q.y-y)<58);
  const preferLeft=extra?turn===1:x>660||crowdedRight;
  const preferBelow=extra?turn===0:type==='rheostat'||type==='thermistor';
  const side=vertical?(preferLeft?-1:1):(preferBelow?1:-1);
  const expanded=x<70||x>770||y<70||y>490;
  const sheet=expanded?{left:-420,right:1260,top:-280,bottom:840}:{left:4,right:836,top:4,bottom:556};
  let best;
  for(const mode of ['normal','small','stacked']){
   // In a narrow gap, wrap at parameter boundaries only. A number and
   // its unit should always remain on the same line.
   const stacked=mode==='stacked',small=mode!=='normal';
   const names=stacked?label.split('  '):[label];
   const values=!reading?[]:stacked?reading.split(/ · | (?=∠)/):[reading];
   if(stacked&&names.length===1&&values.length<2)continue;
   const rows=names.concat(values).map((text,i)=>({text,size:(i<names.length?19:21)-(small?2:0)}));
   const pitch=small?23:26;
   const reserve=reading&&meters.includes(type)?(small?80:90):0;
   const w=Math.max(reserve,...rows.map(r=>labelWidth(r.text,r.size)));
   const h=pitch*rows.length+2;
   for(const shift of [0,-24,24,-48,48,-72,72]){
    for(const dir of [side,-side]){
     const far=extra&&dir===[-1,1,1,-1][turn];
     const gap=far?70:type==='ac'?24:small?33:36;
     const left=vertical?x+(dir===1?gap:-gap-w):x+shift-w/2;
     const top=vertical?y+shift-h/2:y+(dir===1?gap:-gap-h);
     const box={left,top,right:left+w,bottom:top+h};
     let cost=Math.abs(shift)+(dir===side?0:8)+(small?36:0)+(stacked?18:0);
     if(best&&cost>=best.cost)continue;
     cost+=4*(w*h-overlap(box,sheet));
     for(const b of blocks){
      cost+=overlap(box,b);
      if(best&&cost>=best.cost)break
     }
     if(!best||cost<best.cost){
      const anchor=vertical?dir===1?'start':'end':'middle';
      const tx=vertical?dir===1?left+3:left+w-3:left+w/2;
      best={cost,box,anchor,tx,ty:top+rows[0].size+2,pitch,rows};
      if(!cost)return best
     }
    }
   }
  }
  return best
 }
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
  const badges=[],symbols=[],contacts=[],labelBoxes=[],blocks=[...(opts.obstacles||[])];
  for(const p of parts){
   if(p.type==='junction'){blocks.push(segmentBox(p,p,12));continue}
   // Include leads and polarity marks as well as the central symbol.
   const polarity=!mono&&(meters.includes(p.type)||p.type==='cro');
   blocks.push(segmentBox(point(p,0),point(p,1),polarity?25:12),segmentBox(p,p,p.type==='ac'?18:33));
   if(p.type==='potentiometer')blocks.push(segmentBox(p,point(p,2),13));
   if(['potentiometer','ldr','led'].includes(p.type)){
    const angle=p.turn*Math.PI/2;
    blocks.push(segmentBox({x:p.x+Math.sin(angle)*25,y:p.y-Math.cos(angle)*25},p,34))
   }
  }
  const cables=wires.map(([a,b],i)=>{
   const points=route(forPort(parts,a),forPort(parts,b)),d=path(points);
   for(let k=1;k<points.length;k++)blocks.push(segmentBox(points[k-1],points[k]));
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
   const hit=junction?'':`<rect x="-44" y="-28" width="88" height="56" rx="9" fill="transparent"/>`;
   const halo=pick===id?`<rect x="-48" y="-32" width="96" height="64" rx="10" fill="${selected}" fill-opacity=".08" stroke="${selected}" stroke-width="2" stroke-dasharray="5 4"/>`:'';
   const direction=Math.abs(r.i)>=1e-12?Math.sign(r.i):0;
   const arrow=!arrows||junction?'':r.currents?r.currents.map((i,k)=>Math.abs(i)>=1e-12?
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
    const {box,tx,ty,anchor,pitch,rows}=placeLabel(p,label,reading,blocks,parts);
    blocks.push(box);labelBoxes.push(box);
    rows.forEach(({text,size},i)=>badges.push(title(text,tx,ty+i*pitch,i&&isMeter?gold:ink,anchor,size)))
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
  return {cables,symbols:symbols.join('')+badges.join('')+contacts.join(''),labelBoxes,blocks}
 }
 return {format,forPort,route,path,render,snapWire,insertOnWire,orient,loopPath}
})();
