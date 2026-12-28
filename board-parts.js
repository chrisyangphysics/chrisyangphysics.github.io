'use strict';
// Lead orientation is local −x to +x. Terminal 0 is the positive/reference end.
// Symbols follow Cambridge 0625 p.49 and 9702 p.61. Dimensions are in grid units.
const boardParts=(()=>{
 const spec={
  cell:['Cell','单节电池','E',1.5,'V'],battery:['Battery','电池组','B',6,'V'],
  supply:['DC supply','直流电源','U',12,'V'],ac:['AC supply','交流电源','AC',6,'V'],
  cro:['CRO','CRO 示波器','Y'],switch:['Switch','开关','S'],
  resistor:['Resistor','定值电阻','R',30,'Ω'],rheostat:['Variable R','变阻器','RV',50,'Ω'],
  lamp:['Lamp','灯泡','L',20,'Ω'],junction:['Junction','接点','J'],
  ammeter:['Ammeter','电流表','A'],voltmeter:['Voltmeter','电压表','V'],
  capacitor:['Capacitor','电容器','C',.0001,'F'],inductor:['Inductor','电感线圈','L',.1,'H'],
  galvanometer:['Galvanometer','检流计','G'],potentiometer:['Divider','电位器','P',100,'Ω'],
  thermistor:['Thermistor','热敏电阻','T',1000,'Ω'],ldr:['LDR','光敏电阻','LD',1000,'Ω'],
  diode:['Diode','二极管','D',.7,'V'],led:['LED','发光二极管','LED',2,'V'],
  heater:['Heater','加热器','H',60,'Ω'],motor:['Motor','电动机','M',30,'Ω'],
  fuse:['Fuse','保险丝','F',1,'A'],current:['Current source','恒流源','I',.1,'A']
 };
 const keys=Object.keys(spec);
 const sources=['cell','battery','supply','ac'];
 const meters=['ammeter','voltmeter','galvanometer'];
 const ports=p=>p.type==='junction'?1:p.type==='potentiometer'?3:2;
 const path=d=>`<path d="${d}"/>`;
 const filled=d=>`<path d="${d}" fill="currentColor" stroke="none"/>`;
 const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
 const leads=x=>path(`M-60 0H${-x}M${x} 0H60`);
 const rect=leads(32)+path('M-32 -12H32V12H-32Z');
 const tip=`<g>${path('M0 0L18 18')}${filled('M10 16L22 22 16 10Z')}</g>`;
 function shape(p){
  switch(p.type){
   case 'resistor':return rect;
   case 'heater':return rect+path('M-16 -12V12M0 -12V12M16 -12V12');
   case 'rheostat':return rect+path('M-19 25L17 -22')+filled('M22 -29L10 -21 18 -15Z');
   case 'potentiometer':{
    const tap=(p.ratio-.5)*56;
    return rect+path(`M0 -60V-38H${tap}V-19`)+filled(`M${tap} -12l-5 -13h10Z`)
   }
   case 'ldr':return rect+`<g transform="translate(-38 -43)">${tip}<g transform="translate(10 -6)">${tip}</g></g>`;
   case 'thermistor':return rect+path('M-32 27H-16L19 -27');
   case 'fuse':return path('M-60 0H60M-30 -11H30V11H-30Z');
   case 'switch':return leads(24)+path(p.closed?'M-24 0H24':'M-24 20L24 0')+
    (p.closed?'<circle cx="-24" r="4" fill="currentColor"/><circle cx="24" r="4" fill="currentColor"/>':'');
   case 'battery':return leads(20)+path('M-20 -24V24M-12 -10V10M-4 -24V24M4 -10V10M12 -24V24M20 -10V10');
   case 'cell':return leads(5)+path('M-5 -24V24M5 -10V10');
   case 'supply':return leads(28)+circle(-23,0,5)+circle(23,0,5)+path('M-28 -17H-18M-23 -22V-12M18 -17H28');
   case 'ac':return leads(30)+circle(-25,0,5)+circle(25,0,5)+
    `<g transform="rotate(${-p.turn*90})">`+path('M-10 0Q-5 -11 0 0T10 0')+'</g>';
   case 'cro':return leads(25)+`<g transform="rotate(${-p.turn*90})">`+
    '<rect x="-25" y="-25" width="50" height="50" rx="6"/>'+
    path('M-17 0C-12 -15 -6 -15 0 0S12 15 17 0')+'</g>';
   case 'capacitor':return leads(6)+path('M-6 -22V22M6 -22V22');
   case 'inductor':return leads(32)+path('M-32 0a8 12 0 0 1 16 0a8 12 0 0 1 16 0a8 12 0 0 1 16 0a8 12 0 0 1 16 0');
   case 'lamp':return leads(21)+circle(0,0,21)+path('M-15 -15L15 15M-15 15L15 -15');
   case 'led':case 'diode':return path('M-60 0H60M-14 -18V18L14 0ZM14 -18V18')+
    (p.type==='led'?`<g transform="translate(16 -20) scale(1 -1)">${tip}<g transform="translate(11 -4)">${tip}</g></g>`:'');
   case 'junction':return `<circle r="7" fill="currentColor"/>`;
   case 'current':return leads(21)+circle(0,0,21)+path('M-13 0H9')+filled('M16 0L4 -6V6Z');
   case 'galvanometer':case 'ammeter':case 'voltmeter':case 'motor':
    return leads(21)+circle(0,0,21)+`<g transform="rotate(${-p.turn*90})">`+
     (p.type==='galvanometer'?path('M0 14V-8')+filled('M0 -15L-6 0H6Z'):
      `<text fill="currentColor" stroke="none" text-anchor="middle" y="8" font-family="Arial,sans-serif" font-size="24">${spec[p.type][2]}</text>`+
      (p.type==='motor'?path('M-9 12H9'):''))+'</g>'
  }
 }
 function make(type,id,x,y,turn=0,value=spec[type][3]){
  const p={type,id,x,y,turn};
  if(value!==undefined)p.value=value;
  if(sources.includes(type))p.r=0;
  if(type==='ac'){p.frequency=50;p.phase=0}
  if(type==='switch')p.closed=true;
  if(type==='potentiometer')p.ratio=.5;
  return p
 }
 const examples={
  basic:['Lamp & switch','电池、开关与灯泡'],
  iv:['I–V measurement','伏安法测电阻'],
  mixed:['Series & parallel lamps','双灯混联 · 三支路'],
  ac:['AC · CRO','正弦交流 · CRO'],
  rc:['RC · two channels','RC 移相 · 双通道'],
  rl:['RL · two channels','RL 移相 · 双通道'],
  halfwave:['Half-wave rectifier','半波整流 · 双通道'],
  fullwave:['Full-wave bridge','全波桥式整流 · 双通道'],
  parallel:['Parallel · KCL','并联分流 · KCL'],
  series:['Series · KVL','串联分压 · KVL'],
  two:['Two sources','双电源双回路'],
  bridge:['Wheatstone bridge','惠斯通电桥'],
  divider:['Potential divider','电位器分压'],
  sensor:['Light sensor','光敏分压'],
  led:['LED & resistor','LED 与限流电阻'],
  internal:['Internal resistance','电源内阻']
 };
 // Every example is an ordinary, editable drawing. Wires always join explicit
 // terminal IDs, so moving a part never changes the circuit topology.
 function example(key){
  const parts=[],wires=[];
  function add(...args){const p=make(...args);parts.push(p);return p}
  function connect(...ids){
   ids=ids.map(id=>id.includes(':')?id:id+':0');
   for(let j=1;j<ids.length;j++)wires.push([ids[j-1],ids[j]])
  }
  if(key==='blank')return {parts,wires,key};
  if(key==='basic'){
   add('cell','E1',160,280,1);add('switch','S1',420,100);add('lamp','L1',680,280,1);
   add('junction','J1',420,460);
   connect('E1','S1');connect('S1:1','L1');connect('L1:1','J1','E1:1')
  }else if(key==='iv'){
   add('battery','B1',120,280,1);add('switch','S1',280,100);add('rheostat','RV1',520,100);
   add('ammeter','A1',300,460,2);add('resistor','R1',700,280,1);add('voltmeter','V1',480,280,1);
   add('junction','J1',700,160);add('junction','J2',700,400);
   connect('B1','S1');connect('S1:1','RV1');connect('RV1:1','J1','R1');
   connect('R1:1','J2','A1');connect('A1:1','B1:1');connect('J1','V1');connect('J2','V1:1')
  }else if(key==='mixed'){
   add('battery','B1',100,280,1);add('switch','S1',210,100);add('ammeter','A1',350,100);
   add('lamp','L1',250,460,2);add('lamp','L2',440,280,1);
   add('junction','J1',440,100);add('junction','J2',440,460);
   add('junction','J3',580,100);add('junction','J4',580,460);
   add('ammeter','A2',580,200,1);add('ammeter','A3',740,200,1);
   add('resistor','R1',580,360,1,30);add('resistor','R2',740,360,1,60);
   connect('B1','S1');connect('S1:1','A1');connect('A1:1','J1','J3','A3');
   connect('J1','L2');connect('J3','A2');connect('A2:1','R1');connect('A3:1','R2');
   connect('R2:1','J4','J2','L1');connect('L2:1','J2');connect('R1:1','J4');connect('L1:1','B1:1')
  }else if(key==='fullwave'){
   // AC enters the top and bottom rails. D1/D2 share their cathodes
   // at the right (+) rail and D3/D4 share anodes at the left (−) rail.
   add('ac','AC1',80,280,1,6);
   add('cro','Y1',260,280,1);
   add('junction','J1',360,80);add('junction','J2',360,480);
   add('junction','J3',360,280);add('junction','J4',760,280);
   add('junction','J5',260,80);add('junction','J6',260,480);
   add('diode','D1',760,180,1);add('diode','D2',760,380,3);
   add('diode','D3',360,180,3);add('diode','D4',360,380,1);
   add('resistor','R1',560,280,2,100);add('cro','Y2',560,440,2);
   connect('AC1','J5','J1');connect('AC1:1','J6','J2');
   connect('J5','Y1');connect('J6','Y1:1');
   connect('D3:1','J1','D1');connect('D4:1','J2','D2');
   connect('D1:1','J4','D2:1');connect('D3','J3','D4');
   connect('J4','R1','Y2');connect('J3','R1:1','Y2:1')
  }else if(['ac','rc','rl','halfwave'].includes(key)){
   add('ac','AC1',100,280,1,6);
   add('junction','J1',320,100);add('junction','J2',320,460);
   add('cro','Y1',320,280,1);
   connect('AC1','J1','Y1');connect('AC1:1','J2','Y1:1');
   if(key==='ac'){
    add('ammeter','A1',500,100);
    add('resistor','R1',680,280,1,30);
    add('switch','S1',500,460);
    connect('J1','A1');connect('A1:1','R1');connect('R1:1','S1:1');connect('S1','J2')
   }else{
    const diode=key==='halfwave',series=diode?'D1':'R1',load=diode?'R1':key==='rc'?'C1':'L1';
    add(diode?'diode':'resistor',series,440,100,0,diode ? .7 : 30);
    add(diode?'resistor':key==='rc'?'capacitor':'inductor',load,560,280,1,diode?100:key==='rc' ? .0001 : .1);
    add('junction','J3',560,100);add('junction','J4',560,460);
    add('cro','Y2',740,280,1);
    connect('J1',series);connect(series+':1','J3',load);connect('J3','Y2');
    connect('J2','J4',load+':1');connect('J4','Y2:1')
   }
  }else if(key==='parallel'){
   add('battery','B1',120,280,1,6);add('switch','S1',240,100);
   add('ammeter','A1',420,100);add('junction','J1',540,100);
   add('junction','J2',540,460);
   add('resistor','R1',540,340,1,30);add('resistor','R2',720,340,1,60);
   add('ammeter','A2',540,200,1);add('ammeter','A3',720,200,1);
   connect('B1','S1');connect('S1:1','A1');connect('A1:1','J1','A2');
   connect('J1','A3');connect('A2:1','R1');connect('A3:1','R2');
   connect('R2:1','J2','R1:1');connect('J2','B1:1')
  }else if(key==='two'){
   add('battery','B1',120,280,1,9);add('battery','B2',720,280,1,6);
   add('resistor','R1',260,100,0,30);add('resistor','R2',580,100,2,60);
   add('resistor','R3',420,280,1,20);
   add('junction','J1',420,100);add('junction','J2',420,460);
   connect('B1','R1');connect('R1:1','J1','R2:1');connect('B2','R2');
   connect('J1','R3');connect('R3:1','J2');connect('B1:1','J2','B2:1')
  }else if(key==='bridge'){
   add('battery','B1',100,280,1,6);
   add('junction','J1',320,80);add('junction','J2',320,480);
   add('resistor','R1',320,180,1,30);add('resistor','R2',320,380,1,60);
   add('resistor','R3',700,180,1,50);add('rheostat','RV1',700,380,1,100);
   add('junction','J3',320,280);add('junction','J4',700,280);
   add('galvanometer','G1',500,280);
   connect('B1','J1','R1');connect('J1','R3');
   connect('R1:1','J3','R2');connect('R3:1','J4','RV1');
   connect('J3','G1');connect('G1:1','J4');
   connect('B1:1','J2','R2:1');connect('J2','RV1:1')
  }else if(key==='divider'){
   add('battery','B1',140,280,1,6);add('potentiometer','P1',420,280,1,100);
   add('switch','S1',280,100);add('voltmeter','V1',660,360,1);
   add('junction','J1',420,460);
   connect('B1','S1');connect('S1:1','P1');connect('P1:2','V1');
   connect('B1:1','J1','P1:1');connect('V1:1','J1')
  }else if(key==='sensor'){
   add('battery','B1',120,280,1,6);add('ldr','LD1',440,180,1,1000);
   add('resistor','R1',440,380,1,1000);add('voltmeter','V1',700,380,1);
   add('junction','J1',440,280);add('junction','J2',440,480);
   add('switch','S1',280,80);connect('B1','S1');connect('S1:1','LD1');
   connect('LD1:1','J1','R1');connect('J1','V1');connect('V1:1','J2','B1:1');connect('R1:1','J2')
  }else if(key==='internal'){
   add('cell','E1',120,280,1,1.5).r=2;add('voltmeter','V1',360,280,1);
   add('junction','J1',360,100);add('junction','J2',360,460);
   add('switch','S1',540,100);add('rheostat','RV1',700,280,1,10);
   add('ammeter','A1',540,460,2);
   connect('E1','J1','S1');connect('S1:1','RV1');connect('RV1:1','A1');
   connect('A1:1','J2','E1:1');connect('J1','V1');connect('V1:1','J2')
  }else{
   add('battery','B1',120,280,1,6);add('switch','S1',260,100);
   add('resistor','R1',480,100,0,key==='led'?200:20);
   if(key==='led')add('led','LED1',680,280,1,2);
   else add('resistor','R2',680,280,1,40);
   const last=key==='led'?'LED1':'R2';
   add('ammeter','A1',380,460,2);
   connect('B1','S1');connect('S1:1','R1');connect('R1:1',last);connect(last+':1','A1');connect('A1:1','B1:1');
   if(key==='series'){
    add('voltmeter','V1',480,280);
    connect('R1','V1');connect('R1:1','V1:1')
   }
  }
  return {parts,wires,key}
 }
 function point(p,n){
  const a=n===2?0:p.type==='junction'?0:n?60:-60,b=n===2?-60:0;
  const dx=[a,-b,-a,b][p.turn],dy=[b,a,-b,-a][p.turn];
  return {x:p.x+dx,y:p.y+dy,dir:p.type==='junction'?null:dx?'h':'v',dx,dy}
 }
 return {spec,keys,sources,meters,ports,shape,make,examples,example,point}
})();
if(typeof module!=='undefined')module.exports=boardParts;
