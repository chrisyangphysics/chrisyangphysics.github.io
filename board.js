'use strict';
(()=>{
 const $=id=>document.getElementById(id),root=document.documentElement;
 const lang=(en,zh)=>root.classList.contains('no-zh')?en:zh;
 const {spec,keys,ports,make,shape,examples,example,sources}=boardParts;
 const {render,format,forPort,route,path}=boardDrawing;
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
   spec[type][4]==='Ω'?[.001,1e8]:type==='fuse'?[.000001,1e4]:[0,1e4];
 const range=(v,a,b)=>Math.min(b,Math.max(a,v));
 // Rebuild a trusted, bounded plain drawing from either a saved draft or a file.
 function validate(data){
  if(!data||!Array.isArray(data.parts)||!Array.isArray(data.wires)||data.parts.length>80||data.wires.length>240)throw Error('size');
  const ids=new Set(),ends=new Set(),links=new Set();
  const parts=data.parts.map(item=>{
   const {type,id,x,y,turn}=item;
   if(!keys.includes(type)||typeof id!=='string'||!(new RegExp('^'+spec[type][2]+'[1-9][0-9]{0,3}$')).test(id)||
     ids.has(id)||!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>840||y<0||y>560||![0,1,2,3].includes(turn))throw Error('part');
   const p=make(type,id,x,y,turn);
   for(const k of ['value','ratio','r'])if(k in p){
    const v=item[k];
    if(!Number.isFinite(v)||range(v,...limits(type,k))!==v)throw Error('value');
    p[k]=v
   }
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
  return {parts,wires,key:Object.hasOwn(examples,data.key)?data.key:'blank'}
 }
 let circuit=example('parallel'),solution,canStore=true;
 try{const last=localStorage.getItem(storage);if(last)circuit=validate(JSON.parse(last))}catch{canStore=false}
 let pick=null,wire=-1,first=null,drag=null,law='kcl',index=0,focus;
 let show=true,arrows=true,exam=false,background='blue',zoom=1,priorView;
 const palette=labBackground.mount(document.querySelector('.drawTitle'),color=>{
  background=color;
  $('drawing').classList.toggle('white',color==='white');
  $('drawing').classList.toggle('black',color==='black');
  if(solution)draw()
 });
 const find=id=>circuit.parts.find(p=>p.id===id);
 const snapshot=()=>JSON.stringify(circuit);
 function store(){
  try{localStorage.setItem(storage,snapshot());canStore=true}catch{canStore=false}
 }
 function resetSelection(){
  first=null;pick=null;wire=-1;drag=null;$('loose').removeAttribute('d')
 }
 function commit(before,refresh=true){
  if(before!==snapshot()){
   history.push(before);if(history.length>80)history.shift();
   future.length=0;store()
  }
  solve(refresh)
 }
 function previous(from,to){
  if(!from.length)return;
  to.push(snapshot());circuit=JSON.parse(from.pop());resetSelection();index=0;
  store();solve()
 }
 function loadDrawing(data){
  const old=snapshot();
  circuit=data;resetSelection();index=0;
  law=['series','divider','sensor','led','internal'].includes(data.key)?'kvl':'kcl';
  adjustZoom(1);commit(old)
 }
 function text(){
  $('lang').setAttribute('aria-checked',!root.classList.contains('no-zh'));
  $('theme').innerHTML=themeIcon();
  $('theme').setAttribute('aria-label',root.classList.contains('dark')?'Light mode':'Dark mode');
  label('blank','New','新建');
  label('undo','Undo','撤销',true);label('redo','Redo','重做',true);
  label('image','Diagram','导出图');label('save','Save','保存');label('load','Open','打开');
  label('project',lab.classList.contains('projecting')?'Exit':'Present',lab.classList.contains('projecting')?'退出':'投影');
  label('direction','Current','电流方向');label('reveal','Readings','读数');label('exam','Exam view','试卷图');
  label('kcl','KCL · Node','节点 KCL');label('kvl','KVL · Loop','回路 KVL');
  label('zoomIn','Zoom in','放大',true);label('zoomOut','Zoom out','缩小',true);
  const expanded=$('palette').classList.contains('expanded');
  label('more',expanded?'Collapse':'All parts',expanded?'收起':'全部器材');
  $('more').setAttribute('aria-expanded',expanded);
  $('preset').innerHTML=`<option value="">${lang('Examples','课堂示例')}</option>`+
   Object.entries(examples).map(([k,v])=>`<option value="${k}">${lang(...v)}</option>`).join('');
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
  if(online)lab.classList.remove('projecting');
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
  numeric:['Check the diode directions, sources and resistance values.','请检查二极管方向、电源和电阻值。'],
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
  $('status').textContent=notice||lang('DC steady state','直流稳态')+'  ·  '+
    circuit.parts.length+lang(' parts',' 个器材')+'  ·  '+circuit.wires.length+lang(' wires',' 条导线')+'  ·  '+
    (canStore?lang('Local draft on this device','草稿保留在本机'):lang('Storage unavailable. Save a file.','浏览器无法保存草稿，请下载文件。'))
 }
 function hint(msg){
  $('hint').textContent=msg||(first?lang('Choose a second terminal. Esc cancels.','请选择另一个端子，点空白处或按 Esc 取消。'):
   lang('Join two dots to wire. Drag parts to move.','点两个端子接线，拖动元件调整位置。'))
 }
 function solve(refresh=true){
  solution=boardSolver.solve(circuit.parts,circuit.wires);
  $('undo').disabled=!history.length;$('redo').disabled=!future.length;
  $('name').textContent=circuit.key==='blank'?lang('Free build','自由搭建'):lang(...examples[circuit.key]);
  status();hint();lawPanel();draw();readouts();
  if(refresh)inspector();else selectionReadings()
 }
 function draw(){
  const {cables,symbols}=render(circuit,solution,{pick,wire,first,focus,law,show,arrows,white:background==='white',black:background==='black',exam,lang});
  $('wires').innerHTML=cables;$('parts').innerHTML=symbols;
  for(const [k,v] of [['exam',exam],['direction',arrows],['reveal',show]]){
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
   const rank=n=>n.terms.length<3?0:n.terms.filter(t=>t.i>0).length>1?2:1;
   return rank(b)-rank(a)
  })
 }
 function lawPanel(){
  const current=law==='kcl',choices=current?nodes():solution.loops;
  $('kcl').setAttribute('aria-pressed',current);$('kvl').setAttribute('aria-pressed',!current);
  if(!choices[index])index=0;
  focus=choices[index];
  const box=$('equation');
  if(!focus){
   box.innerHTML='<p>'+lang('Connect a source and load to explore this law.','连接电源与负载，形成通路后再观察。')+'</p>';return
  }
  const title=(n,k)=>{
   if(!current)return lang('Loop ','回路 ')+(k+1)+' · '+n.terms.map(t=>t.id).join(' → ');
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
  const eq=parts.some(t=>num(t)==null)?'—':sum(-1)+relation+sum(1);
  const desc=current?lang('Current in = current out','流入电流之和 = 流出电流之和'):lang('Voltage rises = voltage drops','电势升高之和 = 电势降低之和');
  box.innerHTML=`<select id="which" aria-label="${lang('Choose node or loop','选择节点或回路')}">
   ${choices.map((n,k)=>`<option value="${k}" ${index===k?'selected':''}>${title(n,k)}</option>`).join('')}</select>
   <div class="rows">${parts.map(t=>{
    const v=num(t);
    const direction=v==null||v===0?'—':current?(v<0?lang('In','流入'):lang('Out','流出')):(v<0?lang('Rise','升高'):lang('Drop','降低'));
    return `<div class="line"><b>${t.id}</b><small>${direction}</small><span>${show?format(v==null?null:Math.abs(v),unit):'? '+unit}</span></div>`
   }).join('')}</div><p class="instruction">${desc} (${unit})</p><div class="balance">${eq}</div>`;
  $('which').onchange=e=>{index=+e.target.value;lawPanel();draw();$('which').focus({preventScroll:true})}
 }
 function readouts(){
  $('log').hidden=!show;
  if(!show){$('readouts').innerHTML='';return}
  $('readouts').innerHTML=`<thead><tr><th>${lang('Part','元件')}</th><th>V₀ − V₁</th><th>I₀ →</th><th>${lang('Power absorbed','吸收功率')}</th></tr></thead><tbody>`+
   circuit.parts.filter(p=>p.type!=='junction').map(p=>{
    const r=solution.readings[p.id]||{};
    const power=r.i==null||r.v==null||r.currents?null:r.i*r.v;
    return `<tr><td>${p.id} · ${lang(...spec[p.type])}</td><td>${format(r.v,'V')}</td><td>${format(r.i,'A')}</td><td>${format(power,'W')}</td></tr>`
   }).join('')+'</tbody>'
 }

 function selectionReadings(){
  const p=find(pick),box=$('selection');
  if(!box||!p)return;
  const r=solution.readings[p.id]||{};
  const values=r.currents?['I₀','I₁','I₂'].map((name,k)=>name+' '+format(r.currents[k],'A')):
   [format(r.v,'V'),format(r.i,'A')];
  box.innerHTML=show&&p.type!=='junction'?values.map(v=>`<span>${v}</span>`).join(''):''
 }
 function inspector(){
  const box=$('inspector'),p=find(pick);
  if(wire>=0){
   const [a,b]=circuit.wires[wire];
   box.innerHTML=`<h3>${lang('Wire','导线')} · ${a} — ${b}</h3>
    <div class="controlsRow"><button id="split">${lang('Insert junction','插入接点')}</button><button id="remove" class="remove"></button></div>`;
   label('remove','Delete','删除',true);
   $('remove').onclick=remove;$('split').onclick=splitWire;return
  }
  if(!p){
   box.innerHTML=`<h2>Build <span class="zh">自由搭建</span></h2>
    <p class="instruction">${lang('Add a part, then connect two round terminals. Select a wire to branch from it.','从器材栏添加元件，依次点两个圆形端子接线。选中导线可插入接点。')}</p>
    <p class="instruction">${lang('Tap a switch to open it. Select a part to adjust its value.','点开关控制通断，点元件调参数。无接点的交叉导线互不相连。')}</p>`;return
  }
  const [en,zh,,,unit]=spec[p.type];
  let fields='';
  function scaleSlider(slider,k){
   const [min,max]=limits(p.type,k),v=p[k];
   slider.min=min;
   slider.max=k==='ratio'?1:Math.min(max,Math.max(.01,Math.pow(10,Math.ceil(Math.log10(v*1.5||10)))));
   slider.value=v;fill(slider)
  }
  function field(k,name,u,slider){
   const [min,max]=limits(p.type,k),v=p[k];
   fields+=`<label class="parameter"><span>${name}</span><input id="param-${k}" type="number" min="${min}" max="${max}" value="${v}" step="any">${u}</label>`;
   if(slider)fields+=`<input aria-label="${name}" type="range" data-param="${k}" step="any">`
  }
  if(unit){
   const name=unit==='Ω'?lang('Resistance','阻值'):unit==='A'?(p.type==='fuse'?lang('Rating','额定值'):lang('Current','电流')):
    sources.includes(p.type)?lang('E.m.f.','电动势'):lang('Threshold','阈值');
   field('value',name,unit,['thermistor','ldr','rheostat','supply'].includes(p.type))
  }
  if(sources.includes(p.type))field('r',lang('Internal r','内阻 r'),'Ω');
  if(p.type==='potentiometer')field('ratio',lang('Wiper 0–1','滑片位置'),'×',true);
  if(p.type==='switch')fields=`<button id="toggleSwitch" class="accent">${p.closed?lang('Open switch','断开开关'):lang('Close switch','闭合开关')}</button>`;
  const brief={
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
  label('turn','Rotate','旋转',true);label('copy','Duplicate','复制',true);label('remove','Delete','删除',true);
  $('turn').disabled=p.type==='junction';$('turn').onclick=rotate;$('copy').onclick=duplicate;
  $('remove').onclick=remove;$('deselect').onclick=()=>choose(null);
  if($('toggleSwitch'))$('toggleSwitch').onclick=()=>toggleSwitch(p);
  function fill(el){el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%')}
  for(const input of box.querySelectorAll('input[type=number]')){
   const key=input.id.slice(6);
   input.oninput=()=>{
    const v=input.valueAsNumber;
    if(input.value&&input.validity.valid&&Number.isFinite(v)){
     const before=snapshot();p[key]=v;commit(before,false);
     const slider=box.querySelector('input[data-param="'+key+'"]');
     if(slider)scaleSlider(slider,key)
    }
   };
   input.onchange=()=>{input.value=p[key]};
   input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  }
  for(const slider of box.querySelectorAll('input[type=range]')){
   const k=slider.dataset.param;
   let before;
   scaleSlider(slider,k);
   slider.oninput=()=>{
    before??=snapshot();
    p[k]=range(+(+slider.value).toPrecision(3),...limits(p.type,k));
    $('param-'+k).value=p[k];fill(slider);solve(false)
   };
   slider.onchange=()=>{commit(before??snapshot(),false);before=null}
  }
  selectionReadings()
 }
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
  if(!pick&&wire<0)return;
  const old=snapshot();
  if(pick){
   circuit.parts=circuit.parts.filter(p=>p.id!==pick);
   circuit.wires=circuit.wires.filter(w=>!w.some(t=>t.split(':')[0]===pick))
  }else circuit.wires.splice(wire,1);
  resetSelection();commit(old)
 }
 const snap=v=>Math.round(v/20)*20;
 function place(p,x,y){
  const m=p.type==='junction'?20:80;
  p.x=range(snap(x),m,840-m);p.y=range(snap(y),m,560-m)
 }
 function newId(type){
  const prefix=spec[type][2];let n=1;
  while(find(prefix+n))n++;
  return prefix+n
 }
 function add(type,at,original){
  if(!keys.includes(type)||circuit.parts.length>=80){hint(lang('80 parts maximum.','最多放置 80 个器材。'));return}
  const old=snapshot(),id=newId(type),p=original?{...original,id}:make(type,id,0,0);
  if(at)place(p,at.x,at.y);
  else{
   let best=Infinity;
   for(let y=100;y<=460;y+=120)for(let x=120;x<=720;x+=150){
    const score=circuit.parts.filter(q=>Math.abs(x-q.x)<136&&Math.abs(y-q.y)<104).length;
    if(score<best){best=score;place(p,x,y)}
   }
   if(best){
    let gap=0;
    for(let y=80;y<=480;y+=20)for(let x=80;x<=760;x+=20){
     const distance=Math.min(...circuit.parts.map(q=>Math.hypot(q.x-x,q.y-y)));
     if(distance>gap){gap=distance;place(p,x,y)}
    }
   }
  }
  resetSelection();circuit.parts.push(p);pick=id;commit(old)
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
   if(p.type==='junction'){pick=p.id;law='kcl';index=nodes().findIndex(n=>n.terminals.includes(t));lawPanel()}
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
  }else if(link){resetSelection();wire=+link.dataset.wire;draw();inspector();hint()}
  else choose(null)
 }
 paper.onpointerdown=e=>{
  if(e.button!==0||drag||!e.isPrimary)return;
  const hit=e.target.closest('[data-part],[data-port],[data-wire]');
  if(!hit){choose(null);return}
  e.preventDefault();
  const start=xy(e),item=find(hit.dataset.part||hit.dataset.port?.split(':')[0]);
  const p=hit.dataset.part||item?.type==='junction'?item:null;
  drag={hit,start,p,old:snapshot(),x:p?.x,y:p?.y,id:e.pointerId,port:hit.dataset.port,moved:false};
  paper.setPointerCapture(e.pointerId)
 };
 paper.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const end=xy(e),dx=end.x-drag.start.x,dy=end.y-drag.start.y;
  if(!drag.moved&&Math.hypot(dx,dy)<7)return;
  drag.moved=true;
  if(drag.p){
   place(drag.p,drag.x+dx,drag.y+dy);first=null;pick=drag.p.id;wire=-1;draw()
  }else if(drag.port){
   const start=forPort(circuit.parts,drag.port);
   $('loose').setAttribute('d',path(route(start,end)))
  }
 };
 paper.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  $('loose').removeAttribute('d');
  if(d.p&&d.moved)commit(d.old);
  else if(d.port&&d.moved){
   const end=locate(e);resetSelection();first=d.port;
   if(end&&end!==first)connect(end);else{draw();hint()}
  }else activate(d.hit)
 };
 function cancel(){
  if(drag?.p){drag.p.x=drag.x;drag.p.y=drag.y}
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
  e.dataTransfer.setData('application/x-utopia-part',el.dataset.add);
  e.dataTransfer.effectAllowed='copy'
 };
 paper.ondragover=e=>{if(e.dataTransfer.types.includes('application/x-utopia-part'))e.preventDefault()};
 paper.ondrop=e=>{
  e.preventDefault();const type=e.dataTransfer.getData('application/x-utopia-part');
  if(keys.includes(type))add(type,xy(e))
 };

 function adjustZoom(z){
  zoom=range(z,1,3.5);
  paper.style.setProperty('--magnification',zoom);
  paper.style.width=zoom*100+'%';
  $('fit').textContent=Math.round(zoom*100)+'%';
  $('fit').title=lang('Fit to view','适应画布');
  $('zoomOut').disabled=zoom===1;$('zoomIn').disabled=zoom===3.5
 }
 $('zoomOut').onclick=()=>adjustZoom(zoom-.5);
 $('zoomIn').onclick=()=>adjustZoom(zoom+.5);
 $('fit').onclick=()=>adjustZoom(1);
 $('blank').onclick=()=>loadDrawing(example('blank'));
 $('preset').onchange=e=>{
  const k=e.target.value;if(k)loadDrawing(example(k));e.target.value=''
 };
 $('undo').onclick=()=>previous(history,future);$('redo').onclick=()=>previous(future,history);
 $('kcl').onclick=$('kvl').onclick=e=>{law=e.currentTarget.id;index=0;lawPanel();draw()};
 $('exam').onclick=()=>{
  exam=!exam;
  if(exam){priorView={arrows,show};arrows=false;show=false;palette.display('white')}
  else{({arrows,show}=priorView);palette.display()}
  resetSelection();solve()
 };
 $('reveal').onclick=()=>{show=!show;solve()};
 $('direction').onclick=()=>{arrows=!arrows;draw()};
 $('help').onclick=()=>$('guide').showModal();
 $('project').onclick=()=>{
  lab.classList.toggle('projecting');lab.scrollTop=0;text();adjustZoom(1)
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
   if(file.size>100000)throw Error('large');
   const data=validate(JSON.parse(await file.text()));
   loadDrawing(data)
  }catch{hint(lang('Cannot open this drawing. Choose a DC JSON file.','无法打开，请选用直流工作台保存的 JSON 图纸。'))}
 };
 $('image').onclick=()=>{
  const {cables,symbols}=render(circuit,solution,{pick:null,wire:-1,first:null,focus:null,law,show:false,arrows:false,white:true,printing:true,lang});
  const picture=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 560" width="1260" height="840" font-family="Arial,sans-serif">
   <rect width="840" height="560" fill="white"/>${cables}${symbols}</svg>`;
  download('diagram-'+circuit.key+'.svg',picture,'image/svg+xml')
 };
 document.addEventListener('keydown',e=>{
  if(lab.hidden||$('guide').open||e.target.closest('input,select,textarea'))return;
  if(e.key==='Escape'){
   if(!first&&!drag&&!pick&&wire<0&&lab.classList.contains('projecting'))$('project').click();
   else cancel()
  }else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove()}
  else if(e.key==='r'&&!e.ctrlKey&&!e.metaKey)rotate();
  else if(e.ctrlKey||e.metaKey){
   const k=e.key.toLowerCase();
   if(k==='z'||k==='y'){e.preventDefault();$(k==='y'||e.shiftKey?'redo':'undo').click()}
   if(k==='s'){e.preventDefault();$('save').click()}
  }
 });
 text();adjustZoom(1);solve();mode()
})();
