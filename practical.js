'use strict';
(()=>{
 const {$,pair,fill,csv,download,table}=experimentUI;
 const M=practicalModel, scene=practicalScenes;
 const titles=[['Pendulum timing','单摆计时'],['Resistance of a wire','电阻丝测量']];
 const tasks=[
  ['Choose at least six lengths across the range 0.20–1.00 m. Time 10 oscillations twice at each length.',
   '选择至少 6 个不同摆长，尽量覆盖 0.20 至 1.00 m。每个摆长测两次，每次计 10 个周期。'],
  ['Measure V and I at two well-separated lengths. Open the switch before moving the clip.',
   '选两个相距较远的夹子位置，闭合开关，读出电压和电流。移动夹子前先断开开关。']
 ];
 const pend={cm:60,rows:[],times:[],manual:false};
 const wire={cm:25,rows:[],sample:null,choice:null};
 const fields=[['slope','gravity','conclusion'],['k1','k2','uncertainty','difference','limitation','improvement']];
 let q,state,animation=0,startTime=0,target=0;
 const length=()=>state.cm/100;
 const rows=()=>state.rows;
 const G=m=>4*Math.PI**2/m;
 const verdict=()=>wire.choice===null?'—':wire.choice?'Supports':'Does not support';
 const value=id=>$(id).valueAsNumber;
 const sameLength=()=>rows().some(r=>r.L===length());
 function stop(){
  cancelAnimationFrame(animation);animation=0
 }
 function ready(){
  return q?!!wire.sample:pend.times.length===2
 }
 function prompt(en,zh){
  $('prompt').innerHTML=pair([en,zh])
 }
 function syncEntry(){
  $('byHand').checked=!!state.byHand;
  $('entryLabel').innerHTML=pair(q?['Enter meter readings','手填电表读数']:['Calculate T² myself','自己计算 T²']);
  $('entryFields').hidden=!state.byHand;
  $('squareLabel').hidden=!!q;$('meterInputs').hidden=!q;
  $('entryHint').innerHTML=pair(q?
   ['Keep all displayed decimal places.','按电表精度填写，保留末尾的零。']:
   ['Square the mean period. Use at least 3 significant figures.','先求平均周期，再平方。至少保留 3 位有效数字。']);
  $('entryError').textContent=''
 }
 $('byHand').onchange=()=>{state.byHand=$('byHand').checked;syncEntry()};
 function clearEntry(){
  for(const id of q?['studentV','studentI']:['studentSquare'])$(id).value='';
  $('entryError').textContent=''
 }
 function verifyEntry(sample){
  if(!state.byHand)return true;
  if(q){
   if($('studentV').value===sample.v.toFixed(2)&&$('studentI').value===sample.i.toFixed(3))return true;
   $('entryError').innerHTML=pair(['Read V to 0.01 V and I to 0.001 A. Check the units and trailing zeros.','请对照电表，电压保留两位小数，电流保留三位，包括末尾的零。'])
  }else{
   const x=value('studentSquare');
   const figures=$('studentSquare').value.split(/e/i)[0].replace('.','').replace(/^0+/,'').length;
   if(figures>=3&&Math.abs(x-sample.square)<=.005*sample.square)return true;
   $('entryError').innerHTML=pair(['Use [(t₁ + t₂) / 20]². Give at least 3 significant figures.','请用 [(t₁ + t₂) / 20]²，至少写出 3 位有效数字。'])
  }
  return false
 }
 function apparatus(){
  const L=length();
  if(!q){
   $('diagram').innerHTML=scene.pendulum(L);
   scene.tick(L,pend.times.at(-1)||0)
  }else{
   const s=wire.sample;
   $('diagram').innerHTML=benches.wire.draw({length:wire.cm,area:.05},{
    closed:!!s,i:s?s.i.toFixed(3):'0.000',v:s?s.v.toFixed(2):'0.00'
   })
  }
  const meters=[
   [['Length L','长度'],L.toFixed(2),'m'],
   ...(q?[
    [['Voltage','电压'],wire.sample?.v.toFixed(2)??'—','V'],
    [['Current','电流'],wire.sample?.i.toFixed(3)??'—','A']
   ]:[0,1].map(i=>[[i?'Time t₂':'Time t₁',i?'第二次':'第一次'],pend.times[i]?.toFixed(2)??'—','s']))
  ];
  $('meters').innerHTML=meters.map(([name,num,unit],i)=>
   `<div><span>${pair(name)}</span><div${i===0?' id="reading"':''}>${num} <small>${unit}</small></div></div>`).join('')
 }
 function controls(){
  const busy=!!animation;
  $('length').value=state.cm;fill($('length'));
  $('length').disabled=busy||!!(q&&wire.sample);
  $('lengthOut').textContent=length().toFixed(2)+' m';
  $('record').disabled=busy||!ready()||sameLength()||(q&&rows().length>=2);
  $('counter').textContent=rows().length>=6&&!q?rows().length:rows().length+'/'+(q?2:6);
  if(q){
   $('take').disabled=!wire.sample&&(sameLength()||rows().length>=2);
   $('take').innerHTML=pair(wire.sample?['Open switch','断开开关']:['Close switch','闭合开关']);
   if(rows().length===2)prompt('Now test the relationship below.','已收集两组数据，下滑检验关系。');
   else if(sameLength())prompt('Choose a different clip position.','请改变夹子位置。');
   else if(wire.sample)prompt('Record both readings before opening the switch.','先记录两表读数，再断开开关。');
   else prompt('The voltmeter spans the wire and its contacts.','电压表跨接在导线和夹子两端。');
   return
  }
  for(const id of ['quick','manual']){
   $(id).disabled=busy;
   $(id).setAttribute('aria-pressed',(id==='manual')===pend.manual)
  }
  $('modeHelp').innerHTML=pair(pend.manual?
   ['Start at release. Stop on the 10th return to the rightmost point.','从右端释放时开始，第 10 次回到最右端时停止。']:
   ['Simulated reaction error up to ±0.20 s. You can skip the animation.','模拟反应误差最大为 ±0.20 s，可跳过动画。']);
  $('take').disabled=sameLength();
  const action=busy?(pend.manual?['Stop watch','停止计时']:['Skip animation','跳过动画']):
   ready()?['Retime this length','重测此摆长']:pend.times.length?['Repeat 10 swings','再测 10 个周期']:['Time 10 swings','计时 10 个周期'];
  $('take').innerHTML=pair(action);
  if(busy)prompt('Timing in progress…','正在计时…');
  else if(sameLength())prompt('Recorded. Change L for the next row or undo to repeat.','已记录。请改变摆长，或撤销后重测。');
  else if(ready())prompt('Record the pair before changing L.','请先记录两次计时，再改变摆长。');
  else if(pend.times.length)prompt('Keep L fixed and repeat.','保持摆长不变，再测一次。');
  else prompt('Measure L from the pivot to the centre of the bob.','摆长从悬点量到摆球中心。')
 }
 function clearReading(){
  stop();clearEntry();
  if(q)wire.sample=null;
  else pend.times=[];
  apparatus();controls()
 }
 function finish(t){
  stop();
  const expected=10*M.period(length());
  if(pend.manual&&Math.abs(t-expected)>.45*M.period(length())){
   apparatus();controls();
   prompt('Check the count. Time 10 full oscillations and try again.','请核对摆动次数，重新计时 10 个完整周期。');return
  }
  pend.times.push(+t.toFixed(2));apparatus();controls()
 }
 function frame(){
  const sec=(performance.now()-startTime)/1000*(pend.manual?1:8);
  if(!pend.manual&&sec>=target){finish(target);return}
  if(pend.manual&&sec>30){finish(sec);return}
  scene.tick(length(),sec);
  animation=requestAnimationFrame(frame)
 }
 $('take').onclick=()=>{
  if(q){
   if(wire.sample)clearEntry();
   wire.sample=wire.sample?null:M.wire(length());
   apparatus();controls();return
  }
  if(animation){finish(pend.manual?(performance.now()-startTime)/1000:target);return}
  if(ready())clearReading();
  startTime=performance.now();
  target=M.timeTen(length());
  if(!pend.manual&&quietMotion.matches){finish(target);return}
  animation=requestAnimationFrame(frame);controls()
 };
 for(const id of ['quick','manual'])$(id).onclick=()=>{
  if(pend.manual===(id==='manual'))return;
  pend.manual=id==='manual';clearReading()
 };
 $('length').oninput=()=>{state.cm=+$('length').value;clearReading()};
 $('diagram').onclick=e=>{
  if(!q)return;
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform($('diagram').getScreenCTM().inverse());
  if(y<90&&x>155&&x<235){$('take').click();return}
  if(!wire.sample&&y>=118&&y<=235){
   wire.cm=Math.max(20,Math.min(90,5*Math.round((x-70)/26)));
   clearReading()
  }
 };
 $('reset').onclick=()=>{state.cm=q?25:60;clearReading()};
 function sheet(){
  const headings=q?['L / m','V / V','I / A']:['L / m','t₁ / s','t₂ / s','Mean t / s','Δt / s','T / s','T² / s²'];
  const values=rows().map(r=>q?[r.L.toFixed(2),r.v.toFixed(2),r.i.toFixed(3)]:
   [r.L.toFixed(2),r.t1.toFixed(2),r.t2.toFixed(2),((r.t1+r.t2)/2).toFixed(3),r.halfRange.toFixed(3),r.T.toPrecision(4),r.square.toPrecision(4)]);
  return [headings,...values]
 }
 function notebook(){
  const [head,...values]=sheet();
  table($('data'),head,values);
  $('undo').disabled=$('csv').disabled=!values.length;
  $('resultsHelp').innerHTML=pair(q?
   ['Use the displayed readings, including the meter resolution. Calculate k below.','按电表显示的精度记录，再用表中读数计算 k。']:
   ['T = (t₁ + t₂) / 20. Here Δt is half the range of the times for ten oscillations.','T 为两次计时的平均值除以 10。Δt 为两次总时间的半极差，仅反映重复读数的离散。']);
  if(q)wireReference();else graph()
 }
 function updateRecord(){
  $(q?'wireMsg':'graphMsg').textContent='';
  $(q?'solution':'reference').open=false;
  if(q){
   wire.choice=null;
   for(const id of ['yes','no'])$(id).setAttribute('aria-pressed',false);
   for(const id of fields[1].slice(0,4))$(id).value=''
  }
  clearReading();notebook()
 }
 $('record').onclick=()=>{
  if($('record').disabled)return;
  const sample=q?wire.sample:M.timing(length(),...pend.times);
  if(!verifyEntry(sample))return;
  rows().push(sample);
  updateRecord()
 };
 $('undo').onclick=()=>{rows().pop();updateRecord()};
 const file=()=>q?'9702-q2-resistance':'9702-q1-pendulum';
 $('csv').onclick=()=>csv(file(),sheet());

 const mySlope=()=>(value('high')-value('low'))/.80;
 function graph(){
  const a=value('low'),b=value('high'),fit=M.fit(pend.rows);
  fill($('low'));fill($('high'));
  $('ay').textContent=a.toFixed(2);$('by').textContent=b.toFixed(2);
  $('graph').innerHTML=scene.graph(pend.rows,a,b,$('reference').open?fit:null);
  $('fit').innerHTML=fit&&fit.m>0?
   pair(['Dashed line for your readings','虚线为当前数据的拟合结果'])+
    `<br>m = ${fit.m.toPrecision(4)} s² m⁻¹<br>c = ${fit.c.toFixed(3)} s²<br>g = ${G(fit.m).toPrecision(3)} m s⁻²`:
   pair(['Take readings over a range of lengths to obtain a positive gradient.','请扩大摆长范围，检查能否得到正斜率。'])
 }
 $('reference').ontoggle=graph;
 $('low').oninput=$('high').oninput=()=>{$('graphMsg').textContent='';graph()};
 const near=(a,b,tol)=>Number.isFinite(a)&&Math.abs(a-b)<=tol;
 $('checkGraph').onclick=()=>{
  const m=mySlope(),c=value('low')-.2*m;
  const spread=pend.rows.map(r=>r.L);
  const fit=M.fit(pend.rows);
  const residual=x=>Math.abs((fit.m-m)*x+fit.c-c);
  const response=pend.rows.length<6?['Collect six distinct lengths before checking the line.','请先记录 6 组不同摆长的数据。']:
   Math.round(100*(Math.max(...spread)-Math.min(...spread)))<50?['Try a wider length range, at least 0.50 m for this exercise.','本练习请把最长与最短摆长之差扩大到至少 0.50 m。']:
   m<=0||Math.max(residual(.2),residual(1))>.15?['Adjust A and B to follow the overall trend of your crosses.','请调整 A、B，让直线更贴近所有数据点的整体趋势。']:
   !near(value('slope'),m,.02*m)?['Use (yB − yA) / (1.00 − 0.20) for your line.','请用自己直线的两端读数计算斜率 (yB − yA) / 0.80。']:
   !near(value('gravity'),G(m),.02*G(m))?['The gradient agrees. Use g = 4π² / gradient.','斜率正确。请用 4π² 除以斜率求 g。']:
   ['Both values agree with your line within 2%. Explain one source of scatter.','两项计算与所画直线相符，偏差在 2% 内。请解释一个数据离散的原因。'];
  $('graphMsg').innerHTML=pair(response)
 };
 function wireReference(){
  if(wire.rows.length!==2){
   $('wireValues').innerHTML=pair(['Take readings at two different lengths first.','请先记录两个不同长度的读数。']);return
  }
  const r=M.compare(...wire.rows);
  $('wireValues').innerHTML=`k₁ = ${r.k1.toPrecision(4)} Ω m⁻¹ · k₂ = ${r.k2.toPrecision(4)} Ω m⁻¹<br>
   100 × ΔI / I₁ = ${r.uncertainty.toFixed(2)}%<br>100 × |k₁ − k₂| / k̄ = ${r.diff.toFixed(2)}% ${r.supports?'≤':'>'} 5%<br>`+
   pair(r.supports?['Supported within this tolerance.','在给定容差内支持。']:['Not supported within this tolerance.','在给定容差内不支持。'])
 }
 for(const id of ['yes','no'])$(id).onclick=()=>{
  wire.choice=id==='yes';
  $('yes').setAttribute('aria-pressed',wire.choice);$('no').setAttribute('aria-pressed',!wire.choice);
  $('wireMsg').textContent=''
 };
 $('checkWire').onclick=()=>{
  const say=(en,zh)=>$('wireMsg').innerHTML=pair([en,zh]);
  if(wire.rows.length<2)return say('Record two different lengths first.','请先记录两个不同长度的读数。');
  const r=M.compare(...wire.rows);
  if(!near(value('k1'),r.k1,.01*r.k1)||!near(value('k2'),r.k2,.01*r.k2))
   return say('Recheck both k values using L in metres and I in amperes.','请核对两个 k 值，摆放夹子的位置用米，电流用安培。');
  if(!near(value('uncertainty'),r.uncertainty,.03))
   return say('For the first row, divide 0.001 A by I₁ and multiply by 100.','用 0.001 A 除以第一行电流，再乘以 100。');
  if(!near(value('difference'),r.diff,.2))
   return say('Use the unrounded values of k. Divide the absolute difference by their mean and multiply by 100.','保留 k 的未舍入值，用绝对差除以平均值，再乘以 100。');
  if(wire.choice!==r.supports)return say('Compare the unrounded percentage difference with 5%, then select a conclusion.','将未舍入的百分差与 5% 比较，再选择结论。');
  if(Math.round(100*Math.abs(wire.rows[0].L-wire.rows[1].L))<30)
   return say('The calculation is consistent. Try two positions further apart to strengthen the test.','计算和判断一致。建议再试两个相距更远的位置。');
  say('Calculation and conclusion agree. Explain how the clip contacts could affect the result.','计算与判断一致。请解释夹子的接触情况怎样影响结果。')
 };
 document.querySelectorAll('.analysis input[type="number"]').forEach(el=>el.oninput=()=>{
  $(q?'wireMsg':'graphMsg').textContent=''
 });
 $('save').onclick=()=>{
  const lines=['Chris’s Utopia · 9702 Paper 3 · Original simulation',titles[q].join(' / '),'',
   ...sheet().map(row=>row.join('\t')),''];
  if(!q)lines.push('A (0.20, '+value('low')+')    B (1.00, '+value('high')+')');
  for(const id of fields[q])lines.push($(id).labels[0].innerText.trim()+'   '+($(id).value||'—'));
  if(q)lines.push('R = kL (5% tolerance)   '+verdict());
  download(file()+'.txt',lines.join('\r\n'),'text/plain')
 };
 function open(){
  stop();
  q=location.hash==='#resistance'?1:0;
  state=q?wire:pend;
  document.title='P3 Q'+(q+1)+' · '+titles[q].join(' · ')+' · Chris’s Utopia';
  document.querySelectorAll('.stations a').forEach((a,i)=>{
   if(i===q)a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current')
  });
  $('next').href=q?'#pendulum':'#resistance';
  $('next').innerHTML='Q'+(2-q)+' · '+pair(titles[1-q])+' →';
  $('timing').hidden=$('graphWork').hidden=!!q;
  $('wireWork').hidden=!q;
  $('sceneTitle').innerHTML=pair(titles[q]);$('task').innerHTML=pair(tasks[q]);
  Object.assign($('length'),{min:20,max:q?90:100,step:q?5:1});
  syncEntry();apparatus();controls();notebook()
 }
 addEventListener('hashchange',()=>{open();scrollTo({top:0,behavior:'instant'})});
 open()
})();
