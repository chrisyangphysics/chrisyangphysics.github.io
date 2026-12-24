(()=>{
'use strict';
const $=id=>document.getElementById(id), root=document.documentElement;
const {setup,measure,displacement,tone,refraction}=StudioModel;
const showZh=()=>!root.classList.contains('no-zh');
const pair=(en,cn)=>en+' <span class="zh" lang="zh">'+cn+'</span>';
const plain=(en,cn)=>en+(showZh()?' · '+cn:'');
const fmt=(n,digits=4)=>Math.abs(n)<1e-10?'0':String(Number(n.toPrecision(digits)));
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const range={
 f:['Frequency','频率',.5,2,.05,'Hz'],v:['Wave speed','波速',2,12,.5,'m/s'],
 A:['Amplitude','振幅',.5,3,.1,'cm'],x:['Probe position','探针位置',0,8,.01,'m'],
 n:['Harmonic','谐波次数',1,6,1,''],angle:['Incidence','入射角',0,60,1,'°'],
 n1:['n₁ · Incident side','入射侧折射率',1,2.5,.01,''],n2:['n₂ · Far side','另一侧折射率',1,2.5,.01,''],
 slow:['Speed ratio','波速比 v₂/v₁',.4,1,.05,''],gap:['Gap width','缝宽',2,28,.5,'cm'],
 nm:['Wavelength','波长',400,700,5,'nm'],a:['Slit spacing','缝间距',.2,.8,.05,'mm'],
 D:['Screen distance','屏距',1,2.5,.1,'m'],y:['Screen probe','探针位置',-6,6,.01,'mm'],
 u:['Source speed','声源速度',0,120,1,'m/s']
};
const configs={
 progressive:{
  name:['Progressive','行波'],title:['Progressive waves','行波'],tag:'7.1 / 7.2',draw:drawStrings,
  icon:'M1 12Q4 0 8 12T15 12T23 12M15 20h7l-3-3',inputs:['f','v','A','x'],
  options:['long',[0,'Transverse','横波'],[1,'Longitudinal','纵波']],
  meters:s=>[['Wavelength','波长',s.lambda,'m'],['Period','周期',s.T,'s'],['Speed','波速',s.v,'m/s']],
  desc:['Drag the amber probe to follow one particle.','拖动橙色探针，追踪一个质点。'],
  law:'v = fλ',note:['At fixed speed, double the frequency and watch the wavelength halve.','固定波速，把频率加倍，观察波长减半。'],
  concept:['Following a particle','质点怎样运动？','The pattern travels to the right. Each particle oscillates about its own equilibrium position, across the direction of travel in a transverse wave and along it in a longitudinal wave.','波形向右传播，质点在自己的平衡位置附近振动。横波的振动垂直于传播方向，纵波的振动平行于传播方向。'],
  try:['Space and time','区分两张图','Pause to measure the distance between two crests on the ruler. On the trace, measure the time between peaks at one position. Particle displacements are magnified. x marks the equilibrium position.','暂停后用尺量相邻波峰之间的距离，再从下图读出同一质点两次到达波峰的时间间隔。位移已放大，x 表示平衡位置。'],
  graph:['Probe trace','探针振动'],foot:['Two periods at the selected position. The dot marks the current phase.','显示所选质点两个周期的振动，圆点标出当前相位。'],
  task:['Set v to 6 m/s. Tune f for a 3 m wavelength. What is the period?','把波速设为 6 m/s，调出波长 3 m 的行波。周期是多少？','s',.5,
   s=>s.v===6&&s.f===2,'Use f = v / λ, then T = 1 / f.','先用 f = v / λ 调频，再算 T = 1 / f。']
 },
 standing:{
  name:['Stationary','驻波'],title:['Fixed string','两端固定的弦'],tag:'8.1',draw:drawStrings,
  icon:'M2 6v12m20-12v12M2 12Q7 0 12 12T22 12M2 12Q7 24 12 12T22 12',inputs:['n','v','A','x'],
  options:['parts',[1,'Show both waves','显示分波'],[0,'Resultant only','只看合成波']],
  meters:s=>[['Wavelength','波长',s.lambda,'m'],['Frequency','频率',s.f,'Hz'],['Nodes','波节数',s.n+1,'']],
  desc:['Drag the probe from a node to an antinode.','从波节向波腹拖动探针。'],
  law:'L = nλ / 2',note:['The ends are fixed 8 m apart. Each loop is half a wavelength.','弦长固定为 8 m，每个波腹所在的弦段长半个波长。'],
  concept:['Where do the waves cancel?','哪里始终相消？','Two waves of equal amplitude and frequency travel in opposite directions. Each contributes half the maximum standing-wave amplitude. Adjacent nodes are λ/2 apart.','两列等振幅、同频率的波相向传播。每列分波的振幅是波腹振幅的一半，相邻波节间距为 λ/2。'],
  try:['Freeze a straight string','暂停在弦拉直的瞬间','At a node the particle stays still. When the whole string passes through equilibrium, particles at the antinodes move fastest. Switch off the component waves to compare.','波节处的质点始终静止。整根弦同时通过平衡位置时，波腹处的质点速率最大。可关闭分波观察。'],
  graph:['Probe trace','探针振动'],foot:['Compare the motion on opposite sides of a node. Adjacent loops oscillate in antiphase.','把探针放在同一波节的两侧比较。相邻两段的质点反相振动。'],
  task:['Make four loops on the 8 m string at 6 m/s. How far apart are adjacent nodes?','在 8 m 长的弦上调出 4 个波腹，波速设为 6 m/s。相邻波节相距多少？','m',2,
   s=>s.n===4&&s.v===6,'Count the loops, then divide L by that number.','先数波腹，再用弦长除以波腹数。']
 },
 ripple:{
  name:['Ripple tank','水波槽'],title:['Water refraction','水波折射'],tag:'IG 3.1',draw:drawWater,
  icon:'M3 4l6 6m-6 1 6 6m-6 1 3 3M12 3v18m4-16 5 2m-5 2 5 2m-5 2 5 2m-5 2 5 2',inputs:['angle','slow','f'],
  freq:['Frequency','频率',1,3,.05,'Hz'],
  meters:s=>[['Incident λ₁','入射波长',s.lambda,'cm'],['Refracted λ₂','折射波长',s.lambda2,'cm'],['Refraction','折射角',s.r,'°']],
  desc:['The horizontal normal sets zero degrees. Ticks are 1 cm apart.','水平法线对应 0°。短刻度间距为 1 cm。'],
  law:'sin r = (v₂ / v₁) sin i',note:['The incident speed is 12 cm/s. Frequency is unchanged at the boundary.','入射波速为 12 cm/s，穿过分界线时频率不变。'],
  concept:['From deep to shallow','从深水到浅水','Wavefronts meet at the boundary. For oblique incidence a lower speed leads to a shorter wavelength and a smaller angle to the normal.','分界面两侧的波前连续。水波斜入射到波速较低的一侧时，波长变短，传播方向靠近法线。'],
  try:['Change one variable','一次改变一个量','Set normal incidence and lower the speed ratio. The direction stays the same even as wavelength changes. This model ignores reflection and dispersion.','把入射角调到 0°，再减小波速比。波长会变，方向保持不变。模型忽略反射和色散。'],
  graph:['Refraction angle','折射角'],foot:['Refracted angle r against incidence i for the selected speed ratio.','在当前波速比下，观察折射角随入射角的变化。'],
  task:['Set i to 30°, the speed ratio to 0.5 and f to 2 Hz. Find the shallow-water wave speed.','设置入射角 30°、波速比 0.5、频率 2 Hz。浅水区波速是多少？','cm/s',6,
   s=>s.angle===30&&s.slow===.5&&s.f===2,'Multiply 12 cm/s by the speed ratio.','将深水区波速乘以波速比。']
 },
 critical:{
  name:['Critical angle','临界角'],title:['Critical angle','临界角与全反射'],tag:'IG 3.2.2',draw:drawCritical,
  icon:'M2 10h20M12 2v4m0 8v7M4 20l8-10 8 10M5 14l3 1-1 3M16 7l4 3-4 3',
  inputs:['angle','n1','n2'],angle:['Incidence i','入射角',0,89.9,.1,'°'],
  meters:s=>[['Incidence i','入射角',s.angle,'°'],['Critical c','临界角',s.critical,'°'],['Refraction r','折射角',s.r,'°']],
  desc:['Drag the laser. Measure angles from the normal.','拖动光源。角度均从法线量起。'],
  law:'sin c = n₂ / n₁',note:['Set i = c, then increase i slightly.','对准临界角后，稍微增大入射角。'],
  concept:['Where does the ray go?','折射光去了哪里？','Snell’s law gives n₁ sin i = n₂ sin r. When n₁ > n₂, the refracted ray reaches 90° at i = c and runs along the boundary. Only for i > c is there total internal reflection. The angle of reflection still equals i.','由折射定律 n₁ sin i = n₂ sin r，当 n₁ > n₂ 且 i = c 时，折射角为 90°，折射光沿界面传播。只有 i > c 时才发生全反射，反射角仍等于入射角。'],
  try:['Reverse the path','交换介质试一试','Compare glass, water and diamond with air. For air we use n₂ = 1, so n₁ = 1 / sin c. Swap the media and try to recover total internal reflection. The moving marks show direction only. Beam brightness is illustrative.','比较玻璃、水和钻石射向空气时的临界角。取空气折射率 n₂ = 1，得到 n₁ = 1 / sin c。交换两侧介质，再试试能否发生全反射。动标只表示传播方向，亮度为示意。'],
  graph:['Refraction vs incidence','折射角与入射角'],foot:['The curve ends at 90° when a critical angle exists. The shaded region indicates total internal reflection.','存在临界角时，曲线在折射角 90° 处终止。阴影区表示全反射。'],
  task:['For glass (1.50) to air (1.00), set i = c. What is c to one decimal place?','从玻璃（1.50）射向空气（1.00），将入射角调至临界角。临界角是多少？保留一位小数。','°',41.8,
   s=>s.n1===1.5&&s.n2===1&&s.atCritical,'Use c = sin⁻¹(1 / 1.50) in degree mode.','用角度制计算 c = sin⁻¹(1 / 1.50)。']
 },
 diffraction:{
  name:['Diffraction','衍射'],title:['Single gap','单缝衍射'],tag:'8.2',draw:drawWater,
  icon:'M3 5v14M7 5v14M11 3v6m0 6v6M14 8q5 4 0 8M17 4q10 8 0 16',inputs:['gap','f'],
  freq:['Frequency','频率',1,3,.05,'Hz'],
  meters:s=>[['Wavelength','波长',s.lambda,'cm'],['Gap b','缝宽',s.gap,'cm'],['b / λ','缝宽比',s.ratio,'']],
  desc:['Compare the outgoing wavefronts. Ticks are 1 cm apart.','观察出射波前的形状。短刻度间距为 1 cm。'],
  law:'b / λ = bf / v',note:['At 12 cm/s try b = λ, then widen the gap to 3λ.','波速为 12 cm/s。先令缝宽等于波长，再加宽到三倍波长。'],
  concept:['Spreading at a gap','波通过狭缝后的扩散','At a fixed wavelength the wave spreads more widely as the gap narrows towards one wavelength. With a wide gap the central wavefront stays nearly straight.','波长固定时，缝宽从远大于波长缩小到与波长相近，扩散更明显。缝很宽时，中央波前近似平直。'],
  try:['A model of wavefronts','波前模型','The slit is represented by a row of coherent secondary sources. Weak wavefronts are enhanced. Compare the shapes of the fronts. Their brightness is qualitative.','狭缝用一列相干次波源近似，画面增强了弱波的对比度。此模型适合比较波前形状，亮度不能用于测量强度。'],
  graph:['Gap in wavelengths','缝宽与波长之比'],foot:['At fixed b, increasing frequency decreases λ. The dashed line marks b = λ.','固定缝宽时，频率增大，波长减小。虚线标出 b = λ。'],
  task:['Set f to 2 Hz. Adjust the gap until b = λ. What gap is needed?','把频率设为 2 Hz，调节到缝宽等于波长。此时缝宽是多少？','cm',6,
   s=>s.f===2&&s.gap===6,'Calculate λ from v / f. Check for a ratio of 1.','用 v / f 求波长，核对缝宽比是否为 1。']
 },
 interference:{
  name:['Interference','干涉'],title:['Young’s double slit','杨氏双缝'],tag:'8.3',draw:drawYoung,
  icon:'M4 3v4m0 4v2m0 4v4M5 9l15-5M5 9l15 11M5 15l15 5M5 15 20 4m1-2v20',inputs:['nm','a','D','y'],
  options:['open',[2,'Both slits','双缝开放'],[1,'Block S₂','遮住第二缝']],
  meters:s=>[['Fringe gap','条纹间距',s.open===2?s.spacing:null,'mm'],['|Δ| / λ','光程差比',s.open===2?Math.abs(s.orders):null,''],['Intensity','相对光强',100*s.intensity,'%']],
  desc:['Drag the screen probe vertically. The paths are schematic.','上下拖动光屏探针。光路为示意。'],
  law:'Δy ≈ λD / a',note:['Try blocking S₂ at a dark fringe. Compare the reading with both slits open.','在暗纹处遮住第二缝，与双缝都开放时的读数比较。'],
  concept:['Path difference','光程差与相位差','Two narrow slits have the same amplitude and phase at the source. For small angles, Δ ≈ ay/D. A half-integer number of wavelengths gives destructive interference.','两条理想窄缝同相、等振幅。在小角度近似下，光程差 Δ ≈ ay/D。相差半整数倍波长时，两束光相消。'],
  try:['One slit or two?','遮住一缝会怎样？','The rotating vectors represent the two fields and their sum in slow motion. The scale uses the two-slit maximum as 100%. One slit gives 25% everywhere in this model, which neglects the single-slit envelope.','旋转矢量慢放两束光的电场与合成电场。双缝最亮处记为 100%，单独开一缝时为 25%。模型忽略单缝衍射包络。'],
  graph:['Screen intensity','光屏强度'],foot:['y is measured from the centre of the screen. Positive y points upwards.','y 从光屏中心量起，向上为正。'],
  task:['Open both slits at 550 nm, a = 0.5 mm, D = 2 m. Find the first dark fringe above the centre. Enter y.','开放双缝，设波长 550 nm、缝距 0.5 mm、屏距 2 m。把探针移至中心上方首条暗纹，填入 y。','mm',1.1,
   s=>s.open===2&&s.nm===550&&s.a===.5&&s.D===2&&Math.abs(s.y-1.1)<.025,'The first minimum is half a fringe spacing from the centre.','第一条暗纹距离中心半个条纹间距。']
 },
 doppler:{
  name:['Doppler','多普勒'],title:['Moving sound source','移动声源'],tag:'7.3',draw:drawDoppler,
  icon:'M4 7v10l7-5zM14 8q4 4 0 8M17 5q7 7 0 14M20 2q7 10 0 20',inputs:['u','f'],
  freq:['Source pitch','声源频率',240,720,10,'Hz'],
  meters:s=>[['Behind','后方接收',s.behind,'Hz'],['Source','声源',s.f,'Hz'],['Ahead','前方接收',s.ahead,'Hz']],
  desc:['Base playback 1/250. Compare the wavefronts on each side.','基础播放速度为实际的 1/250，比较前后两侧的波峰间距。'],
  law:'f′ = fv / (v ∓ u)',note:['Sound travels at 340 m/s. Use − for approach and + for recession.','声速为 340 m/s。靠近时分母取减号，远离时取加号。'],
  concept:['Crests on the move','移动声源的波峰','Each crest expands from the source position at the moment of emission. A stationary receiver ahead encounters closer crests and hears a higher frequency.','每个波峰从发射瞬间的声源位置向外传播。前方的静止接收器遇到更密集的波峰，听到的频率更高。'],
  try:['Compare equal time intervals','比较同一段时间内的振动','The pass repeats to keep the microphones on opposite sides. Icons are schematic. Compare the number of cycles in each 10 ms trace. All three start at the same phase for comparison.','画面循环演示声源在两台固定接收器之间经过，图标尺寸为示意。三条声压曲线均取 10 ms，从相同相位开始，方便比较振动次数。'],
  graph:['Received frequency','接收频率'],foot:['Upper curve for the observer ahead, lower curve for the one behind.','上方曲线对应前方接收器，下方曲线对应后方接收器。'],
  task:['Set the source to 400 Hz. Tune the speed for 500 Hz ahead. What is the source speed?','把声源设为 400 Hz，调到前方听见 500 Hz。声源速度是多少？','m/s',68,
   s=>s.f===400&&s.u===68,'For approach, solve 500 = 400 × 340 / (340 − u).','声源靠近，解方程 500 = 400 × 340 / (340 − u)。']
 }
};

const modes=Object.keys(configs);
const states=Object.fromEntries(modes.map(k=>[k,setup(k)]));
const station=()=>Object.hasOwn(configs,location.hash.slice(1))?location.hash.slice(1):modes[0];
let mode=station(),cfg,s,t=0,drag=null,hit=null;
let playing=!quietMotion.matches,frame=0,last=0,onStage=true,onPlot=true;
let records=[],undo=null;
const completed=new Set();
const scene=$('scene'),graph=$('graph'),rate=$('rate');
const isString=()=>mode==='progressive'||mode==='standing';
const palette={};
function loadColors(){
 const css=getComputedStyle(root);
 for(const name of ['surface','accent','ink','muted','line','rust','layer'])palette[name]=css.getPropertyValue('--'+name).trim();
}
function prepare(el){
 const w=el.clientWidth,h=el.clientHeight,scale=Math.min(2,devicePixelRatio||1);
 if(!w||!h)return;
 const W=Math.round(w*scale),H=Math.round(h*scale);
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}
 const c=el.getContext('2d');
 c.setTransform(W/w,0,0,H/h,0,0);
 c.clearRect(0,0,w,h);
 return {c,w,h};
}
function paint(){
 const ready=prepare(scene);
 if(!ready)return;
 const {c,w,h}=ready;
 c.save();hit=cfg.draw(c,w,h,s,t,showZh());c.restore();
 $('clock').textContent=mode==='critical'?'i = '+fmt(s.angle)+'°':mode==='doppler'?(t*1000).toFixed(2)+' ms':
  mode==='interference'?Math.floor(t*.85*360%360)+'°':t.toFixed(3)+' s';
}
// All traces use the same 10 ms window, independent of the slowed-down scene.
function pressure(){
 const target=prepare($('traces'));if(!target)return;
 const {c,w,h}=target;
 const left=showZh()?90:57,span=w-left-1;
 c.save();
 for(const [i,[en,cn,f]] of cfg.meters(s).entries()){
  const y=h*(i+.5)/3;
  c.strokeStyle=palette.line;c.lineWidth=1;c.beginPath();c.moveTo(left,y);c.lineTo(w,y);c.stroke();
  c.fillStyle=palette.muted;c.font='12px Arial,sans-serif';c.textBaseline='middle';
  c.fillText(plain(en,cn.replace('接收','')),1,y,left-6);
  c.strokeStyle=[palette.rust,palette.ink,palette.accent][i];c.lineWidth=1.8;
  c.beginPath();
  for(let j=0;j<=480;j++)c.lineTo(left+span*j/480,y-12*Math.sin(Math.PI*2*f*.01*j/480));
  c.stroke();
 }
 c.restore();
}
function plot(){
 const area=prepare(graph);if(!area)return;
 const {c,w,h}=area;
 const {accent,muted,line,rust,surface}=palette;
 const box={x:42,y:23,end:w-18,base:h-40};
 let lo=0,hi,min=0,max,xLabel,yLabel,value,point,fn,second,ref=null,xTicks=4;
 if(isString()){
  hi=2*s.T;min=-3;max=3;value=t%hi;fn=u=>displacement(s,u);xLabel='t / s';yLabel='Displacement / cm';
  point='x = '+fmt(s.x)+' m';
 }else if(mode==='ripple'){
  hi=60;max=60;value=s.angle;fn=i=>refraction(i,s.slow);xLabel='i / °';yLabel='r / °';point='i = '+s.angle+'°';
 }else if(mode==='critical'){
  hi=90;max=90;value=s.angle;xTicks=3;
  fn=i=>s.critical!==null&&i>=s.critical?90:refraction(i,s.n1/s.n2);
  xLabel='i / °';yLabel='r / °';point=s.tir?'i = '+fmt(s.angle)+'° · TIR':'i = '+fmt(s.angle)+'°';
 }else if(mode==='diffraction'){
  lo=1;hi=3;max=Math.max(2,Math.ceil(s.gap*hi/s.v));value=s.f;fn=f=>s.gap*f/s.v;ref=1;
  xLabel='f / Hz';yLabel='b / λ';point='b = '+fmt(s.gap)+' cm';
 }else if(mode==='interference'){
  lo=-6;hi=6;max=100;value=s.y;fn=y=>s.open===1?25:100*Math.cos(Math.PI*y/s.spacing)**2;
  xLabel='y / mm';yLabel='I / Iₘₐₓ (%)';point='y = '+fmt(s.y)+' mm';
 }else{
  hi=120;max=Math.ceil(tone(s,hi)/100)*100;value=s.u;fn=u=>tone(s,u);second=u=>tone(s,-u);
  xLabel='u / m s⁻¹';yLabel='f′ / Hz';point='u = '+s.u+' m/s';
 }
 const x=q=>box.x+(q-lo)/(hi-lo)*(box.end-box.x),y=q=>box.base-(q-min)/(max-min)*(box.base-box.y);
 function rule(x1,y1,x2,y2,col=line,pattern=[]){
  c.setLineDash(pattern);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=1;c.stroke();c.setLineDash([]);
 }
 function label(str,a,b,anchor='center'){
  c.textAlign=anchor;c.fillStyle=muted;c.fillText(str,a,b);
 }
 c.save();c.font='12px Arial,sans-serif';c.textBaseline='middle';c.lineJoin='round';
 label(yLabel,box.x-1,8,'left');label(xLabel,(box.x+box.end)/2,h-7);
 const limit=mode==='critical'?s.critical:null;
 if(limit!==null){
  c.fillStyle=rust;c.globalAlpha=.12;c.fillRect(x(limit),box.y,box.end-x(limit),box.base-box.y);c.globalAlpha=1;
  rule(x(limit),box.y,x(limit),box.base,accent,[3,3]);
  label('c = '+fmt(limit)+'°',Math.min(x(limit),box.end-34),8);
  if(box.end-x(limit)>35)label('TIR',(x(limit)+box.end)/2,box.y+19);
 }
 const yTicks=mode==='critical'?3:4;
 for(let i=0;i<=yTicks;i++){
  const tick=min+i*(max-min)/yTicks;
  rule(box.x,y(tick),box.end,y(tick),i===2&&min<0?muted:line);
  label(fmt(tick,4),box.x-6,y(tick),'right');
 }
 if(w<330&&isString())xTicks=2;
 for(let i=0;i<=xTicks;i++){
  const tick=lo+i*(hi-lo)/xTicks;
  rule(x(tick),box.y,x(tick),box.base);label(fmt(tick,3),x(tick),box.base+15);
 }
 if(ref!==null)rule(box.x,y(ref),box.end,y(ref),muted,[4,4]);
 const cursor=x(value);
 rule(cursor,box.y,cursor,box.base,rust,[4,3]);
 function series(curve,color){
  const n=mode==='interference'?700:260;
  c.beginPath();
  const end=limit??hi;
  for(let j=0;j<=n;j++){
   const u=j===n?end:lo+(end-lo)*j/n;c.lineTo(x(u),y(curve(u)));
  }
  c.strokeStyle=color;c.lineWidth=2.35;c.stroke();
  if(limit!==null){
   c.beginPath();c.arc(x(limit),y(90),3.5,0,2*Math.PI);c.fillStyle=color;c.fill();
   if(s.tir)return;
  }
  c.beginPath();c.arc(cursor,y(curve(value)),5,0,2*Math.PI);
  c.fillStyle=second?color:rust;c.fill();c.strokeStyle=surface;c.lineWidth=1.5;c.stroke();
 }
 series(fn,accent);if(second)series(second,rust);
 c.restore();
 if($('point').textContent!==point)$('point').textContent=point;
}
function refresh(){
 if(!s)return;
 paint();plot();if(mode==='doppler')pressure();
}
function animate(now){
 if(now-last>=1000/40){
  if(last)t+=Math.min(.08,(now-last)*.001)*Number(rate.value)*(mode==='doppler'?.004:1);
  last=now;
  if(onStage)paint();
  if(isString()&&onPlot)plot();
 }
 frame=requestAnimationFrame(animate);
}
function playback(){
 cancelAnimationFrame(frame);last=0;
 if(playing&&!document.hidden&&(onStage||(isString()&&onPlot)))frame=requestAnimationFrame(animate);
 const [en,cn,d]=playing?['Pause','暂停','M8 6v12m8-12v12']:['Play','播放','M6 4l13 8-13 8Z'];
 $('play').innerHTML=svg(d)+'<span>'+en+'</span>';
 $('play').setAttribute('aria-label',plain(en,cn));$('play').title=plain(en,cn);
}
$('play').onclick=()=>{playing=!playing;playback()};
$('step').onclick=()=>{
 playing=false;playback();t+=1/(32*(mode==='interference'?.85:mode==='critical'?1:s.f));refresh();
};
$('guides').onchange=()=>{s.guides=$('guides').checked;paint()};
document.addEventListener('visibilitychange',playback);
quietMotion.addEventListener('change',e=>{playing=!e.matches;playback()});
const seen=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.target===scene)onStage=entry.isIntersecting;
  if(entry.target===graph)onPlot=entry.isIntersecting;
 }
 playback();
});
const resize=new ResizeObserver(refresh);
seen.observe(scene);seen.observe(graph);resize.observe(scene);resize.observe(graph);
function setPref(key,value){try{localStorage.setItem('caie.9702.22.'+key,value)}catch{}}
function preferences(){
 $('lang').setAttribute('aria-checked',String(showZh()));
 $('theme').innerHTML=themeIcon();
 $('theme').setAttribute('aria-label',root.classList.contains('dark')?'Light mode':'Dark mode');
 loadColors();
}
$('theme').onclick=()=>{setPref('theme',root.classList.toggle('dark')?'dark':'light');preferences();refresh()};
$('lang').onclick=()=>{setPref('zh',root.classList.toggle('no-zh')?'0':'1');preferences();playback();refresh()};
function present(active){
 $('bench').classList.toggle('present',active);
 $('focus').setAttribute('aria-pressed',String(active));
 $('focus').title=active?'Exit · 退出演示 (Esc)':'Presentation view · 演示模式';
 $('focus').setAttribute('aria-label',$('focus').title);
 $('focus').innerHTML=svg(active?'M5 5l14 14M5 19 19 5':'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5');
 for(const sel of ['.course-bar','.mast','#stations','#notes','#notebook','footer','.skip-link'])document.querySelector(sel).inert=active;
 $('bench').scrollTop=0;
 $('focus').focus({preventScroll:true});
}
$('focus').onclick=()=>present(!$('bench').classList.contains('present'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('bench').classList.contains('present'))present(false)});
function meta(key,entry=cfg){
 if(key==='angle'&&entry.angle)return entry.angle;
 return key==='f'&&entry.freq?entry.freq:range[key];
}
function rayState(p){
 if(p.tir)return ['Total internal reflection','全反射'];
 if(p.atCritical)return ['At the critical angle','恰好达到临界角'];
 if(p.n1===p.n2)return ['Equal indices','两侧折射率相同'];
 if(p.critical===null)return ['No critical angle','没有临界角'];
 return ['Below the critical angle','小于临界角'];
}
function criticalPanel(){
 for(const b of $('mediaBar').children){
  b.setAttribute('aria-pressed',String(s.n1===Number(b.dataset.index)&&s.n2===1));
 }
 $('snapCritical').disabled=s.critical===null;
 const law=s.critical===null?'n₁ sin i = n₂ sin r':s.atCritical?'i = c  ·  r = 90°':s.tir?'i > c  ·  TIR':cfg.law;
 const note=s.n1===s.n2?['Light passes straight through.','光直线传播，折射角等于入射角。']:
  s.critical===null?['n₁ < n₂. Swap the media to find a critical angle.','n₁ < n₂。交换介质后再找临界角。']:
  s.tir?['All light reflects back into medium 1.','光全部反射回介质 1，没有折射光线。']:
  s.atCritical?['The ray grazes the surface. Increase i slightly.','折射光沿界面传播。再稍微增大入射角。']:cfg.note;
 $('law').querySelector('b').textContent=law;
 $('criticalState').innerHTML=pair(...rayState(s));
 $('law').querySelector('p').innerHTML=pair(...note);
}
function setOptics(values){
 Object.assign(states.critical,values);
 $('feedback').textContent='';update();
}
$('mediaBar').onclick=e=>{
 const b=e.target.closest('button');
 if(b)setOptics({n1:Number(b.dataset.index),n2:1});
};
$('swapMedia').onclick=()=>setOptics({n1:s.n2,n2:s.n1});
$('snapCritical').onclick=()=>{if(s.critical!==null)setOptics({angle:s.critical})};
function field(key){
 const [en,cn,min,max,step]=meta(key);
 return '<div class="field"><div class="inline"><label for="'+key+'">'+pair(en,cn)+'</label><output id="'+key+'Val" for="'+key+'"></output></div>'+
 '<input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"></div>';
}
function change(key,v){
 const [,,min,max,step]=meta(key);
 states[mode][key]=Number(clamp(Math.round(v/step)*step,min,max).toFixed(4));
 $('feedback').textContent='';
 update();
}
$('controls').oninput=e=>change(e.target.id,e.target.valueAsNumber);
$('optionsBar').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 states[mode][cfg.options[0]]=Number(b.dataset.value);
 $('feedback').textContent='';update();
};
function update(){
 s=measure(states[mode]);s.guides=$('guides').checked;
 for(const key of cfg.inputs){
  const [,,min,max,,unit]=meta(key),v=s[key],el=$(key);
  el.value=v;el.style.setProperty('--fill',100*(v-min)/(max-min)+'%');
  const txt=(key==='n1'||key==='n2')?v.toFixed(2):fmt(v)+(unit==='°'?'':' ')+unit;
  $(key+'Val').textContent=txt;el.setAttribute('aria-valuetext',txt);
 }
 if(cfg.options){
  for(const b of $('optionsBar').children)b.setAttribute('aria-pressed',String(+b.dataset.value===s[cfg.options[0]]));
 }
 const readings=cfg.meters(s);
 $('meters').innerHTML=readings.map(([en,cn,v,u])=>'<div><span>'+pair(en,cn)+'</span><div><output>'+(v===null?'—':fmt(v))+'</output><small>'+(v===null?'':u)+'</small></div></div>').join('');
 scene.setAttribute('aria-label',cfg.title[0]+' · '+readings.map(([k,,v,u])=>v===null?'':k+' '+fmt(v)+' '+u).join(' '));
 if(mode==='interference')$('law').querySelector('b').textContent=s.open===1?'I = Iₘₐₓ / 4':cfg.law;
 if(mode==='critical')criticalPanel();
 refresh();
}
function moveProbe(e){
 if(!hit||drag!==e.pointerId)return;
 const box=scene.getBoundingClientRect();
 const pos=hit(e.clientX-box.left,e.clientY-box.top);
 if(mode==='critical'&&s.critical!==null&&Math.abs(pos.angle-s.critical)<=.6){
  setOptics({angle:s.critical});return;
 }
 for(const k of Object.keys(pos))change(k,pos[k]);
}
scene.onpointerdown=e=>{
 if(!hit||e.button!==0||!e.isPrimary)return;
 drag=e.pointerId;scene.setPointerCapture(drag);moveProbe(e);
};
scene.onpointermove=moveProbe;
scene.onlostpointercapture=()=>{drag=null};
function showScore(){$('score').textContent=completed.size+' / '+modes.length}
$('check').onsubmit=e=>{
 e.preventDefault();
 const task=cfg.task,match=task[4](s),correct=Math.abs($('answer').valueAsNumber-task[3])<.0001,ok=match&&correct;
 const result=ok?['Correct. Your settings and answer agree.','正确，实验条件与答案都符合要求。']:
  !match?['Adjust the apparatus to match the task, then check again.','先按题目调整实验参数，再检查答案。']:[task[5],task[6]];
 if(ok)completed.add(mode);
 showScore();$('feedback').classList.toggle('good',ok);$('feedback').innerHTML=pair(...result);
};
$('answer').oninput=()=>{$('feedback').textContent=''};
function build(){
 cfg=configs[mode];t=0;drag=null;hit=null;
 document.title=cfg.title[0]+' · Wave Studio · Chris’s Utopia';
 for(const a of $('stations').children){
  if(a.hash==='#'+mode)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 $('sceneTitle').innerHTML=pair(...cfg.title);
 $('unit').textContent=cfg.tag.startsWith('IG')?cfg.tag:'AS '+cfg.tag;
 $('sceneDesc').innerHTML=pair(...cfg.desc);
 scene.classList.toggle('interactive',isString()||mode==='interference'||mode==='critical');
 scene.classList.toggle('ray',mode==='critical');
 scene.classList.toggle('screen',mode==='interference');
 $('optionsBar').hidden=!cfg.options;
 $('optionsBar').innerHTML=cfg.options?cfg.options.slice(1).map(([v,en,cn])=>'<button data-value="'+v+'">'+pair(en,cn)+'</button>').join(''):'';
 $('controls').innerHTML=cfg.inputs.map(field).join('');
 $('mediaBar').hidden=$('criticalTools').hidden=mode!=='critical';
 $('sound').hidden=mode!=='doppler';
 $('law').innerHTML='<b>'+cfg.law+'</b>'+(mode==='critical'?'<strong id="criticalState" role="status"></strong>':'')+'<p>'+pair(...cfg.note)+'</p>';
 $('graphTitle').innerHTML=pair(...cfg.graph);$('graphFoot').innerHTML=pair(...cfg.foot);
 graph.setAttribute('aria-label',cfg.graph[0]+' · '+cfg.foot[0]);
 $('notes').innerHTML=[cfg.concept,cfg.try].map(([en,cn,a,b])=>'<div><h2>'+pair(en,cn)+'</h2><p>'+pair(a,b)+'</p></div>').join('');
 $('question').innerHTML=pair(cfg.task[0],cfg.task[1]);
 $('answer').value='';$('answerUnit').textContent=cfg.task[2];
 $('feedback').textContent='';$('hint').open=false;
 $('hint').querySelector('p').innerHTML=pair(cfg.task[5],cfg.task[6]);showScore();
 update();playback();
}
$('stations').innerHTML=modes.map(k=>'<a href="#'+k+'">'+svg(configs[k].icon)+'<span>'+pair(...configs[k].name)+'</span></a>').join('');
window.addEventListener('hashchange',()=>{mode=station();build()});
$('reset').onclick=()=>{states[mode]=setup(mode);rate.value='1';$('guides').checked=true;build()};
function jump(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
document.querySelector('.skip-link').onclick=e=>{e.preventDefault();jump($('bench'))};
$('goTask').onclick=e=>{e.preventDefault();jump($('challenge'))};

// Notebook values are snapshots. They do not leave this document.
function row(r,i){
 const entry=configs[r.mode],values=entry.inputs.map(k=>{
  const [en,cn,,,,unit]=meta(k,entry);
  return pair(en,cn)+' '+fmt(r[k])+' '+unit;
 });
 if(entry.options){
  const [k,...opts]=entry.options;
  values.unshift(pair(...opts.find(o=>o[0]===r[k]).slice(1)));
 }
 const readings=entry.meters(r).filter(m=>m[2]!==null);
 if(r.time!==undefined){
  values.push('t = '+fmt(r.time,6)+' s');
  readings.push(['Displacement','位移',r.delta,'cm']);
 }
 return '<tr><td>'+(i+1)+'</td><td>'+pair(...entry.title)+'</td><td>'+values.join('<br>')+
  '</td><td>'+(r.mode==='critical'?pair(...rayState(r))+'<br>':'')+readings.map(([en,cn,v,u])=>pair(en,cn)+' '+fmt(v)+' '+u).join('<br>')+
  '</td><td><button data-remove="'+i+'" aria-label="Remove row '+(i+1)+' · 移除第 '+(i+1)+' 行">×</button></td></tr>';
}
function notebook(){
 const count=records.length;
 $('log').tBodies[0].innerHTML=records.map(row).join('');
 $('total').textContent=count;
 $('empty').hidden=!!count;
 $('export').disabled=$('clear').disabled=$('log').hidden=$('goLog').hidden=!count;
 $('undo').hidden=!undo;
 $('notice').textContent=plain(count+' measurements',count+' 条实验记录');
}
$('record').onclick=()=>{
 const next={...s};
 if(isString()){next.time=t;next.delta=displacement(s,t)}
 records.push(next);undo=null;notebook();
};
$('goLog').onclick=e=>{e.preventDefault();jump($('notebook'))};
$('log').onclick=e=>{
 const b=e.target.closest('button[data-remove]');if(!b)return;
 undo=records.slice();records.splice(+b.dataset.remove,1);notebook();$('undo').focus({preventScroll:true});
};
$('clear').onclick=()=>{undo=records;records=[];notebook();$('undo').focus({preventScroll:true})};
$('undo').onclick=()=>{if(!undo)return;records=undo;undo=null;notebook();$('clear').focus({preventScroll:true})};
function columns(r){
 const water=r.mode==='ripple'||r.mode==='diffraction',two=r.open===2;
 return {
  experiment:r.mode,string_length_m:r.L,wave_speed_m_s:water?undefined:r.v,water_speed_cm_s:water?r.v:undefined,
  frequency_Hz:r.f,amplitude_cm:r.A,probe_m:r.x,time_s:r.time,displacement_cm:r.delta,
  longitudinal:r.long,harmonic:r.n,components_shown:r.parts,incidence_deg:r.angle,speed_ratio:r.slow,
  gap_cm:r.gap,light_nm:r.nm,slit_spacing_mm:r.a,screen_distance_m:r.D,screen_probe_mm:r.y,
  open_slits:r.open,source_speed_m_s:r.u,wavelength_m:water?undefined:r.lambda,period_s:r.T,
  node_spacing_m:r.n?r.spacing:undefined,nodes:r.n?r.n+1:undefined,incident_wavelength_cm:water?r.lambda:undefined,
  refracted_wavelength_cm:r.lambda2,angle_r_deg:r.r,gap_over_lambda:r.ratio,fringe_mm:two?r.spacing:undefined,
  absolute_order:two?Math.abs(r.orders):undefined,relative_intensity_pct:r.open?100*r.intensity:undefined,
  rear_Hz:r.behind,ahead_Hz:r.ahead,n1:r.n1,n2:r.n2,critical_angle_deg:r.critical,
  optical_state:r.mode==='critical'?rayState(r)[0]:undefined
 };
}
$('export').onclick=()=>{
 if(!records.length)return;
 const rows=records.map(columns);
 const csv=[Object.keys(rows[0]).join(','),...rows.map(obj=>Object.values(obj).map(v=>typeof v==='number'?fmt(v,10):v).join(','))].join('\r\n');
 const link=document.createElement('a');
 link.download='wave-studio.csv';link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
preferences();build();
})();
