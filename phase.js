(()=>{
 'use strict';
 const $=id=>document.getElementById(id),root=document.documentElement;
 const bi=(en,zh)=>en+' <span class="zh" lang="zh">'+zh+'</span>';
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const fmt=(v,d=2)=>Number(v.toFixed(d)).toString().replace('-','−');
 const clamp=(q,a=0,b=1)=>Math.max(a,Math.min(b,q));
 const noZh=()=>root.classList.contains('no-zh');
 const view=PhaseScene($('scene')),k=PhaseModel.constants;
 const frames=[PhaseScene($('startImage'),true),PhaseScene($('endImage'),true)];
 const coeff=[k.cIce,k.fusion,k.cWater,k.vaporisation,k.cSteam];
 const names=[['Ice','冰'],['Melting','熔化'],['Water','水'],['Boiling','沸腾'],['Steam','水蒸气']];
 const colors=['var(--ice)','#48b4b9','var(--accent)','#de8e3a','var(--rust)'];
 const pictures=[
  'M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M17 19l-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1',
  'M5 16 2 7l10-4 3 8M12 16l-6 2M18 11q-7 10 0 10t0-10Z',
  'M12 2Q7 9 5 13a7.5 7.5 0 1 0 14 0Q17 9 12 2ZM8 15q0 3 3 3',
  'M3 16q2-2 4 0t5 0t5 0t5 0M3 20q2-2 4 0t5 0t5 0t5 0M6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  'M5 21q4-4 0-9T5 3M12 21q4-4 0-9t0-9M19 21q4-4 0-9t0-9'
 ];
 const phases=[
  ['Warming ice','冰升温','Molecules vibrate more vigorously around fixed sites. The hydrogen-bond network keeps its open shape.','水分子在固定位置附近振动得更剧烈，氢键维持着疏松的冰晶结构。'],
  ['Melting at 0 °C','0 °C 熔化','Heat loosens the lattice. Hydrogen bonds rearrange and molecules slide past one another. Their mean kinetic energy stays constant.','吸热使部分氢键断开、重组，分子逐渐脱离晶格。平均动能不变，势能升高。'],
  ['Warming water','水升温','Nearby molecules continually exchange neighbours. Heating increases their mean kinetic energy while hydrogen bonds break and re-form.','水分子彼此靠近，可以相互滑动。氢键不断断开和形成，升温使分子的平均动能增加。'],
  ['Boiling at 100 °C','100 °C 沸腾','Heat separates molecules against their attractions and lifts the piston. More vapour forms at the same temperature.','吸热使分子克服相互吸引而分离，并推动活塞对外做功。蒸气质量增加，温度不变。'],
  ['Warming steam','水蒸气升温','Molecules move freely between collisions. Heating increases their mean speed and the vapour expands at constant pressure.','分子在两次碰撞之间自由运动。温度升高，分子平均速率增大，蒸气在恒压下膨胀。'],
  ['Cooling ice','冰降温','Molecular vibration weakens. The molecules remain in their lattice sites.','水分子仍在固定的晶格位置附近振动，振动幅度逐渐减小。'],
  ['Freezing at 0 °C','0 °C 凝固','Hydrogen bonds form an open lattice. Potential energy falls as heat leaves, even though the temperature stays constant.','氢键逐渐排列成疏松的冰晶结构，分子间势能降低。放出热量的同时，温度保持不变。'],
  ['Cooling water','水降温','Molecules still change neighbours, but their mean kinetic energy falls. The liquid cools towards its freezing point.','液态分子仍会交换位置，平均动能逐渐减少，温度向凝固点下降。'],
  ['Condensing at 100 °C','100 °C 液化','Attractions bring molecules together. Heat is released while the surroundings push the piston down.','分子靠近并形成氢键，势能降低。液化放热，外界推动活塞对样品做功，温度保持不变。'],
  ['Cooling steam','水蒸气降温','The random motion slows on average. At fixed pressure the steam contracts as it cools.','气体分子的平均平动动能减小。压强不变时，蒸气体积随温度下降而减小。']
 ];
 const coldNames=[names[0],['Freezing','凝固'],names[2],['Condensing','液化'],names[4]];
 let model=PhaseModel.create(),power=1000,dir=1,A=0,state=model.at(0),play=false,focus=false,expanded=false;
 let pinned=false,showComparison=false,needFrames=true,previousFrames=[];
 let width,height,chartTop,chartMax,graph,dragging=false,lastTick=0,frame=0,inView=true,redraw=true;
 $('stages').innerHTML=names.map(([en,zh],i)=>'<button data-step="'+i+'" aria-pressed="false">'+icon(pictures[i])+'<span>'+bi(en,zh)+'</span></button>').join('');
 const steps=[...$('stages').children];
 const clock=q=>fmt(1000*Math.abs(q)/power,1)+' s';
 const focusEnd=()=>model.edges[2]+model.heats[2]*.4;
 const limit=()=>focus?focusEnd():model.total;
 function setup(){
  $('setup').textContent=fmt(model.mass*1000)+' g · '+fmt(model.initial)+' °C · '+power+' W';
  $('constants').innerHTML='c = '+[k.cIce,k.cWater,k.cSteam].map(c=>c.toFixed(1)).join(' / ')+
  ' kJ kg⁻¹ K⁻¹ '+bi('(ice / water / steam)','（冰 / 水 / 水蒸气）')+
  '<br>L<sub>f</sub> = '+k.fusion+' kJ kg⁻¹ · L<sub>v</sub> = '+k.vaporisation+' kJ kg⁻¹';
  $('presets').firstElementChild.innerHTML=bi(fmt(model.initial)+' → 25 °C','冰到温水');
  $('heat').max=limit()
 }
 function compare(a,b){
  const dt=b.temp-a.temp;
  $('changeT').innerHTML='<small>ΔT</small> '+fmt(dt,1)+' K<svg viewBox="0 0 56 16"><path d="M2 8H53M46 2l7 6-7 6"/></svg>';
  const plateau=Math.abs(dt)<1e-6&&Math.abs(a.q-b.q)>1e-6;
  $('compareNote').innerHTML=plateau?bi(
    'Same temperature, different states. Mean translational kinetic energy is unchanged. Intermolecular potential energy '+(b.q>a.q?'increases.':'decreases.'),
    '温度相同，物态不同。平均平动动能不变，分子间势能'+(b.q>a.q?'增加。':'减少。')):
    Math.abs(dt)>1e-6?bi('Higher temperature corresponds to greater mean random kinetic energy. The heat used for a change of state does not raise the temperature.',
     '温度越高，分子的平均无规则运动动能越大。用于相变的那部分热量不使温度升高。'):'';
  if(!showComparison)return;
  [a,b].forEach((s,i)=>{
   const key=[s.ice,s.steam].join('/');
   if(needFrames||key!==previousFrames[i])frames[i].draw(s);
   previousFrames[i]=key
  });
  needFrames=false
 }
 function measure(a,b){
  const d=b.q-a.q,sign=Math.sign(d),low=Math.min(a.q,b.q),high=Math.max(a.q,b.q);
  const work=-(b.work-a.work),du=b.deltaU-a.deltaU;
  function point(s,label){
   const ph=s.ice===1?['ice','冰']:s.steam===1?['steam','蒸气']:s.water===1?['water','水']:
    s.ice?[fmt(s.water*100,1)+'% liquid','液态水']:[fmt(s.steam*100,1)+'% vapour','蒸气'];
   return '<span><b>'+label+'</b>'+fmt(s.temp,1)+' °C · '+bi(...ph)+'</span>'
  }
  $('points').innerHTML=point(a,'A')+point(b,'B');
  compare(a,b);
  let stack='',rows='';
  for(const i of sign<0?[4,3,2,1,0]:[0,1,2,3,4]){
   const q=Math.max(0,Math.min(model.edges[i+1],high)-Math.max(model.edges[i],low));
   if(q<1e-10)continue;
   const latent=i%2,change=q/coeff[i],m=latent?change:model.mass;
   const formula=fmt(m,5)+' × '+coeff[i]+(latent?'':' × '+fmt(change/model.mass,3));
   const label=bi(...(sign<0?coldNames:names)[i]),color=colors[i];
   rows+='<div class="line-item"><span><i style="background:'+color+'"></i>'+label+'</span>'+
    '<small>'+(latent?'mL':'mcΔT')+' = '+(sign<0?'−(':'')+formula+(sign<0?')':'')+'</small><b>'+fmt(q*sign,3)+' kJ</b></div>';
   stack+='<i style="background:'+color+';width:'+q/Math.abs(d)*100+'%"></i>'
  }
  document.querySelector('.stack').innerHTML=stack;
  $('rows').innerHTML=rows||'<p>'+bi('Move B or choose an interval above.','移动 B 点，或选择上方区间查看热量分解。')+'</p>';
  $('sum').textContent='q = '+fmt(d,3)+' kJ';
  $('timeAB').innerHTML='Δt = '+clock(d)+' · '+power+' W';
  $('first').innerHTML=[
   ['Heat transferred','吸热为正',d],['Work on sample','外界做功',work],['Internal energy change','内能变化',du]
  ].map(([en,zh,v])=>'<div class="between"><span>'+bi(en,zh)+'</span><b>'+fmt(v,3)+' kJ</b></div>').join('');
  $('workNote').innerHTML=Math.abs(d)<1e-10?bi('A and B coincide. Separate them to compare the energy transferred and the work done.','A 和 B 处于同一状态。移动 B 点可比较传热量和做功。'):work<-.0005?bi('Expansion pushes the piston up. Some of the heat transferred leaves as work.','膨胀推动活塞，部分吸收的热量用于对外做功，因此内能增加量小于吸热量。'):
   work>.0005?bi('The piston compresses the sample. The surroundings do positive work on it.','活塞压缩样品，外界对样品做正功。'):
   bi('The volume work is negligible here. The change in internal energy is approximately equal to the heat transferred.','这段过程的体积功可以忽略，内能变化量近似等于传递的热量。');
  for(const btn of $('presets').children){
   const [start,end]=span(btn.dataset.span);
   btn.setAttribute('aria-pressed',Math.abs(start-A)+Math.abs(b.q-end)<1e-7)
  }
 }
 function span(type){
  const E=model.edges;
  return {warm:[0,E[2]+model.heats[2]/4],melt:[E[1],E[2]],boil:[E[3],E[4]],all:[0,model.total]}[type]
 }
 function annotate(){
  const i=state.index,latent=i%2;
  const [title,zh,desc,local]=phases[i+(dir>0?0:5)];
  const done=state.fraction===(dir>0?1:0);
  $('state').innerHTML=bi(title,zh.replace(/^\d+ °C /,''))+(done?' · '+bi('Complete','完成'):'');
  $('particleNote').innerHTML=bi(desc,local);
  const rise=dir>0?bi('↑ Rises','上升'):bi('↓ Falls','下降');
  $('ke').innerHTML=latent?bi('→ Fixed','不变'):rise;
  $('pe').innerHTML=latent?rise:i===4?bi('≈ Fixed','近似不变'):bi('Varies','随结构而变');
  $('law').innerHTML=latent?(dir>0?'q = mL':'q = −mL')+'<sub>'+(i===1?'f':'v')+'</sub>':'q = mcΔT';
  steps.forEach((btn,j)=>{
   btn.setAttribute('aria-pressed',j===i);
   btn.lastElementChild.innerHTML=bi(...(dir>0?names:coldNames)[j])
  });
 }
 function controls(){
  const pause='M6 4h4v16H6zM14 4h4v16h-4z';
  const prev=dir<0&&play;
  $('play').innerHTML=play&&dir>0?icon(pause)+bi('Pause','暂停'):icon('M6 3l15 9-15 9z')+bi('Heat','加热');
  $('reverse').innerHTML=prev?icon(pause)+bi('Pause','暂停'):icon(pictures[0])+bi('Cool','冷却');
  $('play').disabled=state.q>=limit()&&!play;
  $('reverse').disabled=state.q<=0&&!play;
  $('reverse').classList.toggle('active',prev);
  $('motion').innerHTML=icon(view.moving?'M8 5v14M16 5v14':'M6 4l13 8-13 8z');
  $('motion').setAttribute('aria-pressed',view.moving);
  $('motion').title=view.moving?'Freeze particles · 定格分子':'Animate particles · 播放分子';
  $('motion').setAttribute('aria-label',$('motion').title);
  $('full').setAttribute('aria-pressed',!focus);
  $('detail').setAttribute('aria-pressed',focus);
  $('detail').title='Zoom from starting ice to 40 °C · 放大从初温到 40 °C 的部分';
  $('bonds').setAttribute('aria-pressed',view.links);
  $('trace').setAttribute('aria-pressed',view.trace);
  $('zoom').setAttribute('aria-pressed',expanded);
  $('scene').parentElement.classList.toggle('expanded',expanded);
  $('zoom').title=expanded?'Show piston · 恢复全景':'Enlarge molecules · 放大分子';
  $('zoom').setAttribute('aria-label',$('zoom').title);
  $('heat').max=limit()
 }

 // The x scale is always linear, including the magnified region.
 function makeChart(){
  const area=$('plotArea');
  width=area.clientWidth;height=area.clientHeight;
  if(!width||!height)return;
  const left=36,right=width-13,top=32,base=height-46;
  chartMax=limit();chartTop=focus?40:120;
  const floor=Math.min(-20,10*Math.floor(model.initial/10));
  const X=q=>left+q/chartMax*(right-left),Y=t=>top+(chartTop-t)/(chartTop-floor)*(base-top);
  graph={X,Y,left,right,top,base};
  const line=(x,y,a,b,c,d=1,dash='')=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" fill="none" stroke="'+c+'" stroke-width="'+d+'" stroke-dasharray="'+dash+'"/>';
  const label=(x,y,text,anchor='middle',cls='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'">'+text+'</text>';
  let baseLayer=label(1,15,(noZh()?'Temperature':'Temperature 温度')+' / °C','start','axis')+
   label(right,height-2,(noZh()?'Net heat':'Net heat 净吸热')+' / kJ','end','axis');
  const tick=focus?10:20;
  for(let t=floor;t<=chartTop;t+=tick){
   baseLayer+=line(left,Y(t),right,Y(t),'var(--line)',1,t===0||t===100?'':'3 4')+
    label(left-8,Y(t)+4,fmt(t),'end')
  }
  const step0=chartMax/(width>430?6:4),factor=10**Math.floor(Math.log10(step0));
  const gap=[1,2,2.5,5,10].find(x=>x*factor>=step0)*factor;
  for(let q=0;q<chartMax*.98;q+=gap){
   baseLayer+=line(X(q),base,X(q),top,'var(--line)',1,'3 4')+label(X(q),base+19,fmt(q,2))
  }
  baseLayer+=line(left,top,left,base,'var(--muted)')+line(left,base,right,base,'var(--muted)');
  for(let j=0;j<(focus?3:5);j++){
   const x1=X(model.edges[j]),x2=X(Math.min(model.edges[j+1],chartMax));
   const y1=Y(model.temps[j]),y2=Y(focus&&j===2?40:model.temps[j+1]);
   if(j%2)baseLayer+='<rect x="'+x1+'" y="'+top+'" width="'+(x2-x1)+'" height="'+(base-top)+'" fill="var(--water)" opacity=".05"/>';
   baseLayer+=line(x1,y1,x2,y2,j%2?'var(--accent)':'var(--ice)',3.4);
   if(j%2&&x2-x1>55)baseLayer+='<g class="plateau-name" data-x="'+((x1+x2)/2)+'" data-t="'+model.temps[j]+'">'+label((x1+x2)/2,y1-9,j===1?'0 °C':'100 °C')+'</g>'
  }
  for(let j=1;j<=(focus?2:4);j++){
   baseLayer+='<circle cx="'+X(model.edges[j])+'" cy="'+Y(model.temps[j])+'" r="3.1" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5"/>'
  }
  $('chart').setAttribute('viewBox','0 0 '+width+' '+height);
  $('chart').innerHTML=baseLayer+'<g id="pins"></g>';
  markers()
 }
 function markers(){
  if(!graph)return;
  const {X,Y,left,right,base}=graph;
  function marker(s,b){
   if(s.q>chartMax+.000001)return '';
   const x=X(s.q),y=Y(s.temp),c=b?'var(--rust)':'var(--accent)';
   const dx=clamp(x+(b?(x>right-24?-16:17):-17),left+8,right-6);
   const dy=y+(y<53?22:!b&&x<left+10?-39:-23);
   return '<path d="M'+x+' '+base+' V'+y+' H'+left+'" stroke="'+c+'" stroke-dasharray="4 4" opacity=".8" fill="none"/>'+
    '<path d="M'+x+' '+y+' L'+dx+' '+dy+'" stroke="'+c+'"/>'+
    '<circle cx="'+dx+'" cy="'+dy+'" r="10" fill="'+c+'"/><text x="'+dx+'" y="'+(dy+4)+'" text-anchor="middle" class="mark">'+(b?'B':'A')+'</text>'+
    '<circle cx="'+x+'" cy="'+y+'" r="'+(b?6:4)+'" stroke="var(--surface)" stroke-width="2" fill="'+c+'"/>'
  }
  for(const note of $('chart').querySelectorAll('.plateau-name')){
   const near=s=>Math.abs(X(s.q)-Number(note.dataset.x))<48&&Math.abs(Y(s.temp)-Y(+note.dataset.t))<45;
   note.style.visibility=near(state)||near(model.at(A))?'hidden':'visible'
  }
  $('pins').innerHTML=(Math.abs(state.q-A)>.001?marker(model.at(A),false):'')+marker(state,true)
 }
 function read(){
  const {q,temp,ice,water,steam}=state;
  const i=state.index,latent=i%2;
  const stageQ=dir>0?state.stageQ:model.heats[i]-state.stageQ;
  const change=stageQ/coeff[i];
  const text=latent?'L<sub>'+(i===1?'f':'v')+'</sub> = '+coeff[i]+' kJ/kg · '+fmt(change*1000,1)+' g':
    'c = '+coeff[i].toFixed(1)+' kJ/(kg·K) · |ΔT| = '+fmt(change/model.mass,2)+' K';
  $('stageEnergy').innerHTML=bi('This stage','本段')+' · '+text+' <span class="stage-symbol">→</span> <b>'+fmt(dir*stageQ,3)+' kJ</b>';
  $('deg').innerHTML=fmt(temp,1)+'<small>°C</small>';
  $('kelvin').textContent=fmt(temp+273.15,2)+' K';
  $('energy').textContent=fmt(q,2)+' kJ';
  $('clock').textContent='A → B · '+clock(q-A);
  $('clock').title='Time between A and B at this power · 当前功率下的区间用时';
  $('heat').value=q;
  $('heat').setAttribute('aria-valuetext',fmt(q,2)+' kJ · '+fmt(temp,1)+' °C');
  const vals=[ice,water,steam],labels=[names[0],names[2],names[4]];
  $('parts').innerHTML=vals.map((v,i)=>{
   document.querySelector('.partsbar').children[i].style.width=v*100+'%';
   return v>0?'<span>'+bi(...labels[i])+' '+fmt(v*100,1)+'%</span>':''
  }).join('');
  $('gasKE').innerHTML=bi('At '+fmt(temp+273.15)+' K an ideal gas molecule has mean translational KE ≈ '+fmt(1.5*1.380649e-23*(temp+273.15)*1e21,3)+' × 10⁻²¹ J.',
   '这里用当前温度计算同温理想气体分子的平均平动动能。');
  markers();measure(model.at(A),state)
 }

 let lastRead=0;
 function wake(){
  redraw=true;
  if(!frame&&inView&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 function tick(now){
  frame=0;
  if(!inView||document.hidden){lastTick=0;return}
  const dt=lastTick?Math.max(0,Math.min(.1,(now-lastTick)/1000)):0;
  lastTick=now;
  if(play&&!dragging){
   const end=dir>0?limit():0;
   const activeStage=model.at(state.q,dir).index;
   const stop=$('stops').checked?model.edges[activeStage+(dir>0?1:0)]:end;
   const boundary=dir>0?Math.min(end,stop):Math.max(end,stop);
   let q=state.q+dir*dt*power*parseFloat($('speed').value)/1000;
   if((q-boundary)*dir>=0){q=boundary;play=false}
   const next=model.at(q,play?dir:-dir),change=next.index!==state.index;
   state=next;
   if(change||!play){annotate();controls()}
   if(change||!play||now-lastRead>=50){read();lastRead=now}
  }
  if(redraw||view.moving||play||dt)view.draw(state,dir,play,expanded,dt);
  redraw=false;
  if(play||view.moving)frame=requestAnimationFrame(tick);
  else lastTick=0
 }
 function update(q=state.q,d=dir,run=false){
  play=run;dir=d;
  state=model.at(clamp(q,0,limit()),play?dir:-dir);
  lastTick=0;controls();annotate();read();wake()
 }
 function transport(d){
  if(play&&dir===d){update();return}
  if((d>0&&state.q>=limit())||(d<0&&state.q<=0))return;
  if(!pinned&&(d!==dir||(state.q-A)*d<0))A=state.q;
  update(state.q,d,true)
 }
 $('play').onclick=()=>transport(1);
 $('reverse').onclick=()=>transport(-1);
 $('reset').onclick=()=>{A=0;pinned=false;view.home();update(0,1)};
 $('heat').oninput=e=>{const q=+e.target.value;update(q,q>=state.q?1:-1)};
 $('heat').onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();
  const d=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
  update(state.q+d*(e.shiftKey?1:.1),d)
 };
 steps.forEach((btn,j)=>btn.onclick=()=>{
  if(focus&&j>=2){focus=false;makeChart()}
  const q=model.edges[j]+model.heats[j]*.5;
  update(q,dir)
 });
 function seek(e){
  const {left,right,X,Y}=graph,box=$('chart').getBoundingClientRect();
  const x=e.clientX-box.left,y=e.clientY-box.top;
  // Project nearby drags onto the curve in screen coordinates. Both steep
  // sections remain selectable even when they occupy only a few pixels in x.
  let q=clamp((x-left)/(right-left))*chartMax;
  let nearest=16;
  for(let i=0;i<(focus?3:5);i++){
   const a=model.edges[i],b=Math.min(chartMax,model.edges[i+1]);
   const x0=X(a),y0=Y(model.temps[i]),dx=X(b)-x0,dy=Y(model.at(b).temp)-y0;
   const f=clamp(((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy));
   const dist=Math.hypot(x-x0-dx*f,y-y0-dy*f);
   if(dist>=nearest)continue;
   nearest=dist;
   const tolerance=Math.min(.12,3/Math.hypot(dx,dy));
   q=f<tolerance?a:f>1-tolerance?b:a+f*(b-a)
  }
  update(q,q>state.q?1:q<state.q?-1:dir)
 }
 $('chart').onpointerdown=e=>{
  if(e.button!==0)return;
  dragging=true;$('chart').setPointerCapture(e.pointerId);seek(e)
 };
 $('chart').onpointermove=e=>{if(dragging&&$('chart').hasPointerCapture(e.pointerId))seek(e)};
 $('chart').onlostpointercapture=()=>{dragging=false};
 $('detail').onclick=()=>{
  focus=true;
  if(A>limit()){A=0;pinned=false}
  makeChart();update(state.q>limit()?model.edges[1]+model.heats[1]*.5:state.q)
 };
 $('full').onclick=()=>{focus=false;makeChart();update()};
 $('pin').onclick=()=>{A=state.q;pinned=true;update()};
 for(const btn of $('presets').children){
  btn.onclick=()=>{
   const pair=span(btn.dataset.span);
   A=pair[0];pinned=false;focus=pair[1]<=focusEnd();
   makeChart();update(pair[1],1)
  }
 }
 $('bonds').onclick=()=>{view.links=!view.links;controls();wake()};
 $('motion').onclick=()=>{view.moving=!view.moving;controls();wake()};
 $('trace').onclick=()=>{view.trace=!view.trace;controls();wake()};
 $('zoom').onclick=()=>{expanded=!expanded;controls();wake()};
 for(const name of ['pointermove','keydown'])$('scene').addEventListener(name,wake);
 function preferences(){
  $('theme').innerHTML=themeIcon();
  $('lang').setAttribute('aria-checked',!noZh());
  makeChart();needFrames=true;compare(model.at(A),state);wake()
 }
 $('theme').onclick=()=>{
  root.classList.toggle('dark');
  try{localStorage.setItem('caie.9702.22.theme',root.classList.contains('dark')?'dark':'light')}catch{}
  preferences()
 };
 $('lang').onclick=()=>{
  root.classList.toggle('no-zh');
  try{localStorage.setItem('caie.9702.22.zh',noZh()?'0':'1')}catch{}
  preferences()
 };
 const params=[
  ['mass','Sample mass','样品质量',25,500,25,'g'],
  ['temp','Initial ice temperature','冰的初温',-40,-1,1,'°C'],
  ['power','Power','加热或冷却功率',100,2000,100,'W']
 ];
 $('params').innerHTML=params.map(([id,en,zh,min,max,step])=>'<label for="'+id+'"><span class="between"><span>'+
  bi(en,zh)+'</span><output id="'+id+'Out" for="'+id+'"></output></span><input id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" type="range"></label>').join('');
 for(const [id,,,,,,unit] of params){
  $(id).oninput=()=>$(id+'Out').textContent=fmt(+$(id).value)+' '+unit
 }
 $('config').onclick=()=>{
  update();
  $('settings').returnValue='';
  $('mass').value=model.mass*1000;$('temp').value=model.initial;$('power').value=power;
  for(const [id] of params)$(id).oninput();
  $('settings').showModal()
 };
 $('settings').onclose=()=>{
  if($('settings').returnValue!=='apply')return;
  const m=+$('mass').value/1000,t=+$('temp').value;
  power=+$('power').value;
  if(m!==model.mass||t!==model.initial){
   model=PhaseModel.create(m,t);state=model.at(0);A=0;pinned=false;dir=1
  }
  setup();makeChart();update()
 };
 new ResizeObserver(()=>{view.resize();makeChart();wake()}).observe($('scene'));
 new ResizeObserver(makeChart).observe($('plotArea'));
 new ResizeObserver(()=>{
  frames.forEach(f=>f.resize());needFrames=true;compare(model.at(A),state)
 }).observe($('startImage'));
 new IntersectionObserver(([entry])=>{
  showComparison=entry.isIntersecting;
  if(showComparison)compare(model.at(A),state)
 }).observe($('points').previousElementSibling);
 new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;lastTick=0;
  if(inView)wake();else if(play)update()
 }).observe($('bench'));
 document.addEventListener('visibilitychange',()=>{lastTick=0;if(!document.hidden)wake()});
 quietMotion.addEventListener('change',()=>{view.moving=!quietMotion.matches;controls();wake()});
 courseUI.navigation(0,'phase');
 setup();preferences();update(0,1)
})();
