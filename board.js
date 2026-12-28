'use strict';
(()=>{
 const $=id=>document.getElementById(id),root=document.documentElement;
 const lang=(en,zh)=>root.classList.contains('no-zh')?en:zh;
 const {spec,keys,ports,make,shape,examples,example,sources}=boardParts;
 const {render,format,forPort,route,path,snapWire,insertOnWire}=boardDrawing;
 const storage='utopia.circuit.v1',paper=$('paper'),lab=$('localLab');
 const history=[],future=[];
 const icons={
  blank:'M12 4v16M4 12h16',undo:'M9 4L3 10l6 6M3 10h11a7 7 0 0 1 7 7v3',
  redo:'M15 4l6 6-6 6m6-6H10a7 7 0 0 0-7 7v3',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',load:'M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4',
  project:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',image:'M3 4h18v16H3zM3 17l6-7 5 5 3-3 4 4M16 8h.1',
  zoomOut:'M5 12h14',zoomIn:'M5 12h14M12 5v14',
  turn:'M3 10a9 9 0 1 1 2 8M3 4v6h6',copy:'M8 8h13v13H8zM16 8V3H3v13h5',
  remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
 };
 const icon=id=>icons[id]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`:'';
 function label(id,en,zh,small=false){
  const el=$(id),name=lang(en,zh);
  el.innerHTML=icon(id)+(small?'':name);el.title=name;el.setAttribute('aria-label',name);
  el.classList.toggle('iconButton',small)
 }
 const limits=(type,key)=>key==='ratio'?[0,1]:key==='r'?[0,1e6]:
   key==='frequency'?[.1,1e6]:key==='phase'?[-360,360]:
   type==='capacitor'?[1e-12,10]:type==='inductor'?[1e-9,1e3]:
   spec[type][4]==='Ω'?[.001,1e8]:type==='fuse'?[.000001,1e4]:[0,1e4];
 const range=(v,a,b)=>Math.min(b,Math.max(a,v));
 // Rebuild a trusted, bounded plain drawing from either a saved draft or a file.
 function validate(data){
  if(!data||!Array.isArray(data.parts)||!Array.isArray(data.wires)||data.parts.length>80||data.wires.length>240)throw Error('size');
  const ids=new Set(),ends=new Set(),links=new Set();
  const parts=data.parts.map(item=>{
   const {type,id,x,y,turn}=item;
   if(!keys.includes(type)||typeof id!=='string'||!(new RegExp('^'+spec[type][2]+'[1-9][0-9]{0,3}$')).test(id)||
     ids.has(id)||!Number.isInteger(x)||!Number.isInteger(y)||x< -420||x>1260||y< -280||y>840||![0,1,2,3].includes(turn))throw Error('part');
   const p=make(type,id,x,y,turn);
   for(const k of ['value','ratio','r','frequency','phase'])if(k in p){
    const v=item[k];
    if(!Number.isFinite(v)||range(v,...limits(type,k))!==v)throw Error('value');
    p[k]=v
   }
   if(type==='junction'&&item.anchor===true)p.anchor=true;
   if(type==='switch')p.closed=!!item.closed;
   ids.add(id);
   for(let n=0;n<ports(p);n++)ends.add(id+':'+n);
   return p
  });
  const wires=data.wires.map(w=>{
   if(!Array.isArray(w)||w.length!==2||w[0]===w[1]||!w.every(t=>ends.has(t)))throw Error('wire');
   const k=[...w].sort().join('/');
   if(links.has(k))throw Error('duplicate');
   links.add(k);return w
  });
  if(new Set(parts.filter(p=>p.type==='ac').map(p=>p.frequency)).size>1)throw Error('frequency');
  const notes=boardNotes.validate(data.notes);
  return {parts,wires,...(notes.length?{notes}:{}),key:typeof data.key==='string'&&Object.hasOwn(examples,data.key)?data.key:'blank'}
 }
 let circuit=example('blank'),solution,canStore=true,lastDraft=null,clockwise=true;
 try{const last=localStorage.getItem(storage);if(last)lastDraft=validate(JSON.parse(last))}catch{canStore=false}
 let modeTool='',group=[],gesture=null,netPick=null,paintV=false,flow=false,zero=null,tips=[],pins=[];
 function clearTools(){
  modeTool='';group=[];netPick=null;gesture=null;noteDrag=null;
  $('marquee').setAttribute('width',0)
 }
 function freshView(){tips=[];zero=null;pins=[];notesVisible=true;pinPanel()}
 function setTool(tool){
  const next=modeTool===tool?'':tool;
  cancel();modeTool=next;if(next==='probe')tips=[];
  draw();hint()
 }
 $('boxTool').onclick=()=>setTool('box');
 $('voltsTool').onclick=()=>{paintV=!paintV;if(!paintV&&modeTool==='zero')modeTool='';draw()};
 $('probeTool').onclick=()=>setTool('probe');
 $('zeroTool').onclick=()=>setTool('zero');
 $('flowTool').onclick=()=>{flow=!flow;if(flow)arrows=true;draw()};
 const drawFlow=boardFlow.mount($('flowLayer'));
 let noteKind='text',noteDrag=null,notesVisible=true,ink=0;
 const notes=()=>circuit.notes||[];
 const visibleNotes=()=>notesVisible&&!exam?notes():[];
 const noteObstacles=()=>boardNotes.obstacles(visibleNotes());
 function noteControls(){
  const editing=modeTool==='notes'&&!exam;
  $('notesTool').setAttribute('aria-pressed',editing);
  const manual=visibleNotes().find(item=>item.kind==='arrow');
  $('arrowKey').hidden=!manual||!arrows;
  if(manual)$('arrowKey').querySelector('b:last-of-type').style.color=boardNotes.inks[manual.ink][0];
  $('noteBar').hidden=!editing;
  $('notesVisible').hidden=!notes().length;
  $('notesVisible').textContent=notesVisible?lang('Hide notes','隐藏板书'):lang('Show notes','显示板书');
  if(!editing){delete paper.dataset.noteTool;return}
  paper.dataset.noteTool=noteKind;
  $('clearNotes').disabled=!notes().length;
  $('inkNote').firstElementChild.style.background=boardNotes.inks[ink][0];
  for(const btn of $('noteBar').querySelectorAll('[data-kind],[data-label]')){
   const active=btn.dataset.kind?noteKind===btn.dataset.kind:noteKind==='text'&&btn.dataset.label===$('noteText').value;
   btn.setAttribute('aria-pressed',active)
  }
 }
 function noteMode(kind){
  noteDrag=null;noteKind=kind;notesVisible=true;draw();hint()
 }
 $('notesTool').onclick=()=>{notesVisible=true;setTool('notes')};
 $('notesVisible').onclick=()=>{
  notesVisible=!notesVisible;
  if(modeTool==='notes')cancel();else draw()
 };
 $('noteBar').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.dataset.label){$('noteText').value=btn.dataset.label;noteMode('text')}
  if(btn.dataset.kind)noteMode(btn.dataset.kind);
  if(btn.id==='inkNote'){ink=(ink+1)%boardNotes.inks.length;noteControls()}
  if(btn.id==='endNotes')cancel();
  if(btn.id==='clearNotes')saveNotes([])
 };
 $('noteText').onfocus=()=>{$('noteText').select();noteMode('text')};
 $('noteText').oninput=noteControls;
 $('noteText').onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();paper.focus({preventScroll:true})}
  if(e.key==='Escape'){e.stopPropagation();cancel();$('notesTool').focus({preventScroll:true})}
 };
 function editNote(index){
  const dialog=$('editNote'),field=$('editText');
  field.value=notes()[index].text;
  dialog.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   const text=boardNotes.subscript(field.value);
   if(!text){field.focus();return}
   const items=notes().slice();
   items[index]=boardNotes.move({...items[index],text},0,0);
   dialog.close();saveNotes(items)
  };
  dialog.showModal();field.select()
 }
 $('discardText').onclick=()=>$('editNote').close();
 function paintNotes(){
  const items=visibleNotes().slice();
  if(noteDrag&&!exam)items[noteDrag.index]=noteDrag.item;
  $('notes').innerHTML=boardNotes.markup(items,background,modeTool==='notes')
 }
 function saveNotes(items){
  const before=snapshot();
  if(items.length)circuit.notes=items;else delete circuit.notes;
  remember(before);draw();hint()
 }
 function startNote(e){
  const start=boardNotes.point(xy(e)),items=notes();
  const hit=e.target.closest('[data-note]');
  if(noteKind==='text'&&hit){e.preventDefault();editNote(+hit.dataset.note);return}
  let index=items.length,item;
  if(noteKind==='move'||noteKind==='erase'){
   if(!hit){beginPan(e);return}
   index=+hit.dataset.note;
   if(noteKind==='erase'){saveNotes(items.filter((_,i)=>i!==index));return}
   item=items[index]
  }else{
   if(items.length>=boardNotes.limit){hint(lang('Erase a note before adding more','板书已满，请擦除部分标注'));return}
   item={kind:noteKind,ink,points:[start]};
   if(noteKind==='text'){
    item.text=boardNotes.subscript($('noteText').value);
    if(!item.text){$('noteText').focus();return}
    item=boardNotes.move(item,0,0)
   }
   if(noteKind==='arrow')item.points.push(start)
  }
  e.preventDefault();paper.setPointerCapture(e.pointerId);
  noteDrag={id:e.pointerId,start,item,index};paintNotes()
 }
 function dragNote(e,finish=false){
  const n=noteDrag,[x,y]=boardNotes.point(xy(e)),dx=x-n.start[0],dy=y-n.start[1];
  if(noteKind==='move')n.item=boardNotes.move(notes()[n.index],dx,dy);
  else if(noteKind==='text')n.item=boardNotes.move({...n.item,points:[[x,y]]},0,0);
  else if(noteKind==='arrow')n.item.points[1]=[x,y];
  else{
   const pts=n.item.points,[a,b]=pts.at(-1);
   if(Math.hypot(x-a,y-b)>=2){
    if(pts.length===boardNotes.maxPoints)n.item.points=pts.filter((_,i)=>i%2===0);
    n.item.points.push([x,y])
   }
  }
  if(!finish){paintNotes();return}
  noteDrag=null;
  if(noteKind==='move'&&Math.hypot(dx,dy)<4){
   if(n.item.kind==='text'){paintNotes();editNote(n.index);return}
   if(n.item.kind==='arrow')n.item={...notes()[n.index],points:[...notes()[n.index].points].reverse()}
  }
  if(noteKind==='arrow'&&Math.hypot(dx,dy)<10){paintNotes();hint(lang('Drag to draw an arrow','拖动鼠标画箭头'));return}
  const items=notes().slice();items[n.index]=n.item;saveNotes(items)
 }
 $('swapTips').onclick=()=>{tips.reverse();draw()};
 function wireBend(i,pt){
  const w=circuit.wires[i],pts=route(...w.map(t=>forPort(circuit.parts,t)));
  let best;
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],vertical=a.x===b.x;
   const axis=vertical?'x':'y',along=vertical?'y':'x';
   const n=range(pt[along],Math.min(a[along],b[along]),Math.max(a[along],b[along]));
   const dist=Math.hypot(pt[axis]-a[axis],n-pt[along]);
   if(!best||best.dist>dist)best={axis,dist,a,b,pos:{[axis]:a[axis],[along]:Math.round(n)}}
  }
  return best
 }
 function anchor(pos){
  const p=make('junction',newId('junction'),Math.round(pos.x),Math.round(pos.y));
  p.anchor=true;circuit.parts.push(p);return p.id+':0'
 }
 function bendAt(i,pt){
  if(circuit.parts.length>=80||circuit.wires.length>=240)return;
  const {pos}=wireBend(i,pt),old=snapshot(),[a,b]=circuit.wires[i];
  if([a,b].some(t=>{const p=forPort(circuit.parts,t);return Math.hypot(p.x-pos.x,p.y-pos.y)<10}))return;
  const mid=anchor(pos);circuit.wires.splice(i,1,[a,mid],[mid,b]);
  resetSelection();pick=mid.split(':')[0];commit(old)
 }
 function shiftWire(d){
  const {axis,a,b}=d.segment,w=circuit.wires[d.link],value=d.offset;
  if(value===undefined||value===a[axis])return;
  const chain=[w[0]];
  for(const [j,pos] of [a,b].entries()){
   const p=find(w[j].split(':')[0]);
   if(p.type==='junction'&&pos.x===p.x&&pos.y===p.y)p[axis]=value;
   else chain.push(anchor({...pos,[axis]:value}))
  }
  chain.push(w[1]);
  if(circuit.parts.length>80||circuit.wires.length+chain.length-2>240){
   circuit=JSON.parse(d.old);solve();return
  }
  circuit.wires.splice(d.link,1,...chain.slice(1).map((t,k)=>[chain[k],t]));
  resetSelection();commit(d.old)
 }
 function batch(action){
  const old=snapshot(),items=group.map(find);
  if(!items.length)return;
  if(action==='delete'){
   circuit.parts=circuit.parts.filter(p=>!group.includes(p.id));
   circuit.wires=circuit.wires.filter(w=>w.every(t=>!group.includes(t.split(':')[0])));
   resetSelection()
  }else if(action==='copy'){
   const links=circuit.wires.filter(w=>w.every(t=>group.includes(t.split(':')[0])));
   if(items.length+circuit.parts.length>80||links.length+circuit.wires.length>240){hint(lang('Drawing limit reached','已达到画布容量上限'));return}
   const ids=new Map(),delta=items.some(p=>p.y>700)?-60:60;
   for(const p of items){
    const id=newId(p.type);ids.set(p.id,id);
    circuit.parts.push({...p,id,x:p.x+60,y:p.y+delta})
   }
   circuit.wires.push(...links.map(w=>w.map(t=>ids.get(t.split(':')[0])+':'+t.split(':')[1])));
   group=[...ids.values()]
  }else{
   const mid=k=>{const vals=items.map(p=>p[k]);return Math.round((Math.max(...vals)+Math.min(...vals))/2)};
   const x=mid('x'),y=mid('y');
   for(const p of items){
    [p.x,p.y]=[x+y-p.y,y+p.x-x];p.turn=(p.turn+1)%4
   }
  }
  if(group.some(id=>{const p=find(id);return p.x< -420||p.x>1260||p.y< -280||p.y>840})){
   circuit=JSON.parse(old);resetSelection();solve();hint(lang('Move away from edge','请移至画布内再操作'));return
  }
  commit(old)
 }
 function batchPanel(box){
  box.innerHTML='<h3>'+lang('Selected ','已选 ')+group.length+'</h3><div class="controlsRow"></div>';
  for(const [key,name] of [['copy',lang('Copy','复制')],['rotate',lang('Rotate','旋转')],['delete',lang('Delete','删除')],['clear',lang('Done','完成')]]){
   const b=document.createElement('button');b.textContent=name;b.onclick=()=>key==='clear'?choose(null):batch(key);
   b.id='batch-'+key;box.lastChild.append(b)
  }
 }
 function startGesture(e,hit){
  const at=xy(e),id=hit?.dataset.part||hit?.dataset.port?.split(':')[0];
  if(modeTool==='probe'||modeTool==='zero'){
   const pos=wirePoint(e),t=pos.terminal||pos.link?.[0];
   if(t){
    if(modeTool==='zero'){zero=t;modeTool=''}
    else tips=[...(tips.length===2?[]:tips),{t,x:pos.x,y:pos.y}];
    draw();hint()
   }
   return true
  }
  if(modeTool==='box'||!hit&&e.shiftKey){
   resetSelection();gesture={box:true,start:at}
  }else if(group.includes(id)){
   gesture={old:snapshot(),start:at,items:group.map(k=>({...find(k)}))}
  }else return false;
  e.preventDefault();gesture.id=e.pointerId;paper.setPointerCapture(e.pointerId);return true
 }
 function groupMove(e){
  const g=gesture,pt=xy(e),a=g.start;
  if(g.box){
   const x=Math.min(a.x,pt.x),y=Math.min(a.y,pt.y),width=Math.abs(pt.x-a.x),height=Math.abs(pt.y-a.y);
   for(const [k,v] of Object.entries({x,y,width,height}))$('marquee').setAttribute(k,v);
   group=circuit.parts.filter(p=>p.x>=x&&p.x<=x+width&&p.y>=y&&p.y<=y+height).map(p=>p.id)
  }else{
   const dx=snap(pt.x-a.x),dy=snap(pt.y-a.y);
   if(g.items.some(p=>p.x+dx< -420||p.x+dx>1260||p.y+dy< -280||p.y+dy>840))return;
   for(const p of g.items)Object.assign(find(p.id),{x:p.x+dx,y:p.y+dy})
  }
  draw()
 }
 function bridgeEnds(p){
  if(ports(p)!==2)return;
  const sides=[0,1].map(n=>circuit.wires.filter(w=>w.includes(p.id+':'+n)));
  if(!sides.every(ws=>ws.length===1))return;
  const ends=sides.map(([w])=>w.find(t=>!t.startsWith(p.id+':')));
  if(ends.every(Boolean)&&ends[0]!==ends[1]&&!circuit.wires.some(w=>ends.every(t=>w.includes(t))))return ends
 }
 function pinPanel(){
  const pane=$('pinned');pane.replaceChildren();
  for(const pin of pins){
   const {id,k,type}=pin,p=find(id);if(!p||p.type!==type)continue;
   const [min,max]=limits(type,k),label=document.createElement('label');
   const input=document.createElement('input'),out=document.createElement('span'),close=document.createElement('button');
   input.type='range';input.min=min;input.max=k==='ratio'?1:Math.min(max,Math.max(pin.max,p[k]));
   input.step='any';input.value=p[k];input.setAttribute('aria-label',id+' '+k);
   const unit=k==='frequency'?'Hz':k==='ratio'?'':spec[type][4];
   const display=()=>out.textContent=id+' '+(k==='ratio'?+(100*p[k]).toFixed(1)+'%':format(p[k],unit));
   let before;
   input.oninput=()=>{
    before??=snapshot();p[k]=range(+(+input.value).toPrecision(3),min,max);
    if(k==='frequency')for(const s of circuit.parts)if(s.type==='ac')s.frequency=p[k];
    display();solve(false)
   };
   input.onchange=()=>{commit(before??snapshot());before=null};
   close.textContent='×';close.type='button';close.title=lang('Unpin','取消固定');
   close.onclick=()=>{pins=pins.filter(x=>x!==pin);pinPanel();inspector()};
   display();label.append(out,input);const row=document.createElement('div');row.className='switches';row.append(label,close);pane.append(row)
  }
 }
 function extraButtons(box,p){
  function button(text,fn){
   const b=document.createElement('button');b.textContent=text;b.onclick=fn;box.append(b)
  }
  const ends=bridgeEnds(p);
  if(ends)button(lang('Detach & reconnect','移出并补线'),()=>{
   const old=snapshot();
   circuit.wires=circuit.wires.filter(w=>!w.some(t=>t.startsWith(p.id+':')));
   circuit.wires.push(ends);
   place(p,p.x+(p.turn%2?(p.x>900?-140:140):0),p.y+(p.turn%2?0:p.y>600?-120:120));commit(old)
  });
  for(const k of ['value','frequency','ratio']){
   if(!Number.isFinite(p[k]))continue;
   const prior=pins.find(a=>a.id===p.id&&a.k===k);
   const name=k==='frequency'?lang('frequency','频率'):k==='ratio'?lang('wiper','滑片'):lang('value','数值');
   button((prior?lang('Unpin ','取消固定'):lang('Pin ','固定'))+name,()=>{
    if(prior)pins=pins.filter(a=>a!==prior);
    else pins.push({id:p.id,type:p.type,k,max:p[k]*2||10});
    pinPanel();inspector()
   })
  }
 }
 function nodeTools(blocks){
  const {net,volts,relative,contacts,steps,wireCurrent}=boardMeasurements.analyse(circuit,solution,zero);
  const fmt=x=>format(Math.abs(x)<1e-9?0:x,'V');
  let html='';
  const tagged=new Set(),scale=Math.max(.001,...Array.from(volts.values(),Math.abs));
  const svg=$('overlay'),meter=$('probeValue');
  meter.textContent='';
  $('benchTools').hidden=exam;$('pinned').hidden=exam;
  for(const [id,on] of Object.entries({boxTool:modeTool==='box',probeTool:modeTool==='probe',zeroTool:modeTool==='zero',flowTool:flow,voltsTool:paintV}))$(id).setAttribute('aria-pressed',on);
  $('swapTips').hidden=modeTool!=='probe'||tips.length<2;$('zeroTool').hidden=!paintV;
  const trail=$('voltageTrail');
  if(trail){
   trail.hidden=exam||!paintV||!show;
   if(!trail.hidden)trail.textContent=steps(focus.terms).map(fmt).join(' → ')
  }
  noteControls();paintNotes();
  if(exam){svg.replaceChildren();drawFlow([],true);return}
  if(group.length)for(const el of paper.querySelectorAll('[data-part]'))if(group.includes(el.dataset.part)){
   el.classList.add('grouped');
   const junction=find(el.dataset.part).type==='junction';
   el.insertAdjacentHTML('afterbegin',junction?'<circle r="10" stroke="#ffae43" fill="none"/>':'<rect x="-49" y="-32" width="98" height="64" rx="10" fill="#ffae4320" stroke="#ffae43" stroke-width="2" stroke-dasharray="5 4"/>')
  }
  const routes=[];
  function tag(x,y,text,color){
   const width=12+text.length*10;
   const left=x>=0&&x<=840?0:-420,top=y>=0&&y<=560?0:-280;
   let best=Infinity,box;
   for(const dy of [0,-32,32,-48,48,-68,68])for(const dx of [0,-36,36,-width,width]){
    const cx=range(x+dx,left+width/2+3,840-left-width/2-3),cy=range(y+dy,top+16,560-top-16);
    const b={left:cx-width/2-2,top:cy-15,right:cx+width/2+2,bottom:cy+15};
    let score=Math.hypot(x-cx,y-cy);
    for(const o of blocks)score+=Math.max(0,Math.min(b.right,o.right)-Math.max(b.left,o.left))*Math.max(0,Math.min(b.bottom,o.bottom)-Math.max(b.top,o.top));
    if(score<best){best=score;box=b}
   }
   blocks.push(box);x=(box.left+box.right)/2;y=(box.top+box.bottom)/2;
   html+='<g transform="translate('+x+' '+y+')"><rect x="'+(-width/2)+'" y="-13" width="'+width+'" height="26" rx="6" fill="#102e40"/><text text-anchor="middle" y="6" font-size="16" fill="'+color+'">'+text+'</text></g>'
  }
  circuit.wires.forEach(([a,b],i)=>{
   const n=net.get(a),el=$('wires').children[i],lead=el.querySelector('.lead');
   if(n&&n===net.get(netPick))el.classList.add('netSelected');
   if(flow&&arrows){
    const current=wireCurrent(i);
    if(current===null)el.classList.add('unknownFlow');
    routes.push({points:route(forPort(circuit.parts,a),forPort(circuit.parts,b)),amp:current??0,unknown:current===null,net:n})
   }
   if(!paintV||!volts.has(n))return;
   const value=volts.get(n);
   if(!el.classList.contains('netSelected')&&wire!==i)lead.style.stroke='hsl('+(195-170*value/scale)+' 85% '+(background==='white'?32:65)+'%)';
   if(tagged.has(n))return;
   const pts=route(forPort(circuit.parts,a),forPort(circuit.parts,b));
   const segments=pts.slice(1).map((p,k)=>[p,pts[k],Math.hypot(p.x-pts[k].x,p.y-pts[k].y)]).sort((a,b)=>b[2]-a[2]);
   const [s,t,len]=segments[0];if(len<24)return;
   for(const item of contacts.get(n)||[n])tagged.add(item);const vert=s.x===t.x;
   tag((s.x+t.x)/2+(vert?42:0),(s.y+t.y)/2-(vert?0:21),fmt(value),'#bdfcf0')
  });
  if(paintV&&signals.frequency)meter.textContent=lang('Instant','瞬时电势');
  if(modeTool==='probe'){
   tips.forEach(({t,x,y},k)=>{
    if(!net.has(t))return;
    html+='<circle cx="'+x+'" cy="'+y+'" r="7" stroke="'+(k?'#f4fcff':'#ffb9aa')+'" stroke-width="2" fill="'+(k?'#142135':'#d02525')+'"/>';
    tag(x,y+23,k?'−':'+',k?'white':'#ff8e84')
   });
   if(tips.length===2){
    const diff=relative(net.get(tips[1].t)).get(net.get(tips[0].t));
    meter.textContent=diff==null?lang('No common reference','无共同参考点'):(signals.frequency?lang('Instant ','瞬时 '):'')+fmt(diff)
   }
  }
  const overlap=drawFlow(routes,background==='white');
  const uncertain=routes.some(r=>r.unknown);
  $('flowNotice').hidden=!overlap&&!uncertain;
  $('flowNotice').textContent=[
   uncertain&&lang('Dashed leads have no unique current split','虚线处的理想支路分流不确定'),
   overlap&&lang('Animation omitted where separate nets overlap','不同节点的导线重叠，重叠段不显示动画')
  ].filter(Boolean).join(' · ');
  svg.innerHTML=html
 }
 let wiring=false,origin=null,pan=null,center={x:420,y:280};
 let pick=null,wire=-1,first=null,drag=null,law='kcl',index=0,focus;
 let lawsEnabled=false,previewIndex=null,choicesForPreview=[];
 let show=true,arrows=false,exam=false,background='blue',zoom=1,priorView;
 let signals,angle=90,playing=false,scopeView=true;
 const palette=labBackground.mount(document.querySelector('.drawTitle'),color=>{
  background=color;
  $('drawing').classList.toggle('white',color==='white');
  $('drawing').classList.toggle('black',color==='black');
  if(solution){draw();refreshScope()}
 });
 const find=id=>circuit.parts.find(p=>p.id===id);
 const snapshot=()=>JSON.stringify(circuit);
 function store(){
  if(lessonKey())window.history.replaceState(null,'','#dc');
  if(!circuit.parts.length&&!notes().length)return;
  try{localStorage.setItem(storage,snapshot());canStore=true}catch{canStore=false}
 }
 function resetSelection(){
  clearTools();setWiring(false);pan=null;
  first=null;pick=null;wire=-1;drag=null;$('loose').removeAttribute('d')
 }
 function remember(before){
  if(before!==snapshot()){
   history.push(before);if(history.length>80)history.shift();
   future.length=0;store()
  }
  $('undo').disabled=!history.length;$('redo').disabled=!future.length
 }
 function commit(before,refresh=true){
  remember(before);solve(refresh)
 }
 function previous(from,to){
  if(!from.length)return;
  const key=circuit.key,editing=modeTool==='notes',beforeNotes=JSON.stringify(notes());
  to.push(snapshot());circuit=JSON.parse(from.pop());resetSelection();index=0;
  if(beforeNotes!==JSON.stringify(notes()))notesVisible=true;
  if(editing&&key===circuit.key)modeTool='notes';
  stopCycle();
  if(key!==circuit.key){freshView();boardScope.reset();fitDrawing()}
  else if(expanded()&&circuit.parts.some(p=>Math.abs(p.x-center.x)>420/zoom||Math.abs(p.y-center.y)>280/zoom))fitDrawing();
  store();solve()
 }
 function loadDrawing(data){
  const old=snapshot();
  circuit=data;freshView();resetSelection();index=0;
  stopCycle();angle=90;scopeView=true;boardScope.reset();
  law=['basic','mixed','iv','series','divider','sensor','led','internal','ac','rc','rl','halfwave','fullwave'].includes(data.key)?'kvl':'kcl';
  fitDrawing();commit(old)
 }
 function text(){
  $('lang').setAttribute('aria-checked',!root.classList.contains('no-zh'));
  $('theme').innerHTML=themeIcon();
  $('theme').setAttribute('aria-label',root.classList.contains('dark')?'Light mode':'Dark mode');
  label('blank','New','新建');
  label('pickTemplate','Templates','电路模板');
  label('useTemplate','Load template','载入模板');
  label('keepLaw','Cancel','取消');label('useLaw','Select','选定');
  label('undo','Undo','撤销',true);label('redo','Redo','重做',true);
  label('image','Diagram','导出图');label('save','Save','保存');label('load','Open','打开');
  label('project',lab.classList.contains('projecting')?'Exit':'Present',lab.classList.contains('projecting')?'退出':'投影');
  label('direction','Current','电流方向');label('reveal','Readings','读数');label('exam','Exam view','试卷图');
  label('lawCurrent','Current arrows','电流方向');label('cw','↻ CW','↻ 顺时针');label('ccw','↺ CCW','↺ 逆时针');
  label('kcl','KCL · Node','节点 KCL');label('kvl','KVL · Loop','回路 KVL');
  label('boxTool','Select','框选');label('voltsTool','Potential','电势');label('probeTool','Measure V','测压');
  label('zeroTool','Set zero','设零点');label('swapTips','Swap ±','交换 ±');label('flowTool','Flow','动态电流');
  label('notesTool','Annotate','板书');label('writeNote','Text','文字');label('arrowNote','↗ Arrow','↗ 箭头');
  label('penNote','Pen','画笔');label('moveNote','Move','移动');label('eraseNote','Eraser','橡皮');
  label('clearNotes','Clear notes','清空板书');label('endNotes','Done','完成');
  label('discardText','Cancel','取消');label('applyText','Apply','确定');
  $('editLabel').textContent=lang('Edit annotation','修改板书文字');
  $('currentKey').textContent=lang('Current','实际电流');$('manualKey').textContent=lang('Annotation','板书箭头');
  $('inkNote').title=lang('Change ink colour','切换笔色');$('inkNote').setAttribute('aria-label',$('inkNote').title);
  $('noteText').setAttribute('aria-label',lang('Label text','板书文字'));$('noteText').placeholder=lang('Label','输入文字');
  label('wireTool','Wire · W','导线 · W');
  label('zoomIn','Zoom in','放大',true);label('zoomOut','Zoom out','缩小',true);
  const expanded=$('palette').classList.contains('expanded');
  label('more',expanded?'Collapse':'All parts',expanded?'收起':'全部器材');
  $('more').setAttribute('aria-expanded',expanded);
  const groups=[
   [lang('Basic circuits','基础电路'),['basic','series','parallel','mixed','iv']],
   [lang('Kirchhoff & sensors','多回路与传感器'),['two','bridge','divider','sensor','internal','led']],
   [lang('AC & rectification','交流与整流'),['ac','rc','rl','halfwave','fullwave']]
  ];
  $('preset').innerHTML='<option value="">'+lang('Templates','电路模板')+'</option>'+
   (lastDraft?.parts.length||lastDraft?.notes?.length?'<option value="draft">'+lang('Restore last draft','恢复上次草稿')+'</option>':'')+
   groups.map(([name,keys])=>'<optgroup label="'+name+'">'+keys.map(k=>'<option value="'+k+'">'+lang(...examples[k])+'</option>').join('')+'</optgroup>').join('');
  $('palette').innerHTML=keys.map((type,i)=>{
   const name=lang(...spec[type]);
   return `<button data-add="${type}" draggable="true" title="${spec[type][0]} · ${spec[type][1]}">
    <svg viewBox="-66 -60 132 98" aria-hidden="true"><g transform="translate(0 ${type==='potentiometer'?6:-6})">${shape({...make(type,'',0,0),closed:false})}</g></svg>
    ${name}</button>`
  }).join('')
 }
 function toggle(name,key,on,off){
  const active=root.classList.toggle(name);
  try{localStorage.setItem('caie.9702.22.'+key,active?on:off)}catch{}
  text();solve()
 }
 $('lang').onclick=()=>toggle('no-zh','zh','0','1');
 $('theme').onclick=()=>toggle('dark','theme','dark','light');
 function mode(){
  const online=location.hash==='#circuitjs';
  if(online){
   stopCycle();lab.classList.remove('projecting');
   if($('scopeDialog').open)$('scopeDialog').close()
  }
  lab.hidden=online;$('advanced').hidden=!online;
  document.querySelectorAll('#modes a').forEach(a=>{
   if(a.hash===(online?'#circuitjs':'#dc'))a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current')
  });
  if(online)advancedLab.open();else advancedLab.close()
 }
 document.querySelector('.skip-link').onclick=e=>{e.preventDefault();$('workspace').focus();$('workspace').scrollIntoView()};
 addEventListener('hashchange',mode);
 const alerts={
  short:['Short circuit. Check the battery and any parallel ammeter.','电源被短接。检查电源两端，电流表应串联。'],
  conflict:['The source voltages conflict. Check polarities and connections.','电源电压互相矛盾，请检查极性和接法。'],
  'open-current':['The current source needs a return path.','恒流源没有回流路径，请检查接线。'],
  indeterminate:['Ideal branches share an unknown current. Add resistance.','理想支路的电流分配不确定，请加入电阻。'],
  nonlinear:['To combine diodes with capacitors or inductors, use CircuitJS.','二极管与电容或电感组合时，请使用 CircuitJS 模拟暂态。'],
  frequency:['Use one shared frequency.','同一张图的交流电源请共用频率。'],
  numeric:['Check for ideal resonance, missing resistance or inconsistent sources.','请检查理想谐振、负载阻值和电源接法。'],
  invalid:['Check component settings.','请检查元件参数。']
 };
 function overlappingTerminals(){
  const seen=new Map();
  for(const n of solution.nodes)for(const t of n.terminals){
   const {x,y}=forPort(circuit.parts,t),k=x+','+y;
   if(seen.has(k)&&seen.get(k)!==n.id)return true;
   seen.set(k,n.id)
  }
  return false
 }
 function status(){
  const error=alerts[solution.error];
  const fuse=circuit.parts.find(p=>solution.readings[p.id]?.overload);
  const short=circuit.parts.find(p=>solution.readings[p.id]?.shorted);
  const notice=error?lang(...error):fuse?fuse.id+lang(' above its rating. Fuse still conducting.',' 已超过额定电流，模拟中仍导通。'):
   short?short.id+lang(' shorted. Current limited by internal resistance only.',' 外部短路，仅由内阻限流。'):
   overlappingTerminals()?lang('Overlapping terminals are unconnected. Move them apart to wire them.','重叠的端子尚未接通，请移开后连线。'):'';
  $('status').classList.toggle('alert',!!notice);
  const regime=signals.frequency?(signals.sampled?lang('AC · sampled','交流 · 周期采样'):lang('AC steady state','交流稳态')):lang('DC steady state','直流稳态');
  $('status').textContent=notice||regime+'  ·  '+
    circuit.parts.length+lang(' parts',' 个器材')+'  ·  '+circuit.wires.length+lang(' wires',' 条导线')+'  ·  '+
    (canStore?lang('Local draft on this device','草稿保留在本机'):lang('Storage unavailable. Save a file.','浏览器无法保存草稿，请下载文件。'))
 }
 function hint(msg){
  if(!msg&&modeTool==='notes')msg=({
   text:lang('Tap to place or edit · I3 becomes I₃','点图放置文字，点已有文字修改 · I3 自动显示 I₃'),
   arrow:lang('Drag from tail to tip · Manual arrows do not set current','从箭尾拖到箭头 · 板书箭头不改变电流'),
   pen:lang('Drag to sketch · Ctrl+Z to undo','拖动画笔 · Ctrl+Z 撤销'),
   move:lang('Drag to move · Tap to edit text or reverse an arrow','拖动标注 · 点文字修改 · 点箭头反向'),
   erase:lang('Tap a note to erase it','点一下要擦掉的标注')
  })[noteKind];
  if(!msg&&modeTool)msg=modeTool==='probe'?(tips.length===1?lang('Select − terminal','点导线或端子选负端 −'):lang('Select + terminal · Esc exits','点导线或端子选正端 + · Esc 退出')):modeTool==='box'?lang('Drag a rectangle','拖出矩形选择元件'):lang('Choose reference wire','点一条导线设为零电势');
  if(wiring&&!msg)msg=origin?lang('Choose end · Esc cancels','选择终点 · Esc 取消'):lang('Tap two points or drag to draw · Esc cancels','点两处或拖动绘制 · Esc 取消');
  $('hint').textContent=msg||(first?lang('Choose a second terminal. Esc cancels.','请选择另一个端子，点空白处或按 Esc 取消。'):
   lang('Wheel to zoom · Drag blank space to pan · R rotate','滚轮缩放 · 拖空白处平移 · R 旋转'))
 }
 function refreshScope(){
  boardScope.update(circuit,signals,show,background==='white');
  const available=!$('scopeSlot').hidden;
  $('views').hidden=!available;
  $('scopeSlot').classList.toggle('inactive',!scopeView);
  $('analysis').hidden=available&&scopeView;
  $('showScope').setAttribute('aria-pressed',scopeView);
  $('showLaws').setAttribute('aria-pressed',!scopeView);
  lab.classList.toggle('hasScope',available);
  lab.classList.toggle('scopeActive',available&&scopeView)
 }
 function displayView(on){scopeView=on;refreshScope();inspector();draw()}
 $('showScope').onclick=()=>displayView(true);
 $('showLaws').onclick=()=>{lawsEnabled=true;displayView(false);lawPanel();draw()};
 $('lawToggle').onclick=()=>{
  lawsEnabled=!lawsEnabled;netPick=null;
  if(!lawsEnabled){
   arrows=false;flow=false;
   if(exam)priorView.arrows=false
  }
  lawPanel();draw()
 };
 $('scopeReveal').onclick=()=>$('reveal').click();
 function playLabel(){
  $('cyclePlay').textContent=playing?lang('Ⅱ Pause','Ⅱ 暂停'):lang('▶ Slow','▶ 慢放');
  $('cyclePlay').setAttribute('aria-pressed',playing)
 }
 let timer;
 function stopCycle(){playing=false;clearInterval(timer);playLabel()}
 function phaseLabel(){
  $('angle').value=angle;
  $('angle').style.setProperty('--fill',angle/3.6+'%');
  $('phaseTime').textContent=angle+'°'+(show?'  ·  '+fmtTime(angle/360/signals.frequency):'');
  boardScope.mark(angle)
 }
 const fmtTime=t=>t===0?'0 s':format(t,'s');
 function changeAngle(value){
  if(!signals.frequency)return;
  angle=value;solution=signals.at(angle/360);
  phaseLabel();lawPanel();draw();selectionReadings()
 }
 $('angle').oninput=e=>{stopCycle();changeAngle(+e.target.value)};
 $('cyclePlay').onclick=()=>{
  if(playing){stopCycle();return}
  const start=performance.now(),initial=angle;
  playing=true;playLabel();
  timer=setInterval(()=>changeAngle(Math.round(initial+(performance.now()-start)*.09)%360),60)
 };
 lab.addEventListener('pointerdown',e=>{
  if(playing&&!e.target.closest('#cyclePlay'))stopCycle()
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCycle()});
 function solve(refresh=true){
  signals=boardSignals.analyse(circuit.parts,circuit.wires);
  solution=signals.at(angle/360);
  $('phaseRow').hidden=!signals.frequency;
  if(signals.frequency){
   $('phaseTitle').textContent=lang('Instant','瞬时值');
   $('acMode').textContent=lang('Meters · RMS   /   Arrows & laws · instantaneous','电表 · 有效值　方向与定律 · 瞬时值');
   phaseLabel();playLabel()
  }else stopCycle();
  refreshScope();
  $('undo').disabled=!history.length;$('redo').disabled=!future.length;
  $('name').textContent=circuit.key==='blank'?lang('Free build','自由搭建'):lang(...examples[circuit.key]);
  status();hint();lawPanel();draw();readouts();
  if(refresh){inspector();pinPanel()}else{
   selectionReadings();
   if(!document.activeElement?.closest('#pinned'))pinPanel()
  }
 }
 function lawFocus(k){
  const choice=choicesForPreview[k];
  return choice&&law==='kvl'?boardDrawing.orient(circuit,choice,clockwise):choice
 }
 function draw(){
  const preview=previewIndex!==null;
  const active=lawsEnabled&&!$('analysis').hidden&&!exam?(preview?lawFocus(previewIndex):focus):null;
  const badge=!!active&&(law==='kvl'||preview);
  $('loopTag').hidden=!badge;
  $('loopTag').classList.toggle('preview',preview);
  $('loopTag').textContent=badge?(preview?lang('Preview · ','预览 · '):'')+(law==='kvl'?lang('Loop ','回路 '):lang('Node ','节点 '))+((previewIndex??index)+1):'';
  const {cables,symbols,blocks}=render(circuit,solution,{pick:preview?null:pick,wire:preview?-1:wire,first,focus:active,law,show,arrows,loopArrows:true,white:background==='white',black:background==='black',exam,lang,signals,obstacles:noteObstacles()});
  $('wires').innerHTML=cables;$('parts').innerHTML=symbols;nodeTools(blocks);
  for(const [k,v] of [['exam',exam],['direction',arrows],['lawCurrent',arrows],['reveal',show]]){
   $(k).setAttribute('aria-pressed',v)
  }
 }
 function choose(id){
  resetSelection();pick=id;
  const p=find(id);
  if(p?.type==='junction'){
   law='kcl';index=nodes().findIndex(n=>n.terminals.includes(id+':0'));lawPanel()
  }
  draw();inspector();hint()
 }
 function nodes(){
  return solution.nodes.filter(n=>n.terms.length>=2).sort((a,b)=>{
   const rank=n=>n.terms.length<3?0:signals.frequency?1:n.terms.filter(t=>t.i>0).length>1?2:1;
   return rank(b)-rank(a)
  })
 }
 function loopInfo(count,truncated){
  const independent=solution.loops.length;
  const summary=truncated?lang('Showing first '+count,'仅显示前 '+count+' 个回路'):lang(count+' loops',count+' 个回路');
  const info=summary+lang(' · '+independent+' independent',' · 其中 '+independent+' 个独立');
  const members=new Set(solution.loops.flatMap(l=>l.terms.map(t=>t.partId)));
  const outside=circuit.parts.filter(p=>!members.has(p.id)&&!['junction','voltmeter','cro'].includes(p.type));
  const connected=new Set(circuit.wires.flat()),loose=[];
  for(const p of outside){
   for(let i=0;i<ports(p);i++){
    const id=p.id+':'+i;
    if(connected.has(id))continue;
    const {x,y}=forPort(circuit.parts,id);
    const side=x<p.x?lang(' left',' 左端'):x>p.x?lang(' right',' 右端'):y<p.y?lang(' top',' 上端'):lang(' bottom',' 下端');
    loose.push(p.id+side)
   }
  }
  const power=outside.filter(p=>sources.includes(p.type)||p.type==='current').map(p=>p.id);
  const open=outside.filter(p=>p.type==='switch'&&!p.closed).map(p=>p.id);
  const notices=[];
  if(power.length)notices.push(power.join(', ')+lang(' has no return path.',' 未形成供电回路。'));
  if(open.length)notices.push(open.join(', ')+lang(' is open.',' 已断开。'));
  if(loose.length)notices.push(lang('Unwired: ','未接线端子 ')+loose.slice(0,4).join(', ')+(loose.length>4?'…':''));
  return `<p class="instruction">${info}</p>`+(notices.length?`<p class="loopWarning" role="status">${notices.join(' ')}</p>`:'')
 }
 function currentEquation(terms){
  const symbol=t=>'I<sub>'+t.id+'</sub>';
  if(terms.every(t=>t.i!=null&&Math.abs(t.i)>1e-10)){
   const side=s=>terms.filter(t=>Math.sign(t.i)===s).map(symbol).join(' + ')||'0';
   return side(-1)+' = '+side(1)
  }
  return terms.map((t,k)=>(t.sign===1?' − ':k?' + ':'')+symbol(t)).join('')+' = 0'
 }
 function lawPanel(){
  $('lawToggle').setAttribute('aria-checked',lawsEnabled);
  $('lawPanel').hidden=!lawsEnabled;
  if(!lawsEnabled){
   focus=null;choicesForPreview=[];$('equation').replaceChildren();return
  }
  const current=law==='kcl';
  const {choices,truncated}=current?{choices:nodes()}:boardSolver.loopChoices(solution);
  const info=current||!solution.nodes.length?'':loopInfo(choices.length,truncated);
  $('kcl').setAttribute('aria-pressed',current);$('kvl').setAttribute('aria-pressed',!current);
  if(!choices[index])index=0;
  choicesForPreview=choices;
  focus=lawFocus(index);
  $('lawChoice').hidden=!focus;
  $('cw').hidden=$('ccw').hidden=current||!focus;
  $('cw').setAttribute('aria-pressed',clockwise);
  $('ccw').setAttribute('aria-pressed',!clockwise);
  $('lawCurrent').disabled=exam;
  const box=$('equation');
  if(!focus){
   box.innerHTML=info||'<p>'+lang('Connect a source and load to explore this law.','连接电源与负载，形成通路后再观察。')+'</p>';return
  }
  const title=(n,k)=>{
   if(!current)return lang('Loop ','回路 ')+(k+1)+' · '+(index===k?focus:lawFocus(k)).terms.map(t=>t.id).join(' → ');
   const junction=n.terminals.find(t=>t.startsWith('J'));
   return lang('Node ','节点 ')+(junction?junction.split(':')[0]:n.id)+' · '+n.terms.map(t=>t.id).join(' / ')
  };
  const parts=focus.terms,unit=current?'A':'V';
  const num=t=>current?t.i:t.v;
  const terms=parts.filter(t=>num(t)!=null&&num(t)!==0);
  const express=t=>+Math.abs(num(t)).toPrecision(4);
  const sum=sign=>terms.filter(t=>Math.sign(num(t))===sign).map(t=>show?express(t):t.id).join(' + ')||'0';
  const rounded=terms.reduce((s,t)=>s+Math.sign(num(t))*express(t),0);
  const scale=terms.reduce((s,t)=>s+Math.abs(num(t)),0);
  const relation=show&&Math.abs(rounded)>scale*1e-12?' ≈ ':' = ';
  const {formula,numeric:eq}=current?{
   formula:currentEquation(parts),
   numeric:parts.some(t=>num(t)==null)?'—':sum(-1)+relation+sum(1)
  }:boardEquations.kvl(parts,circuit.parts,solution.readings);
  const convention=current?(parts.every(t=>t.i!=null&&Math.abs(t.i)>1e-10)?lang('Branch currents · in = out','支路电流 · 流入 = 流出'):lang('Signed currents from terminal 1 to 2','有符号电流 · 元件首端到末端为正')):lang('ε = emf · V = first terminal minus second','ε 为电动势，V 为首端对末端的电压');
  const desc=current?lang('Current in = current out','流入电流之和 = 流出电流之和'):lang('Sources = signed drops','电源项 = 电压降代数和');
  $('which').innerHTML=choices.map((n,k)=>`<option value="${k}" ${index===k?'selected':''}>${title(n,k)}</option>`).join('');
  $('pickLaw').textContent=$('which').selectedOptions[0].textContent;
  box.innerHTML=`
   ${info}<div id="formula">${formula}</div>
   <div class="balance" ${!show||!terms.length?'hidden':''}>${eq}</div>
   <p class="instruction">${convention}</p>
   ${current?'':'<p id="voltageTrail" class="instruction"></p>'}
   <div class="rows">${parts.map(t=>{
    const v=num(t);
    const direction=v==null||v===0?'—':current?(v<0?lang('In','流入'):lang('Out','流出')):(v<0?lang('Rise','升高'):lang('Drop','降低'));
    return `<div class="line"><b>${t.id}</b><small>${direction}</small><span>${show?format(v==null?null:Math.abs(v),unit):'? '+unit}</span></div>`
   }).join('')}</div><p class="instruction">${desc} (${unit})</p>`;
 }
 $('which').onchange=e=>{index=+e.target.value;lawPanel();draw()};
 function readouts(){
  $('log').hidden=!show;
  if(!show){$('readouts').innerHTML='';return}
  const ac=signals.frequency>0;
  $('readouts').innerHTML=`<thead><tr><th>${lang('Part','元件')}</th><th>${ac?'V rms':'V₀ − V₁'}</th><th>${ac?'I rms':'I₀ →'}</th><th>${ac?lang('Mean power','平均吸收功率'):lang('Power absorbed','吸收功率')}</th></tr></thead><tbody>`+
   circuit.parts.filter(p=>p.type!=='junction').map(p=>{
    const wave=signals.traces[p.id],r=ac?{v:wave?.v?.rms,i:wave?.i?.rms}:solution.readings[p.id]||{};
    const power=ac?wave?.power:r.i==null||r.v==null||r.currents?null:r.i*r.v;
    return `<tr><td>${p.id} · ${lang(...spec[p.type])}</td><td>${format(r.v,'V')}</td><td>${format(r.i,'A')}</td><td>${format(power,'W')}</td></tr>`
   }).join('')+'</tbody>'
 }

 function selectionReadings(){
  const p=find(pick),box=$('selection');
  if(!box||!p)return;
  const r=solution.readings[p.id]||{};
  const values=r.currents?['I₀','I₁','I₂'].map((name,k)=>name+' '+format(r.currents[k],'A')):
   [format(r.v,'V'),format(r.i,'A')];
  if(signals.frequency)values.unshift(lang('Now','瞬时'));
  box.innerHTML=show&&p.type!=='junction'?values.map(v=>`<span>${v}</span>`).join(''):''
 }
 const editable=()=>circuit.parts.filter(p=>p.value!==undefined||p.type==='switch');
 const tuning=()=>$('scopeDialog').open||lab.classList.contains('projecting')||zoom>1;
 function showControls(){
  const header=$('tuneHeader'),select=$('tunePart');
  const candidates=editable();
  header.hidden=!tuning()||!candidates.length||($('scopeDialog').open&&!show);
  if(header.hidden)return;
  select.replaceChildren(new Option(lang('Choose a part','选择元件'),''));
  for(const p of candidates)select.add(new Option(p.id+' · '+lang(...spec[p.type]),p.id));
  select.value=candidates.some(p=>p.id===pick)?pick:''
 }
 $('tunePart').onchange=e=>{
  choose(e.target.value||null);
  if(!$('scopeDialog').open&&zoom>1&&pick)centrePart(find(pick))
 };
 // Move the live parameter editor, keeping one set of fields and handlers.
 let beforeScope;
 function selectForScope(){
  const options=editable();
  const active=options.find(p=>p.id===pick)||options.find(p=>p.type==='ac')||options[0];
  choose(show&&active?active.id:null)
 }
 function scopeEditor(expanded){
  if(expanded){
   beforeScope={circuit,pick,wire,first,scroll:$('instruments').scrollTop};
   stopCycle();$('scopeTuning').append($('tuner'));
   selectForScope()
  }else{
   $('instruments').prepend($('tuner'));
   if(beforeScope?.circuit===circuit){
    ({pick,wire,first}=beforeScope);
    if(!show&&find(pick)?.type==='ac')resetSelection();
    inspector();draw();hint();$('instruments').scrollTop=beforeScope.scroll
   }
   beforeScope=null
  }
 }
 boardScope.onExpand=scopeEditor;
 function inspector(){
  const box=$('inspector'),p=find(pick);
  showControls();
  if($('scopeDialog').open&&!show){box.innerHTML='';return}
  $('instruments').scrollTop=0;
  if(group.length){batchPanel(box);return}
  if(wire>=0){
   const [a,b]=circuit.wires[wire];
   box.innerHTML=`<h3>${lang('Wire','导线')} · ${a} — ${b}</h3>
    <div class="controlsRow"><button id="split">${lang('Insert junction','插入接点')}</button><button id="remove" class="remove"></button></div>`;
   label('remove','Delete','删除',true);
   $('remove').onclick=remove;$('split').onclick=splitWire;return
  }
  if(!p){
   if(lab.classList.contains('hasScope')){box.innerHTML='';return}
   box.innerHTML=`<h2>Build <span class="zh">自由搭建</span></h2>
    <p class="instruction">${lang('Add a part, then connect two round terminals. Select a wire to branch from it.','点两个端子接线，或按 W 从空白处画线。落在导线上可分支，实心点表示分支。')}</p>
    <p class="instruction">${lang('Tap a switch to open it. Select a part to adjust its value.','点开关控制通断，点元件调参数。无接点的交叉导线互不相连。')}</p>`;return
  }
  const [en,zh,,,unit]=spec[p.type];
  let fields='';
  function scaleSlider(slider,k){
   const [min,max]=limits(p.type,k),v=p[k];
   slider.min=min;
   slider.max=k==='ratio'?1:Math.min(max,Math.max(min*10,Math.pow(10,Math.ceil(Math.log10(v*1.5||10)))));
   if(k==='phase'){slider.max=max;if(Number.isInteger(v))slider.step=1}
   if(k==='value'&&tuning())slider.max=Math.min(max,v?+(2*v).toPrecision(6):10);
   if(k==='frequency'){slider.min=1;slider.step=1;slider.max=Math.max(100,slider.max);if(v%1!==0){slider.step='any';slider.min=min}}
   slider.value=v;fill(slider)
  }
  function field(k,name,u,slider){
   const factor=k==='value'?(unit==='F'?1e6:unit==='H'?1e3:1):1;
   const [min,max]=limits(p.type,k),v=+(p[k]*factor).toPrecision(12);
   fields+=`<div class="adjustment"><label class="parameter"><span>${name}</span><input id="param-${k}" type="number" data-factor="${factor}" min="${min*factor}" max="${max*factor}" value="${v}" step="any">${u}</label>`;
   if(slider||tuning()&&['value','phase'].includes(k))fields+=`<input aria-label="${name}" type="range" data-param="${k}" step="any">`;
   fields+='</div>'
  }
  if(unit){
   const name=p.type==='ac'?lang('RMS','有效值'):unit==='F'?lang('Capacitance','电容'):unit==='H'?lang('Inductance','电感'):
    unit==='Ω'?lang('Resistance','阻值'):unit==='A'?(p.type==='fuse'?lang('Rating','额定值'):lang('Current','电流')):
    sources.includes(p.type)?lang('E.m.f.','电动势'):lang('Threshold','阈值');
   field('value',name,unit==='F'?'µF':unit==='H'?'mH':unit,['thermistor','ldr','rheostat','supply'].includes(p.type))
  }
  if(p.type==='ac'){
   field('frequency',lang('Frequency','频率'),'Hz',true);
   field('phase',lang('Phase','初相位'),'°')
  }
  if(sources.includes(p.type))field('r',lang('Internal r','内阻 r'),'Ω');
  if(p.type==='potentiometer')field('ratio',lang('Wiper 0–1','滑片位置'),'×',true);
  if(p.type==='switch')fields=`<button id="toggleSwitch" class="accent">${p.closed?lang('Open switch','断开开关'):lang('Close switch','闭合开关')}</button>`;
  const brief={
   ac:lang('Sine wave. All AC supplies share this frequency.','正弦交流，所有交流电源共用该频率。'),
   cro:lang('Wire + and − across the test points. Each input is isolated.','将正、负端并接到两个测量点。各通道按理想隔离输入处理。'),
   capacitor:lang('Open in DC steady state.','直流稳态下相当于断路。'),
   inductor:lang('Ideal coil, shorted at DC.','理想线圈，直流稳态下等效为导线。'),
   potentiometer:lang('0 is the first terminal. a and b label the sections before and after the wiper.','位置 0 为首端，a、b 表示滑片前后两段。'),
   thermistor:lang('Reduce R to model heating an NTC sensor.','调小阻值模拟负温度系数热敏电阻升温。'),
   ldr:lang('Reduce R to model brighter light.','调小阻值模拟光照增强。'),
   fuse:lang('Overload warning only.','过流时仅做提示，不自动断开。'),
   voltmeter:lang('Connect in parallel.','电压表并联在被测元件两端。'),
   ammeter:lang('Connect in series.','电流表串联在被测支路中。'),
   junction:lang('Connect multiple leads at this point.','同一接点可以接多条导线。')
  };
  box.innerHTML=`<div class="selectedTitle"><h3>${p.id} · ${lang(en,zh)}</h3><button id="deselect" aria-label="${lang('Deselect','取消选择')}">×</button></div>
   ${fields}<div id="selection" class="live"></div>
   <div class="controlsRow"><button id="turn"></button><button id="copy"></button><button id="remove" class="remove"></button></div>
   ${brief[p.type]?`<p class="instruction">${brief[p.type]}</p>`:''}`;
  label('turn','Rotate · R','旋转 · R',true);label('copy','Duplicate','复制',true);label('remove','Delete','删除',true);
  if(sources.includes(p.type)){
   const swap=document.createElement('button');
   swap.className='switchSource';swap.id='swapSource';
   swap.textContent=p.type==='ac'?lang('Switch to DC','换成直流电源'):lang('Switch to AC','换成交流电源');
   swap.onclick=()=>{
    const before=snapshot(),type=p.type==='ac'?'supply':'ac',id=newId(type);
    const next=make(type,id,p.x,p.y,p.turn,p.value);next.r=p.r;
    if(type==='ac'){next.frequency=frequency();scopeView=true}
    circuit.parts[circuit.parts.indexOf(p)]=next;
    circuit.wires=circuit.wires.map(w=>w.map(t=>t.startsWith(p.id+':')?id+t.slice(p.id.length):t));
    pick=id;first=null;commit(before)
   };
   box.append(swap)
  }
  if(p.type==='cro'){
   const row=document.createElement('div');row.className='controlsRow';
   for(const k of [0,1]){
    const b=document.createElement('button');b.textContent=p.id+' → CH'+(k+1);
    b.onclick=()=>{displayView(true);boardScope.input(p.id,k)};row.append(b)
   }
   box.append(row)
  }
  $('turn').disabled=p.type==='junction';$('turn').onclick=rotate;$('copy').onclick=duplicate;
  $('remove').onclick=remove;$('deselect').onclick=()=>choose(null);
  if($('toggleSwitch'))$('toggleSwitch').onclick=()=>toggleSwitch(p);
  extraButtons(box,p);
  function fill(el){el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%')}
  for(const input of box.querySelectorAll('input[type=number]')){
   const key=input.id.slice(6);
   input.oninput=()=>{
    const v=input.valueAsNumber/Number(input.dataset.factor);
    if(input.value&&input.validity.valid&&Number.isFinite(v)){
     const before=snapshot();setField(key,v);commit(before,false);
     const slider=box.querySelector('input[data-param="'+key+'"]');
     if(slider)scaleSlider(slider,key)
    }
   };
   input.onchange=()=>{input.value=+(p[key]*Number(input.dataset.factor)).toPrecision(12)};
   input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  }
  for(const slider of box.querySelectorAll('input[type=range]')){
   const k=slider.dataset.param;
   let before;
   scaleSlider(slider,k);
   slider.oninput=()=>{
    before??=snapshot();
    const next=slider.step==='1'?+slider.value:+Number(slider.value).toPrecision(3);
    setField(k,range(next,...limits(p.type,k)));
    const field=$('param-'+k);
    field.value=+(p[k]*Number(field.dataset.factor)).toPrecision(12);fill(slider);solve(false)
   };
   slider.onchange=()=>{commit(before??snapshot(),false);before=null}
  }
  function setField(key,v){
   p[key]=v;
   if(key==='frequency')for(const source of circuit.parts)if(source.type==='ac')source.frequency=v
  }
  selectionReadings()
 }
 function frequency(){return circuit.parts.find(p=>p.type==='ac')?.frequency??50}
 function toggleSwitch(p){
  const old=snapshot();p.closed=!p.closed;commit(old)
 }
 function rotate(){
  const p=find(pick);if(!p||p.type==='junction')return;
  const old=snapshot();p.turn=(p.turn+1)%4;commit(old)
 }
 function duplicate(){
  const p=find(pick);if(p)add(p.type,null,p)
 }
 function remove(){
  if(group.length){batch('delete');return}
  if(!pick&&wire<0)return;
  const old=snapshot();
  if(pick){
   circuit.parts=circuit.parts.filter(p=>p.id!==pick);
   circuit.wires=circuit.wires.filter(w=>!w.some(t=>t.split(':')[0]===pick))
  }else circuit.wires.splice(wire,1);
  circuit.parts=circuit.parts.filter(p=>!p.anchor||circuit.wires.some(w=>w.includes(p.id+':0')));
  resetSelection();commit(old)
 }
 const snap=v=>Math.round(v/20)*20;
 function place(p,x,y){
  const m=p.type==='junction'?20:80;
  p.x=range(snap(x),m-420,1260-m);p.y=range(snap(y),m-280,840-m)
 }
 function newId(type){
  const prefix=spec[type][2];let n=1;
  while(find(prefix+n))n++;
  return prefix+n
 }
 let paletteType=null;
 function previewSnap(hit,type){
  const el=$('snapPreview');
  if(!hit){
   if(el.childElementCount){el.replaceChildren();hint()}
   return
  }
  const [a,b]=circuit.wires[hit.i];
  const d=path(route(forPort(circuit.parts,a),forPort(circuit.parts,b)));
  const joint=type==='junction';
  el.innerHTML=`<path stroke="currentColor" stroke-width="12" opacity=".55" fill="none" d="${d}"/>
   <g transform="translate(${hit.x} ${hit.y}) rotate(${90*hit.turn})" stroke="currentColor" stroke-width="3" fill="none">
   ${joint?'<circle r="11" fill="currentColor"/>':`<rect x="-60" y="-29" width="120" height="58" rx="12" fill="${background==='white'?'white':'#0b2836'}" stroke-dasharray="6 4"/>
   ${shape(make(type,'',0,0))}<circle cx="-60" r="6" fill="currentColor"/><circle cx="60" r="6" fill="currentColor"/>`}</g>`;
  hint(lang('Release to insert · Shift to skip','松手接入导线 · 按住 Shift 自由放置'))
 }
 function add(type,at,original,hit){
  if(!keys.includes(type)||circuit.parts.length>=80){hint(lang('80 parts maximum.','最多放置 80 个器材。'));return}
  const old=snapshot(),id=newId(type),p=original?{...original,id}:make(type,id,0,0);
  if(type==='ac')p.frequency=frequency();
  if(type==='ac'||type==='cro')scopeView=true;
  if(at)place(p,at.x,at.y);
  else{
   let best=Infinity;
   for(let y=center.y-180;y<=center.y+180;y+=120)for(let x=center.x-300;x<=center.x+300;x+=150){
    const score=circuit.parts.filter(q=>Math.abs(x-q.x)<136&&Math.abs(y-q.y)<104).length;
    if(score<best){best=score;place(p,x,y)}
   }
   if(best){
    let gap=0;
    for(let y=center.y-200;y<=center.y+200;y+=20)for(let x=center.x-340;x<=center.x+340;x+=20){
     const distance=Math.min(...circuit.parts.map(q=>Math.hypot(q.x-x,q.y-y)));
     if(distance>gap){gap=distance;place(p,x,y)}
    }
   }
  }
  if(hit)insertOnWire(circuit,p,hit);
  resetSelection();circuit.parts.push(p);pick=id;commit(old);
  if(type==='cro'){
   const probes=circuit.parts.filter(part=>part.type==='cro');
   boardScope.input(id,probes.length===2?1:0)
  }
 }
 function splitWire(){
  if(wire<0||circuit.wires.length>=240||circuit.parts.length>=80)return;
  const old=snapshot(),[a,b]=circuit.wires[wire],j=newId('junction');
  const d=route(forPort(circuit.parts,a),forPort(circuit.parts,b));
  let longest=0,mid;
  for(let k=1;k<d.length;k++){
   const s=d[k-1],t=d[k],len=Math.hypot(s.x-t.x,s.y-t.y);
   if(len>longest){longest=len;mid={x:Math.round((s.x+t.x)/2),y:Math.round((s.y+t.y)/2)}}
  }
  if(!mid){hint(lang('Separate the two ends first.','请先拉开两个端子。'));return}
  circuit.parts.push(make('junction',j,mid.x,mid.y));
  circuit.wires.splice(wire,1,[a,j+':0'],[j+':0',b]);
  resetSelection();pick=j;commit(old)
 }
 function connect(t){
  if(!first){
   resetSelection();first=t;
   const p=find(t.split(':')[0]);
   if(p.type==='junction'&&law==='kcl'){pick=p.id;index=nodes().findIndex(n=>n.terminals.includes(t));lawPanel()}
   draw();inspector();hint();return
  }
  const a=first;resetSelection();
  if(t===a||circuit.wires.some(w=>w.includes(a)&&w.includes(t))){choose(null);return}
  if(circuit.wires.length>=240){choose(null);hint(lang('240 wires maximum.','最多连接 240 条导线。'));return}
  const before=snapshot();
  circuit.wires.push([a,t]);commit(before)
 }
 const xy=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
 function locate(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-port]')?.dataset.port}
 function activate(el){
  const port=el.closest('[data-port]'),part=el.closest('[data-part]'),link=el.closest('[data-wire]');
  if(port)connect(port.dataset.port);
  else if(part){
   const p=find(part.dataset.part);choose(p.id);
   if(p.type==='switch')toggleSwitch(p)
   }else if(link){
   const i=+link.dataset.wire,t=circuit.wires[i][0],again=solution.nodes.some(n=>n.terminals.includes(netPick)&&n.terminals.includes(t));
   resetSelection();wire=i;if(!again)netPick=t;draw();inspector();hint()
  }
  else choose(null)
 }
 function setWiring(active){
  wiring=active;origin=null;
  paper.classList.toggle('wiring',active);
  $('wireTool').setAttribute('aria-pressed',active)
 }
 $('wireTool').onclick=()=>{
  const on=!wiring;
  cancel();setWiring(on);hint()
 };
 function wirePoint(e,skip){
  const at=xy(e);
  let near=16,best;
  for(const p of circuit.parts)for(let i=0;i<ports(p);i++){
   if(p===skip)continue;
   const terminal=p.id+':'+i,pos=forPort(circuit.parts,terminal);
   const d=Math.hypot(at.x-pos.x,at.y-pos.y);
   if(d<near){best={...pos,terminal};near=d}
  }
  if(best)return best;
  near=10;
  for(const link of circuit.wires){
   if(skip&&link.includes(skip.id+':0'))continue;
   const points=route(...link.map(t=>forPort(circuit.parts,t)));
   for(let k=1;k<points.length;k++){
    const a=points[k-1],b=points[k];
    const project=(v,n)=>range(v,Math.min(a[n],b[n]),Math.max(a[n],b[n]));
    const d=Math.hypot(at.x-project(at.x,'x'),at.y-project(at.y,'y'));
    if(d<near){
     near=d;best={x:Math.round(project(snap(at.x),'x')),y:Math.round(project(snap(at.y),'y')),link}
    }
   }
  }
  return best||{x:range(snap(at.x),-400,1240),y:range(snap(at.y),-260,820)}
 }
 function moveEnd(p,e){
  const t=p.id+':0',attached=circuit.wires.filter(w=>w.includes(t));
  if(attached.length!==1)return;
  const end=wirePoint(e,p),lead=attached[0],other=lead.find(s=>s!==t);
  if(end.terminal){
   if(end.terminal===other||circuit.wires.some(w=>w.includes(other)&&w.includes(end.terminal)))return;
   lead[lead.indexOf(t)]=end.terminal;
   circuit.parts=circuit.parts.filter(q=>q!==p);pick=null
  }else if(end.link&&circuit.wires.length<240&&!end.link.includes(other)){
   p.x=end.x;p.y=end.y;
   circuit.wires.splice(circuit.wires.indexOf(end.link),1,[end.link[0],t],[t,end.link[1]])
  }
 }
 function traceWire(end){
  $('loose').setAttribute('d',path(route(origin,end))+' M'+end.x+' '+end.y+'m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0')
 }
 function finishWire(end){
  const pair=[origin,end],a=origin.terminal,b=end.terminal;
  if(origin.x===end.x&&origin.y===end.y||origin.link&&origin.link===end.link||
     origin.link?.includes(b)||end.link?.includes(a)||circuit.wires.some(w=>w.includes(a)&&w.includes(b))){
   cancel();return
  }
  if(circuit.parts.length+pair.filter(v=>!v.terminal).length>80||
     circuit.wires.length+pair.filter(v=>v.link).length>=240){
   cancel();hint(lang('Drawing limit reached','已达到画布容量上限'));return
  }
  const before=snapshot();
  const terminals=pair.map(v=>{
   if(v.terminal)return v.terminal;
   const p=make('junction',newId('junction'),v.x,v.y),t=p.id+':0';
   p.anchor=true;circuit.parts.push(p);
   if(v.link)circuit.wires.splice(circuit.wires.indexOf(v.link),1,[v.link[0],t],[t,v.link[1]]);
   return t
  });
  circuit.wires.push(terminals);resetSelection();commit(before)
 }
 paper.onpointerdown=e=>{
  if(e.button!==0||drag||pan||!e.isPrimary)return;
  if(modeTool==='notes'){startNote(e);return}
  if(wiring){
   e.preventDefault();paper.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,start:xy(e),finish:!!origin};
   origin??=wirePoint(e);traceWire(wirePoint(e));hint();return
  }
  const hit=e.target.closest('[data-part],[data-port],[data-wire]');
  if((hit||modeTool==='box'||e.shiftKey)&&startGesture(e,hit))return;
  if(!hit){beginPan(e);return}
  e.preventDefault();
  const start=xy(e),item=find(hit.dataset.part||hit.dataset.port?.split(':')[0]);
  const p=hit.dataset.part||item?.type==='junction'?item:null;
  if(group.length){group=[];draw();inspector()}
  drag={hit,start,p,originalTurn:p?.turn,turn:p?.turn,old:snapshot(),x:p?.x,y:p?.y,id:e.pointerId,port:hit.dataset.port,moved:false};
  if(hit.dataset.wire!=null){drag.link=+hit.dataset.wire;drag.segment=wireBend(drag.link,start)}
  paper.setPointerCapture(e.pointerId)
 };
 // SVG targets are replaced on selection. Native dblclick can lose its target.
 let lastWireTap=null;
 function positionDrag(at,shift){
  const d=drag,p=d.p;
  d.at=at;p.turn=d.turn;
  d.snap=shift?null:snapWire(circuit,p,at,d.lockAxis);
  if(d.snap){
   p.x=d.snap.x;p.y=d.snap.y;p.turn=d.snap.turn
  }else place(p,at.x,at.y);
  first=null;pick=p.id;wire=-1;draw();
  previewSnap(d.snap,p.type)
 }
 paper.onpointermove=e=>{
  if(noteDrag?.id===e.pointerId){dragNote(e);return}
  if(gesture?.id===e.pointerId){groupMove(e);return}
  if(wiring&&origin){traceWire(wirePoint(e));return}
  if(!drag||drag.id!==e.pointerId)return;
  const end=xy(e),dx=end.x-drag.start.x,dy=end.y-drag.start.y;
  if(!drag.moved&&Math.hypot(dx,dy)<7)return;
  drag.moved=true;
  if(drag.segment){
   const {a,b,axis}=drag.segment;
   drag.offset=range(snap(end[axis]),axis==='x'?-400:-260,axis==='x'?1240:820);
   if(Math.abs(end[axis]-a[axis])<8)drag.offset=a[axis];
   $('loose').setAttribute('d',path([a,{...a,[axis]:drag.offset},{...b,[axis]:drag.offset},b]));return
  }
  if(drag.p){
   const at={x:drag.x+dx,y:drag.y+dy};
   positionDrag(at,e.shiftKey)
  }else if(drag.port){
   const start=forPort(circuit.parts,drag.port);
   $('loose').setAttribute('d',path(route(start,end)))
  }
 };
 paper.onpointerup=e=>{
  if(noteDrag?.id===e.pointerId){dragNote(e,true);return}
  if(gesture?.id===e.pointerId){
   groupMove(e);const g=gesture;gesture=null;$('marquee').setAttribute('width',0);
   if(g.old)commit(g.old);else{draw();inspector();hint()}return
  }
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(wiring){
   const pt=xy(e);
   if(d.finish||Math.hypot(pt.x-d.start.x,pt.y-d.start.y)>8)finishWire(wirePoint(e));
   return
  }
  $('loose').removeAttribute('d');
  if(d.segment&&d.moved){shiftWire(d);return}
  if(d.p&&d.moved){
   previewSnap(null);
   if(d.snap&&!e.shiftKey)insertOnWire(circuit,d.p,d.snap);
   else if(d.snap){d.p.turn=d.turn;place(d.p,d.at.x,d.at.y)}
   else if(d.p.anchor&&!e.shiftKey)moveEnd(d.p,e);
   commit(d.old)
  }
  else if(d.port&&d.moved){
   const end=locate(e);resetSelection();first=d.port;
   if(end&&end!==first)connect(end);else{draw();hint()}
  }else if(d.segment){
   const prev=lastWireTap,link=circuit.wires[d.link],now=performance.now();
   if(prev?.link===link&&now-prev.time<320&&Math.hypot(d.start.x-prev.x,d.start.y-prev.y)<10){
    lastWireTap=null;bendAt(d.link,d.start)
   }else{
    lastWireTap={link,time:now,x:d.start.x,y:d.start.y};activate(d.hit)
   }
  }else activate(d.hit)
 };
 function cancel(){
  if(gesture?.items)for(const p of gesture.items)Object.assign(find(p.id),p);
  previewSnap(null);
  if(drag?.p){drag.p.x=drag.x;drag.p.y=drag.y;drag.p.turn=drag.originalTurn}
  choose(null)
 }
 paper.onpointercancel=cancel;
 paper.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault();const el=e.target.closest('[data-part],[data-port],[data-wire]');
   if(!el)return;
   const name=Object.keys(el.dataset)[0],id=el.dataset[name];activate(el);
   paper.querySelector('[data-'+name+'="'+id+'"]')?.focus({preventScroll:true})
  }
 };
 $('palette').onclick=e=>{const el=e.target.closest('[data-add]');if(el)add(el.dataset.add)};
 $('palette').ondragstart=e=>{
  const el=e.target.closest('[data-add]');if(!el)return;
  paletteType=el.dataset.add;
  e.dataTransfer.setData('application/x-utopia-part',el.dataset.add);
  e.dataTransfer.effectAllowed='copy'
 };
 $('palette').ondragend=()=>{paletteType=null;previewSnap(null)};
 paper.ondragleave=e=>{if(!paper.contains(e.relatedTarget))previewSnap(null)};
 const paletteHit=(type,e)=>e.shiftKey?null:snapWire(circuit,{type,turn:0},xy(e));
 paper.ondragover=e=>{
  if(!paletteType)return;
  e.preventDefault();previewSnap(paletteHit(paletteType,e),paletteType)
 };
 paper.ondrop=e=>{
  e.preventDefault();const type=e.dataTransfer.getData('application/x-utopia-part');
  previewSnap(null);
  if(keys.includes(type))add(type,xy(e),null,paletteHit(type,e))
 };

 const viewport=$('viewport');
 // The viewBox moves within the sheet, and above 100% the enlarged SVG
 // also scrolls. Use both ranges to keep a world point under the pointer.
 function anchorView(point,e){
  const under=xy(e),goal={x:center.x+point.x-under.x,y:center.y+point.y-under.y};
  frame(goal);
  const scale=paper.getScreenCTM().a;
  viewport.scrollBy((goal.x-center.x)*scale,(goal.y-center.y)*scale)
 }
 function beginPan(e){
  e.preventDefault();viewport.setPointerCapture(e.pointerId);
  pan={id:e.pointerId,x:e.clientX,y:e.clientY,point:xy(e),moved:false}
 }
 viewport.addEventListener('pointerdown',e=>{
  if(e.target===viewport&&e.isPrimary&&e.button===0&&!pan&&!drag&&!gesture)beginPan(e)
 });
 viewport.addEventListener('pointermove',e=>{
  if(pan?.id!==e.pointerId)return;
  if(!pan.moved&&Math.hypot(e.clientX-pan.x,e.clientY-pan.y)<3)return;
  pan.moved=true;anchorView(pan.point,e)
 });
 viewport.addEventListener('pointerup',e=>{
  if(pan?.id!==e.pointerId)return;
  if(!pan.moved&&!modeTool&&!wiring)choose(null);
  pan=null
 });
 viewport.addEventListener('lostpointercapture',e=>{if(pan?.id===e.pointerId)pan=null});
 function centrePart(p){
  const box=viewport.getBoundingClientRect();
  anchorView(p,{clientX:box.left+viewport.clientWidth/2,clientY:box.top+viewport.clientHeight/2});
  if(box.top<0&&matchMedia('(max-width:965px)').matches)viewport.scrollIntoView({block:'start',behavior:'instant'})
 }
 function expanded(){
  if(visibleNotes().map(boardNotes.bounds).some(b=>b.left<0||b.right>840||b.top<0||b.bottom>560))return true;
  return circuit.parts.some(p=>{
   const m=p.type==='junction'?10:70;
   return p.x<m||p.x>840-m||p.y<m||p.y>560-m
  })
 }
 function frame(at){
  const scale=lab.classList.contains('zoomed')?1:zoom,w=420/scale,h=280/scale;
  // Leave panning room even at 50%. Fit always recentres the full grid.
  const ax=Math.min(w,420),ay=Math.min(h,280);
  center={x:range(at.x,ax-420,1260-ax),y:range(at.y,ay-280,840-ay)};
  paper.setAttribute('viewBox',[center.x-w,center.y-h,w*2,h*2].join(' '))
 }
 function fitDrawing(){
  center={x:420,y:280};adjustZoom(expanded() ? .5 : 1)
 }
 // On small landscape screens zoom opens a side panel, while the palette
 // still spans the original canvas width. Ease in that change before 2×
 // so the first wheel step never makes the circuit look smaller.
 function zoomWidth(){
  const extra=$('partsPanel').offsetWidth-viewport.clientWidth;
  paper.style.minWidth=lab.classList.contains('zoomed')&&zoom<2&&extra>0?'calc('+zoom*100+'% + '+extra*(2-zoom)+'px)':''
 }
 if(window.ResizeObserver)new ResizeObserver(zoomWidth).observe($('partsPanel'));
 function adjustZoom(z,event){
  const point=event&&xy(event);
  const wasZoomed=zoom>1;
  zoom=range(z,.5,3.5);
  // A wheel gesture keeps the original viewport dimensions. Switching
  // layouts mid-gesture could put the pointer outside a narrower canvas.
  const enlarged=zoom>1&&(!event||lab.classList.contains('zoomed'));
  lab.classList.toggle('zoomed',enlarged);
  frame(center);
  paper.style.setProperty('--magnification',enlarged?zoom:1);
  paper.style.width=(enlarged?zoom:1)*100+'%';
  zoomWidth();
  $('fit').textContent=Math.round(zoom*100)+'%';
  $('fit').title=lang('Fit to view','适应画布');
  $('zoomOut').disabled=zoom===.5;$('zoomIn').disabled=zoom===3.5;
  if(solution){
   if(wasZoomed!==(zoom>1))inspector();
   if(event){
    viewport.scrollTo((viewport.scrollWidth-viewport.clientWidth)/2,(viewport.scrollHeight-viewport.clientHeight)/2);
    anchorView(point,event);
    if(wiring&&origin)traceWire(wirePoint(event))
   }else if(zoom>1)centrePart(find(pick)||center);
   else viewport.scrollTo(0,0)
  }
 }
 viewport.addEventListener('wheel',e=>{
  if(!e.deltaY||e.ctrlKey||e.metaKey||drag||gesture||pan||noteDrag)return;
  e.preventDefault();
  const pixels=Math.abs(e.deltaY)*(e.deltaMode===1?33:e.deltaMode===2?100:1);
  const step=range(Math.round(pixels/4),1,25);
  const next=range(Math.round(zoom*100)-Math.sign(e.deltaY)*step,50,350)/100;
  if(next!==zoom)adjustZoom(next,e)
 },{passive:false});
 $('zoomOut').onclick=()=>adjustZoom(zoom-(zoom>1 ? .5 : .25));
 $('zoomIn').onclick=()=>adjustZoom(zoom+(zoom>=1 ? .5 : .25));
 $('fit').onclick=fitDrawing;
 $('blank').onclick=()=>loadDrawing(example('blank'));
 const sheetFor=k=>k==='draft'?structuredClone(lastDraft):example(k);
 $('preset').onchange=e=>{
  const k=e.target.value;if(k)loadDrawing(sheetFor(k));e.target.value=''
 };
 boardMenus.mount({
  select:$('preset'),trigger:$('pickTemplate'),panel:$('templates'),list:$('templateList'),apply:$('useTemplate'),
  preview(k,name){
   const sheet=sheetFor(k);
   $('templateName').textContent=name;
   const count=sheet.parts.filter(p=>p.type!=='junction').length;
   $('templateInfo').textContent=count+lang(' components',' 个元件')+' · '+sheet.wires.length+lang(' wires',' 条导线');
   boardMenus.diagram($('templateDiagram'),render(sheet,{readings:{}},{printing:true,white:true,lang,wire:-1}))
  }
 });
 boardMenus.mount({
  select:$('which'),trigger:$('pickLaw'),panel:$('lawMenu'),list:$('lawList'),apply:$('useLaw'),
  prepare(){
   stopCycle();
   const rect=$('viewport').getBoundingClientRect();
   const small=rect.bottom<160||rect.top>innerHeight-160||innerWidth<966||zoom>1||exam;
   $('lawDiagram').toggleAttribute('hidden',!small);
   $('lawMenu').style.setProperty('--menuWidth',Math.max(small?370:266,$('pickLaw').offsetWidth)+'px')
  },
  preview(k){
   previewIndex=+k;draw();
   $('lawPreviewLabel').textContent=lang('Preview · ','预览 · ')+(law==='kvl'?lang('Loop ','回路 '):lang('Node ','节点 '))+(previewIndex+1);
   const svg=$('lawDiagram');
   if(!svg.hasAttribute('hidden')){
    const output=render(circuit,solution,{focus:lawFocus(+k),law,lang,white:true,wire:-1,loopArrows:true});
    boardMenus.diagram(svg,output);
    for(const el of svg.querySelectorAll('[tabindex]'))el.removeAttribute('tabindex')
   }
  },
  restore(){previewIndex=null;$('lawDiagram').replaceChildren();draw()}
 });
 $('undo').onclick=()=>previous(history,future);$('redo').onclick=()=>previous(future,history);
 $('kcl').onclick=$('kvl').onclick=e=>{law=e.currentTarget.id;index=0;lawPanel();draw()};
 $('exam').onclick=()=>{
  exam=!exam;
  if(exam){priorView={arrows,show};arrows=false;show=false;palette.display('white')}
  else{({arrows,show}=priorView);palette.display()}
  resetSelection();solve()
 };
 $('reveal').onclick=()=>{
  show=!show;
  if(!show&&find(pick)?.type==='ac')resetSelection();
  solve();
  if(show&&$('scopeDialog').open&&!pick)selectForScope()
 };
 $('direction').onclick=$('lawCurrent').onclick=()=>{arrows=!arrows;if(!arrows)flow=false;draw()};
 $('cw').onclick=$('ccw').onclick=e=>{clockwise=e.currentTarget.id==='cw';lawPanel();draw()};
 $('help').onclick=()=>$('guide').showModal();
 $('project').onclick=()=>{
  lab.classList.toggle('projecting');lab.scrollTop=0;text();adjustZoom(zoom);inspector()
 };
 $('more').onclick=()=>{
  const on=$('palette').classList.toggle('expanded');
  label('more',on?'Collapse':'All parts',on?'收起':'全部器材');
  $('more').setAttribute('aria-expanded',on)
 };
 function download(name,content,type){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('save').onclick=()=>download('circuit-'+circuit.key+'.json',snapshot(),'application/json');
 $('load').onclick=()=>$('file').click();
 $('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
   if(file.size>1000000)throw Error('large');
   const data=validate(JSON.parse(await file.text()));
   loadDrawing(data)
  }catch{hint(lang('Cannot open this drawing. Choose a Circuit Lab JSON file.','无法打开，请选用电路工作台保存的 JSON 图纸。'))}
 };
 $('image').onclick=()=>{
  const {cables,symbols}=render(circuit,solution,{pick:null,wire:-1,first:null,focus:null,law,show:false,arrows:false,white:true,printing:true,lang,obstacles:noteObstacles()});
  const bounds=expanded()?'-420 -280 1680 1120':'0 0 840 560';
  const picture=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bounds}" width="1260" height="840" font-family="Arial,sans-serif">
   <rect x="-420" y="-280" width="1680" height="1120" fill="white"/>${cables}${symbols}${boardNotes.markup(visibleNotes(),'white')}</svg>`;
  download('diagram-'+circuit.key+'.svg',picture,'image/svg+xml')
 };
 document.addEventListener('keydown',e=>{
  if(lab.hidden||$('guide').open||$('scopeDialog').open||$('editNote').open||e.target.closest('input,select,textarea')||lab.querySelector('[popover]:not([hidden])[data-open]'))return;
  if((gesture||drag)&&e.key!=='Escape'&&e.key.toLowerCase()!=='r')return;
  if((gesture||noteDrag)&&e.key!=='Escape')return;
  if(group.length&&!gesture&&((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'||!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='r')){
   e.preventDefault();if(!e.repeat)batch(e.key.toLowerCase()==='r'?'rotate':'copy');return
  }
  if(e.key.toLowerCase()==='w'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&!e.repeat&&!drag){
   e.preventDefault();$('wireTool').click()
  }else if(e.key==='Escape'){
   if(!modeTool&&!group.length&&!wiring&&!first&&!drag&&!pick&&wire<0&&lab.classList.contains('projecting'))$('project').click();
   else cancel()
  }else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove()}
  else if((e.code==='KeyR'||e.key.toLowerCase()==='r')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(e.repeat||e.isComposing||paletteType)return;
   e.preventDefault();
   if(!drag)rotate();
   else if(drag.p&&drag.p.type!=='junction'){
    drag.lockAxis=true;drag.moved=true;drag.turn=(drag.p.turn+1)%4;
    positionDrag(drag.at||{x:drag.x,y:drag.y},e.shiftKey)
   }
  }
  else if(e.ctrlKey||e.metaKey){
   const k=e.key.toLowerCase();
   if(k==='z'||k==='y'){e.preventDefault();$(k==='y'||e.shiftKey?'redo':'undo').click()}
   if(k==='s'){e.preventDefault();$('save').click()}
  }
 });
 // The lesson link opens a temporary example without replacing the saved
 // drawing. Undo returns to that drawing. The first edit saves normally.
 function lessonKey(){return ['#ac','#halfwave','#fullwave'].includes(location.hash)?location.hash.slice(1):''}
 function openLesson(){
  const key=lessonKey();
  if(!key)return;
  if($('scopeDialog').open)$('scopeDialog').close();
  stopCycle();
  if(circuit.key===key&&circuit.parts.some(p=>p.type==='ac')){law='kvl';scopeView=true;return}
  history.push(snapshot());future.length=0;resetSelection();boardScope.reset();
  circuit=example(key);freshView();scopeView=true;law='kvl';index=0;angle=90
 }
 addEventListener('hashchange',()=>{if(lessonKey()){openLesson();fitDrawing();solve()}});
 // Keep zoom controls in view when pinned controls wrap onto extra rows.
 if(window.ResizeObserver){
  const bars=[...lab.querySelectorAll('.boardBar,#phaseRow,.drawHead,#benchTools,#noteBar,#pinned,#drawFoot')];
  const observer=new ResizeObserver(()=>{
   const sizes=bars.map(el=>el.offsetHeight);
   lab.style.setProperty('--bars',(4+sizes.reduce((a,b)=>a+b,0))+'px');
   lab.style.setProperty('--topBars',(4+sizes[0]+sizes[1])+'px')
  });
  bars.forEach(el=>observer.observe(el))
 }
 openLesson();text();fitDrawing();solve();mode()
})();
