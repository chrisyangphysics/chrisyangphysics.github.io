'use strict';
(()=>{
 const {$,pair,fill,csv,download,table}=experimentUI;
 const M=practicalModel,scene=practicalScenes;
 const pend={title:['Pendulum timing','单摆计时'],cm:60,n:10,manual:false,rows:[],sample:null};
 const wire={title:['Wire resistance','电阻丝测量'],cm:25,rows:[],sample:null};
 let state,animation=0,startTime=0,target=0;
 const length=()=>state.cm/100;
 const isWire=()=>state===wire;
 const ordinate=()=>isWire()?'resistance':'square';
 const file=()=>isWire()?'resistance':'pendulum';
 function stop(){
  cancelAnimationFrame(animation);animation=0
 }
 function apparatus(){
  const L=length(),s=state.sample;
  if(isWire()){
   $('diagram').innerHTML=benches.wire.draw({length:wire.cm,area:.05},{
    closed:!!s,i:s?s.i.toFixed(3):'0.000',v:s?s.v.toFixed(2):'0.00'
   })
  }else{
   $('diagram').innerHTML=scene.pendulum(L,pend.n);
   scene.tick(L,s?.t||0)
  }
  const meters=[
   [['Length L','长度'],L.toFixed(2),'m'],
   ...(isWire()?[
    [['Voltage','电压'],s?.v.toFixed(2)??'—','V'],
    [['Current','电流'],s?.i.toFixed(3)??'—','A']
   ]:[
    [['Time t','总时间'],s?.t.toFixed(2)??'—','s'],
    [['Period T','周期'],s?.T.toPrecision(4)??'—','s']
   ])
  ];
  $('meters').innerHTML=meters.map(([name,num,unit],i)=>
   `<div><span>${pair(name)}</span><div${i===0?' id="reading"':''}>${num} <small>${unit}</small></div></div>`).join('')
 }
 function controls(){
  const busy=!!animation;
  $('length').value=state.cm;fill($('length'));
  $('length').disabled=busy;
  $('lengthOut').textContent=length().toFixed(2)+' m';
  $('record').disabled=busy||!state.sample;
  $('counter').textContent=state.rows.length;
  if(isWire()){
   $('take').innerHTML=pair(wire.sample?['Open switch','断开开关']:['Close switch','闭合开关']);
   $('prompt').innerHTML=pair(wire.sample?
    ['Switch closed · readings include the clip contacts.','开关已闭合，电压表的测量范围包含夹子。']:
    ['Switch open · no current.','开关已断开，电路中没有电流。']);
   $('law').innerHTML='<b>R = V / I</b><p>'+pair(['Supply 1.50 V · series resistor 5.0 Ω','电源 1.50 V，限流电阻 5.0 Ω。'])+'</p>';
   return
  }
  $('cycles').value=pend.n;$('cycles').disabled=busy;fill($('cycles'));
  $('countOut').textContent=pend.n;
  for(const id of ['quick','manual']){
   $(id).disabled=busy;
   $(id).setAttribute('aria-pressed',(id==='manual')===pend.manual)
  }
  $('modeHelp').innerHTML=pair(pend.manual?
   ['The stopwatch runs in real time. N is the number of oscillations being timed.','秒表按实际时间运行，N 为本次计时的周期数。']:
   ['Automatic timing includes simulated reaction error up to ±0.20 s.','自动计时包含最大 ±0.20 s 的模拟反应误差。']);
  const action=busy?(pend.manual?['Stop watch','停止计时']:['Skip animation','跳过动画']):
   pend.manual?['Start watch','开始计时']:['Time '+pend.n+' cycles','计时 '+pend.n+' 个周期'];
  $('take').innerHTML=pair(action);
  $('prompt').innerHTML=busy?pair(['Timing in progress…','计时中…']):'';
  $('law').innerHTML='<b>T = t / N</b><p>'+pair(['Length is measured from the pivot to the centre of the bob.','摆长从悬点量到摆球中心。'])+'</p>'
 }
 function refresh(){
  apparatus();controls();repeatStats()
 }
 function finish(t){
  stop();pend.sample=M.timing(length(),+t.toFixed(2),pend.n);refresh()
 }
 function frame(){
  const sec=(performance.now()-startTime)/1000*(pend.manual?1:8);
  if(!pend.manual&&sec>=target){finish(target);return}
  scene.tick(length(),sec);
  animation=requestAnimationFrame(frame)
 }
 $('take').onclick=()=>{
  if(isWire()){
   wire.sample=wire.sample?null:M.wire(length());
   refresh();return
  }
  if(animation){finish(pend.manual?(performance.now()-startTime)/1000:target);return}
  pend.sample=null;
  startTime=performance.now();
  target=M.time(length(),pend.n);
  if(!pend.manual&&quietMotion.matches){finish(target);return}
  animation=requestAnimationFrame(frame);refresh()
 };
 for(const id of ['quick','manual'])$(id).onclick=()=>{
  pend.manual=id==='manual';controls()
 };
 $('cycles').oninput=()=>{
  pend.n=+$('cycles').value;pend.sample=null;refresh()
 };
 function setLength(cm){
  if(cm===state.cm)return;
  state.cm=cm;
  state.sample=isWire()&&wire.sample?M.wire(length()):null;
  refresh()
 }
 $('length').oninput=()=>setLength(+$('length').value);
 $('diagram').onclick=e=>{
  if(!isWire())return;
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform($('diagram').getScreenCTM().inverse());
  if(y<90&&x>155&&x<235){$('take').click();return}
  if(y>=118&&y<=235)setLength(Math.max(20,Math.min(90,Math.round((x-70)/5.2))))
 };
 $('reset').onclick=()=>{
  stop();state.cm=isWire()?25:60;state.sample=null;
  if(!isWire()){pend.n=10;pend.manual=false}
  refresh()
 };
 function sheet(){
  const headings=isWire()?['L / m','V / V','I / A','R / Ω','R/L / Ω m⁻¹']:['L / m','N','t / s','T / s','T² / s²'];
  const rows=state.rows.map(r=>isWire()?
   [r.L.toFixed(2),r.v.toFixed(2),r.i.toFixed(3),r.resistance.toPrecision(4),(r.resistance/r.L).toPrecision(4)]:
   [r.L.toFixed(2),r.n,r.t.toFixed(2),r.T.toPrecision(4),r.square.toPrecision(4)]);
  return [headings,...rows]
 }
 function repeatStats(){
  const stats=M.repeats(state.rows,length(),isWire()?'resistance':'T');
  const unit=isWire()?' Ω':' s';
  $('repeats').innerHTML=stats?pair(['Mean and half-range at this length','当前长度下的均值和半极差'])+
   ' · '+stats.mean.toPrecision(4)+unit+' ± '+(+stats.halfRange.toPrecision(3))+unit:''
 }
 function notebook(){
  const [head,...rows]=sheet();
  table($('data'),head,rows);
  $('undo').disabled=$('csv').disabled=$('save').disabled=!rows.length;
  $('resultsHelp').innerHTML=pair(isWire()?
   ['Resistance uses the displayed voltage and current.','电阻由电表显示的电压、电流计算。']:
   ['Each row contains one timing and the period calculated from it.','每行记录一次计时及其对应的周期。']);
  $('counter').textContent=rows.length;
  repeatStats();graph()
 }
 $('record').onclick=()=>{
  if(!state.sample||animation)return;
  state.rows.push(state.sample);
  notebook()
 };
 $('undo').onclick=()=>{state.rows.pop();notebook()};
 $('csv').onclick=()=>csv(file(),sheet());
 function lineLabel({m,c}){
  const unit=isWire()?'Ω':'s²';
  const g=!isWire()&&m>0?' · g ≈ '+(4*Math.PI**2/m).toPrecision(4)+' m s⁻²':'';
  return `m = ${m.toPrecision(4)} ${unit} m⁻¹\nc = ${c.toPrecision(4)} ${unit}${g}`
 }
 function manualLine(){
  const a=+$('low').value,b=+$('high').value,m=(b-a)/.8;
  return {m,c:a-.2*m}
 }
 function graph(){
  const fit=M.fit(state.rows,ordinate()),manual=!isWire()&&$('manualLine').open;
  const a=+$('low').value,b=+$('high').value;
  fill($('low'));fill($('high'));
  $('ay').textContent=a.toFixed(2);$('by').textContent=b.toFixed(2);
  $('graph').innerHTML=scene.graph(state.rows,ordinate(),fit,manual?[a,b]:null);
  $('fit').innerHTML='<strong>'+(isWire()?'R = mL + c':'T² = mL + c')+'</strong><br>'+
   (fit?pair(['Least-squares fit · dashed line','虚线为最小二乘拟合'])+'<br>'+lineLabel(fit).replace('\n','<br>'):
    pair(['A fit is available for readings at different lengths.','包含不同长度的记录时，图中会显示拟合直线。']));
  $('lineValues').textContent=lineLabel(manualLine())
 }
 $('manualLine').ontoggle=graph;
 $('low').oninput=$('high').oninput=graph;
 $('save').onclick=()=>{
  const lines=['Chris’s Utopia · Measurement lab',state.title.join(' / '),'',...sheet().map(row=>row.join('\t')),''];
  const fit=M.fit(state.rows,ordinate());
  if(fit)lines.push('Least squares / 最小二乘拟合',lineLabel(fit));
  if(!isWire()&&$('manualLine').open)lines.push('Manual line / 手动直线',lineLabel(manualLine()));
  download(file()+'.txt',lines.join('\n'),'text/plain')
 };
 function open(){
  stop();
  state=location.hash==='#resistance'?wire:pend;
  document.title=state.title.join(' · ')+' · Chris’s Utopia';
  document.querySelectorAll('.stations a').forEach(a=>{
   if(a.hash==='#'+file())a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current')
  });
  const other=isWire()?pend:wire;
  $('next').href=isWire()?'#pendulum':'#resistance';
  $('next').innerHTML=pair(other.title)+' →';
  $('timing').hidden=$('manualLine').hidden=isWire();
  $('sceneTitle').innerHTML=pair(state.title);
  $('description').innerHTML=pair(isWire()?
   ['The clip moves along a 1 m wire. Tap the ruler or drag the slider.','夹子可沿 1 m 电阻丝移动，支持点按刻度尺或拖动滑杆。']:
   ['A pendulum with an 8° release angle and a stopwatch.','单摆的释放角为 8°，可自动或手动计时。']);
  $('graphTitle').innerHTML=pair(isWire()?['Resistance vs length','电阻与长度']:['Period squared vs length','周期平方与摆长']);
  Object.assign($('length'),{min:20,max:isWire()?90:100,step:1});
  refresh();notebook()
 }
 addEventListener('hashchange',()=>{open();scrollTo({top:0,behavior:'instant'})});
 open()
})();
