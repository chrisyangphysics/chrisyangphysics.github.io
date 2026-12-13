// The lab catalogue is organised by experiment. A chapter may link to any of these URLs.
const catalogue=[
 ['flow','Electricity','电学','3D charging electron current circuit capacitor series parallel 电容 电子 电子流 电流 充电 放电 充放电 串联 并联 电荷'],
 ['plates','Electricity','电学','capacitor voltage charge farad 电容 电荷 电势 平行板 孤立球 电场'],
 ['networks','Electricity','电学','capacitors 电容 电路 串联 并联 等效'],
 ['storage','Electricity','电学','capacitor energy work 电容器 能量 充电 做功'],
 ['rc','Electricity','电学','capacitor charging discharge time constant 电容 充放电 放电 时间常数 指数'],
 ['intro','Light & matter','光与物质','photon frequency 光子 频率 逸出功'],
 ['lab','Light & matter','光与物质','stopping potential photocurrent 遏止电压 光电流'],
 ['diffraction','Light & matter','光与物质','de broglie wavelength 德布罗意 波长'],
 ['spectra','Light & matter','光与物质','absorption emission hydrogen 能级 吸收 发射 氢原子'],
 ['mass','Nuclei','原子核','binding energy fusion 质量亏损 结合能'],
 ['curve','Nuclei','原子核','fusion fission 聚变 裂变'],
 ['random','Nuclei','原子核','radioactivity decay count rate 放射性 活度 计数率'],
 ['half','Nuclei','原子核','decay exponential 衰变 指数']
];
function thumbnail(slug){
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" fill="none" stroke-width="2"/>`;
 const cluster=(x,y,r)=>repeat(7,j=>point(x+(j?r*1.6*Math.cos(j*Math.PI/3):0),y+(j?r*1.6*Math.sin(j*Math.PI/3):0),r,j%2?rust:teal));
 let art='';
 switch(slug){
   case 'flow':art=line('M100 35H32V106H121M139 106H228V35H160',teal,3)+line('M100 12V58M121 86V126',rust,6)+line('M160 12V58M139 94V118',teal,6)+repeat(6,i=>point([61,32,67,196,228,194][i],[35,74,106,106,74,35][i],8,teal)+line(`M${[61,32,67,196,228,194][i]-4} ${[35,74,106,106,74,35][i]}h8`,'var(--surface)',2));break;
   case 'intro':art=line('M20 24q10 -15 20 0t20 0t20 0t20 0l27 59',rust,3)+line('M36 103H225',teal,12)+line('M132 80l56 -54h-12m12 0v12')+point(154,59,8,teal);break;
   case 'lab':art=circle(130,68,57,teal)+line('M20 68H95M165 68H240M95 34V102M165 34V102','currentColor',4)+repeat(3,j=>point(112+j*18,60+j%2*14,6,rust));break;
   case 'diffraction':art=repeat(5,j=>circle(130,68,15+j*11,j===1?rust:teal))+point(130,68,6);break;
   case 'spectra':art='<rect x="15" y="30" width="230" height="76" fill="#102526"/>'+[35,55,103,217].map((x,i)=>line('M'+x+' 36v64',['#af91ff','#87a2ff','#62e1ff','#ff6658'][i],4)).join('');break;
   case 'mass':art=cluster(193,68,15)+line('M92 68h45l-8-8m8 8-8 8')+repeat(7,j=>point(27+j%3*24,35+Math.floor(j/3)*32,9,j%2?teal:rust));break;
   case 'curve':art=cluster(55,68,18)+line('M110 68l45 -25m-45 25 45 25')+cluster(193,39,11)+cluster(193,98,10);break;
   case 'random':art=repeat(60,j=>j%7===1?circle(40+j%10*20,18+Math.floor(j/10)*20,6,rust):point(40+j%10*20,18+Math.floor(j/10)*20,6,teal));break;
   case 'half':art=repeat(5,i=>`<rect fill="${i%2?rust:teal}" x="${32+i*41}" width="32" y="${119-100/2**i}" height="${100/2**i}"/>`);break;
   default:return tileArt(labs.findIndex(l=>l[0]===slug));
 }
 return `<svg class="art" viewBox="0 0 260 136" aria-hidden="true">${art}</svg>`;
}
function labDirectory(){
 const entries=[['flow','Charge in motion','电荷的运动','3D'],...labs,...courseUI.quantum,...courseUI.nuclear];
 const topics=[...new Map(catalogue.map(([,en,cn])=>[en,cn]))];
 $('app').innerHTML=`<section class="wrap sheet directory"><div class="eyebrow">Physics Lab　/　${pair('Experiments','实验目录')}</div>
 <h1>Lab ${z('实验室')}</h1><div class="row toolsRow"><div class="controls" id="filter"></div>
 <label class="searchLab">${pair('Search','搜索')} <input type="search" id="query" autocomplete="off"></label></div>
 <div class="lab-grid" id="results"></div></section>`;
 let filter=0;
 try{
   const saved=JSON.parse(sessionStorage.getItem('physics.lab.filter'));
   if(saved&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<=topics.length){
     filter=saved.index;
     $('query').value=saved.term||'';
   }
 }catch{}
 function paint(){
   const term=$('query').value.trim().toLowerCase();
   try{sessionStorage.setItem('physics.lab.filter',JSON.stringify({term:$('query').value,index:filter}))}catch{}
   $('results').innerHTML=catalogue.map(([slug,category,cn,tags])=>{
     const entry=entries.find(l=>l[0]===slug);
     if(filter&&category!==topics[filter-1][0]||![...entry,category,cn,tags].join(' ').toLowerCase().includes(term))return '';
     const path=slug==='flow'||labs.includes(entry)?'':courseUI.quantum.includes(entry)?'quantum.html':'nuclear.html';
     return `<a class="lab-link tile" href="${path}#${slug}"><div class="lab-number">${slug==='flow'?'3D · ':''}${pair(category,cn)}${arrow}</div>
      ${thumbnail(slug)}<h3>${entry[1]}</h3>${z(entry[2])}</a>`;
   }).join('')||`<p>${pair('No experiments found.','没有找到匹配的实验。')}</p>`;
 }
 $('query').oninput=paint;
 choices('filter',[pair('All','全部'),...topics.map(([a,b])=>pair(a,b))],i=>{filter=i;paint()},filter);
}
