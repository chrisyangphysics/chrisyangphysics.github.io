(() => {
'use strict';
const $=id=>document.getElementById(id);
const root=document.documentElement;
const zh=()=>!root.classList.contains('no-zh');
const pair=(en,cn)=>en+' <span class="zh" lang="zh">'+cn+'</span>';
const fmt=n=>n===0?'0':n<.001?n.toExponential(2):String(+n.toPrecision(4));
const unit='W m⁻²';
const {setup,measure}=WaveModel;
const modes=['area','amplitude','distance','polarisation'];
const settings=Object.fromEntries(modes.map(key=>[key,setup(key)]));
const names={
 area:['Uniform beam','均匀光束'],amplitude:['Progressive wave','行波'],
 distance:['Point source','点光源'],polarisation:['Plane-polarised light','平面偏振光']
};
const tips={
 area:['The grid is perpendicular to the beam.','网格面与光束传播方向垂直。'],
 amplitude:['Dashed lines mark the reference amplitude A₀.','虚线表示参考振幅 A₀。'],
 distance:['Drag the probe along the radius.','沿半径拖动探头。'],
 polarisation:['Drag a filter to rotate its axis.','拖动偏振片旋转透振轴。']
};
const fields={
 power:['Power','光功率',1,100,1,' W'],area:['Beam area','截面积',.25,4,.05,' m²'],
 distance:['Distance','距离',1,5,.05,' m'],amplitude:['Amplitude','振幅',0,3,.05,' A₀'],
 incident:['Input intensity','入射光强',1,100,1,' '+unit],source:['Input direction','入射偏振方向',0,180,1,'°'],
 ...Object.fromEntries([0,1,2].map(i=>['axis'+i,['P'+(i+1)+' axis','透振轴',0,180,1,'°']]))
};
let beamMode='area',mode='area',s,geometry;
let records=[],undo=null;
const isPolar=()=>mode==='polarisation';
const current=()=>settings[mode];
const canvas=$('scene'),ctx=canvas.getContext('2d');
let time=.4,prev=0,playing=!quietMotion.matches,visible=true,frame=0;
let width=0,height=0;
function paint(){
 if(!s||width===0||height===0)return;
 ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
 ctx.clearRect(0,0,width,height);
 ctx.save();
 geometry=(isPolar()?drawPolar:drawBeam)(ctx,width,height,s,time,zh());
 ctx.restore();
}
function sizeScene(){
 width=canvas.clientWidth;height=canvas.clientHeight;
 const scale=Math.min(2,devicePixelRatio||1);
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
 paint();
}
function tick(now){
 if(now-prev>=1000/40){
  if(prev)time+=Math.min(.075,(now-prev)/1000);
  prev=now;paint();
 }
 frame=requestAnimationFrame(tick);
}
function playback(){
 const on=playing&&!document.hidden&&visible;
 cancelAnimationFrame(frame);prev=0;
 if(on)frame=requestAnimationFrame(tick);
 const [en,cn,d]=playing?['Pause','暂停','M8 6v12m8-12v12']:['Play','播放','M6 4l13 8-13 8Z'];
 $('play').innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'" style="stroke-width:3"/></svg>'+en;
 $('play').setAttribute('aria-label',en+(zh()?' · '+cn:''));
 $('play').title=en+(zh()?' · '+cn:'');
}
$('play').onclick=()=>{playing=!playing;playback()};
document.addEventListener('visibilitychange',playback);
quietMotion.addEventListener('change',e=>{playing=!e.matches;playback()});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()}).observe(canvas);
new ResizeObserver(sizeScene).observe(canvas);
function pref(key,value){try{localStorage.setItem('caie.9702.22.'+key,value)}catch{}}
function sync(){
 $('lang').setAttribute('aria-checked',String(zh()));
 $('theme').innerHTML=themeIcon();
 $('theme').setAttribute('aria-label',root.classList.contains('dark')?'Light mode':'Dark mode');
}
$('theme').onclick=()=>{
 pref('theme',root.classList.toggle('dark')?'dark':'light');
 sync();
};
$('lang').onclick=()=>{
 pref('zh',root.classList.toggle('no-zh')?'0':'1');
 sync();playback();paint();plot();
};
function fieldValue(key){
 if(key==='incident')return s.intensity;
 if(key.startsWith('axis'))return s.filters[+key.slice(-1)];
 return s[key];
}
function change(key,value){
 if(key==='incident')current().intensity=value;
 else if(key.startsWith('axis'))current().filters[+key.slice(-1)]=value;
 else current()[key]=value;
 update();
}
function field(key){
 const [en,cn,min,max,step,suffix]=fields[key];
 return '<div class="field"><div class="inline"><label for="'+key+'">'+pair(en,cn)+'</label><output id="'+key+'Val" for="'+key+'"></output></div>'+
  '<input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'">'+
  '<div class="ends inline"><span>'+min+suffix+'</span><span>'+max+suffix+'</span></div></div>';
}
$('controls').addEventListener('input',e=>change(e.target.id,+e.target.value));
function build(){
 const pol=isPolar();
 $('bench').classList.toggle('polar',pol);
 $('experiments').querySelectorAll('a').forEach(a=>{
  if(a.hash===(pol?'#polarisation':'#intensity'))a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 $('adjust').innerHTML=pol?pair('Polarisers','偏振片'):pair('Intensity','波的强度');
 $('unit').textContent=mode==='distance'?'EXT.' : pol?'AS 7.5':'AS 7.1';
 $('modes').hidden=pol;$('counts').hidden=!pol;
 for(const btn of $('modes').children)btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode));
 for(const btn of $('counts').children)btn.setAttribute('aria-pressed',String(pol&&+btn.dataset.count===current().filters.length));
 $('sceneTitle').innerHTML=pair(...names[mode]);
 $('sceneDesc').innerHTML=pair(...tips[mode]);
 canvas.classList.toggle('interactive',pol||mode==='distance');
 const keys=pol?['incident','source',...current().filters.map((_,i)=>'axis'+i)]:mode==='amplitude'?['amplitude']:['power',mode];
 $('controls').innerHTML=keys.map(field).join('');
 WavePlot.select($('plotSelect'),current());
 investigation();
 update();
}
function switchPage(){
 mode=location.hash==='#polarisation'?'polarisation':beamMode;
 document.title=(isPolar()?'Polarisation':'Wave intensity')+' · Physics labs · Chris’s Utopia';
 build();
}
addEventListener('hashchange',switchPage);
document.querySelector('.skip-link').onclick=e=>{
 e.preventDefault();$('bench').focus();$('bench').scrollIntoView();
};
$('modes').onclick=e=>{
 const b=e.target.closest('button');if(!b||mode===b.dataset.mode)return;
 beamMode=mode=b.dataset.mode;build();
};
const defaults=[null,[45],[0,90],[0,45,90]];
$('counts').onclick=e=>{
 const n=+e.target.closest('button')?.dataset.count;if(!n||n===s.filters.length)return;
 const f=s.filters;
 current().filters=n===3&&f.length===2?[f[0],45,f[1]]:
  n===2&&f.length===3?[f[0],f[2]]:defaults[n].slice();
 build();
};
$('reset').onclick=()=>{
 settings[mode]=setup(mode);
 if(isPolar())current().filters=defaults[s.filters.length].slice();
 time=.4;build();
};
function meter(en,cn,val,u){
 return '<span>'+pair(en,cn)+'</span><div>'+fmt(val)+' <small>'+u+'</small></div>';
}
function readout(){
 const pol=isPolar(),n=pol?s.filters.length:0;
 $('meterLabel').innerHTML=pol?pair('Output','出射光强'):pair('Intensity','波强');
 $('reading').dataset.value=s.reading;
 $('reading').textContent=fmt(s.reading);
 if(pol){
  $('meter2').innerHTML=meter('Transmitted','透射率',100*s.reading/s.intensity,'%');
  const blocked=s.levels[n-1]===0;
  $('meter3').innerHTML=blocked?'<span>'+pair('Last θ','末片夹角')+'</span><div>—</div>':meter('Last θ','末片夹角',s.angles[n-1],'°');
  const cosOption=$('plotSelect').querySelector('[value="cosSq"]');
  cosOption.disabled=blocked;
  if(blocked)$('plotSelect').value='axis';
  $('law').innerHTML='<b>I = Iᵢₙ cos² θ</b>'+s.angles.map((d,i)=>
   '<div class="step"><span>P'+(i+1)+' · '+(s.levels[i]===0?pair('No input','无入射光'):fmt(s.levels[i])+' × cos² '+d+'°')+'</span><strong>= '+fmt(s.levels[i+1])+' '+unit+'</strong></div>').join('');
 }else if(mode==='area'){
  $('meter2').innerHTML=meter('Power','光功率',s.power,'W');
  $('meter3').innerHTML=meter('Area','截面积',s.area,'m²');
  $('law').innerHTML='<b>I = P / S</b><p>'+pair('Power per unit area is '+fmt(s.reading)+' W m⁻².','单位面积接收的功率为 '+fmt(s.reading)+' W m⁻²。')+'</p>';
 }else if(mode==='amplitude'){
  $('meter2').innerHTML=meter('Amplitude','振幅',s.amplitude,'A₀');
  $('meter3').innerHTML=meter('I / I₀','强度比',s.amplitude**2,'');
  $('law').innerHTML='<b>I / I₀ = (A / A₀)²</b><p>'+pair('The medium and frequency stay fixed. Here I₀ = 10 W m⁻².','固定介质和频率。参考波的强度为 10 W m⁻²。')+'</p>';
 }else{
  $('meter2').innerHTML=meter('Radius','半径',s.distance,'m');
  $('meter3').innerHTML=meter('Sphere area','球面积',s.area,'m²');
  $('law').innerHTML='<b>I = P / (4πr²)</b><p>'+pair('The source radiates equally in all directions. There is no absorption.','点光源向各方向均匀辐射，忽略吸收。')+'</p>';
 }
 canvas.setAttribute('aria-label',names[mode][0]+' · '+conditions(s)+' · I = '+fmt(s.reading)+' '+unit);
}
function update(){
 s=measure(current());
 for(const slider of $('controls').querySelectorAll('input')){
  const k=slider.id,value=fieldValue(k);
  slider.value=value;
  slider.style.setProperty('--fill',(value-slider.min)/(slider.max-slider.min)*100+'%');
  const text=fmt(value)+fields[k][5];
  $(k+'Val').textContent=text;
  slider.setAttribute('aria-valuetext',text);
 }
 readout();plot();principle();compare();paint();
}
function plot(){
 if(s)WavePlot.draw($('plot'),s,$('plotSelect').value,records,fmt);
}
$('plotSelect').onchange=plot;
new ResizeObserver(plot).observe($('plot'));
let drag=null;
function move(e){
 if(!drag||e.pointerId!==drag.id)return;
 const r=canvas.getBoundingClientRect();
 const x=e.clientX-r.left,y=e.clientY-r.top;
 if(drag.mode!==mode||!geometry)return;
 if(mode==='distance'){
  const v=Math.max(0,Math.min(1,(x-geometry.x0)/(geometry.x1-geometry.x0)));
  change('distance',(20+Math.round(80*v))/20);
 }else{
  const f=geometry[drag.i];if(!f)return;
  const u=(x-f.x)/f.rx,v=(f.skew*(x-f.x)-y+f.y)/f.ry;
  if(Math.hypot(u,v)<.17)return;
  change('axis'+drag.i,Math.round((Math.atan2(u,v)*180/Math.PI+180)%180));
 }
}
canvas.addEventListener('pointerdown',e=>{
 if(!geometry||!e.isPrimary||e.button!==0)return;
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(isPolar()){
  const i=geometry.findIndex(f=>((x-f.x)/f.rx)**2+((y-f.y-f.skew*(x-f.x))/f.ry)**2<=1.35);
  if(i<0)return;
  drag={id:e.pointerId,mode,i};
 }else if(mode==='distance'&&Math.abs(y-geometry.y)<55&&x>=geometry.x0-25){
  drag={id:e.pointerId,mode};
 }else return;
 canvas.setPointerCapture(e.pointerId);move(e);
});
canvas.addEventListener('pointermove',move);
canvas.addEventListener('lostpointercapture',()=>{drag=null});

// Two controlled setups per investigation. Each one updates the apparatus and its graph.
const trials={
 area:{
  question:['Same power, twice the area. What changes?','功率不变，截面积加倍，光强怎么变？'],
  labels:['2 m²','4 m²'],setups:[{area:2},{area:4}],
  finding:['At 40 W, spreading the beam over twice the area halves the intensity from 20 to 10 W m⁻².','保持 40 W，光束截面积加倍，光强从 20 降至 10 W m⁻²。']
 },
 amplitude:{
  question:['What if the amplitude doubles?','振幅加倍，强度也加倍吗？'],
  labels:['A₀','2 A₀'],setups:[{amplitude:1},{amplitude:2}],
  finding:['The intensity rises from 10 to 40 W m⁻². Switch the graph to (A / A₀)² to see a straight line through the origin.','强度从 10 增至 40 W m⁻²。把横轴切换到振幅比的平方，图像就变成过原点的直线。']
 },
 distance:{
  question:['Twice as far from the same point source?','离同一点光源的距离加倍，会怎样？'],
  labels:['1 m','2 m'],setups:[{distance:1},{distance:2}],
  finding:['Four times the spherical area shares the same 40 W. Each square metre now receives a quarter of the original power.','球面积变为原来的 4 倍，而总功率仍为 40 W，单位面积接收的功率降为原来的四分之一。']
 },
 polarisation:{
  question:['Can an extra filter let light through?','加一片偏振片，反而有光通过？'],
  labels:['0° → 90°','0° → 45° → 90°'],setups:[{filters:[0,90]},{filters:[0,45,90]}],
  finding:['Start with vertically polarised light. Crossed axes block it. Insert a 45° filter between them and the last two filters each pass half of what reaches them.','竖直偏振光遇到正交的两片时完全消光。中间插入 45° 偏振片后，后两片各透过到达该片光强的一半。']
 }
};
function investigation(){
 const trial=trials[mode];
 $('question').innerHTML=pair(...trial.question);
 $('compare').innerHTML=trial.labels.map((v,i)=>'<button data-case="'+i+'">'+v+'</button>').join('');
 $('finding').innerHTML=pair(...trial.finding);
}
function example(i){return {...setup(mode),...trials[mode].setups[i]}}
function compare(){
 for(const btn of $('compare').children){
  const match=JSON.stringify(current())===JSON.stringify(example(+btn.dataset.case));
  btn.setAttribute('aria-pressed',String(match));
 }
}
$('compare').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 settings[mode]=example(+b.dataset.case);
 if(isPolar())current().filters=current().filters.slice();
 build();
};
function projection(angle,incoming){
 // End-on view, rotate the reference frame to make the incoming E vertical.
 const a=angle*Math.PI/180,u=Math.sin(a),v=Math.cos(a),x=124+76*u*v,y=122-76*v*v;
 const stroke=(x1,y1,x2,y2,color,attrs='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" '+attrs+'/>';
 const line=stroke(124-98*u,122+98*v,124+98*u,122-98*v,'var(--muted)','stroke-dasharray="4 4"');
 const arrow=(x1,y1,x2,y2,color)=>{
  if(Math.hypot(x2-x1,y2-y1)<1)return '';
  const d=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
  return stroke(x1,y1,x2,y2,color,'stroke-width="3"')+'<path d="M0 0-9 4V-4Z" fill="'+color+'" transform="translate('+x2+' '+y2+') rotate('+d+')"/>';
 };
 const theta=incoming?Math.abs(angle)+'°':'—';
 const label=incoming?'Eₒᵤₜ / Eᵢₙ = '+fmt(v<1e-12?0:v):'Eᵢₙ = 0';
 return '<svg viewBox="0 0 260 257" role="img" aria-label="Projection, θ = '+theta+', '+label+'">'+
  '<circle cx="124" cy="122" r="99" fill="var(--surface)" stroke="var(--line)"/>'+(incoming?line:'')+
  (incoming?stroke(124,46,x,y,'var(--muted)','stroke-dasharray="3 4"')+
    arrow(124,122,124,46,'var(--rust)')+arrow(124,122,x,y,'var(--accent)')+
    (angle?'<path d="M124 91A31 31 0 0 '+(angle>0?1:0)+' '+(124+31*u)+' '+(122-31*v)+'" stroke="var(--accent)" stroke-width="1.5" fill="none"/>':''):'')+
  '<circle cx="124" cy="122" r="3.2" fill="currentColor"/>'+
  '<g font-size="14" fill="currentColor" text-anchor="middle"><text x="124" y="15">θ = '+theta+'</text>'+
  '<text x="124" y="244">'+label+'</text></g></svg>';
}
function principle(){
 let title,notes,diagram='';
 if(isPolar()){
  const last=s.filters.length-1;
  title=['Malus’s law','马吕斯定律'];
  notes=[
   ['Light is transverse. Its electric field oscillates perpendicular to its travel. A polariser transmits the component along its axis. A longitudinal wave has no transverse vibration direction to select.','光是横波，电场振动方向垂直于传播方向。偏振片让沿透振轴的电场分量通过。纵波没有可供选择的横向振动方向。'],
   ['<strong>Eₒᵤₜ = Eᵢₙ cos θ</strong> for amplitudes, so <strong>Iₒᵤₜ = Iᵢₙ cos² θ</strong>. In this end view of the final filter, the incoming field is drawn upright and the dashed line is the transmission axis.','振幅投影乘 cos θ，强度则乘 cos² θ。看末片的正视图，将入射电场画成竖直方向，虚线表示透振轴。'],
   ['All dial angles α are clockwise from vertical. Use the smaller angle θ between the incoming polarisation and each axis. After transmission the light is polarised along that axis. Colours label beam sections. The frequency stays the same.','刻度 α 从竖直方向顺时针量起。θ 取到达该片的偏振方向与本片透振轴之间的较小夹角。透过后，偏振方向变为该片的透振轴方向。颜色用来区分各段光路，光的频率不变。']
  ];
  if(!s.levels[last])notes.push(['No light reaches the last filter. Its input direction is undefined.','光在前面已被完全挡住，末片没有入射光，入射偏振方向无定义。']);
  const delta=s.filters[last]-(last?s.filters[last-1]:s.source);
  diagram=projection((delta+270)%180-90,s.levels[last]);
 }else if(mode==='area'){
  title=['Power through a surface','穿过截面的功率'];
  notes=[
   ['<strong>Intensity</strong> is the power transmitted per unit area normal to the direction of propagation. Its unit is W m⁻². A progressive wave transfers energy.','波的强度是垂直于传播方向的单位面积所接收的功率，单位为 W m⁻²。行波传递能量。'],
   ['S is the entire cross-section of this uniform beam. A smaller detector within it collects less power but measures the same intensity. The illuminated path is a schematic.','S 是均匀光束的整个截面积。在同一光束内改用较小的探测器，接收的功率会变小，但测得的强度相同。图中光路和亮度为示意。']
  ];
 }else if(mode==='amplitude'){
  title=['Amplitude and energy','振幅与能量'];
  notes=[
   ['For a sinusoidal progressive wave in the same medium at a fixed frequency, <strong>I ∝ A²</strong>. A is the largest displacement from equilibrium, not the full crest-to-trough distance.','对于同一介质中频率不变的正弦行波，强度与振幅的平方成正比。振幅从平衡位置量到波峰，波峰到波谷的高度差是两倍振幅。'],
   ['To find an amplitude ratio from two intensities, take the square root. <strong>A₂ / A₁ = √(I₂ / I₁)</strong>.','由强度比求振幅比要开平方根。例如强度减至 25%，振幅减至 50%。']
  ];
 }else{
  title=['Extension · Geometric spreading','拓展 · 球面扩散'];
  notes=[
   ['For an isotropic point source without absorption the same power crosses every concentric sphere. Its area is <strong>4πr²</strong>, so <strong>Ir² = P / 4π</strong> stays constant.','理想点光源均匀辐射且无吸收时，穿过每个同心球面的总功率相同。球面积为 4πr²，因此 Ir² 是常量。'],
   ['A perfectly parallel beam with fixed cross-section has no such spreading. The inverse-square law depends on the geometry.','截面积不变的理想平行光束没有这种扩散。使用平方反比关系前，要先判断波面形状。']
  ];
 }
 $('principle').innerHTML='<div><h2>'+pair(...title)+'</h2>'+notes.map(p=>'<p>'+pair(...p)+'</p>').join('')+'</div>'+diagram;
}
function conditions(row){
 switch(row.mode){
  case 'area':return 'P = '+row.power+' W · S = '+row.area+' m²';
  case 'amplitude':return 'A = '+row.amplitude+' A₀ · I₀ = 10 '+unit;
  case 'distance':return 'P = '+row.power+' W · r = '+row.distance+' m';
  default:return 'I₀ = '+row.intensity+' '+unit+' · α₀ = '+row.source+'° · '+row.filters.map((f,i)=>'P'+(i+1)+' = '+f+'°').join(' → ');
 }
}
function notebook(){
 const any=records.length>0;
 $('log').hidden=$('export').disabled=$('clear').disabled=!any;
 $('empty').hidden=any;$('undo').hidden=!undo;
 $('total').textContent=records.length;
 $('notice').textContent=records.length+(zh()?' 条记录':' readings');
 $('log').querySelector('tbody').innerHTML=records.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+pair(...names[r.mode])+'</td><td>'+conditions(r)+'</td><td>'+fmt(r.reading)+'</td><td><button data-row="'+i+'" aria-label="Remove reading '+(i+1)+' · 删除">×</button></td></tr>').join('');
 plot();
}
$('record').onclick=()=>{
 records.push(structuredClone(s));undo=null;notebook();
};
$('clear').onclick=()=>{undo=records;records=[];notebook()};
$('undo').onclick=()=>{records=undo;undo=null;notebook()};
$('log').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 undo=records.slice();records.splice(+b.dataset.row,1);notebook();
};
$('jump').onclick=e=>{e.preventDefault();$('notebook').focus();$('notebook').scrollIntoView()};
$('export').onclick=()=>{
 const lines=[['Mode','P (W)','S (m^2)','A/A0','r (m)','I0 (W/m^2)','Source (deg)','P1 (deg)','P2 (deg)','P3 (deg)','I1 (W/m^2)','I2 (W/m^2)','I3 (W/m^2)','I (W/m^2)']];
 for(const r of records)lines.push([r.mode,r.power,r.area,r.amplitude,r.distance,r.filters?r.intensity:r.mode==='amplitude'?10:'',r.source,r.filters?.[0],r.filters?.[1],r.filters?.[2],r.levels?.[1],r.levels?.[2],r.levels?.[3],r.reading]);
 const csv=lines.map(line=>line.map(x=>typeof x==='number'?Number(x.toPrecision(12)):x).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='wave-lab.csv';a.hidden=true;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
};
sync();switchPage();sizeScene();playback();
})();
