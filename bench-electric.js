// Two snapshots. The visual instruments and the notebook use the same readings.
(() => {
 'use strict';
 const mint='var(--diagram-mint,#80efd5)',gold='var(--diagram-gold,#ffca83)',white='var(--diagram-ink,#ecf7fa)';
 const label=(x,y,text,size=19,fill=white)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${text}</text>`;
 const series=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

 // 20 °C, Ω mm²/m. Representative CuNi and NiCr values from Kanthal's
 // Cuprothal 49 and Nikrothal 80 datasheets. The unused wire is open-ended.
 function circuit({length,area,material}){
  const r=[0.49,1.09][material]*length/100/area;
  const i=1.5/(5+r);
  return {i:i.toFixed(4),v:(i*r).toFixed(4),r:r.toFixed(3)}
 }
 function digitalMeter(x,y,symbol,value){
  return `<g class="dial" transform="translate(${x} ${y})">
   <rect x="-92" y="-27" width="184" height="54" rx="12" fill="#244c5d" stroke="#67919d" stroke-width="2"/>
   <rect x="-39" y="-19" width="122" height="38" rx="6" fill="#061b27"/>
   <circle cx="-65" r="16" fill="#102e3a" stroke="#c4dce0" stroke-width="2"/>
   ${label(-65,7,symbol,20)}${label(22,9,value,26,mint)}
  </g>`
 }
 // Paper 3 supplies its own rounded readings and a switch in series with the cell.
 function drawWire(s,meters){
  const {i,v}=meters||circuit(s),x=70+5.2*s.length,width=40*Math.sqrt(s.area);
  const contact=meters?`<path d="M180 52L${meters.closed?'218 52':'212 27'}" stroke="${mint}" stroke-width="4" stroke-linecap="round"/>
   ${dot(180,52,5,white)}${dot(218,52,5,white)}`:'';
  const scale=series(101,j=>{
   const mark=70+5.2*j;
   return `<path d="M${mark} 185v${j%10===0?19:j%5===0?13:7}" stroke="#cee3ea" stroke-width="${j%5===0?2:1}"/>`+
    (j%10===0?label(mark,226,j,18):'')
  });
  return `<g text-anchor="middle" font-weight="600">
   <defs>
    <linearGradient id="wire-metal" x2="0" y2="1">
     <stop stop-color="#c7793f"/><stop offset=".3" stop-color="#fff1bb"/>
     <stop offset=".64" stop-color="#ffbe70"/><stop offset="1" stop-color="#c27234"/>
    </linearGradient>
   </defs>
   <g fill="none" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
    <path stroke="var(--diagram-steel,#94c7d2)" d="M70 158V52H139M153 52${meters?'H180M218 52':''}H590V122H${x}V155"/>
    <path stroke="var(--diagram-steel,#8db8d1)" d="M70 122H40Q27 122 27 135V294Q27 307 40 307H620Q633 307 633 294V135Q633 122 620 122H590"/>
    <path stroke="${white}" d="M139 29V75M153 40V64"/>
    <rect x="231" y="39" width="102" height="26" rx="2" stroke="${white}" fill="var(--diagram-edge,#183c48)"/>
   </g>
   ${label(118,45,'+',22,gold)}${label(meters?166:174,45,'−',22)}${contact}
   ${label(146,102,'1.50 V')}${label(282,102,'5.0 Ω')}
   ${digitalMeter(462,52,'A',i)}${digitalMeter(330,307,'V',v)}
   ${dot(70,122,6,white)}${dot(590,122,6,white)}
   <rect x="70" y="${158-width/2}" width="520" height="${width}" fill="#7a99a5"/>
   <rect x="70" y="${158-width/2}" width="${x-70}" height="${width}" fill="url(#wire-metal)"/>
   ${dot(70,158,10,gold)}${dot(70,158,4,'#834525')}
   <g transform="translate(${x} 158)">
    <path d="M-8 -34H8V-17L0 0L-8 -17Z" fill="${mint}" stroke="#174c50" stroke-width="2"/>
    <rect x="-13" y="-40" width="26" height="19" rx="4" fill="#2b7878" stroke="${mint}" stroke-width="2"/>
    ${dot(0,-30,4,mint)}${dot(0,0,5,mint)}
   </g>
   <rect x="46" y="184" width="568" height="51" rx="6" fill="#24475a" stroke="#7394a0"/>
   <g class="dial">${scale}</g>
   <path d="M${x} 165V203" stroke="${mint}" stroke-width="2" stroke-dasharray="4 3"/>
   <path d="M70 244v12m0 -6H${x}m0 -6v12" stroke="${gold}" stroke-width="2"/>
   ${label((x+70)/2,273,s.length+' cm',20,gold)}
  </g>`
 }

 // x increases to the right. Approximate the flux per turn as a smooth
 // symmetric peak centred on the coil. E = −N v dΦ/dx in mV, x in cm.
 function pickup({position:x,speed,turns,pole}){
  const scale=6,peak=pole?-0.1:0.1; // cm and mWb
  const emf=3*turns*peak*speed*x/(scale**2*(1+(x/scale)**2)**2.5);
  const current=emf/200; // mA, fixed total circuit resistance
  return {emf,current,left:current<0?'N':current>0?'S':'—'}
 }
 function galvanometer(current){
  const deflection=58*current;
  const marks=series(21,j=>`<path transform="rotate(${(j-10)*5.8})" d="M0 -70v${j%5===0?12:6}" stroke="#284855" stroke-width="${j%5===0?2.5:1.5}"/>`);
  return `<g transform="translate(330 317)">
   <rect x="-114" y="-105" width="228" height="127" rx="15" fill="#345566" stroke="#7493a1" stroke-width="2"/>
   <rect x="-106" y="-97" width="212" height="111" rx="10" fill="#f0ebd6"/>
   <path d="M-59.36 -37.09A70 70 0 0 1 59.36 -37.09" fill="none" stroke="#264a57" stroke-width="2"/>
   ${marks}
   ${label(-84,-31,'−1',18,'#284855')}${label(84,-31,'+1',18,'#284855')}
   ${label(0,-79,'0',18,'#284855')}${label(60,4,'mA',19,'#284855')}
   <path transform="rotate(${deflection})" d="M-3 0L0 -74L3 0Z" fill="#bc402e"/>
   ${dot(0,0,8,'#264556')}${dot(0,0,3,'#aec1c3')}
   ${dot(-114,-19,6,'#95c9f8')}${dot(114,-19,6,'#ff997f')}
  </g>`
 }
 function drawInduction(s){
  const {current}=pickup(s),x=330+13*s.position;
  const right=s.pole?'S':'N',left=s.pole?'N':'S';
  const n=2+s.turns/50,spacing=112/n;
  // Each helical turn passes behind the bar, then in front of it.
  const winding=back=>series(n,j=>{
   const start=274+j*spacing+(back?0:spacing/2),dy=back?-116:116,dx=back?22:-22;
   const d=`M${start} ${back?204:88}c${dx} 0 ${dx+spacing/2} ${dy} ${spacing/2} ${dy}`;
   return `<path d="${d}" stroke="#683b2b" stroke-width="8"/><path d="${d}" stroke="${back?'#b56c46':'url(#coil-copper)'}" stroke-width="6"/>`
  });
  const arrow=Math.sign(s.speed)*(18+1.5*Math.abs(s.speed));
  return `<g text-anchor="middle" font-weight="600">
   <defs>
    <linearGradient id="coil-copper" x2="0" y2="1">
     <stop stop-color="#de8350"/><stop offset=".22" stop-color="#ffdc94"/>
     <stop offset=".64" stop-color="#f39353"/><stop offset=".93" stop-color="#b45c38"/>
     <stop offset="1" stop-color="#ffbd80"/>
    </linearGradient>
    <linearGradient id="bar-sheen" x2="0" y2="1">
     <stop stop-color="#ffffff" stop-opacity=".43"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".03"/>
     <stop offset=".66" stop-color="#03131d" stop-opacity=".04"/><stop offset="1" stop-color="#03131d" stop-opacity=".4"/>
    </linearGradient>
   </defs>
   ${label(56,24,'x / cm',18)}
   <path d="M106 39H554M546 32l8 7 -8 7" stroke="var(--diagram-steel,#99bcc5)" stroke-width="2" fill="none"/>
   ${series(7,j=>label(135+j*65,24,(j-3)*5,18))}
   ${series(31,j=>`<path d="M${135+j*13} 39v-${j%5?4:9}" stroke="var(--diagram-steel,#99bcc5)" stroke-width="2"/>`)}
   <path d="M330 42V207" stroke="#b5c9d2" stroke-width="1.5" stroke-dasharray="4 6"/>
   <path d="M${x} 39l-7 10h14Z" fill="${mint}"/>
   ${arrow?`<path d="M${x} 65h${arrow}m${-Math.sign(arrow)*10} -8l${Math.sign(arrow)*10} 8 ${-Math.sign(arrow)*10} 8" fill="none" stroke="${mint}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`:label(x,75,'v = 0',20,mint)}
   <path d="M24 146H636" stroke="var(--diagram-steel,#93aebb)" stroke-width="1.5" stroke-dasharray="6 7"/>
   <g fill="none" stroke-linecap="round">
    <path d="M274 204C155 204 113 298 216 298" stroke="#95c9f8" stroke-width="4"/>
    <path d="M386 204C505 204 547 298 444 298" stroke="#ff997f" stroke-width="4"/>
    ${winding(true)}
   </g>
   <g transform="translate(${x} 146)">
    <path d="M0 -23H-76Q-82 -23 -82 -17V17Q-82 23 -76 23H0Z" fill="${s.pole?'#e95940':'#3277bf'}"/>
    <path d="M0 -23H76Q82 -23 82 -17V17Q82 23 76 23H0Z" fill="${s.pole?'#3277bf':'#e95940'}"/>
    <rect x="-82" y="-23" width="164" height="46" rx="6" fill="url(#bar-sheen)" stroke="#d5e9ec"/>
    <path d="M0 -23V23" stroke="#e5e6df" stroke-width="2"/>
   </g>
   <g fill="none" stroke-linecap="round">${winding(false)}</g>
   <g class="dial" stroke="#0c2636" stroke-width="4" paint-order="stroke" font-weight="800">
    ${label(x-58,154,left,24)}${label(x+58,154,right,24)}
   </g>
   ${galvanometer(current)}
  </g>`
 }

 Object.assign(window.benches,{
  wire:{
   short:['Wire','电阻丝'],title:['Resistance of a wire','金属丝长度与电阻'],section:'4.2.4',
   task:['Set the contact to 20, 40 and 80 cm. Keep the area and material fixed. Does doubling the length double V / I?',
    '把触点依次移到 20、40、80 cm，保持截面积和材料不变。长度加倍时，V / I 也加倍吗？'],
   formula:'R = V / I   ·   R ∝ L / A',
   note:['Measure across the gold section at 20 °C. The 5 Ω resistor limits current. R uses unrounded readings.',
    '电压表测金色线段两端的电压，温度保持在 20 °C。5 Ω 电阻用于限流。R 由未取整的读数计算。'],
   controls:[
    {key:'length',label:['Contact position','触点位置'],min:10,max:100,step:1,value:50,unit:'cm'},
    {key:'area',label:['Cross-sectional area','截面积'],min:0.02,max:0.12,step:0.01,value:0.05,unit:'mm²'},
    {key:'material',label:['Material','材料'],options:[['CuNi','铜镍合金'],['NiCr','镍铬合金']],value:0}
   ],
   read(s){
    const {i,v,r}=circuit(s);
    return [
     {label:['Voltage','电压'],value:v,unit:'V'},
     {label:['Current','电流'],value:i,unit:'A'},
     {label:['Resistance','电阻'],value:r,unit:'Ω'}
    ]
   },draw:drawWire
  },
  induction:{
   short:['Induction','电磁感应'],title:['Electromagnetic induction','电磁感应'],section:'4.5.1',
   task:['At x = −3 cm, reverse the velocity, then stop. Compare the needle readings. What happens if you reverse the poles instead?',
    '在 x = −3 cm 处反向运动，再让磁铁静止。比较指针偏转。如果只对调磁极会怎样？'],
   formula:'ε = −N ΔΦ / Δt',
   note:['Extension beyond IG. The induced field opposes the change in flux. This snapshot uses a 200 Ω circuit and an approximate flux profile. Rightwards is positive.',
    '公式为 IG 拓展。感应磁场阻碍磁通量的变化。图示为瞬时状态，回路总电阻为 200 Ω，磁通量分布采用近似模型，向右为正方向。'],
   controls:[
    {key:'position',label:['Magnet centre','磁铁中心'],min:-15,max:15,step:1,value:-3,unit:'cm'},
    {key:'speed',label:['Velocity','速度'],min:-30,max:30,step:1,value:20,unit:'cm/s'},
    {key:'turns',label:['Coil turns','线圈匝数'],min:100,max:400,step:100,value:200,unit:''},
    {key:'pole',label:['Right pole of magnet','磁铁右端'],options:[['N','北极'],['S','南极']],value:0}
   ],
   read(s){
    const {emf,current,left}=pickup(s);
    return [
     {label:['Induced e.m.f.','感应电动势'],value:emf.toFixed(2),unit:'mV'},
     {label:['Current','电流'],value:current.toFixed(4),unit:'mA'},
     {label:['Coil left end','线圈左端'],value:left,unit:''}
    ]
   },draw:drawInduction
  }
 })
})();
