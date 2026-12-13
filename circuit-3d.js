
// Shared transport controls. The RC lesson delegates timing to its graph.
// The two-capacitor model uses a single external resistor before the split.
function mountCircuitFlow(host,link={}){
 const single=host==='rc',network=host==='networks',free=host==='flow';
 let kind=network?'series':'single',charging=!single,u=0,active=false,mode=0;
 let raf,prev,snapshot,explanation='';
 const buttons=(items)=>items.map(([a,b])=>`<button type="button">${pair(a,b)}</button>`).join('');
 const topologies=[['Single','单个'],['Series','串联'],['Parallel','并联']];
 const box=document.createElement('section');
 box.className='transport';
 box.innerHTML=`<div class="transport-head">
 <div class="flow-switch" id="particles">${buttons([['Electrons','电子流'],['Current','电流'],['Charge','电荷']])}</div>
 <div class="camera"><button data-camera="out" aria-label="Zoom out">−</button><button data-camera="in" aria-label="Zoom in">+</button><button data-camera="top">${pair('Top','俯视')}</button><button data-camera="home">↺ 3D</button></div></div>
 <div class="transport-grid"><div class="flow-player">
 <div class="flow-viewport"><canvas id="flowCanvas" tabindex="0" aria-label="3D circuit. Drag or use arrow keys to rotate the camera."></canvas>
 <div class="flow-overlay"><span id="carrier"></span><span>${pair('Drag to rotate','拖动旋转')}</span></div></div>
 <div class="flow-time">
 <button class="pill primary" id="flowRun"></button>
 <button id="flowReplay" title="Replay · 从头播放" aria-label="Replay">↺</button>
 <label><span><output id="flowTime"></output><span id="flowTau"></span></span><input type="range" id="flowSeek" min="0" max="5" step=".001" aria-label="Time in RC constants"></label>
 </div><div class="flow-jumps"><button data-jump="0">0</button><button data-jump=".69314718056">t½</button><button data-jump="1">1τ</button><button data-jump="3">3τ</button><button data-jump="5">5τ</button><button id="speed"></button></div>
 </div>
 <div class="flow-console">
 ${single?'':`<div id="topology" class="flow-switch">${buttons(network?topologies.slice(1):topologies)}</div>`}
 <div class="flow-switch" id="flowPhase">${buttons([['Charge','充电'],['Discharge','放电']])}</div>
 <div id="flowReadings"></div>
 <div id="flowNote"></div>
 <details class="flow-settings" ${free?'open':''}><summary>${pair('Adjust circuit','调整电路')}</summary>
 <div class="flow-inputs"></div></details>
 </div></div>
 <div class="flow-foot">${bi('Symbols show direction only. No electrons cross the gap. R is shared. Each run starts empty for charging or full for discharge.','符号示意方向，电子不穿越板间绝缘层。电阻 R 位于公共回路。充电从空电容开始，放电从充满的状态开始。切换充放电会开始一次新实验。')}</div>`;
 $('experiment').prepend(box);
 const find=id=>box.querySelector('#'+id);
 const scene=circuit3D.renderer(find('flowCanvas'));
 const fields=single?[['res','R','kΩ',1,40,10],['micro','C','μF',10,500,100,10],['emf','U','V',1,12,6]]:
   [['sharedR','R','kΩ',10,200,100,10],['c1','C₁','μF',1,12,3],['c2','C₂','μF',1,12,6],['supply','U','V',1,18,9]];
 const inputs=box.querySelector('.flow-inputs');
 inputs.innerHTML=fields.map(([id,name,unit,min,max,initial,step=1])=>slider('flow_'+id,name,'',unit,min,max,$(id)?.value||initial,step)).join('');
 let slow=true;
 const runText=()=>active?pair('Pause','暂停'):u>=5?pair('Replay','重播'):pair('Play','播放');
 let lastButton='';
 const selected=(group,n)=>[...find(group).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 function message(s){
   const key=[mode,s.kind,s.charging].join('/');
   if(key===explanation)return;
   explanation=key;
   const messages=[
     s.charging?['At the source, electrons enter the + terminal and leave the − terminal.','电源正极从相连的铜色极板吸走电子，负极向蓝色极板补充电子。']:
       ['Electrons return from the negative plate through R to the positive plate. The source is disconnected.','电源已断开，电子从负极板经外电阻回到正极板。'],
     s.charging?['Current flows out of the + terminal towards the copper plate, opposite to electron drift.','箭头表示传统电流，从电源正极流向铜色极板，与电子定向移动相反。']:
       ['Current leaves the positive plate through R. It decreases as the voltage falls.','电流从正极板经电阻流向负极板，随电压下降而减小。'],
     ['Moving + symbols represent equivalent positive charge. Fixed signs show the net charge on each plate.','移动的 + 表示等效正电荷，极板上的 + 和 − 表示净电荷。金属中的正离子没有沿导线移动。']
   ];
   const fact=s.kind==='series'?
     (s.charging?['Electrons move from the copper plate of C₂ to the blue plate of C₁. The middle conductor stays neutral.','中间导体内，电子由 C₂ 铜色板流向 C₁ 蓝色板。中间导体总电荷仍为零。']:
       ['Electrons in the middle conductor now move from C₁ to C₂. Both capacitors lose equal amounts of charge.','中间导体内电子从 C₁ 蓝色板流回 C₂ 铜色板，两只电容器减少的电荷量相等。']):
     s.kind==='parallel'?['Both branches have the same voltage. Their currents are in the ratio C₁ ∶ C₂.','两支路电压相同，支路电流之比等于 C₁ ∶ C₂。']:
     ['No electrons cross the insulating gap.','电子不穿过极板间的绝缘层。'];
   find('flowNote').innerHTML=bi(messages[mode][0]+' '+fact[0],messages[mode][1]+fact[1]);
   find('carrier').innerHTML=[pair('−  Electron drift','电子定向移动'),pair('→  Conventional current','传统电流'),pair('+  Positive charge model','等效正电荷')][mode];
   box.dataset.view=mode;
   selected('particles',mode);selected('flowPhase',s.charging?0:1);
   if(!single)selected('topology',['single','series','parallel'].indexOf(s.kind)-(network?1:0));
   if(free){
     find('flow_c2').parentElement.hidden=s.kind==='single';
     find('flow_c1').previousElementSibling.firstElementChild.textContent=s.kind==='single'?'C':'C₁';
   }
   find('flowReadings').innerHTML=`<div class="amp"><span>${pair('Circuit current','总电流')}</span><strong id="totalAmps"></strong></div>
   ${s.parts.map((part,j)=>`<div class="branch"><div><b id="part${j}"></b><span id="amp${j}"></span></div>
   <div class="qBar"><i></i></div><div><span id="q${j}"></span><span id="v${j}"></span></div></div>`).join('')}
   <div id="flowLaw">${s.kind==='series'?'I₁ = I₂　·　Q₁ = Q₂':s.kind==='parallel'?'I = I₁ + I₂　·　V₁ = V₂':'Q = CV　·　|I| = |dQ/dt|'}</div>`;
 }
 const number=n=>fmt(n);
 const amps=n=>n>0&&n<.1?number(n*1000)+' μA':number(n)+' mA';
 function display(s,playing){
   snapshot=s;active=playing;u=s.u;charging=s.charging;kind=s.kind;
   message(s);scene.update(s,mode);
   find('flowTime').textContent='t = '+number(s.t)+' s';
   find('flowTau').textContent=`${s.u.toFixed(2)}τ  ·  τ = ${number(s.T)} s`;
   find('flowSeek').value=s.u;
   find('totalAmps').textContent=amps(s.I);
   s.parts.forEach(({c,q,i,v,share},j)=>{
     find('part'+j).textContent=`${s.parts.length===1?'C':j?'C₂':'C₁'} · ${c} μF`;
     find('amp'+j).textContent=amps(i);
     find('q'+j).textContent='|Q| '+number(q)+' μC';
     find('v'+j).textContent=number(v)+' V';
     box.querySelectorAll('.qBar i')[j].style.transform=`scaleX(${s.level*share/Math.max(...s.parts.map(p=>p.share))})`;
   });
   if(lastButton!==runText()){lastButton=runText();find('flowRun').innerHTML=lastButton}
   if(single)slow=$('pace').checked;
   find('speed').textContent=slow?'5τ / 10 s':'1×';
   find('speed').title=slow?'Switch to real time · 切换到实时':'Show 5τ in 10 seconds · 10 秒演示 5τ';
   box.querySelectorAll('[data-jump]').forEach(b=>b.setAttribute('aria-pressed',Math.abs(u-Number(b.dataset.jump))<.0001));
 }
 function parameters(){
   for(const [id] of fields)if($(id))find('flow_'+id).value=$(id).value;
   sync();
 }
 function refresh(){
   parameters();
   if(!single)display(circuit3D.state(kind,charging,u,value('flow_supply'),value('flow_sharedR'),value('flow_c1'),value('flow_c2')),active);
 }
 function run(on){
   if(single){link.play(on);return}
   active=on;cancelAnimationFrame(raf);prev=performance.now();
   if(on&&u>=5)u=0;
   refresh();if(on)raf=requestAnimationFrame(tick);
 }
 function tick(now){
   u=Math.min(5,u+Math.min(100,now-prev)/(1000*(slow?2:snapshot.T)));
   prev=now;if(u>=5)active=false;
   refresh();if(active)raf=requestAnimationFrame(tick);
 }
 function seek(t){
   if(single)link.seek(t);else{u=t;run(false)}
 }
 function restart(){seek(0);run(true)}
 function startTrial(){seek(0);if(!quietMotion.matches)run(true)}
 function topology(name,animate=true){
   kind=name;
   if(animate)startTrial();else refresh();
 }
 for(const [id] of fields)find('flow_'+id).oninput=()=>{
   if($(id)){$(id).value=find('flow_'+id).value;$(id).dispatchEvent(new Event('input'))}
   else refresh();
 };
 box.querySelectorAll('[data-camera]').forEach(btn=>btn.onclick=()=>scene.camera(btn.dataset.camera));
 box.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>seek(+btn.dataset.jump));
 [...find('particles').children].forEach((btn,i)=>btn.onclick=()=>{mode=i;display(snapshot,active)});
 [...find('flowPhase').children].forEach((btn,i)=>btn.onclick=()=>{
   if(single)link.phase(!i);else charging=!i;
   startTrial();
 });
 if(!single)[...find('topology').children].forEach((btn,i)=>btn.onclick=()=>{
   if(network)$('mode').children[i].click();
   else topology(['single','series','parallel'][i]);
 });
 find('flowReplay').onclick=restart;
 find('flowRun').onclick=()=>{if(u>=5)restart();else run(!active)};
 find('flowSeek').oninput=()=>seek(+find('flowSeek').value);
 find('speed').onclick=()=>{slow=!slow;if(single)$('pace').checked=slow;display(snapshot,active)};
 refresh();
 if(free&&!quietMotion.matches)run(true);
 return {
   refresh,topology,
   update(s,playing){parameters();display(s,playing)},
   dispose(){cancelAnimationFrame(raf);scene.dispose()}
 };
}
