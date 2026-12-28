// Electrical heating and thin lenses · Cambridge IGCSE Physics 0625
(() => {
 'use strict';
 const mint = 'var(--diagram-mint,#80efd5)', gold = 'var(--diagram-gold,#ffca83)', white = 'var(--diagram-ink,#e6f7fc)';
 const samples = [
  {symbol:'Al', c:900, colour:'#d3e5ee'},
  {symbol:'Cu', c:390, colour:'#ffac81'},
  {symbol:'H₂O', c:4200, colour:'#65dafa'}
 ];
 function heating({material, mass, power, time, loss}){
  const capacity = mass * samples[material].c;
  const energy = power * time;
  // C dθ/dt = P − k(θ − θroom), with θ(0) = θroom = 20 °C.
  const k = loss ? 1.5 : 0;
  const rise = k ? -power / k * Math.expm1(-k * time / capacity) : energy / capacity;
  // Use the displayed probe reading so pupils can reproduce the calculation.
  const delta = Number(rise.toFixed(2));
  return {energy, delta, temperature:20 + delta, estimate:delta ? (energy / (mass * delta)).toFixed(0) : '—'};
 }

 function drawHeater(s){
  const {temperature} = heating(s), {symbol, colour} = samples[s.material];
  const water = s.material === 2, on = s.time > 0;
  const level = 235 - s.mass * 63;
  const line = deg => 250 - (deg - 20) * 2.62;
  const scale = Array.from({length:66}, (_,i)=>{
   const y = line(20+i), major = i%10 === 0;
   return `<path d="M571 ${y}h${major ? 16 : i%5===0 ? 10 : 5}" stroke="#bfdbe3"/>
    ${major ? `<text x="595" y="${y+6}" font-size="18">${i+20}</text>` : ''}`;
  }).join('');
  const coil = Array.from({length:6}, (_,i)=>
   `M310 ${212+9*i}q26 -10 52 0q-26 10 -52 0`).join('');
  return `
   <defs>
    <linearGradient id="bhSteel">
     <stop stop-color="#597a8c"/><stop offset=".25" stop-color="#d1e3e9"/>
     <stop offset=".54" stop-color="#809fae"/><stop offset="1" stop-color="#3d5b6c"/>
    </linearGradient>
    <linearGradient id="bhSample">
     <stop stop-color="${colour}" stop-opacity=".65"/><stop offset=".32" stop-color="${colour}" stop-opacity=".14"/>
     <stop offset=".86" stop-color="${colour}" stop-opacity=".35"/><stop offset="1" stop-color="${colour}" stop-opacity=".65"/>
    </linearGradient>
    <pattern id="bhWrap" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
     <rect width="9" height="9" fill="#668576"/><path d="M2 0v9" stroke="#acc8a5" stroke-width="3"/>
    </pattern>
   </defs>
   <g fill="${white}" font-size="20" stroke-linejoin="round" stroke-linecap="round">
    <path d="M20 309H640" stroke="#bce0ed" stroke-opacity=".3"/>
    <path d="M50 276v33h25v-33M143 276v33h25v-33" fill="#253d4a"/>
    <rect x="24" y="112" width="170" height="166" rx="15" fill="#426174" stroke="#a6c8d7"/>
    <rect x="31" y="118" width="156" height="153" rx="11" fill="#2c4859"/>
    <rect x="44" y="132" width="130" height="76" rx="7" fill="#091f29" stroke="#6c8995"/>
    <g class="dial" fill="${mint}" font-size="24" text-anchor="end">
     <text x="158" y="162">${s.power} W</text><text x="158" y="193">${s.time} s</text>
    </g>
    <g stroke="#102b38" stroke-width="5">
     <circle cx="61" cy="239" r="11" fill="#f78565"/><circle cx="106" cy="239" r="11" fill="#a4bdc3"/>
    </g>
    <circle cx="155" cy="239" r="12" fill="url(#bhSteel)"/><path d="M155 235l${(s.power-30)*.45} -6" stroke="#123444" stroke-width="3"/>
    <path d="M61 239C81 339 218 315 218 196V119Q218 65 272 65H286Q310 65 310 89V134"
     fill="none" stroke="#f88b70" stroke-width="5"/>
    <path d="M106 239C130 303 203 287 203 190V100Q203 40 264 40H331Q362 40 362 71V134"
     fill="none" stroke="#b6cdd6" stroke-width="5"/>
    <path d="M430 132V89Q430 60 460 60H531" fill="none" stroke="#74dcd4" stroke-width="4"/>
    <rect x="252" y="119" width="231" height="178" rx="12" fill="#a6d5f4" fill-opacity=".09" stroke="#94b8c6" stroke-width="2"/>
    <path d="M262 ${level}h211V277Q473 286 464 286H271Q262 286 262 277Z"
     fill="url(#bhSample)" stroke="${colour}" stroke-width="2"/>
    ${water ? `<path d="M264 ${level}q17 -6 34 0t34 0t34 0t34 0t34 0t36 0" fill="none" stroke="#82daf3" stroke-width="3"/>` : ''}
    <path d="M310 122V212M362 122V257" fill="none" stroke="url(#bhSteel)" stroke-width="7"/>
    <path d="${coil}" fill="none" stroke="#47231a" stroke-width="7"/>
    <path d="${coil}" fill="none" stroke="${on ? gold : '#b98c7a'}" stroke-width="4"/>
    <rect x="424" y="112" width="12" height="129" rx="6" fill="url(#bhSteel)"/>
    <rect x="423" y="222" width="14" height="22" rx="6" fill="#79ebd8"/>
    <text x="422" y="273" text-anchor="middle" font-size="22" font-weight="600">${symbol}</text>
    <rect x="246" y="112" width="243" height="18" rx="6" fill="url(#bhSteel)"/>
    <path d="M310 110v20M362 110v20M430 110v20" stroke="#203849" stroke-width="16"/>
    ${!s.loss ? '<path d="M248 139V291Q248 301 258 301H476Q487 301 487 291V139" fill="none" stroke="url(#bhWrap)" stroke-width="14"/>' :
     on ? [0,1,2].map(i=>`<path transform="translate(490 ${190+37*i})" d="M0 0q5 -6 10 0t10 0h11m-7 -6 7 6 -7 6" fill="none" stroke="${gold}" stroke-width="3"/>`).join('') : ''}
    <text x="367" y="337" text-anchor="middle">${s.mass.toFixed(1)} kg</text>
    <g class="dial" fill="${white}"><rect x="529" y="20" width="113" height="281" rx="18" fill="#112f3e" stroke="#6993a8"/>
    <rect x="536" y="30" width="99" height="40" rx="9" fill="#061d29"/>
    <text x="585" y="57" fill="${mint}" text-anchor="middle" font-size="19">${temperature.toFixed(2)} °C</text>
    <path d="M555 263V84" stroke="#aac9d4" stroke-width="14"/>
    <circle cx="555" cy="269" r="14" fill="#ff856b" stroke="#aac9d4" stroke-width="3"/>
    <path d="M555 262V${line(temperature)}" stroke="#ff856b" stroke-width="8" stroke-linecap="butt"/>
    ${scale}</g>
   </g>`;
 }

 function optics({u, f}){
  if(u === f) return {v:null, m:null};
  const v = f * u / (u - f);
  return {v, m:-v / u};
 }

 function drawLens(s){
  const {u, f} = s, {v, m} = optics(s);
  const infinity = v === null, real = v > 0;
  const right = real ? Math.max(2*f, v) : 2*f;
  const left = Math.max(2*f, u, v < 0 ? -v : 0);
  const scale = 562 / (left + right);
  const centre = 49 + left * scale, axis = 170;
  const object = centre - u * scale, focus = scale * f;
  const image = infinity ? null : centre + v * scale;
  const height = Math.min(88, 106 / Math.max(1, Math.abs(m)));
  const top = axis - height, end = infinity ? null : axis - height*m;
  const status = infinity ? ['Parallel','平行出射'] : real ? ['Real · inverted','倒立实像'] : ['Virtual · upright','正立虚像'];
  const arrow = (x, y, colour, virtual=false) => {
   const tip = Math.sign(axis-y)*Math.min(12,Math.abs(axis-y)*.6);
   return `<path d="M${x} ${axis}V${y}" fill="none" stroke="${colour}" stroke-width="4" ${virtual ? 'stroke-dasharray="6 4"' : ''}/>
    <path d="M${x} ${y}l-6 ${tip}h12Z" fill="${colour}"/>`;
  };
  const distances = (x, y, colour) =>
   `<path d="M${x} ${y}H${centre}M${x} ${y-5}v10M${centre} ${y-5}v10" stroke="${colour}" stroke-width="2"/>`;
  const points = [-2,-1,1,2].map(n=>{
   const x = centre + n*focus;
   return `<circle cx="${x}" cy="${axis}" r="4" fill="${white}"/>
    <text x="${x}" y="${axis+(n<0?29:-17)}" stroke="var(--diagram-edge,#0d2b3d)" stroke-width="4" paint-order="stroke">${Math.abs(n)===2?'2F':'F'}</text>`;
  }).join('');
  // Both rays continue after a real image. Their backward extensions locate a virtual image.
  const far = 650 - centre;
  const rayY = top + far*height/focus, straightY = axis + far*height/(u*scale);
  const direction = (slope, y) => {
   const dx = Math.min(54,65/Math.hypot(1,slope));
   return `<path d="M-6 -5L3 0 -6 5" transform="translate(${centre+dx} ${y+dx*slope}) rotate(${Math.atan(slope)*180/Math.PI})"/>`;
  };
  return `
   <defs>
    <linearGradient id="blGlass">
     <stop stop-color="#95eeff" stop-opacity=".75"/><stop offset=".45" stop-color="#82d7f7" stop-opacity=".17"/>
     <stop offset=".77" stop-color="#6aceee" stop-opacity=".34"/><stop offset="1" stop-color="#befaff" stop-opacity=".76"/>
    </linearGradient>
    <clipPath id="blFrame"><rect x="10" y="47" width="640" height="245"/></clipPath>
   </defs>
   <g font-size="18" fill="${white}" stroke-linejoin="round">
    <text x="20" y="28" fill="${mint}">Object <tspan class="zh">物 </tspan>4 cm</text>
    <text x="218" y="28" fill="${gold}">Image <tspan class="zh">像</tspan></text>
    <text x="640" y="28" text-anchor="end">${status[0]} <tspan class="zh">${status[1]}</tspan></text>
    <path d="M10 ${axis}H650" stroke="var(--diagram-steel,#accbdb)" stroke-width="1.5" stroke-dasharray="10 5"/>
    <path d="M${centre} 51q-32 119 0 238q32 -119 0 -238Z" stroke="var(--diagram-steel,#a2eaff)" stroke-width="2" fill="url(#blGlass)"/>
    <path d="M${centre} 51V289" stroke="var(--diagram-steel,#bbf1ff)" stroke-dasharray="5 4" opacity=".75"/>
    <g clip-path="url(#blFrame)" fill="none" stroke-width="2.4" stroke="var(--diagram-gold,#ffe39d)">
     <path d="M${object} ${top}H${centre}L650 ${rayY}M${object} ${top}L650 ${straightY}"/>
     ${direction(height/focus,top)}
     ${direction(height/(u*scale),axis)}
     ${v < 0 ? `<path d="M${centre} ${top}L${image} ${end}L${object} ${top}" stroke-dasharray="6 5" stroke-opacity=".83"/>` : ''}
    </g>
    ${arrow(object, top, mint)}
    ${infinity ? '' : arrow(image, end, gold, !real)}
    <g text-anchor="middle">${points}</g>
    ${distances(object,304,mint)}
    ${infinity ? '' : distances(image,318,gold)}
    <text x="20" y="343" fill="${mint}">u = ${u} cm</text>
    <text x="330" y="343" text-anchor="middle">f = ${f} cm</text>
    <text x="640" y="343" text-anchor="end" fill="${gold}">v = ${infinity ? '∞' : v.toFixed(1)+' cm'}</text>
   </g>`;
 }

 Object.assign(window.benches,{
  heat:{
   short:['Heating','电加热'], title:['Specific heat capacity','测量比热容'], section:'2.2.2',
   task:['Heat equal masses for the same time at the same power. How does heat loss affect the estimate?','取相同质量，用相同功率加热相同时间。散热会让测得的比热容偏大还是偏小？'],
   formula:'c ≈ Pt / (m Δθ)',
   note:['Start at 20 °C. Use the displayed temperature rise. The exposed sample loses 1.5 W per °C above room temperature. Container heat capacity is ignored.','初温为 20 °C，用显示的温升计算。未保温时，样品每高于室温 1 °C 就多散失 1.5 W。忽略容器的热容量。'],
   controls:[
    {key:'material', label:['Sample','样品'], options:[['Aluminium','铝'],['Copper','铜'],['Water','水']], value:0},
    {key:'mass', label:['Mass','质量'], min:.5, max:1.5, step:.1, value:1, unit:'kg'},
    {key:'power', label:['Power','功率'], min:15, max:45, step:5, value:30, unit:'W'},
    {key:'time', label:['Time','时间'], min:0, max:270, step:30, value:180, unit:'s'},
    {key:'loss', label:['Heat transfer','热传递'], options:[['Insulated','理想绝热'],['Exposed','向外散热']], value:0}
   ],
   read(s){
    const {energy, delta, estimate} = heating(s);
    return [
     {label:['Energy in','输入能量'], value:String(energy), unit:'J'},
     {label:['Rise Δθ','温升'], value:delta.toFixed(2), unit:'°C'},
     {label:['Estimated c','估算比热容'], value:estimate, unit:'J/(kg·°C)'}
    ];
   },
   draw:drawHeater
  },
  lens:{
   short:['Lens','凸透镜'], title:['Converging lens','凸透镜成像'], section:'3.2.3',
   task:['Keep f at 12 cm. Try u = 24, 18, 12 and 8 cm. Which images could you project onto a screen?','保持焦距为 12 cm，把物距依次调到 24、18、12 和 8 cm。哪些像能用光屏接收？'],
   formula:'1/f = 1/u + 1/v   ·   m = −v/u',
   note:['IG focuses on ray diagrams. The equation is an extension. Negative v means a virtual image. Dashed rays are backward extensions. Both axes rescale to fit.','IG 以光线作图为主，公式为拓展。负像距表示虚像，虚线光路为反向延长线。横纵比例随画面调整。'],
   controls:[
    {key:'u', label:['Object distance u','物距'], min:6, max:48, step:2, value:18, unit:'cm'},
    {key:'f', label:['Focal length f','焦距'], min:8, max:20, step:2, value:12, unit:'cm'}
   ],
   read(s){
    const {v, m} = optics(s);
    return [
     {label:['Distance v','像距'], value:v===null ? '∞' : v.toFixed(1), unit:'cm'},
     {label:['Magnification','放大率'], value:m===null ? '—' : m.toFixed(2), unit:''},
     {label:['Image height','像高'], value:m===null ? '—' : (Math.abs(m)*4).toFixed(1), unit:'cm'}
    ];
   },
   draw:drawLens
  }
 });
})();
