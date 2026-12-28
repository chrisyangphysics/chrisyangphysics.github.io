'use strict';
const practicalScenes=(()=>{
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const mint='var(--diagram-mint,#80efd5)',gold='var(--diagram-gold,#ffca83)';
 function pendulum(L,n){
  const len=260*L,base=43+len;
  return `<defs>
   <linearGradient id="metal"><stop stop-color="#617e90"/><stop offset=".45" stop-color="#e8f4f9"/><stop offset="1" stop-color="#7898ad"/></linearGradient>
   <radialGradient id="brass" cx=".34" cy=".25" r=".79"><stop stop-color="#fff8d7"/><stop offset=".5" stop-color="#ffcb7e"/><stop offset="1" stop-color="#a4562b"/></radialGradient>
   </defs>
   <g font-size="18" text-anchor="middle" fill="var(--diagram-ink,#d4edf2)">
    <rect x="64" y="18" width="15" height="310" rx="5" fill="url(#metal)"/>
    <path d="M35 336L46 324H321L332 336Z" fill="#598395" stroke="#b7cfdd"/>
    <rect x="46" y="22" width="221" height="11" rx="5" fill="url(#metal)"/>
    <rect x="54" y="16" width="34" height="23" rx="5" fill="#577c8b" stroke="#adc9d6"/>
    <circle cx="71" cy="27" r="6" fill="#e4edf1"/>
    <path d="M216 20H244L235 43H225Z" fill="#7299a7" stroke="#bedde0"/>
    <rect x="100" y="35" width="57" height="280" rx="4" fill="#d8e8e9"/>
    <path d="${repeat(101,i=>`M157 ${43+i*2.6}h-${i%10===0?19:i%5===0?12:6}`)}" stroke="#214651"/>
    <g fill="#113443">${repeat(6,i=>`<text x="119" y="${49+i*52}">${20*i}</text>`)}</g>
    <text x="130" y="19">cm</text>
    <path d="M157 43H230V${base}H157" stroke="var(--diagram-steel,#bbd2d9)" fill="none" stroke-width="1.5" stroke-dasharray="5 4"/>
    <path d="M294 43V${base}m-7 0h14M287 43h14" stroke="${mint}" stroke-width="2"/>
    <text x="319" y="${49+len/2}" fill="${mint}" font-size="23" font-style="italic">L</text>
    <path d="M${230-len*.13917} ${43+len*.99027}Q230 ${43+len*1.00973} ${230+len*.13917} ${43+len*.99027}" stroke="${gold}" stroke-dasharray="3 4" fill="none"/>
    <g id="swing" transform="rotate(-8 230 43)">
     <path stroke="var(--diagram-ink,#faf7db)" stroke-width="2.5" d="M230 43V${base}"/>
     <circle cx="230" cy="${base}" r="15" fill="url(#brass)" stroke="#fce0a5"/>
    </g>
    <circle cx="230" cy="43" r="5" fill="${mint}"/>
    <g class="dial" fill="#d4edf2" transform="translate(486 180)">
     <rect x="-15" y="-145" width="30" height="26" rx="5" fill="url(#metal)"/>
     <rect x="-17" y="-141" width="34" height="24" rx="6" transform="rotate(38)" fill="#d18853"/>
     <circle r="124" fill="#335464" stroke="url(#metal)" stroke-width="5"/>
     <circle r="111" fill="#071b28" stroke="#64838c" stroke-width="2"/>
     <path stroke="#d6ecee" stroke-width="2" d="${repeat(60,i=>{
       const a=i*Math.PI/30,x=Math.sin(a),y=Math.cos(a),r=i%5?98:90;
       return `M${103*x} ${-103*y}L${r*x} ${-r*y}`
     })}"/>
     <path id="seconds" d="M-5 -105L0 -92 5 -105Z" fill="${gold}"/>
     <text y="-45" font-size="16" letter-spacing="2">${n} T</text>
     <text y="12" font-size="41" fill="${mint}" id="clock" font-family="Consolas,monospace">0.00</text>
     <text y="45" fill="#cce0e6">s</text>
    </g>
   </g>`
 }
 function tick(L,t){
  const angle=-8*Math.cos(2*Math.PI*t/practicalModel.period(L));
  document.getElementById('swing').setAttribute('transform',`rotate(${angle} 230 43)`);
  document.getElementById('seconds').setAttribute('transform',`rotate(${t*6})`);
  document.getElementById('clock').textContent=t.toFixed(2)
 }
 function graph(rows,key,fit,manual){
  const wire=key==='resistance';
  const top=rows.reduce((max,r)=>Math.max(max,Math.ceil(r[key]*2)/2),wire?10:4.5);
  const x=L=>68+(L-.2)*670,y=v=>333-297*v/top;
  const nx=40,ny=top<=10?Math.round(top*10):50;
  const line=(m,c,attrs)=>`<path d="M68 ${y(.2*m+c)}L604 ${y(m+c)}" fill="none" ${attrs}/>`;
  return `<svg viewBox="0 0 637 410" role="img" aria-labelledby="graphTitle">
   <defs><clipPath id="grid"><rect x="68" y="36" width="536" height="297"/></clipPath></defs>
   <g stroke="var(--line)" stroke-width=".7">
    ${repeat(nx+1,i=>`<path d="M${x(.2+i*.02)} 36V333" stroke-width="${i%5?.55:1.5}"/>`)}
    ${repeat(ny+1,i=>`<path d="M68 ${y(i*top/ny)}H604" stroke-width="${i%5?.55:1.5}"/>`)}
   </g>
   <path d="M68 36V333H604" stroke="var(--muted)" fill="none" stroke-width="1.7"/>
   <g class="axis" text-anchor="middle">
    ${repeat(9,i=>`<text x="${x(.2+i*.1)}" y="360">${(.2+i*.1).toFixed(1)}</text>`)}
    ${repeat(ny+1,i=>i%(ny>50?10:5)?'':`<text x="56" text-anchor="end" y="${y(i*top/ny)+6}">${+(i*top/ny).toPrecision(3)}</text>`)}
    <text x="337" y="396">L / m</text><text x="68" y="23">${wire?'R / Ω':'T² / s²'}</text>
   </g>
   <g clip-path="url(#grid)">
    ${fit?line(fit.m,fit.c,'stroke="var(--rust)" stroke-width="2.5" stroke-dasharray="8 5"'):''}
   </g>
   ${manual?manualLine(y,...manual):''}
   <g class="points">${rows.map(r=>`<path d="M-5 -5L5 5M-5 5L5 -5" transform="translate(${x(r.L)} ${y(r[key])})"/>`).join('')}</g>
  </svg>`
 }
 function manualLine(y,a,b){
  return `<g>
    <path d="M68 ${y(a)}L604 ${y(b)}" stroke="var(--accent)" stroke-width="2.5"/>
   </g>
   <g fill="var(--accent)" font-size="20" font-weight="600" text-anchor="middle">
    <text x="86" y="${y(a)+(a>4?22:-10)}">A</text><text x="586" y="${y(b)+(b>4?22:-10)}">B</text>
    <circle cx="68" cy="${y(a)}" r="5"/><circle cx="604" cy="${y(b)}" r="5"/>
   </g>`
 }
 return {pendulum,tick,graph}
})();
