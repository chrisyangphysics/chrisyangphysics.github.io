'use strict';
// The scenery is decorative. All study resources are accessible without motion.
const island=$('island'), flight=$('fly'), motionButton=$('animateScene');
flight.innerHTML=subjectArt.campus();
let frozen=false;
function motion(){
 const off=reduce.matches||frozen;
 root.classList.toggle('paused',off);
 flight.disabled=off;
 motionButton.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(off?'M7 5l11 7-11 7Z':'M9 5v14M15 5v14')+'"/></svg>';
 motionButton.setAttribute('aria-label',off?'Play illustrations':'Pause illustrations');
 if(off){island.style.removeProperty('--px');island.style.removeProperty('--py');flight.classList.remove('flying')}
}
motionButton.onclick=()=>{frozen=!frozen;motion()};
reduce.addEventListener('change',motion);
motion();
new IntersectionObserver(([v])=>island.classList.toggle('quiet',!v.isIntersecting)).observe(island);
island.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||flight.disabled)return;
 const r=island.getBoundingClientRect();
 island.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*11+'px');
 island.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*9+'px')
});
island.onpointerleave=()=>{island.style.removeProperty('--px');island.style.removeProperty('--py')};
flight.onclick=()=>flight.classList.add('flying');
flight.onanimationend=e=>{if(e.animationName==='airmail')flight.classList.remove('flying')};


// A single resource list supplies the directory, navigation and search.
const groups={
 grades:['Grades','分数线','M3 3v18h18M6 15l5-6 4 3 6-8m-5 0h5v5'],
 contests:['Competitions','竞赛','M7 3v4a5 5 0 0 0 10 0V3H7Zm0 2H3q0 6 6 6m8-6h4q0 6-6 6M12 12v6m-5 3h10m-8 0v-3h6v3'],
 papers:['Past papers','历年真题','M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4'],
 files:['Downloads','资料下载','M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5'],
 videos:['Videos','视频','M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM10 8l6 4-6 4z'],
 labs:['Labs','实验室','M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14q3-2 8 0'],
 lessons:['Topic','专题','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14'],
 models:['3D models','三维模型','m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5']
};
const graphic=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const records=[];
const register=(i,stage='',levels=[])=>(type,en,zh,path,tag='',keywords='',hidden=false)=>{
 records.push({i,stage,levels,type,en,zh,path,tag,hidden,keywords})
};
// A lab can support several levels. Files and videos still belong to a single stage.
const physicsLevels=['ig','as','a2'];
const physicsTopics={
 mechanics:['Mechanics','力学','','forces motion 力 运动','M3 3h18M12 3v3l6 11M12 6v11M5 16Q11 21 18 17M21 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'],
 thermal:['Thermal physics','热学','','heat 热物理','M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 10v8m6-13h3m-3 4h2'],
 optics:['Optics','光学','','waves 波动 光 波动光学','M2 19 12 3l10 16ZM2 9l8 3 12-1M10 12l12 4M10 12l12-7'],
 electricity:['Electricity','电学','capacitance.html#capacitance','electricity 电磁学 电路 电流','M2 12h7M9 4v16m6-16v16m0-8h7'],
 magnetism:['Magnetism','磁学','','magnet magnetic field 电磁学 磁场 磁铁','M3 4h6v9a3 3 0 0 0 6 0V4h6v9a9 9 0 0 1-18 0ZM3 9h6m6 0h6'],
 waves:['Waves','波动','','wave sound 声学 机械波','M2 12Q5 0 9 12T16 12T23 12M3 21h17l-3-3'],
 nuclear:['Nuclear physics','核物理','nuclear.html#nuclear','nucleus 原子核 放射性 衰变','M12 12h.01M20.5 3.5c-4-4-21 13-17 17s21-13 17-17ZM3.5 3.5c4-4 21 13 17 17s-21-13-17-17Z'],
 quantum:['Quantum physics','量子物理','quantum.html#home','photon 光子 频率','M3 3h18M3 8h18M3 21h18M12 5v13m-4-4 4 4 4-4']
};
const topics={
 ...physicsTopics,
 coreBonds:['Bonding lab','成键与结构','','ionic covalent metallic 化学键'],
 bonding:['Polarity & properties','极性与物性','','IMF 分子 互动 模型'],
 chemPractice:['Chemistry practice','化学练习','','naming ionic practice 离子 命名 练习']
};
for(const [key,[en,zh,url,tags]] of Object.entries(physicsTopics)){
 if(!url)continue;
 const [title,name]=key==='electricity'?['Capacitance','电容']:[en,zh];
 register(1)('lessons',title,name,url,'',tags,true)
}
register(1)('lessons','Photon energy & momentum','光子能量与动量','quantum.html#photon','','photon planck 普朗克',true);
const physicsLabs=[
 ['Circuit Lab · Kirchhoff’s laws','交直流电路与基尔霍夫定律','circuits.html','Kirchhoff KVL KCL circuit lab builder DC AC CRO oscilloscope sinusoidal capacitor inductor rectification 自由搭建电路 交流电源 电容 电感 示波器 时基 整流 正弦波 有效值 wire junction loop electrode cell potential divider CIE simulation 仿真 搭电路 组装电路 组建电路 电学实验室 直流 基尔霍夫 基尔霍夫定律 基尔荷夫 基尔霍夫第二定律 滑动变阻器 电压表 电流表 电桥 热敏电阻 光敏电阻 电位器 二极管 电阻 传感器 接线 串并联 节点 回路 实验台','electricity',['ig','as','a2']],
 ['AC & CRO','交流电与双通道示波器','circuits.html#ac','oscilloscope time base RMS phase AC supply RC RL diode peak-to-peak 交流电源 相位差 时基 峰峰值 有效值 半波整流 全波整流 桥式整流 bridge full wave rectifier 正弦波','electricity',['ig','as','a2']],
 ['CircuitJS · Advanced','进阶电路与暂态 · 联网','circuits.html#circuitjs','Circuit JS Falstad AC DC 仿真 搭电路 transformer oscilloscope CRO RLC capacitor inductor signal generator 搭建电路 交流电 自由接线 信号发生器 变压器 电容 电感','electricity',['ig','as','a2']],
 ['Ray Optics','自由光路实验 · 联网','ray-lab.html','geometric optics simulation PhyDemo ray lab lens refraction reflection mirror prism glass 自由搭建 光路 光具座 光线 光学 全反射 折射 透镜 潜望镜 仿真','optics',['ig','as']],
 ['Spring extension','弹簧伸长与胡克定律','bench.html#spring','1.5.1 load force constant Hooke elastic limit proportionality 载荷 伸长量 比例限度 劲度系数','mechanics',['ig','as']],
 ['Balancing moments','杠杆与力矩平衡','bench.html#moments','1.5.2 lever equilibrium pivot turning effect torque balance 支点 力臂 平衡','mechanics',['ig','as']],
 ['Pendulum timing','单摆计时与作图','practical.html#pendulum','1.1 stopwatch gravity period oscillation time gradient graph paper 3 practical P3 测量实验 摆长 周期 秒表 重力加速度 斜率','mechanics',['ig','as']],
 ['Specific heat capacity','电加热测比热容','bench.html#heat','2.2.2 electrical heating calorimetry temperature energy loss 热量 温升 热损失','thermal',['ig']],
 ['Converging lens','凸透镜成像','bench.html#lens','3.2.3 thin convex ray diagram image focal length magnification real virtual 焦距 光路图 像距 物距 实像 虚像 放大率','optics',['ig']],
 ['Resistance of a wire','金属丝长度与电阻','bench.html#wire','4.2.4 wire area resistance ohm ammeter voltmeter 电阻丝 欧姆定律 电压表 电流表 横截面积','electricity',['ig','as']],
 ['Wire resistance with contacts','电阻丝与接触电阻','practical.html#resistance','paper 3 practical P3 wire resistance contact voltmeter ammeter 测量实验 电阻丝 接触电阻 电流表 电压表','electricity',['as']],
 ['Electromagnetic induction','电磁感应','bench.html#induction','4.5.1 solenoid galvanometer magnet Faraday Lenz emf coil 法拉第 线圈 电流计 电动势 楞次定律','magnetism',['ig','a2']],
 ['Progressive waves','行波与质点振动','studio.html#progressive','Wave Studio 波动实验室 travelling wave transverse longitudinal displacement wavelength frequency period IG AS 9702 7.1 7.2 横波 纵波 位移 频率 周期 波长 波速','waves',['ig','as']],
 ['Ripple tank','水波槽与折射','studio.html#ripple','Wave Studio 波动实验室 water refraction wavefront boundary ripple tank IG 0625 3.1 水波 波前 波速 深水 浅水 入射角 折射角','waves',['ig']],
 ['Single-slit diffraction','单缝衍射','studio.html#diffraction','Wave Studio 波动实验室 gap width wavelength Huygens water waves IG AS 9702 8.2 缝宽 波长 惠更斯 水波','waves',['ig','as']],
 ['Stationary waves','驻波与弦振动','studio.html#standing','Wave Studio 波动实验室 standing waves node antinode harmonic superposition AS 9702 8.1 叠加 波节 波腹 谐波 弦','waves',['as']],
 ['Doppler effect','多普勒效应','studio.html#doppler','Wave Studio 波动实验室 moving sound source frequency pitch AS 9702 7.3 移动声源 救护车 声波 声压 频率 音调','waves',['as']],
 ['Critical angle & total internal reflection','临界角与全反射','studio.html#critical','Wave Studio 波动实验室 refraction optics refractive index Snell law TIR critical angle total internal reflection IG 0625 3.2.2 玻璃 空气 钻石 光学 折射率 光的折射 折射定律 斯涅尔定律 全内反射 光纤','optics',['ig']],
 ['Wave intensity','波的强度与光强','waves.html#intensity','AS 9702 7.1 progressive wave beam power area amplitude inverse square law 波强 振幅 功率 面积 平方反比 光束 点光源','optics',['as']],
 ['Polarisation','偏振','waves.html#polarisation','AS 9702 7.5 polarization Malus polariser polarizer analyser transmission transverse light filters 偏振光 偏振片 光强 马吕斯定律 马吕斯定理 横波 透射','optics',['as']],
 ['Young’s double slit','杨氏双缝干涉','studio.html#interference','Wave Studio 波动实验室 young double slit interference fringe spacing coherent phase difference AS 9702 8.3 叠加 明纹 暗纹 条纹间距 光程差 相位差 相干','optics',['as']],
 ['Charge flow in RC circuits','RC 电路中的电荷流动','labs.html#flow','3D charge flow current electrons 电流 电子 电路','electricity',['a2']],
 ['Capacitor plates','电荷分离与平行板','capacitance.html#plates','charge separation capacitor farad 电容 电压 电场 孤立球 法拉','electricity',['a2']],
 ['Capacitor networks','电容器串并联','capacitance.html#networks','series parallel','electricity',['a2']],
 ['Energy stored','电容器储能','capacitance.html#storage','V Q graph energy','electricity',['a2']],
 ['RC circuits','充电与放电','capacitance.html#rc','charging discharge time constant 时间常数 充放电','electricity',['a2']],
 ['Random decay','随机衰变','nuclear.html#random','activity radioactivity 活度 放射性','nuclear',['ig','a2']],
 ['Half-life','半衰期','nuclear.html#half','exponential decay 指数衰减','nuclear',['ig','a2']],
 ['Mass defect','质量亏损与结合能','nuclear.html#mass','binding energy','nuclear',['a2']],
 ['Binding energy curve','平均结合能曲线','nuclear.html#curve','fusion fission nuclear reactions Fe 铁 聚变 裂变 核反应','nuclear',['a2']],
 ['Photoelectric effect','光电效应','quantum.html#intro','work function threshold photon 光子 频率 逸出功 阈频','quantum',['a2']],
 ['Photoelectric lab','光电实验','quantum.html#lab','光电效应实验 stopping potential photocurrent 遏止电压 光电流','quantum',['a2']],
 ['Electron diffraction','电子衍射','quantum.html#diffraction','de Broglie 德布罗意','quantum',['a2']],
 ['Line spectra','线状光谱','quantum.html#spectra','hydrogen emission absorption energy levels 氢 发射 吸收 能级','quantum',['a2']],
 ['Phase changes','物态变化','phase.html',
  'phase state change changes of state states of matter solid liquid gas ice water steam heating cooling curve temperature melting freezing boiling vaporisation vaporization condensation fusion specific heat capacity specific latent heat kinetic theory particles kinetic energy potential energy internal energy hydrogen bonds thermodynamics '+
  '相变 状态变化 热学 热力学 固液气 固态 液态 气态 冰水 水的三态 水蒸气 加热曲线 冷却曲线 温度 热量 熔化 融化 凝固 沸腾 汽化 液化 比热容 比潜热 粒子 分子动理论 动能 势能 内能 氢键','thermal',['ig','a2']]
];
for(const [en,zh,url,alias,key,levels] of physicsLabs){
 const [topic,name,,tags]=physicsTopics[key];
 const extra=key==='electricity'&&levels.length===1&&levels[0]==='a2'?'capacitance capacitor 电容器 电子':'';
 // Shared course modules have an apparatus-only view in the lab catalogue.
 const labUrl=/^(capacitance|quantum|nuclear)\.html#/.test(url)?url.replace('#','?view=lab#'):url;
 register(1,'',levels)('labs',en,zh,labUrl,key,[alias,topic,name,tags,extra].join(' '))
}
const coreBonds=[
 ['Electron transfer','离子键与电子转移','ionic','ionic dot cross shell charge ions NaCl MgCl2 KCl MgO Al2O3 离子 电荷 点叉图 价电子'],
 ['Mobile ions','离子导电','current','lattice molten aqueous conductivity NaCl 熔融 水溶液 导电 晶格 固态'],
 ['Names & formulae','离子命名与配平','naming','naming cation anion charges balancing ammonium copper CuO Cu2O 化学式 阴离子 阳离子 配平 原子团 铵根'],
 ['Metallic bonding','金属键与离域电子','metal','electrons deformation conduction malleable ductile lattice 滑动 延展性 导电 金属晶格'],
 ['Shared pairs','共价键与配位键','pairs','covalent coordinate dative dot and cross HCN C2H2 PCl5 NH4 Al2Cl6 CO HCl HBr SO2 NH3 点叉图 电子对 共用 三键'],
 ['Covalent structures','共价结构与性质','networks','diamond graphite silica fullerene C60 SiO2 water 3D 金刚石 石墨 二氧化硅 富勒烯 巨型共价 晶体 简单分子'],
 ['VSEPR in 3D','电子域与分子形状','shapes','lone pair angle shape CH4 H2O NH3 BeCl2 BF3 SO2 CO2 PCl5 CH3 孤对电子 键角 分子构型 空间结构 价层电子对互斥']
];
coreBonds.forEach(([en,zh,id,tags])=>register(2)('labs',en,zh,'bonding.html#'+id,'coreBonds','chemical bonding 化学键 互动 实验 '+tags));
register(2)('labs','Draw ionic diagrams','离子点叉图练习','bonding.html#ionic-practice','chemPractice','ionic ions shells dot cross electron charge NaCl MgCl2 KCl MgO Al2O3 化学键 价电子 电子层 电荷 方括号 作图 练习');
register(2)('labs','Naming compounds','化合物命名练习','naming.html','chemPractice','names formulae nomenclature molecule molecular ion ionic C1 化学键 分子化合物 离子化合物 化学式 英文名 无机 命名 练习');
register(2)('labs','Polarity & forces quiz','极性与分子间作用力自测','chemistry.html#summary','chemPractice','forces IMF polarity review 分子 作用力 极性 考点 练习');
const chem=[
 ['Molecular shape & polarity','分子形状与极性','shape','dipole electronegativity lone pairs 键角 极性 电负性 偶极 孤对电子 H2O CO2 NH3 VSEPR'],
 ['Intermolecular forces','分子间作用力','imf','IMF London dispersion id-id pd-pd 范德华力 接触点 电子数 hydrogen bonding 氢键'],
 ['Group trends','族趋势与熔点沸点','trends','halogens hydrides group 14 group 15 group 16 group 17 MP BP 卤素 氢化物 周期表'],
 ['Hydrogen bonding in water','氢键与水的性质','water','water ice density viscosity volatility solubility surface tension 冰 密度 黏度 粘度 挥发性 溶解性 表面张力'],
];
chem.forEach(([en,zh,id,tags])=>register(2)('labs',en,zh,'chemistry.html#'+id,'bonding','chemical bonding 化学键 分子 互动 模型 interactive '+tags));
models.forEach(([, ,en,zh],i)=>{
 register(i,'',i===1?['ig','as']:[])('models',en,zh,'model:'+i,'3D','rotate interactive 三维模型 旋转'+
   (i===1?' atom nucleus nuclear physics 原子结构 原子核 核物理':'')+
   (i===2?' sodium chloride ionic bonding brittle brittleness repulsion 晶体 离子键 钠离子 氯离子 脆性 易碎 脆裂 相斥':'')+
   (i===5?' psychology perception illusion 心理学 视知觉 视觉错觉':''));
});
const library=$('courses'), finder=$('finder'), quick=$('quick'), query=$('query');
const allIcon='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z';
const subjectList=[-1,...models.map((_,i)=>i)];
const subjectName=i=>models[i]||['All subjects','全部学科'];
const physicsLevel=s=>physicsLevels.includes(s)?s:'';
const subjectLabel=i=>subjectName(i)[0]+' '+cn(subjectName(i)[1]);
const folderLinks=models.map(([en,zh],i)=>({i,en,zh,path:'#'+keys[i],type:'subjects',tag:'',keywords:i===1?'9702':i===2?'9701':i===5?'心理 psychology psych':''}));
let current=-1,currentType='files',currentStage='';
const courseNav=createCourseNav();
const {labPath}=courseNav;
const labEntries=records.filter(r=>r.type==='labs'||r.type==='models');
const supportsLevel=(r,s)=>!s||r.levels.includes(s);
const physicsEntries=labEntries.filter(r=>r.i===1);
const topicNames=new Map(Object.entries(physicsTopics).map(([key,[,zh]])=>[zh,key]));
const physicsKey=r=>r.type==='models'?'nuclear':r.tag;
// Use one destination per collection. A subject and level survive the switch.
function areaLinks(i,stage,active){
 return ['papers','files','labs'].filter(type=>type!==active).map(type=>{
  const [en,zh,icon]=groups[type],href=type==='labs'?labPath(i,stage):courseNav.path(i,stage,type);
  return '<a href="'+href+'">'+graphic(icon)+en+' '+cn(zh)+arrow+'</a>'
 }).join('')
}
$('labMenu').innerHTML=subjectList.map(i=>'<a href="'+labPath(i)+'">'+
 graphic(i<0?groups.labs[2]:courseNav.symbols[i])+(i<0?'All labs '+cn('全部实验室'):subjectLabel(i))+'</a>').join('');
// The homepage reads the local summary without loading the timetable bundle.
function nextExam(){
 const target=$('nextExam');
 if(!target)return;
 target.textContent='2027';
 try{
  const items=JSON.parse(localStorage.getItem('utopia.exams.next.v1'))?.events;
  if(!Array.isArray(items))return;
  const now=Date.now(),en=root.classList.contains('en');
  const active=items.filter(p=>p.until>now&&Number.isFinite(p.at)&&Number.isFinite(p.offset));
  const open=p=>Number(Boolean(p.end)&&p.at<=now);
  const p=active.sort((a,b)=>open(a)-open(b)||a.at-b.at)[0];
  if(!p)return;
  const today=new Date(now+p.offset*60000).toISOString().slice(0,10);
  const days=(Date.parse(p.start+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000;
  const left=days>0?days+(en?(days===1?' day':' days'):' 天'):p.end?(en?'Window open':'窗口开放中'):(en?'Today':'今天');
  target.textContent=p.code+' · '+left;
 }catch{}
}
nextExam();
window.addEventListener('pageshow',nextExam);
window.addEventListener('storage',e=>{if(e.key==='utopia.exams.next.v1')nextExam()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)nextExam()});
setInterval(()=>{if(!document.hidden)nextExam()},60000);
function rowItem(r,context=false){
 const [en,zh,d]=groups[r.type]||['Subject','学科','M3 6h7l2 2h9v12H3z'];
 const tag=r.levels?.length?r.levels.join(' / ').toUpperCase():r.type==='labs'?'':r.tag;
 const info=r.exam?'2027 · Countdown '+cn('倒计时'):context&&r.g5?'G5 · UK Admissions '+cn('英国加试'):context?models[r.i][0]+' · '+en+' '+cn(zh)+(tag?' · '+tag:''):tag;
 const contents='<span class="glyph">'+graphic(d)+'</span><span class="rowname">'+r.en+' '+cn(r.zh)+'</span><small>'+info+'</small>';
 return r.path.startsWith('model:')||r.fileId?'<button type="button" class="resource" data-action="'+r.path+'">'+contents+'</button>':'<a class="resource" href="'+r.path+'"'+(!context&&r.type==='files'?' download':'')+'>'+contents+'</a>'
}
// All subjects share this shelf. Switching between downloads and videos
// preserves both filters. Physics also carries its Cambridge stage into labs.
function options(){
 $('pick').innerHTML=subjectList.map(i=>{
  const [en,zh]=i<0&&!root.classList.contains('en')?['All','全部学科']:subjectName(i);
  return '<option value="'+i+'">'+en+(root.classList.contains('en')?'':' · '+zh)+'</option>'
 }).join('');
 $('pick').value=current
}
$('pick').onchange=()=>{
 const i=+$('pick').value;
 location.hash=!currentType&&i<0?'#subjects':courseNav.path(i,currentStage,currentType)
};
$('lang').addEventListener('click',()=>{
 nextExam();
 options();
 if(!labBox.hidden)compactFilters();
 updateFileHint();
 $('labQuery').placeholder=root.classList.contains('en')?'Search labs':'Search labs · 搜索实验和模型'
});
if(root.classList.contains('en'))$('labQuery').placeholder='Search labs';
const resourcesFor=(i,type,stage)=>records.filter(r=>
 !r.hidden&&r.type===type&&(i<0||r.i===i)&&(!stage||r.stage===stage)
);
const pastPapers=paperCatalog.flatMap(s=>['ig','al'].map(level=>{
 const ig=level==='ig',sample=ig&&s.igSpecimen,title=ig?'IGCSE':'AS & A Level';
 return {i:s.i,type:'papers',levels:ig?['ig']:['as','a2'],tag:s[level],
  en:title+' '+s.en+' · '+s[level]+(sample?' · Specimen':''),zh:s.zh+(sample?'官方样卷':'历年真题'),
  keywords:'CIE Cambridge 试卷 评分标准 答案 '+(sample?'样卷 specimen 2027 ':'past papers 真题 ')+(ig?'IG':'A Level'),
  path:paperUrl(s,level)};
}));
const gradeSearch=contestCatalog.flatMap(s=>['CIE','Edexcel','OxfordAQA'].map(board=>({
 i:s.i,type:'grades',levels:['as','a2'],tag:board,
 en:board+' '+s.en+' · Grade boundaries',zh:s.zh+'中国考区分数线趋势',
 keywords:'alevel A Level 中国大陆 历年分数线 变化 等级 grade thresholds China '+(board==='CIE'?(s.al||'9709'):board==='Edexcel'?'爱德思 IAL':'牛津 AQA'),
 path:'grade-boundaries.html?board='+board.toLowerCase()+'&subject='+s.key
})));
const ibSearch=ibCatalog.flatMap(s=>['sl','hl'].map(stage=>({
 i:s.i,type:'papers',stage,tag:'IB '+stage.toUpperCase(),en:'IB '+s.en+' '+stage.toUpperCase(),zh:s.zh+'历年真题',
 keywords:'IBDP past papers 试卷 真题 答案 评分标准 markscheme 2025 M25 '+(s.specimen?'样卷 specimen ':'')+
  (s.key==='math-aa'?'analysis approaches 分析与方法':s.key==='math-ai'?'applications interpretation 应用与解释':''),
 path:ibUrl(s,stage)
})));
const competitionSearch=contestCatalog.flatMap(s=>s.events.map(([id,name,en,zh])=>({
 i:s.i,type:'contests',en:en.startsWith(name)?en:name+' · '+en,zh,tag:'',
 keywords:id+' 竞赛 真题 试卷 答案 competitions '+(id==='NEC'?'全美经济学挑战赛 样题':id==='IPsyO'?'心理学奥赛 心理竞赛 样题':''),
 path:contestUrl(s,id)
})));
const boardSearch=[];
for(const s of contestCatalog)for(const board of ['edexcel','aqa']){
 for(const level of examBoards.levels){
  const codes=examBoards.codes(board,s.key,level);
  if(!codes)continue;
  const title=examBoards.title(board,level),uk=examBoards.uk(level);
  const levels=level==='ial'?['as','a2']:[{ig:'ig',gcse:'ig',as:'as',al:'a2'}[level]];
  const desc=examBoards.labels[level],prefix=title+(uk?' UK':'');
  boardSearch.push({i:s.i,type:'papers',levels,tag:prefix,
   en:prefix+' '+desc+' '+s.en,zh:s.zh+(level==='ig'&&board==='aqa'&&s.key==='economics'?'样卷':'历年真题'),
   keywords:codes+' '+(board==='edexcel'?'Pearson 爱德思':uk?'AQA 英国':'Oxford AQA 牛津')+' '+(uk?'UK 英国':level==='ig'?'IGCSE 国际':'IAL International A Level')+' past papers 试卷 答案 真题',
   path:examBoards.href(board,s.key,level)});
 }
}
for(const s of contestCatalog){
 for(const [id,name,en,zh] of s.events){
  for(const [view,label,cnLabel,keywords] of [
   ['calendar','Calendar','竞赛日历','报名 时间 截止 倒计时 日期 dates'],
   ['marks','Cut-offs','历年分数线','奖项 金奖 银奖 趋势 cutoffs scores']
  ])competitionSearch.push({i:s.i,type:'contests',en:name+' · '+label,zh:cnLabel,tag:'',
   keywords:id+' '+en+' '+zh+' '+keywords,path:'competitions.html?view='+view+'&event='+id+(view==='calendar'?'&region=all':'')});
 }
}
function hasPapers(i,stage){
 return ((!stage||['ig','as','a2'].includes(stage))&&contestCatalog.some(s=>i<0||s.i===i))||
  ((!stage||['sl','hl'].includes(stage))&&ibCatalog.some(s=>i<0||s.i===i));
}
let archiveView='examRows';
function paperLinks(i,stage){
 if(!hasPapers(i,stage))return '';
 const subjects=paperCatalog.filter(s=>(i<0||s.i===i)&&!['sl','hl'].includes(stage));
 const contestSubjects=contestCatalog.filter(s=>(i<0||s.i===i)&&!['sl','hl'].includes(stage));
 const ib=ibCatalog.filter(s=>(i<0||s.i===i)&&(!stage||['sl','hl'].includes(stage)));
 const row=(k,links)=>{
  const icon='<span class="archive-icon" style="background:'+models[k][4]+';color:'+models[k][5]+'">'+graphic(courseNav.symbols[k])+'</span>';
  const title=i<0?'<strong>'+icon+'<span>'+subjectLabel(k)+'</span></strong>':'';
  return '<div class="archive-row">'+title+'<div class="archive-options'+(k===0&&links.length===4?' ib-pairs':'')+'">'+links.join('')+'</div></div>';
 };
 const rows=contest=>(contest?contestSubjects:subjects).map(s=>{
  const links=contest?s.events.map(([id,name,en,zh])=>
   '<a href="'+contestUrl(s,id)+'" title="'+en+' · '+zh+'">'+name+(id==='Bowl'?' '+cn('物理碗'):id==='NEC'?' '+cn('样题'):'')+'</a>'
  ):['ig','as','a2'].filter(key=>!stage||stage===key).map(key=>{
   const label={ig:'IGCSE',as:'AS',a2:'A2'}[key];
   const code=key==='ig'?s.ig:s.al;
   const sample=key==='ig'&&s.igSpecimen;
   const caption=sample?'<span>IG '+cn('样卷')+'<span class="only-en">specimen</span></span>':label;
   return '<a href="'+paperUrl(s,key)+'" aria-label="'+s.en+' '+label+' '+code+(sample?' specimen':'')+'">'+caption+
    '<small>'+code+'</small></a>';
  });
  return row(s.i,links);
 }).join('');
 const panels=[];
 const past=cn('历年真题')+'<span class="only-en"> papers</span>';
 if(subjects.length)panels.push(['examRows','CIE',rows(false)]);
 for(const board of ['edexcel','aqa']){
  if(!contestSubjects.length)continue;
  const title=board==='aqa'?'AQA':'Edexcel';
  const choices=[['ig','ig','IGCSE'],['as','ial','AS'],['a2','ial','A2']];
  const content=uk=>contestSubjects.map(s=>{
   const links=choices.filter(([k])=>!stage||k===stage).map(([k,l,label])=>{
    const level=uk?{ig:'gcse',as:'as',a2:'al'}[k]:l;
    const codes=examBoards.codes(board,s.key,level);
    if(!codes)return '';
    const sample=level==='ig'&&board==='aqa'&&s.key==='economics';
    const text=uk?examBoards.labels[level]:label;
    let hint=codes.split(' ')[0];
    if(sample)hint=cn('样卷')+'<span class="only-en">Specimen</span>';
    if(level==='ial'&&board==='edexcel'){
     const units=codes.split(' ').filter(c=>c.startsWith(hint.slice(0,4))&&examBoards.unitStage(c)===k);
     hint=s.key==='mathematics'?(k==='as'?'P1 · P2':'P3 · P4'):units[0]+'–'+units.at(-1).slice(-2);
    }
    return '<a href="'+examBoards.href(board,s.key,level,k)+'" aria-label="'+title+' '+s.en+' '+text+'">'+text+' <small>'+hint+'</small></a>';
   }).filter(Boolean);
   return links.length?row(s.i,links):'';
  }).join('');
  const domestic=content(true),international=content(false);
  if(!international){
   if(domestic)panels.push([board+'Rows',title+' UK','<div class="board-links" data-courses="uk">'+domestic+'</div>']);
   continue
  }
  panels.push([board+'Rows',title,
   (domestic?'<div class="board-region" role="group" aria-label="Curriculum · 课程"><button type="button" aria-pressed="true" data-region="international">'+
    (board==='aqa'?'OxfordAQA':'International')+' '+cn('国际')+'</button><button type="button" aria-pressed="false" data-region="uk">'+title+' UK '+cn('英国')+'</button></div>':'')+
   '<div class="board-links" data-courses="international">'+international+'</div><div class="board-links" data-courses="uk" hidden>'+domestic+'</div>']);
 }
 if(ib.length){
  const levels=stage?[stage]:['sl','hl'];
  const content=[...new Set(ib.map(s=>s.i))].map(k=>row(k,ib.filter(s=>s.i===k).flatMap(s=>
   levels.map(l=>{
    const level=l.toUpperCase(),prefix=k===0?s.key.slice(-2).toUpperCase()+' ':'';
    const label=(prefix||'IB ')+level+(stage?' '+past:'');
    return '<a href="'+ibUrl(s,l)+'" aria-label="IB '+s.en+' '+level+' past papers">'+label+'</a>';
   })
  ))).join('');
  panels.push(['ibRows','IB',content]);
 }
 if(contestSubjects.length){
  const filter=i<0?'':'&subject='+contestSubjects[0].key;
  panels.push(['contestRows',cn('竞赛')+'<span class="only-en">Contests</span>',
   '<div class="archive-options hub-links"><a href="competitions.html?view=calendar'+filter+'">Calendar '+cn('竞赛日历')+'</a>'+
   '<a href="competitions.html?view=marks'+filter+'">Cut-offs '+cn('历年分数线')+'</a>'+
   '<a href="competitions.html?view=g5'+(keys[i]==='psychology'?'&amp;major=psychology':'')+'">G5 Tests '+cn('英国加试')+'</a></div>'+rows(true)]);
 }
 const active=panels.some(p=>p[0]===archiveView)?archiveView:panels[0][0];
 const tabs=panels.length>1?'<div role="group" aria-label="Paper type · 试卷类型">'+panels.map(([id,label])=>
  '<button type="button" aria-controls="'+id+'" aria-pressed="'+(id===active)+'">'+label+'</button>').join('')+'</div>':'';
 const boardKey=({edexcelRows:'edexcel',aqaRows:'oxfordaqa'})[active]||'cie';
 const gradeLink=contestSubjects.length&&stage!=='ig'?'<a class="grade-link" '+(['contestRows','ibRows'].includes(active)?'hidden ':'')+'href="grade-boundaries.html?board='+boardKey+
  (i>=0?'&amp;subject='+contestSubjects[0].key:'')+(stage?'&amp;stage='+(stage==='as'?'as':'cf'):'')+'">'+
  '<span class="only-en">A Level grade boundaries · Mainland China</span>'+cn('中国考区 A Level 分数线趋势')+'</a>':'';
 const bar=tabs||gradeLink?'<div class="archive-bar">'+tabs+gradeLink+'</div>':'';
 return '<section class="archive-panel'+(i<0?' all-archives':'')+'" aria-label="Exam papers · 查找试卷">'+
  bar+panels.map(([id,,html])=>'<div id="'+id+'"'+(id===active?'':' hidden')+'>'+html+'</div>').join('')+'</section>';
}
$('resources').addEventListener('click',e=>{
 const region=e.target.closest('.board-region button');
 if(region){
  const panel=region.parentElement.parentElement;
  for(const b of region.parentElement.children)b.setAttribute('aria-pressed',String(b===region));
  for(const group of panel.querySelectorAll('[data-courses]'))group.hidden=group.dataset.courses!==region.dataset.region;
 }
 const tab=e.target.closest('.archive-bar [aria-controls]');
 if(tab){
  archiveView=tab.getAttribute('aria-controls');
  for(const b of tab.parentElement.children){
   $(b.getAttribute('aria-controls')).hidden=b!==tab;
   b.setAttribute('aria-pressed',b===tab);
  }
 }
 if(region||tab){
  const root=e.target.closest('.archive-panel');
  const grade=root.querySelector('.grade-link');
  const active=root.querySelector('.archive-bar [aria-pressed=true]')?.getAttribute('aria-controls');
  if(grade&&active){
   grade.hidden=['contestRows','ibRows'].includes(active)||!!$(active).querySelector('[data-region=uk][aria-pressed=true]');
   const url=new URL(grade.href);
   url.searchParams.set('board',({edexcelRows:'edexcel',aqaRows:'oxfordaqa'})[active]||'cie');
   grade.href=url.href;
  }
 }
});
function breadcrumb(i,type){
 const home='<a href="#top">Home '+cn('首页')+'</a>';
 const category=type==='labs'?'<a href="#labs">Labs '+cn('实验室')+'</a>':
  '<a href="#subjects">Subjects '+cn('学科')+'</a>';
 const subject=i>=0&&type&&type!=='labs'?'<a href="#'+keys[i]+'">'+subjectLabel(i)+'</a>':'';
 return [home,subject||((i>=0||!type)?category:'')].filter(Boolean).join('<span aria-hidden="true">/</span>')
}
function subjectOverview(i,stage){
 const count=labEntries.filter(r=>r.i===i&&(i!==1||supportsLevel(r,physicsLevel(stage)))).length;
 const [,,en,zh,tint,ink]=models[i];
 const files=resourcesFor(i,'files',stage).length;
 const allFiles=resourcesFor(i,'files','').length;
 const videos=resourcesFor(i,'videos',stage).length;
 const contest=contestCatalog.find(s=>s.i===i);
 const link=(url,d,title,zh,status)=>'<a class="entry-link" href="'+url+'"><span class="glyph">'+graphic(d)+'</span>'+
  '<span><strong>'+title+' '+cn(zh)+'</strong><small>'+status+'</small></span>'+arrow+'</a>';
 const downloads=allFiles?link(courseNav.path(i,files?stage:'','files'),groups.files[2],'Study files','学习资料',
  (files||allFiles)+((files||allFiles)===1?' file ':' files ')+cn('· '+(files||allFiles)+' 份资料')+(files?'':' · All stages '+cn('全部阶段'))):'';
 const video=videos?link(courseNav.path(i,stage,'videos'),groups.videos[2],'Videos','视频',videos+' videos '+cn('个视频')):'';
 const events=contest?link('competitions.html?view=calendar&subject='+contest.key,groups.contests[2],'Competitions','竞赛','Calendar '+cn('· 竞赛日历')):'';
 const labs='<a class="entry-link lab-link" href="'+labPath(i,stage)+'" style="--tint:'+tint+';--tone:'+ink+'">'+
  '<span class="specimen-art"><canvas data-preview="'+i+'" aria-hidden="true"></canvas></span>'+
  '<span><strong>Labs '+cn('实验室')+'</strong><small>'+
  (count===1?en+' '+cn(zh):count+' activities '+cn('· '+count+' 项互动'))+'</small></span>'+arrow+'</a>';
 const papers=paperLinks(i,stage);
 return '<div class="entry-links">'+labs+downloads+video+events+'</div>'+
  (papers?'<h2 class="archive-title">Past papers '+cn('真题与样卷')+'</h2>'+papers:'')
}
function emptyShelf(type){
 const [en,zh]=type==='videos'?['No videos published yet','暂无已发布的视频']:type==='papers'?
  ['No papers listed for this level','这个阶段暂无试卷']:['No downloads here yet','这个分类暂时没有可下载的资料'];
 const reset=currentStage?'<a href="'+courseNav.path(current,'',type)+'">See all stages '+cn('查看全部阶段')+' →</a>':'';
 return '<div class="shelf-empty">'+graphic(groups[type][2])+'<p>'+en+cn(zh)+'</p>'+reset+'</div>'
}
const fileQuery=$('fileQuery');
function updateFileHint(){
 fileQuery.placeholder=root.classList.contains('en')?'Filter files by title or code':'Filter files · 文件名或大纲代码'
}
updateFileHint();
// Filter the visible shelf only. Never send the search text with a file request.
function filterFiles(){
 const words=fileQuery.value.trim().split(/\s+/).map(norm).filter(Boolean);
 let matches=0,total=0;
 for(const section of $('resources').querySelectorAll('.collection')){
  const heading=section.querySelector('h3').textContent;
  const order=section.querySelector('.orderOpen');
  if(order)order.hidden=words.length>0;
  let visible=0;
  for(const item of section.querySelectorAll('.resource')){
   const index=norm(heading+' '+item.textContent);
   const show=words.every(term=>index.includes(term));
   (item.closest('.managedRow')||item).hidden=!show;
   if(show)visible++;
   total++
  }
  matches+=visible;section.hidden=visible===0
 }
 $('fileCount').hidden=!words.length||!total;
 if($('fileCount').hidden)return;
 $('fileCount').innerHTML='<span>'+(matches?matches+' / '+total+' files '+cn('· 匹配 '+matches+' 份资料'):'No results '+cn('未找到匹配的资料'))+'</span>'+
  '<button type="button">Clear filter '+cn('清除筛选')+'</button>';
 $('fileCount').querySelector('button').onclick=()=>{fileQuery.value='';filterFiles();fileQuery.focus()}
}
fileQuery.oninput=filterFiles;
function renderDirectory(i,type,stage){
 labObserver.disconnect();
 $('shelfMail').hidden=!!type||i<0;
 $('findInShelf').hidden=type!=='papers';
 $('fileSearch').hidden=type!=='files';
 $('fileCount').hidden=true;
 $('shelfPath').innerHTML=breadcrumb(i,type);
 $('currentName').innerHTML=!type?subjectLabel(i):type==='files'?'Library '+cn('学习资料'):groups[type][0]+' '+cn(groups[type][1]);
 $('subjectLinks').innerHTML=subjectList.map(k=>{
  const path=!type&&k<0?'#subjects':courseNav.path(k,stage,type);
  return '<a href="'+path+'"'+(k===i?' aria-current="page"':'')+'>'+
   graphic(k<0?allIcon:courseNav.symbols[k])+'<span>'+subjectLabel(k)+'</span></a>'
 }).join('');
 options();
 $('filters').hidden=!type;
 $('accessBar').hidden=type!=='files'||!window.utopiaLibrary?.manager;
 courseNav.overview(i,stage);
 if(!type){
  $('filters').replaceChildren();
  $('resources').innerHTML=subjectOverview(i,stage);
  labObserver.observe($('resources').querySelector('canvas'));
  return
 }
 $('filters').innerHTML=areaLinks(i,stage,type);
 if(type==='papers'){
  $('resources').innerHTML=paperLinks(i,stage)||emptyShelf(type);
  return
 }
 const rows=resourcesFor(i,type,stage);
 const sets=new Map();
 for(const row of rows){
  const key=row.i+'-'+row.stage;
  if(!sets.has(key))sets.set(key,[]);
  sets.get(key).push(row)
 }
 // Keep collection headings in the same order as the rail, preserving all manual file ranks.
 const ordered=[...sets.values()].sort(([a],[b])=>a.i-b.i||courseNav.stageIndex(a.stage)-courseNav.stageIndex(b.stage));
 $('resources').innerHTML=ordered.map(items=>{
  if(type==='files')items.sort(window.utopiaLibrary.compareFiles);
  const first=items[0],label=subjectLabel(first.i)+' · '+courseNav.stageName(first.i,first.stage);
  const order=type==='files'&&window.utopiaLibrary.manager&&items.filter(r=>r.fileId).length>1?
   '<button class="setAccess orderOpen" data-order="'+first.i+'-'+first.stage+'">'+graphic('M4 6h16M4 12h16M4 18h16')+'Reorder '+cn('调整排序')+'</button>':'';
  return '<section class="collection"><div class="row"><h3>'+label+'</h3>'+order+'</div>'+
   items.map(r=>{
    const link=rowItem(r);
    if(type!=='files')return link;
    if(!window.utopiaLibrary?.manager){
     if(!r.previewable)return link;
     return '<div class="managedRow">'+link+'<button class="setAccess" type="button" data-pdf-view="'+r.fileId+'">Preview '+cn('预览')+'</button></div>';
    }
    const action=r.fileId?'<button class="setAccess" data-settings="'+r.fileId+'">'+graphic('M12 5v14M4 8h5m6 0h5M4 16h10m4 0h2M9 6v4h6V6zM14 14v4h4v-4z')+' Settings '+cn('下载要求设置')+'</button>':
     '<span class="legacyAccess">Public PDF '+cn('原站公开文件')+'</span>';
    return '<div class="managedRow">'+link+action+'</div>'
   }).join('')+'</section>'
 }).join('')||emptyShelf(type);
 if(type==='files')filterFiles()
}

const labBox=$('labSpace'),labQuery=$('labQuery'),labResults=$('labResults');
const labObserver=new ResizeObserver(entries=>{
 for(const item of entries){
  const canvas=item.target;
  if(canvas.isConnected)paint(canvas,+canvas.dataset.preview,1.2,true)
 }
});
$('theme').addEventListener('click',()=>{
 for(const canvas of document.querySelectorAll('canvas[data-preview]'))paint(canvas,+canvas.dataset.preview,1.2,true)
});
function compactFilters(){
 const option=(key,[en,zh])=>'<option value="'+key+'">'+en+(root.classList.contains('en')?'':' · '+zh)+'</option>';
 $('labPick').innerHTML=subjectList.map(k=>option(k,subjectName(k))).join('');
 $('labPick').value=current;
 $('topicPick').parentElement.hidden=current!==1;
 if(current!==1)return;
 $('topicPick').innerHTML=option('',['All topics','全部分类'])+Object.entries(physicsTopics)
  .filter(([key])=>physicsEntries.some(r=>physicsKey(r)===key&&supportsLevel(r,currentStage)))
  .map(([key,[en,zh]])=>option(key,[en.replace(/ physics$/,''),zh])).join('');
 $('topicPick').value=activeTopic
}
$('labPick').onchange=()=>{location.hash=labPath(+$('labPick').value)};
$('topicPick').onchange=()=>{location.hash=labPath(1,currentStage,$('topicPick').value)};
function labFilters(i){
 $('labSubjects').innerHTML=subjectList.map(k=>{
  const count=k<0?labEntries.length:labEntries.filter(r=>r.i===k).length;
  const label=k<0?'All '+cn('全部'):subjectLabel(k);
  return '<a href="'+labPath(k)+'"'+(i===k?' aria-current="page"':'')+'>'+
   graphic(k<0?allIcon:courseNav.symbols[k])+
   '<span>'+label+'</span><b>'+count+'</b></a>'
 }).join('')
}
let activeTopic='';
function physicsOptions(){
 const options=$('physicsTopic'),focused=options.contains(document.activeElement);
 const choices=[['',['All topics','全部分类','','','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z']],...Object.entries(physicsTopics)];
 options.innerHTML=choices.map(([key,[en,zh,,,icon]])=>{
  if(key&&!physicsEntries.some(r=>physicsKey(r)===key&&supportsLevel(r,currentStage)))return '';
  return '<a href="'+labPath(1,currentStage,key)+'"'+(activeTopic===key?' aria-current="page"':'')+'>'+
   graphic(icon)+'<span>'+en.replace(/ physics$/,'')+' '+cn(zh)+'</span></a>'
 }).join('');
 if(focused)options.querySelector('[aria-current]').focus({preventScroll:true})
}
function physicsFilters(topic){
 activeTopic=Object.hasOwn(physicsTopics,topic)&&physicsEntries.some(r=>
  physicsKey(r)===topic&&supportsLevel(r,currentStage))?topic:'';
 const focused=document.activeElement.closest('#physicsStages a');
 $('physicsStages').innerHTML=['',...physicsLevels].map(s=>{
  const rows=physicsEntries.filter(r=>supportsLevel(r,s));
  const keep=rows.some(r=>physicsKey(r)===activeTopic)?activeTopic:'';
  return '<a href="'+labPath(1,s,keep)+'"'+(s===currentStage?' aria-current="page"':'')+'>'+
   (s?s.toUpperCase():'All '+cn('全部阶段'))+'<b>'+rows.length+'</b></a>'
 }).join('');
 if(focused)$('physicsStages').querySelector('[aria-current]').focus({preventScroll:true});
 physicsOptions()
}
function physicsSection(rows){
 const key=physicsKey(rows[0]),[en,zh,url,,icon]=physicsTopics[key];
 const title=en+' '+cn(zh);
 const heading=url&&(!currentStage||currentStage==='a2')?
  '<a href="'+url+'">'+title+' <span aria-hidden="true">↗</span></a>':title;
 return '<section class="physics-section"><h2>'+graphic(icon)+'<span>'+heading+'</span></h2>'+
  rows.map(r=>{
   const model=r.type==='models';
   const link=model?'<button type="button" data-action="'+r.path+'" aria-haspopup="dialog"':'<a href="'+r.path+'"';
   return link+' class="experiment">'+(model?'<canvas data-preview="1" aria-hidden="true"></canvas>':'')+
    '<span>'+r.en+(model?' · 3D':'')+' '+cn(r.zh)+'</span>'+
    (!currentStage?'<small>'+r.levels.join(' / ').toUpperCase()+'</small>':'')+
    arrow+(model?'</button>':'</a>')
  }).join('')+'</section>'
}
function labModel(r){
 const i=r.i,[,,en,zh,tint,ink,desc,local]=models[i];
 return '<button class="specimen" data-action="'+r.path+'" style="--tint:'+tint+';--tone:'+ink+'">'+
  '<span class="specimen-art"><canvas aria-hidden="true" data-preview="'+i+'"></canvas><span>'+cube+' 3D</span></span>'+
  '<span class="specimen-copy"><span class="specimen-subject">'+subjectLabel(i)+'</span>'+
  '<strong>'+en+' '+cn(zh)+'</strong>'+
  (current>=0?'<span class="specimen-note">'+desc+' '+cn(local)+'</span><span class="open-model">Open model '+cn('打开模型')+'</span>':'')+
  '</span></button>'
}
function labTopic(rows){
 const {i,tag}=rows[0],[en,zh,path]=topics[tag];
 const title=en+' '+cn(zh);
 return '<section class="lab-topic" style="--topic:'+models[i][5]+'">'+
  '<div class="topic-subject">'+graphic(courseNav.symbols[i])+subjectLabel(i)+'</div>'+
  '<h2>'+(path?'<a href="'+path+'">'+title+' <span aria-hidden="true">↗</span></a>':title)+'</h2>'+
  rows.map(r=>'<a class="experiment" href="'+r.path+'"><span>'+r.en+' '+cn(r.zh)+'</span>'+arrow+'</a>').join('')+
  '</section>'
}
function renderLabs(){
 labObserver.disconnect();
 const term=labQuery.value.trim();
 const matches=term?new Set(find(term)):null;
 const physics=current===1;
 const entries=labEntries.filter(r=>(current<0||r.i===current)&&(!matches||matches.has(r))&&
  (!physics||(supportsLevel(r,currentStage)&&(!activeTopic||physicsKey(r)===activeTopic))));
 $('labHeading').querySelector('small').textContent=entries.length;
 $('labCount').innerHTML=term?entries.length+' '+(entries.length===1?'result':'results')+' '+cn('· '+entries.length+' 条结果'):'';
 labResults.classList.toggle('single-subject',current>=0);
 if(physics){
  const sections=Object.keys(physicsTopics).map(key=>entries.filter(r=>physicsKey(r)===key)).filter(rows=>rows.length);
  labResults.innerHTML='<div class="physics-groups">'+sections.map(physicsSection).join('')+'</div>'
 }else{
  const modelsHere=entries.filter(r=>r.type==='models');
  const topicsHere=Object.keys(topics).map(tag=>entries.filter(r=>r.type==='labs'&&r.tag===tag)).filter(rows=>rows.length);
  labResults.innerHTML=(modelsHere.length?'<div class="specimens">'+modelsHere.map(labModel).join('')+'</div>':'')+
   (topicsHere.length?'<div class="lab-topics">'+topicsHere.map(labTopic).join('')+'</div>':'')
 }
 if(!entries.length)labResults.innerHTML='<div class="lab-empty">No matching labs. '+cn('没有找到匹配的实验。')+
  '<button id="clearLab">Clear search '+cn('清空搜索')+'</button></div>';
 for(const canvas of labResults.querySelectorAll('canvas'))labObserver.observe(canvas)
}
labQuery.oninput=renderLabs;
labResults.addEventListener('click',e=>{
 if(!e.target.closest('#clearLab'))return;
 labQuery.value='';renderLabs();labQuery.focus()
});
const homeTitle=document.title;
const saltLink='#labs-chemistry-nacl';
function route(scroll=true){
 if($('model').open&&location.hash!==saltLink)$('model').close();
 const hash=location.hash.slice(1);
 const {view,type,i,stage,topic}=courseNav.read(hash);
 const inLab=view==='labs',isShelf=view==='shelf',physics=inLab&&i===1;
 const refining=physics&&!labBox.hidden&&current===1;
 if(type!=='files'||currentType!==type||current!==i||currentStage!==stage)fileQuery.value='';
 current=i;currentType=type;currentStage=stage;
 courseNav.close();
 for(const link of document.querySelectorAll('[data-area]')){
  if((isShelf||inLab)&&link.dataset.area===(currentType||'subjects'))link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current')
 }
 labBox.hidden=!inLab;
 library.hidden=!isShelf;
 $('homeContent').hidden=inLab||isShelf;
 const skip=document.querySelector('.skip');
 skip.href=inLab||isShelf?'#'+hash:'#subjects';
 skip.innerHTML=inLab||isShelf?'Skip to content '+cn('跳到正文'):'Skip to subjects '+cn('进入学科目录');
 skip.onclick=e=>{
  e.preventDefault();
  const target=$(inLab?'labHeading':isShelf?'currentName':'subjects');
  target.focus({preventScroll:true});target.scrollIntoView({block:'start'})
 };
 document.title=inLab||isShelf?((current<0?'':models[current][0]+' · ')+(currentType?groups[currentType][0]+' · ':'')+'Chris’s Utopia'):homeTitle;
 if(inLab){
  courseNav.overview(current,currentStage);
  $('labPath').innerHTML=breadcrumb(i,'labs');
  $('labHeading').innerHTML=(i<0?'Labs '+cn('实验室'):models[i][0]+' labs '+cn(models[i][1]+'实验'))+
   ' <small></small>';
  $('physicsFilters').hidden=!physics;
  if(physics)physicsFilters(topic);
  compactFilters();
  if(!refining){
   labQuery.value='';
   labFilters(current)
  }
  renderLabs();
  if(scroll&&!refining){$('labHeading').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
  if(location.hash===saltLink)openModel(2);
  return
 }
 labObserver.disconnect();
 labResults.replaceChildren();
 if(isShelf)renderDirectory(current,currentType,currentStage);
 if(!scroll)return;
 const anchor=['subjects','classroom'].includes(hash)?$(hash):null;
 if(anchor){
  anchor.focus({preventScroll:true});
  anchor.scrollIntoView({block:'start'});
  return
 }
 if(isShelf)$('currentName').focus({preventScroll:true});
 window.scrollTo({top:0,behavior:'instant'})
}

function openModel(i){
 $('model').showModal();
 show(i);art.focus({preventScroll:true});checkView()
}
$('model').addEventListener('close',()=>{
 checkView();
 if(location.hash===saltLink)history.replaceState(history.state,'',labPath(2))
});
document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const d of [finder,$('model'),$('mailbox')]){
 d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
}


// A query is matched only in memory. Never echo it as markup or pass it to analytics.
const norm=x=>x.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g,'');
function indexResource(r){
 const names=norm(r.en+r.zh),subject=r.g5?'':norm(models[r.i][0]+models[r.i][1]);
 const kind=groups[r.type]||['subjects','学科'];
 const codes=r.levels?.map(s=>(s==='ig'?'IGCSE ':'A Level ')+courseNav.stageName(r.i,s)).join(' ')||'';
 return {r,names,subject,text:names+subject+norm(kind[0]+kind[1]+(r.type==='labs'?'':r.tag)+r.keywords+codes+(labEntries.includes(r)?' labs 实验室 interactive 可视化':''))}
}
const g5Search=[
 ['G5','英国 G5 加试','英国本科 入学考试 申请 专业要求 牛剑 UCAS 大学 课程 按专业查 专业对照',''],
 ['G5 calendar','加试日历','报名 考期 考试时间 倒计时 中国考区','&section=calendar'],
 ['Oxford','牛津大学','Oxon 牛津','&uni=oxford'],['Cambridge','剑桥大学','剑桥','&uni=cambridge'],
 ['Imperial','帝国理工学院','Imperial College London IC ICL 帝国理工','&uni=imperial'],
 ['LSE','伦敦政治经济学院','伦政经 伦敦政经','&uni=lse'],['UCL','伦敦大学学院','伦大','&uni=ucl'],
 ...[
  ['ESAT','工程与科学','牛津 剑桥 帝国理工 UCL 物理 化学 数学 生物 自然科学 工程 physics'],
  ['TMUA','数学入学考试','牛津 剑桥 帝国理工 LSE UCL 经济 数学 计算机 Maths Economics'],
  ['TARA','学术推理','牛津 UCL PPE 计算机 思维 写作 机械工程'],
  ['STEP','数学进阶考试','剑桥 数学 UCL STEP 2 STEP 3 STEP II STEP III 分数线'],
  ['UCAT','医学入学考试','牛津 剑桥 UCL 帝国理工 医学 medicine'],
  ['LNAT','法律入学考试','牛津 剑桥 LSE UCL 法学 law'],['CSAT','剑桥计算机','Peterhouse Trinity'],
  ['UGAA','伦政经本科入学评估','LSE 经济 数学'],['AEA','数学拓展考试','Pearson 9811 UCL'],
  ['TST','UCL 思维能力测试','EISPS 社会 政治'],['MPharm','UCL 药学测试','pharmacy 药剂'],
  ['COLLEGE','剑桥学院加试','剑桥 学院加试 语言学 建筑'],
  ['MAT','牛津数学旧制真题','Oxford 数学'],['PAT','牛津物理旧制真题','Oxford 物理'],
  ['TSA','思维能力旧制真题','牛津 Oxford'],['ENGAA','剑桥工程旧制真题','ESAT'],
  ['NSAA','剑桥自然科学旧制真题','ESAT'],['BMAT','旧制思维题','TARA']
 ].map(([id,zh,words])=>[id,zh,words+' 历年真题 试卷 考纲 练习 样题 样卷 答案 papers','&section=papers&test='+id])
].map(([en,zh,words,url])=>({g5:true,i:0,type:'contests',en,zh,keywords:'G5 英国加试 笔试 Admissions Tests '+words,tag:'G5',path:'competitions.html?view=g5'+url}));
const indexItems=[...pastPapers,...ibSearch,...competitionSearch,...gradeSearch,...boardSearch,...g5Search,...folderLinks,...records,...courseNav.searchItems()].map(indexResource);
function find(value){
 const g5=value.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 if(/^(?:2027)?(?:考试日历|考试时间表|考试安排|考试倒计时|日历|倒计时|考期|examcalendar|examcountdown|examtimetable|examschedule|calendar|countdown)(?:2027)?$/.test(g5)){
  return [{exam:true,type:'files',en:'Exam calendar',zh:'考试日历',path:'exam-calendar.html',tag:'2027'}];
 }
 if(['心理','psych','psy'].includes(g5))return folderLinks.filter(r=>r.path==='#psychology');
 if(/^(?:g5|英国加试|加试|笔试)|(?:g5|加试|笔试)$/.test(g5)){
  const term=g5.replace(/英国|g5|入学考试|加试|笔试|专业要求|专业/g,'');
  const major=[
   ['maths','数学','math|maths|mathematics'],['cs','计算机科学','计算机|cs|computing|computerscience'],
   ['physics','物理','物理学|physics'],['economics','经济学','经济|econ|economics'],
   ['engineering','工程','工程学|engineering'],['medicine','医学','临床医学|medicine'],
   ['law','法律','法学|law'],['biology','生物科学','生物|生物学|biology'],['chemistry','化学','chemistry'],
   ['chemical','化学工程','化工|chemicalengineering'],['mechanical','机械工程','机械|mechanicalengineering'],
   ['electrical','电子与电气工程','电子工程|电气工程|eee'],['finance','金融','finance'],
   ['data','数据科学','datascience'],['psychology','心理学','psychology|psych|心理']
  ].find(([,zh,aliases])=>zh===term||aliases.split('|').includes(term));
  if(major)return [{...g5Search[0],en:'G5',zh:major[1]+' · 五校对照',path:g5Search[0].path+'&major='+major[0]}];
 }
 const code=g5.toUpperCase().replace(/^(UCAS|G5)/,'');
 if(/^[A-Z\d]{4}$/.test(code)&&/\d/.test(code)&&(/^(ucas|g5)/.test(g5)||
   'C800 C810 CB86 CB87 C830 CV85 CQ81 G100 G400 G401 G402 G430 GG14 F300 F303 BCF0 H100 H300 H301 H600 H801 L100 L101 L140 L1N3 LN12 L0V0 A100 A101 M100'.split(' ').includes(code))){
  return [{...g5Search[0],en:'UCAS '+code,zh:'G5 专业要求',path:g5Search[0].path+'&q='+code}];
 }
 const unit=value.trim().toUpperCase().match(/^(W(?:MA|PH|PS|BI|EC|CH|ST|ME|DM)\d\d|(?:MA|PH|PS|BL|CH|EC)0\d)(?:\s*\/\s*01)?([AR]?)$/);
 if(unit){
  const c=unit[1],r=boardSearch.find(r=>r.keywords.split(' ').includes(c));
  if(r)return [{...r,en:c+unit[2]+' · '+r.en,path:r.path+'&unit='+c+unit[2]}];
 }
 const component=g5.match(/^(\d{4})\/(\d{1,2})$/);
 if(component){
  const [,code,n]=component;
  const row=pastPapers.find(r=>r.tag===code);
  if(row&&Number(n))return [{...row,en:code+' / '+n+' · '+row.en,path:row.path+'&variant='+n}];
 }
 const filename=value.trim().toLowerCase().match(/^(\d{4})_([mswp])(\d{2})_(?:qp|ms|in)_(\d{1,2})(?:\.pdf)?$/);
 if(filename){
  const [,code,series,yy,n]=filename;
  const row=pastPapers.find(r=>r.tag===code);
  if(row)return [{...row,en:code+' / '+n+' · 20'+yy+' '+({m:'Feb / Mar',s:'May / Jun',w:'Oct / Nov',p:'Specimen'})[series],
   path:row.path+'&year=20'+yy+'&series='+series+'&variant='+Number(n)}];
 }
 const terms=value.normalize('NFKC').toLowerCase().trim().replace(/\bmaths\b/g,'math')
  .replace(/([a-z0-9])([\u3400-\u9fff])|([\u3400-\u9fff])([a-z0-9])/g,'$1$3 $2$4')
  .replace(/(数学|物理|化学|生物|经济学?|心理学?|实验室|实验|课程|下载|资料|视频|模型)/g,' $1 ')
  .split(/\s+/).map(norm).filter(Boolean);
 if(!terms.length)return [];
 const stageTerms=terms.filter(w=>courseNav.hasStage(w)||w==='ib');
 return indexItems.filter(x=>terms.every(w=>{
   if(w==='ib')return ['sl','hl'].includes(x.r.stage);
   if(courseNav.hasStage(w))return x.r.stage===w||x.r.levels?.includes(w);
   if(topicNames.has(w)&&physicsEntries.includes(x.r))return physicsKey(x.r)===topicNames.get(w);
   return x.text.includes(w)
 })).map(x=>({
   data:x.r,score:(stageTerms.length&&x.r.type==='subjects'?12:0)+(x.names.includes(norm(value))?15:norm(x.r.keywords).includes(norm(value))?4:0)+terms.reduce((n,w)=>n+(norm(x.r.en)===w||norm(x.r.zh)===w?20:x.names.includes(w)?8:x.subject.includes(w)?2:1),x.r.hidden?-1:0)
 })).sort((a,b)=>b.score-a.score).map(x=>x.data)
}
function listing(data,short=false){
 if(!data.length)return '<div class="no-match">Try a topic or syllabus code. '+cn('试试章节名或大纲代码。')+'<div>'+['9702','IGCSE','DNA','IMF'].map(word=>'<button type="button" data-term="'+word+'">'+word+'</button>').join('')+'</div></div>';
 return (short?data.slice(0,5):data).map(r=>rowItem(r,true)).join('')+
 (short&&data.length>5?'<button type="button" class="see-all" data-expand>All results ('+data.length+') '+cn('查看全部')+'</button>':'')
}
function displayResults(){
 const term=query.value.trim();
 const archive=currentType==='papers';
 const data=term?find(term):archive?pastPapers:folderLinks;
 $('resultCount').innerHTML=term?data.length+(data.length===1?' result ':' results ')+cn('· '+data.length+' 条结果'):archive?'Syllabus codes '+cn('大纲代码'):'Subjects '+cn('学科');
 $('results').innerHTML=listing(data);
 $('results').scrollTop=0
}
function collapse(){$('matches').hidden=true;quick.setAttribute('aria-expanded','false')}
function suggest(){
 if(!quick.value.trim()){collapse();return}
 $('matches').innerHTML=listing(find(quick.value),true);
 $('matches').hidden=false;quick.setAttribute('aria-expanded','true')
}
function openFinder(term=''){
 collapse();courseNav.close();
 query.value=term;displayResults();finder.showModal();query.focus();query.select()
}
$('search').onclick=()=>openFinder();
$('findInShelf').onclick=()=>openFinder();
$('lookup').onsubmit=e=>{
 e.preventDefault();
 if(find(quick.value).length===1){
  suggest();
  $('matches').querySelector('.resource').click()
 }else openFinder(quick.value)
};
query.oninput=displayResults;quick.oninput=suggest;quick.onclick=suggest;
finder.addEventListener('close',collapse);
$('lookup').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('lookup').contains(e.relatedTarget))collapse()});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-term]');
 if(t){
  const box=finder.open?query:quick;
  box.value=t.dataset.term;box.focus();
  if(finder.open)displayResults();else suggest();
  return
 }
 if(e.target.closest('[data-expand]')){openFinder(quick.value);return}
 const target=e.target.closest('a,[data-action]');
 if(!$('lookup').contains(e.target)||target)collapse();
 if(!target||e.defaultPrevented)return;
 if(finder.open)finder.close();
 const command=target.dataset.action;
 if(command){
  const [kind,id]=command.split(':');
  if(kind==='model')openModel(+id)
 }else if(target.hash&&target.hash===location.hash&&target.getAttribute('href').startsWith('#'))route()
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){
  e.preventDefault();openFinder();return
 }
 const inQuick=$('lookup').contains(e.target);
 if(!finder.open&&!inQuick)return;
 if(e.target===quick&&e.key==='ArrowDown'&&$('matches').hidden)suggest();
 const box=inQuick?quick:query;
 if(e.key==='Escape'&&inQuick){e.preventDefault();box.focus();collapse();return}
 const rows=[...(inQuick?$('matches'):$('results')).querySelectorAll('a,button')];
 if(!rows.length||inQuick&&$('matches').hidden)return;
 if(e.target===query&&e.key==='Enter'){e.preventDefault();rows[0].click();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();
  const index=rows.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
  (rows[index]||box).focus()
 }
});


addEventListener('hashchange',()=>route());
route(!!location.hash);
