'use strict';
// The catalogue contains labels only. Questions in the demo are original exercises.
const courses={
 '0625':{name:'IGCSE Physics',papers:{2:'选择题',4:'结构题'},levels:['Common','Core','Extended'],chapters:[
 '运动、力和能量|物理量与测量|运动|质量、重量与密度|力与动量|能量、功和功率|压强',
 '热学|物质的粒子模型|热性质与温度|热传递',
 '波|波的基本性质|光|电磁波谱|声音',
 '电与磁|磁现象|电学物理量|电路|用电安全|电磁效应',
 '核物理|原子核模型|放射性',
 '空间物理|地球与太阳系|恒星与宇宙'
 ]},
 '9702':{name:'AS & A Level Physics',papers:{1:'P1 选择',2:'P2 AS',4:'P4 A2'},levels:['AS','A2'],chapters:[
 '物理量与单位|物理量|SI 单位与前缀|误差和不确定度|标量和矢量',
 '运动学|运动方程与图像',
 '动力学|动量与牛顿定律|非匀速运动|线动量守恒',
 '力、密度与压强|力的转动效应|力的平衡|密度与压强',
 '功、能量和功率|能量守恒与功率|重力势能和动能',
 '固体形变|应力和应变|弹性与塑性',
 '波|行波|横波与纵波|声波多普勒效应|电磁波谱|偏振',
 '叠加|驻波|衍射|干涉|衍射光栅',
 '电学|电流|电势差与功率|电阻和电阻率',
 '直流电路|实际电路|基尔霍夫定律|分压电路',
 '粒子物理|原子、原子核与辐射|基本粒子',
 '圆周运动|匀速圆周运动|向心加速度',
 '引力场|引力场|万有引力|质点引力场|引力势',
 '温度|热平衡|温标|比热容与比潜热',
 '理想气体|摩尔|状态方程|气体动理论',
 '热力学|内能|热力学第一定律',
 '振动|简谐振动|简谐振动的能量|阻尼、受迫振动与共振',
 '电场|场强与电场线|匀强电场|库仑定律|点电荷的场|电势',
 '电容器|电容及连接|储能|放电',
 '磁场|磁场概念|载流导线受力|运动电荷受力|电流的磁场|电磁感应',
 '交流电|交流电的特征|整流与滤波',
 '量子物理|光子能量与动量|光电效应|波粒二象性|原子能级与线状光谱',
 '核物理|质量亏损与结合能|放射性衰变',
 '医学物理|超声波|X 射线|正电子发射断层扫描',
 '天文学与宇宙学|标准烛光|恒星半径|哈勃定律与大爆炸'
 ]}
};
for(const [code,c] of Object.entries(courses)){
 c.topics=new Map();
 c.names=c.chapters.map((s,i)=>{
  const [name,...parts]=s.split('|');
  parts.forEach((p,j)=>c.topics.set((i+1)+'.'+(code==='0625'&&!i?[1,2,'3–4','5–6',7,8][j]:j+1),p));
  return name;
 });
}
const exercises={
 '0625':[
 [2,'1.2',1,'D2','A cart moves 36 m in 4.0 s at constant speed. What is its speed?\nA  4 m/s     B  9 m/s     C  32 m/s     D  144 m/s','B. Speed = 36 / 4.0 = 9 m/s.'],
 [2,'1.3–4',1,'D2','A 60 g bead displaces 15 cm³ of water when submerged. What is its density?\nA  0.25 g/cm³     B  4 g/cm³     C  45 g/cm³     D  75 g/cm³','B. Density = 60 / 15 = 4 g/cm³.'],
 [2,'2.3',1,'D1','Which process transfers energy across a vacuum?\nA  conduction     B  convection     C  radiation     D  evaporation','C. Electromagnetic radiation needs no medium.'],
 [2,'3.1',1,'D2','The wavelength of a wave is 0.30 m and the frequency is 12 Hz. What is its speed?\nA  0.025 m/s     B  3.6 m/s     C  12.3 m/s     D  40 m/s','B. v = fλ = 12 × 0.30 = 3.6 m/s.'],
 [2,'4.3',1,'D1','Which meter connection measures the current through a lamp?\nA  ammeter in series     B  voltmeter in series\nC  ammeter in parallel     D  voltmeter in parallel','A. The same current passes through series components.'],
 [2,'5.2',1,'D3','A sample gives 84 counts per minute including a steady background of 4. What reading is expected after two half-lives?\nA  20     B  21     C  24     D  42','C. Subtract the background, halve twice, then add it back. 80 / 4 + 4 = 24.'],
 [2,'6.1',1,'D1','What keeps a moon in orbit around a planet?\nA  friction     B  gravity     C  air pressure     D  electric repulsion','B. Gravity provides the centripetal force.'],
 [4,'1.2 1.5–6',4,'D3','A trolley of mass 3.0 kg speeds up uniformly from 2.0 m/s to 8.0 m/s in 4.0 s.\n(a) Find the acceleration. [2]\n(b) Calculate the resultant force. [2]','(a) a = (8 − 2) / 4 [1] = 1.5 m/s² [1].\n(b) F = ma [1] = 4.5 N [1] forwards.'],
 [4,'1.7 2.2',5,'D3','A 120 W heater warms 0.50 kg of liquid for 100 s. Its temperature rises by 8.0 °C.\n(a) Calculate the energy supplied. [2]\n(b) Estimate the specific heat capacity and explain the effect of heat loss on this estimate. [3]','(a) E = Pt [1] = 12 000 J [1].\n(b) c = E / (mΔT) [1] = 3000 J/(kg °C) [1]. Heat loss makes the estimate too high [1].'],
 [4,'3.4',3,'D2','A short sound pulse returns from a wall after 0.60 s. Sound travels at 340 m/s.\nCalculate the distance to the wall. Explain your use of the time. [3]','The pulse travels out and back [1]. Distance = 340 × 0.60 / 2 [1] = 102 m [1].'],
 [4,'4.2 4.3',4,'D3','A 6 Ω resistor and a 3 Ω resistor are connected in parallel across an ideal 12 V supply.\n(a) Calculate the two branch currents. [2]\n(b) Find the total current and the combined resistance. [2]','(a) 12 / 6 = 2 A [1] and 12 / 3 = 4 A [1].\n(b) 6 A [1], so R = 12 / 6 = 2 Ω [1].'],
 [4,'1.7 4.2',5,'D4','A 12 V motor draws 2.0 A. It lifts a 3.0 kg load vertically at a steady 0.40 m/s. Take g = 10 N/kg.\n(a) Find the input and useful output powers. [4]\n(b) Find the efficiency. [1]','(a) VI [1] = 24 W [1]. Output = mgv [1] = 12 W [1].\n(b) 12 / 24 = 50% [1].'],
 [4,'1.8',3,'D2','A platform exerts a uniform force of 240 N normally on 0.60 m² of floor. Calculate the pressure [2] and state how it changes if the contact area doubles at constant force. [1]','p = F / A [1] = 400 Pa [1]. It halves [1].'],
 [4,'2.2 2.3',4,'D3','A 2.0 kg block of specific heat capacity 500 J/(kg °C) cools by 6.0 °C.\n(a) Calculate the energy lost. [2]\n(b) Explain why wrapping it in foam slows cooling. [2]','(a) Q = mcΔT [1] = 6000 J [1].\n(b) Foam traps air [1], a poor conductor that cannot circulate freely [1].']
 ],
 '9702':[
 [1,'1.3',1,'D2','The diameter of a rod is (8.0 ± 0.2) mm. What is the percentage uncertainty in its diameter?\nA  0.025%     B  0.25%     C  2.5%     D  5.0%','C. 100 × 0.2 / 8.0 = 2.5%.'],
 [1,'2.1',1,'D1','What is represented by the gradient of a velocity–time graph?\nA  acceleration     B  displacement     C  force     D  momentum','A. Acceleration is the rate of change of velocity.'],
 [1,'5.2',1,'D2','An object has kinetic energy K. At the same mass its speed triples. What is its new kinetic energy?\nA  K / 3     B  3K     C  6K     D  9K','D. Kinetic energy is proportional to the square of speed.'],
 [1,'8.1',1,'D2','Adjacent nodes of a stationary wave are separated by 0.18 m. What is the wavelength?\nA  0.09 m     B  0.18 m     C  0.36 m     D  0.72 m','C. Consecutive nodes are half a wavelength apart.'],
 [1,'9.3',1,'D3','A wire is stretched uniformly to twice its length. Volume and resistivity stay constant. Its original resistance is R. What is its new resistance?\nA  R / 2     B  R     C  2R     D  4R','D. Area halves and length doubles, so ρL/A increases by a factor of four.'],
 [1,'11.2',1,'D1','What is the quark composition of a proton?\nA  udd     B  uud     C  uuu     D  ddd','B. Two up quarks and one down quark give charge +e.'],
 [2,'2.1 3.1',4,'标准','A 0.40 kg puck changes velocity uniformly from +6.0 m/s to −2.0 m/s in 0.20 s.\n(a) Determine its acceleration. [2]\n(b) Calculate the resultant force, giving its direction. [2]','(a) Δv = −8.0 m/s [1], a = −40 m/s² [1].\n(b) F = ma = −16 N [1], opposite to the initial velocity [1].'],
 [2,'6.1',3,'基础','A tensile force of 50 N stretches a wire of cross-sectional area 2.0 × 10⁻⁶ m². Define tensile stress [1] and calculate its value. [2]','Force per unit cross-sectional area [1]. 50 / (2.0 × 10⁻⁶) [1] = 2.5 × 10⁷ Pa [1].'],
 [2,'9.1 9.2',4,'标准','A sensor takes 15 mA for 40 s from a 6.0 V supply.\n(a) Determine the charge transferred. [2]\n(b) Calculate the electrical energy transferred. [2]','(a) Q = It [1] = 0.60 C [1].\n(b) E = VQ [1] = 3.6 J [1].'],
 [2,'9.3 10.3',5,'进阶','A 2.0 kΩ resistor is in series with a thermistor across 9.0 V. The voltage across the thermistor is 3.0 V.\n(a) Find the current and thermistor resistance. [3]\n(b) Explain how the thermistor voltage changes if its resistance falls. [2]','(a) Fixed resistor voltage = 6.0 V [1], current = 3.0 mA [1], R = 1.0 kΩ [1].\n(b) Current increases [1], increasing the fixed resistor voltage so the thermistor voltage decreases [1].'],
 [4,'12.2',3,'基础','A point on a rotating disc is 0.20 m from the centre and moves at 4.0 m/s. Calculate its acceleration [2] and state its direction. [1]','a = v²/r [1] = 80 m/s² [1], towards the centre [1].'],
 [4,'15.2 16.2',5,'进阶','A fixed mass of ideal gas expands at a constant pressure of 100 kPa from 0.0020 m³ to 0.0030 m³. Initially it is at 300 K. It absorbs 260 J.\n(a) Find the final temperature. [2]\n(b) Determine the change in internal energy. [3]','(a) T₂/T₁ = V₂/V₁ [1], T₂ = 450 K [1].\n(b) Work done by the gas = pΔV [1] = 100 J [1]. ΔU = 260 − 100 = +160 J [1].'],
 [4,'9.3 19.1',4,'标准','A 120 μF capacitor charged to 5.0 V is connected across a 2.5 kΩ resistor.\n(a) Calculate its initial charge. [2]\n(b) Calculate the initial resistor current. [2]','(a) Q = CV [1] = 6.0 × 10⁻⁴ C [1].\n(b) I = V/R [1] = 2.0 mA [1].'],
 [4,'19.1 19.2',4,'标准','Two capacitors of 6.0 μF and 3.0 μF are connected in series across 12 V.\n(a) Calculate the combined capacitance. [2]\n(b) Find the total stored energy. [2]','(a) 1/C = 1/6 + 1/3 in inverse μF [1], C = 2.0 μF [1].\n(b) E = CV²/2 [1] = 1.44 × 10⁻⁴ J [1].'],
 [4,'23.2',3,'基础','A sample has an initial activity of 640 Bq and a half-life of 8.0 h. Calculate the activity after 24 h [2] and state the meaning of 1 Bq. [1]','Three half-lives [1], so 640 / 8 = 80 Bq [1]. One decay per second [1].']
 ]
};
function demo(code){
 return {course:code,version:1,example:true,questions:exercises[code].map(([paper,t,marks,difficulty,question,solution],i)=>({
  id:'demo-'+code+'-'+(i+1),paper,tags:t.split(' '),marks,difficulty,question,solution,
  level:code==='0625'?'Extended':paper===4?'A2':'AS',year:2024+Math.floor(i/5),season:'msw'[i%3]
 }))};
}
