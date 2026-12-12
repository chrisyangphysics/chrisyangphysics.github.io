const $=id=>document.getElementById(id);
const root=document.documentElement;
const z=s=>'<span class="zh" lang="zh">'+s+'</span>';
const sub=s=>'<span class="zh sub" lang="zh">'+s+'</span>';
const bi=(en,cn)=>en+sub(cn);
const arrow='<svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const book='<svg viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/></svg>';
const labs=[
 ['mass','Mass defect','质量亏损与结合能','Why is the mass of a nucleus less than the sum of its nucleon masses?','为什么原子核的质量小于组成它的自由核子质量之和？','23.1 · 1, 3','Compare free and bound masses. Convert the difference into the energy needed to separate the nucleus.','比较结合前后的质量，用质能方程计算拆散原子核所需的能量。'],
 ['curve','3D nuclear reactions','核反应与结合能曲线','How can both joining nuclei and splitting them release energy?','为什么聚变和裂变都可能释放能量？','23.1 · 2, 4–7','Sketch the curve, balance a nuclear equation and calculate the energy released in a reaction.','画出平均结合能曲线，配平核方程，计算核反应释放的能量。'],
 ['random','Random decay','随机衰变与活度','Can you predict which nucleus will decay next?','能预测下一个发生衰变的原子核吗？','23.2 · 1–3','Compare repeated counts over equal times. Distinguish randomness from spontaneity and relate activity to the number of nuclei.','比较等时计数，分清随机性与自发性，理解活度与未衰变核数的关系。'],
 ['half','Half-life','半衰期与指数衰减','What happens to a count rate after three half-lives?','经过三个半衰期，计数率会变成多少？','23.2 · 4–6','Vary the half-life and read an exponential graph for population, activity or count rate.','改变半衰期，从指数曲线读取未衰变核数、活度或计数率。']
];
function tileArt(i){
 const hue=i%2?'var(--rust)':'var(--teal)';
 let shapes='';
 if(i===0){
   shapes='<path d="M96 68h40l-7-6m7 6-7 6" stroke="currentColor" fill="none" stroke-width="1.8"/>';
   const balls=[[38,42],[51,85],[82,51],[87,97],[178,46],[207,67],[172,85],[165,54]];
   shapes+=balls.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(j<4?12:21)+'" fill="url(#ball'+j%2+')"/>').join('');
 }else if(i===1){
   shapes='<g stroke="currentColor" stroke-width="1.5" fill="none"><path d="M40 47l47 13-6-7m6 7-9 4M40 88l46-10-8-5m8 5-6 7M158 68l55-21-9-3m9 3-5 8"/><circle cx="122" cy="68" r="54" stroke-dasharray="2 6" opacity=".38"/></g>';
   for(const [x,y,r,k] of [[24,38,10,1],[33,49,10,0],[24,80,10,1],[19,96,10,0],[36,94,10,0],[107,51,22,1],[137,85,22,0],[140,51,22,0],[108,85,22,1],[231,41,12,0]]){
     shapes+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#ball'+k+')"/>';
   }
 }else if(i===2){
   for(let j=0;j<72;j++){
     const x=31+(j%12)*18,y=23+Math.floor(j/12)*18;
     const gone=(j*37%71)<23,hot=[17,49,54].includes(j);
     shapes+='<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="'+(hot?'var(--rust)':gone?'none':hue)+'" stroke="'+(hot?'var(--rust)':hue)+'" opacity="'+(gone&&!hot?.38:1)+'"/>';
     if(hot)shapes+='<circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="var(--rust)"/>';
   }
 }else{
   for(let j=0;j<5;j++)shapes+='<path d="M29 '+(28+j*21)+'h205 M'+(29+j*51)+' 22v90" stroke="currentColor" opacity=".11"/>';
   shapes+='<path d="M29 18V112H238" stroke="currentColor" fill="none" opacity=".7"/>';
   const path='M29 23 C76 78 111 100 234 109';
   shapes+='<path d="'+path+'V112H29Z" fill="'+hue+'" opacity=".10"/><path d="'+path+'" fill="none" stroke="'+hue+'" stroke-width="2.6"/>';
   for(const [x,y] of [[29,23],[80,69],[132,94]])
     shapes+='<path d="M'+x+' '+y+'V112" stroke="'+hue+'" stroke-dasharray="3 3"/><circle cx="'+x+'" cy="'+y+'" r="4.6" fill="'+hue+'" stroke="var(--surface)" stroke-width="1.5"/>';
 }
 return '<svg class="art" viewBox="0 0 260 136" aria-hidden="true">'+shapes+'</svg>';
}
function dial(){
 return `<svg class="dial" viewBox="0 0 600 460" fill="none" stroke="currentColor" aria-hidden="true">
 <g opacity=".48"><path stroke-dasharray="6 5" d="M300 8v444M22 230h556"/>
 <circle cx="300" cy="230" r="197" stroke-dasharray="2 5"/>
 <circle cx="300" cy="230" r="177" opacity=".65"/>
 ${Array.from({length:120},(_,i)=>`<path transform="rotate(${i*3} 300 230)" d="M300 28v${i%5?5:13}" />`).join('')}</g>
 <path d="M292 14h16m-8-8v16m-8 424h16m-8-8v16M59 230h16m-8-8v16m458-8h16m-8-8v16" />
 </svg>`;
}
function landing(){
 $('app').innerHTML=`
 <section class="hero"><div class="wrap">
 <div class="copy"><div class="eyebrow">CAIE 9702 <i></i> Topic 23</div>
 <h1>Nuclear <em>physics</em></h1><div class="zh cn" lang="zh">核物理</div>
 <p class="intro">${bi('What holds a nucleus together, and why do some nuclei decay?','是什么把核子束缚在一起？为什么有些原子核会衰变？')}</p>
 <div class="actions"><button class="pill primary" id="explore">Explore ${z('开始探索')} ${arrow}</button><button class="pill" id="openGuide">${book} Study guide ${z('学习指南')}</button></div></div>
 <figure class="plate">
 ${dial()}
 <canvas id="model" tabindex="0" aria-label="Nucleus illustration. Drag or use arrow keys to rotate."></canvas>
 <div class="annotation proton"><i class="dot"></i>Proton ${z('质子')}</div><div class="annotation neutron"><i class="dot blue"></i>Neutron ${z('中子')}</div>
 <figcaption>Fig. 23.1　${z('原子核模型')}</figcaption>
 <button class="round" id="pause"></button>
 </figure>
 </div></section>
 <section class="wrap labs" id="labs" tabindex="-1">
 <div class="heading"><h2>Interactive labs ${z('互动实验')}</h2><a class="more" href="quantum.html">← 22　Quantum physics ${z('量子物理')}</a></div>
 <div class="tiles">${labs.map(([key,title,cn],i)=>`<a class="tile" href="#${key}"><div class="row"><span class="eyebrow">23.${i<2?1:2}　/　Lab 0${i+1}</span>${arrow}</div>${tileArt(i)}<div class="desc"><h3>${title}</h3>${sub(cn)}</div></a>`).join('')}</div></section>
 ${decayStory()}`;
 $('explore').onclick=e=>{
   $('labs').scrollIntoView({behavior:quietMotion.matches?'instant':'smooth',block:'start'});
   if(!e.detail)$('labs').focus({preventScroll:true});
 };
 document.querySelectorAll('.art')[0].insertAdjacentHTML('afterbegin','<defs>'+sprites.map((sprite,i)=>`<pattern patternUnits="objectBoundingBox" id="ball${i}" width="1" height="1" viewBox="0 0 192 192"><image width="192" height="192" href="${sprite.toDataURL()}"/></pattern>`).join('')+'</defs>');
 $('openGuide').onclick=()=>{
   $('outline').innerHTML='<div class="eyebrow">Topic 23 · CAIE 9702</div><h2>Study guide '+z('学习指南')+'</h2>'+labs.map(l=>`<a href="#${l[0]}">${l[5]}　${l[1]} ↗<p>${bi(l[6],l[7])}</p></a>`).join('');
   $('guide').showModal();
 };
 return sculpture($('model'),$('pause'));
}
function readings(items){
 return '<div class="readings">'+items.map(([label,value])=>`<div>${label}<strong>${value}</strong></div>`).join('')+'</div>';
}
function chips(id,names,onChange,initial=0){
 let buttons=names.map((s,i)=>`<button class="chip" aria-pressed="${i===initial}">${s}</button>`).join('');
 $(id).innerHTML=buttons;
 function choose(i){
   [...$(id).children].forEach((el,j)=>{el.classList.toggle('selected',i===j);el.setAttribute('aria-pressed',i===j)});
   onChange(i);
 }
 Array.from($(id).children).forEach((b,i)=>b.onclick=()=>choose(i));
 choose(initial);
}
function lesson(i){
 const [key,title,cn,question,zh]=labs[i],next=labs[i+1];
 $('app').innerHTML=`<article class="wrap sheet">
 <div class="row"><a class="back" href="#nuclear">← Nuclear physics ${z('核物理')}</a><span class="eyebrow">23.${i<2?1:2} · Lab 0${i+1} / 04</span></div>
 <h1>${title} ${z(cn)}</h1><div class="lead">${bi(question,zh)}</div>
 <div id="experiment"></div>${writtenCheck(i)}
 <div class="row next"><a href="#${i?labs[i-1][0]:'nuclear'}">← ${i?labs[i-1][1]:'Overview'}</a><a href="#cards-23">Flashcards ${z('知识卡片')}</a><a href="#${next?next[0]:'workbook-23'}">${next?next[1]:'Workbook'} →</a></div></article>`;
 return [massLab,curveLab,randomLab,halfLab][i]();
}
let cleanup;
function menu(open){
 $('options').hidden=!open;
 $('chapters').setAttribute('aria-expanded',open);
}
hoverMenu(document.querySelector('.picker'),$('chapters'),menu,() => !$('options').hidden);
$('guide').querySelector('button').onclick=()=>$('guide').close();
function preferences(){
 $('theme').innerHTML=themeIcon();
 $('lang').setAttribute('aria-checked',!root.classList.contains('english'));
 $('theme').title=root.dataset.theme==='dark'?'Light mode · 浅色模式':'Dark mode · 深色模式';
}
$('lang').onclick=()=>{pref('zh',root.classList.toggle('english')?'0':'1');preferences()};
$('theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';pref('theme',root.dataset.theme);preferences()};
function render(){
 if (['#home','#intro','#lab','#diffraction','#spectra'].includes(location.hash)){location.replace('quantum.html'+location.hash);return}
 cleanup?.();cleanup=null;
 $('guide').close();menu(false);
 const key=location.hash.slice(1),i=labs.findIndex(l=>l[0]===key);
 const study=/^(workbook|cards)-(22|23)$/.exec(key);
 ['workbook','cards'].forEach(id=>{
   $(id).classList.toggle('active',id===study?.[1]);
   $(id).href='#'+id+'-'+(study?.[2]||23);
 });
 $('chapters').classList.toggle('active',!study);
 document.title=(study?(study[1]==='cards'?'Flashcards':'Workbook'):i>=0?labs[i][1]:'Nuclear physics')+' · Physics Lab';
 if(study)studyPage(study[1],study[2]);
 else cleanup=i>=0?lesson(i):landing();
 if(key==='nuclear'||!key) $('app').setAttribute('data-home','');else $('app').removeAttribute('data-home');
 if(key==='chapters'){menu(true);history.replaceState(null,'','#nuclear')}
 window.scrollTo(0,0);
 observePage($('app'));
}
window.addEventListener('hashchange',render);
preferences();

// Atomic masses in u, rounded from the NIST isotopic composition tables.
const hydrogen=1.007825032,neutron=1.008664916,uc2=931.494;
function massLab(){
 const samples=[['²H',1,2.014101778],['⁴He',2,4.002603254],['¹²C',6,12],['¹⁶O',8,15.994914620]];
 $('experiment').innerHTML=`<div class="split">
 <div class="panel"><div class="controls" id="isotopes"></div>
 <canvas width="980" height="388" class="plot" id="bind" aria-label="Protons and neutrons before and after binding"></canvas>
 <div class="row"><span id="composition"></span><button class="pill primary" id="assemble"></button></div>
 <div id="masses"></div><div id="energy"></div></div>
 <div class="panel"><h3>Where did the mass go? ${z('质量去哪了？')}</h3>
 <span class="formula">E = mc²</span>
 <p>${bi('Mass is a measure of rest energy. A nucleus has less rest energy than its free protons and neutrons. Their mass difference is the <b>mass defect</b>.','静止质量对应静能。原子核的静能低于各自由核子的静能之和，两种状态的质量之差称为质量亏损。')}</p>
 <span class="formula">B = Δm c²</span>
 <p>${bi('<b>Binding energy</b> is the minimum energy needed to separate a nucleus completely into free nucleons. The same energy is released when they bind.','结合能是将一个原子核完全拆成自由核子所需的最小能量。反过来，核子结合时会释放等量能量。')}</p>
 <details open><summary>Calculation ${z('展开计算')}</summary><div id="math"></div></details>
 <p class="note">Data · <a href="https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl" target="_blank" rel="noopener">NIST ↗</a>　1 u c² ≈ 931.494 MeV</p></div></div>`;
 let bound=false,current=0;
 function draw(){
   const [name,Z,m]=samples[current],A=2*Z,free=Z*(hydrogen+neutron),delta=free-m,B=delta*uc2;
   const c=$('bind').getContext('2d');
   c.clearRect(0,0,980,388);
   const r=Z<3?61:39;
   if(bound){
     c.save();c.translate(490,194);
     const pts=project(cluster(A),.6,.38);
     const mid=j=>(Math.min(...pts.map(p=>p[j]))+Math.max(...pts.map(p=>p[j])))/2;
     const scale=Math.min(93,330/(Math.max(...pts.map(p=>p[1]))-Math.min(...pts.map(p=>p[1]))+1.45));
     c.translate(-mid(0)*scale,-mid(1)*scale);
     paintNucleus(c,pts,scale);c.restore();
   }else{
     const cols=Math.min(4,Z),rows=Math.ceil(Z/cols);
     for(let j=0;j<Z;j++)for(let k=0;k<2;k++){
       c.drawImage(sprites[1-k],(k?746:234)+(j%cols-(cols-1)/2)*r*2.7-r,194+(Math.floor(j/cols)-(rows-1)/2)*r*2.7-r,2*r,2*r);
     }
   }
   $('composition').innerHTML=`<i class="dot"></i>${Z} p　<i class="dot blue"></i>${Z} n`;
   $('assemble').innerHTML=bound?'Separate '+z('拆开'):'Bind '+z('结合');
   $('masses').innerHTML=readings([[bi('Free¹','结合前¹'),free.toFixed(7)+' u'],[bi(name+' atom','原子质量'),m.toFixed(7)+' u'],[bi('Mass defect','质量亏损'),delta.toFixed(7)+' u']]);
   $('energy').innerHTML='<div class="answer">'+bi(bound?'Energy released':'Energy needed to separate',bound?'结合时释放的能量':'完全拆开该核所需能量')+`<strong class="formula">${B.toFixed(3)} MeV</strong>${(B/A).toFixed(3)} MeV / nucleon ${z('每个核子')}</div>`;
   $('math').innerHTML=`<p>Δm ≈ ${Z} × (1.007825032 + 1.008664916) u − ${m.toFixed(9)} u</p>
   <p>B ≈ ${delta.toFixed(7)} × 931.494 MeV<br>≈ ${B.toFixed(3)} MeV ≈ ${(B*1.60218/10).toPrecision(4)} × 10⁻¹² J</p>
   <p class="note">${bi('¹ We use neutral atomic masses. Count one hydrogen atom per proton so electron masses cancel. Electron binding energies are neglected.','¹ 这里使用中性原子质量。每个质子配一个电子，按氢原子计，前后电子质量抵消。忽略电子结合能。')}</p>`;
 }
 $('assemble').onclick=()=>{bound=!bound;draw()};
 chips('isotopes',samples.map(s=>s[0]),i=>{current=i;draw()},1);
}
function graph(xmax,ymax,xticks,yticks,points,marker,xlabel,ylabel,color,labels=''){
 const x=t=>52+460*t/xmax,y=v=>271-225*v/ymax;
 const line=points.map(([a,b])=>x(a)+','+y(b)).join(' ');
 return `<svg class="plot" viewBox="0 0 540 329" role="img" aria-label="${ylabel} against ${xlabel}">
 ${xticks.map(t=>`<path stroke="var(--line)" d="M${x(t)} 46V271"/><text x="${x(t)}" y="294" text-anchor="middle">${t}</text>`).join('')}
 ${yticks.map(v=>`<path stroke="var(--line)" d="M52 ${y(v)}H512"/><text x="42" y="${y(v)+5}" text-anchor="end">${+v.toFixed(2)}</text>`).join('')}
 <text x="16" y="22">${ylabel}</text><text x="282" y="322" text-anchor="middle">${xlabel}</text>
 <path stroke="var(--muted)" d="M52 40V271H518" fill="none"/>
 <polygon points="${x(points[0][0])},271 ${line} ${x(points.at(-1)[0])},271" fill="${color}" opacity=".08"/>
 <polyline points="${line}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linejoin="round"/>
 <path d="M52 ${y(marker[1])}H${x(marker[0])}V271" stroke="var(--orange)" fill="none" stroke-dasharray="6 5"/>
 <circle cx="${x(marker[0])}" cy="${y(marker[1])}" r="6" fill="var(--orange)" stroke="var(--surface)" stroke-width="2"/>${labels}</svg>`;
}
function curveLab(){
 const points=[[1,0,'¹H'],[2,1.11,'²H'],[3,2.83,'³H'],[4,7.07,'⁴He'],[6,5.33,'⁶Li'],[9,6.46,'⁹Be'],[12,7.68,'¹²C'],[16,7.98,'¹⁶O'],[24,8.26,'²⁴Mg'],[40,8.55,'⁴⁰Ca'],[56,8.79,'⁵⁶Fe'],[62,8.795,'⁶²Ni'],[84,8.72,'⁸⁴Kr'],[120,8.50,'¹²⁰Sn'],[160,8.20,'¹⁶⁰Gd'],[208,7.87,'²⁰⁸Pb'],[238,7.57,'²³⁸U']];
 $('experiment').innerHTML=`<section id="reaction" aria-label="3D reactions"></section>
 <div class="split"><div class="panel">
 <h3>Binding energy per nucleon ${z('平均结合能')}</h3>
 <div id="bindingPlot"></div>
 <label for="point">Select a nucleus ${z('选择核素')}</label>
 <input id="point" type="range" min="0" max="${points.length-1}" value="10">
 <div id="pointValue"></div><p class="note">${bi('Approximate values for selected isotopes. The line connects samples.','图中为部分核素的近似值，折线连接各样本点。')}</p></div>
 <div class="panel"><h3>Read the curve ${z('读图')}</h3>
 <div class="controls" id="process"></div><div id="comparison"></div>
 <p>${bi('For a sketch, start near zero, rise steeply with small peaks, reach a broad maximum near iron and nickel, then slope gently down.','作图时从接近零处陡升，轻核区有局部起伏，在铁、镍附近达到宽峰，随后缓慢下降。')}</p>
 <span class="formula">Q = ΣB<sub>final</sub> − ΣB<sub>initial</sub></span>
 <p>${bi('A higher average binding energy per nucleon means tighter binding. With the total nucleon number fixed, a gain in total binding energy is released. Count free nucleons with zero binding energy.','平均结合能越高，核子结合越紧。总核子数守恒时，总结合能增加多少，就释放多少能量。游离核子的结合能按零计算。')}</p>
 </div></div>
 <div class="panel strip"><h3>Balance the equation ${z('配平核反应方程')}</h3>
 <p>${bi('The upper number A counts nucleons. The lower number Z gives charge in units of e. Each sum must balance separately.','上标 A 是核子数，下标 Z 是以元电荷为单位的电荷数。反应前后两项分别守恒。')}</p>
 <div class="formula">²₁H + ³₁H → ⁴₂He + <span id="unknown">?</span></div>
 <div class="controls" id="balance"><button class="chip">¹₁H</button><button class="chip">¹₀n</button><button class="chip">⁰₀γ</button></div>
 <p aria-live="polite" id="check"></p>
 <details><summary>Calculate the energy released ${z('计算这次反应的释能')}</summary>
 <p>${bi('Subtract the final rest mass from the initial rest mass. The atomic masses include two electrons on each side.','用反应物总静质量减去生成物总静质量。采用原子质量时，两侧均计入两个电子。')}</p>
 <p>Δm = (2.014102 + 3.016049 − 4.002603 − 1.008665) u = 0.018883 u</p>
 <span class="formula">Q = Δm c² ≈ 17.6 MeV ≈ 2.82 × 10⁻¹² J</span></details></div>`;
 function update(){
   const p=points[+$('point').value];
   $('bindingPlot').innerHTML=graph(240,10,[0,40,80,120,160,200,240],[0,2,4,6,8,10],points,p,'Nucleon number A','B / A  (MeV per nucleon)','var(--green)','<text x="158" y="56">Fe · Ni</text><text x="451" y="125">²³⁸U</text>');
   $('pointValue').innerHTML=readings([['Nuclide',p[2]],['A',p[0]],['B / A',p[1]+' MeV']]);
 }
 $('point').oninput=update;
 const reaction=mountReaction();
 chips('process',['Fusion '+z('聚变'),'Fission '+z('裂变')],i=>{
   reaction.activate(i);
   $('point').value=i?16:3;update();
   $('comparison').innerHTML=i?
     '<p>'+bi('A heavy nucleus splits into smaller nuclei. Medium-mass fragments lie higher on the curve than the heavy parent. Move the slider left from uranium towards tin.','一个重核分裂为较小的核。中等质量的碎片在曲线上比原来的重核高。将滑块从铀向左移到锡附近。')+'</p>':
     '<p>'+bi('Light nuclei join to form a heavier nucleus. Compare hydrogen-2 and hydrogen-3 with helium-4. The helium nucleus lies much higher on the curve.','轻核结合成较重的核。对比氘、氚与氦-4，可以看到氦-4 在曲线上的位置高得多。')+'</p>';
 });
 [...$('balance').children].forEach((b,i)=>b.onclick=()=>{
   $('unknown').textContent=b.textContent;
   $('check').innerHTML=[
     bi('A balances, but charge would be 2 → 3. Try a neutral particle.','核子数守恒，但电荷数从 2 变成了 3。试试中性粒子。'),
     bi('Correct. A = 2 + 3 = 4 + 1 and Z = 1 + 1 = 2 + 0.','正确。核子数两边都是 5，电荷数两边都是 2。'),
     bi('Charge balances, but a photon carries no nucleon. One is missing.','电荷守恒，但光子不含核子，右边还少一个核子。')
   ][i];
 });
 return reaction.close;
}

function randomLab(){
 $('experiment').innerHTML=`<div class="split">
 <div class="panel">
 <div class="row"><h3>400 nuclei ${z('初始样本')}</h3><output id="seconds"></output></div>
 <div id="cloud"></div>
 <p class="note">${bi('Blue dots are undecayed nuclei. Orange dots decayed in the last second.','蓝点为未衰变核，橙点为刚过去一秒内衰变的核。')}</p>
 <div class="controls"><button class="pill primary" id="run"></button><button class="chip" id="step">+1 s ${z('单步')}</button><button class="chip" id="reset">Reset ${z('重置')}</button></div>
 <div id="values"></div></div>
 <div class="panel"><h3>Counts in 1 s ${z('每秒计数')}</h3>
 <div id="hist"></div>
 <p>${bi('Start again and compare the first second. The fluctuations are evidence of <b>randomness</b>. No one can predict exactly when an individual nucleus will decay.','重置后比较各次第一秒的计数。波动体现了衰变的随机性，无法准确预测单个核何时衰变。')}</p>
 <p>${bi('Decay is <b>spontaneous</b>. It needs no external trigger. Ordinary changes of pressure or temperature do not control it.','衰变具有自发性，无需外界触发，通常不受温度或压强变化影响。')}</p>
 <p class="note">${bi('The model registers every decay, with no background. In a real experiment, compare equal intervals while the mean activity changes very little.','模型记录每次衰变且无本底。实际实验中，应在平均活度变化很小的时段内比较等长时间的计数。')}</p>
 </div></div>
 <div class="panel strip"><h3>Activity and probability ${z('活度与概率')}</h3>
 <span class="formula">A = λN　　λ = ln 2 / 10 s ≈ 0.0693 s⁻¹</span>
 <p>${bi('Activity A is the expected decay rate, measured in becquerels (1 Bq = 1 decay per second). The decay constant λ is the probability per unit time for each surviving nucleus to decay. N is the number still undecayed.','活度是单位时间内衰变的平均核数，单位为贝可勒尔。衰变常量 λ 表示每个未衰变核在单位时间内发生衰变的概率，N 为剩余未衰变核数。')}</p>
 <p>${bi('Over a full second the probability is 1 − exp(−λ × 1 s) ≈ 6.70%. After 10 s, expect about 200 nuclei to remain. Try three runs. Do you always get exactly 200?','在完整的 1 秒内，衰变概率约为 6.70%。10 秒后预计剩余约 200 个核。重复三次，是否每次都恰好剩 200 个？')}</p>
 </div>`;
 const rate=Math.LN2/10,prob=-Math.expm1(-rate);
 let timer=null,counts=[],atoms=Array(400).fill(0),previous;
 function stop(){clearInterval(timer);timer=null}
 function paint(){
   const t=counts.length,N=atoms.filter(v=>!v).length;
   $('seconds').textContent=t+' / 30 s';
   $('run').innerHTML=timer?'Pause '+z('暂停'):'Run '+z('运行');
   $('step').disabled=!!timer||t===30;$('run').disabled=t===30;
   $('cloud').innerHTML='<svg class="plot" role="img" aria-label="Undecayed nuclei" viewBox="0 0 508 319">'+atoms.map((v,i)=>`<circle cx="${14+20*(i%25)}" cy="${10+20*Math.floor(i/25)}" r="${v&&v!==t?3.5:6}" fill="${!v?'var(--accent)':v===t?'var(--orange)':'var(--line)'}"/>`).join('')+'</svg>';
   $('values').innerHTML=readings([[bi('Remaining','未衰变'),N],[bi('Activity','当前活度'),(rate*N).toFixed(1)+' Bq'],[bi('Last 1 s','上秒计数'),counts.at(-1)??'—']]);
   const max=Math.max(40,...counts);
   $('hist').innerHTML=`<svg class="plot" viewBox="0 0 480 210" role="img" aria-label="Observed counts in successive seconds">
   ${[0,max/2,max].map(v=>`<path d="M40 ${172-v*150/max}H462" stroke="var(--line)"/><text x="32" y="${177-v*150/max}" text-anchor="end">${v}</text>`).join('')}
   ${counts.map((n,j)=>`<rect x="${42+j*14}" y="${172-n*150/max}" width="10" height="${n*150/max}" rx="3" fill="${j===t-1?'var(--orange)':'var(--accent)'}"><title>${j+1} s · ${n}</title></rect>`).join('')}
   ${[1,5,10,15,20,25,30].map(n=>`<text x="${33+n*14}" y="196" text-anchor="middle">${n}</text>`).join('')}</svg>
   <p class="note">${bi('Time / s · First interval (now / previous run)','时间 / s · 第一秒计数（本次 / 上次）')} <b>${counts[0]??'—'} / ${previous??'—'}</b></p>`;
 }
 function step(){
   if(counts.length===30)return;
   let n=0;
   atoms.forEach((v,i)=>{if(!v&&Math.random()<prob){atoms[i]=counts.length+1;n++}});
   counts.push(n);
   if(counts.length===30)stop();
   paint();
 }
 $('step').onclick=step;
 $('run').onclick=()=>{if(timer)stop();else timer=setInterval(step,1000);paint()};
 $('reset').onclick=()=>{stop();previous=counts[0]??previous;counts=[];atoms.fill(0);paint()};
 paint();return stop;
}
function halfLab(){
 $('experiment').innerHTML=`<div class="split"><div class="panel">
 <div class="controls" id="quantities"></div><div id="decayPlot"></div>
 <div class="row"><label for="life">Half-life ${z('半衰期')}</label><output id="lifeVal"></output></div>
 <input type="range" id="life" min="2" max="20" value="10">
 <div class="row"><label for="time">Time ${z('时间')}</label><output id="timeVal"></output></div>
 <input type="range" id="time" min="0" max="50" step=".5" value="10">
 <div class="controls" id="jumps"></div>
 <div id="readout"></div></div>
 <div class="panel"><h3>Half of what remains ${z('剩余量减半')}</h3>
 <p>${bi('The half-life is the time it takes for the expected number of undecayed nuclei, or the activity, to fall to half its starting value. Each half-life removes the same fraction, not a fixed number.','半衰期是未衰变核数的期望值或活度降至初值一半所需的时间。每过一个半衰期，剩余量再减半，减少的数目逐次变小。')}</p>
 <span class="formula">λ = ln 2 / T<sub>½</sub> ≈ 0.693 / T<sub>½</sub></span>
 <span class="formula">x = x₀ e<sup>−λt</sup> = x₀ (½)<sup>t/T½</sup></span>
 <p>${bi('The graph starts at x₀, gets less steep and approaches zero. The same law applies to N, activity A and net count rate R when detector efficiency is constant.','曲线从初值出发，逐渐变平并趋近于零。探测效率恒定时，未衰变核数、活度和净计数率都遵循这一规律。')}</p>
 <div id="calculation" class="answer"></div>
 <p class="note">${bi('This curve shows expected values. The dots in the previous lab were a single random trial. Both start with 400 nuclei.','这里显示期望值，上一个实验中的点代表一次随机试验。两者都从 400 个核开始。')}</p></div></div>`;
 let mode;
 $('jumps').innerHTML=[0,1,2,3,4,5].map(i=>`<button class="chip">${i} T½</button>`).join('');
 [...$('jumps').children].forEach((el,i)=>el.onclick=()=>{$('time').value=i*$('life').value;plot()});
 function plot(){
   const h=+$('life').value,t=+$('time').value,lambda=Math.LN2/h;
   const x0=[400,400*lambda,100*lambda][mode],x=x0*Math.exp(-lambda*t);
   const unit=['',' Bq',' s⁻¹'][mode],sym=['N','A','R'][mode];
   $('lifeVal').value=h+' s';$('timeVal').value=t+' s';
   $('decayPlot').innerHTML=graph(5*h,x0,[0,h,2*h,3*h,4*h,5*h],[0,x0/4,x0/2,x0*.75,x0],
     Array.from({length:121},(_,i)=>[i*h/24,x0*2**(-i/24)]),[t,x],'Time / s',['N','Activity / Bq','Net count rate / s⁻¹'][mode],'var(--accent)');
   $('readout').innerHTML=readings([['λ',lambda.toPrecision(3)+' s⁻¹'],[sym,x.toFixed(2)+unit],['x / x₀',(x/x0*100).toFixed(2)+'%']]);
   $('calculation').innerHTML=`<p>${sym} ≈ ${+x0.toFixed(3)} × ½<sup>${t}/${h}</sup> ≈ <b>${x.toFixed(2)}${unit}</b></p>`+
   [bi('The number of nuclei in a real sample is an integer. An average across many samples may be fractional.','实际核数为整数，多次实验的平均值可以有小数。'),
    bi('A₀ = λ × 400. A shorter half-life increases the initial activity for the same number of nuclei.','初始活度 A₀ = λ × 400。核数相同时，半衰期越短，初始活度越大。'),
    bi('The detector registers 25% of decays. Background adds 2 counts per second. Subtract it before finding the half-life.','探测效率为 25%，本底为每秒 2 次。求半衰期前先扣除本底。')][mode]+
   (mode===2?`<p>R = ${(x+2).toFixed(2)} − 2 = ${x.toFixed(2)} s⁻¹</p>`:'');
   [...$('jumps').children].forEach((b,i)=>b.classList.toggle('selected',i*h===t));
 }
 $('life').oninput=()=>{$('time').max=5*$('life').value;plot()};
 $('time').oninput=plot;
 chips('quantities',['N '+z('核数'),'A '+z('活度'),'R '+z('净计数率')],i=>{mode=i;plot()});
}

render();

function writtenCheck(i){
 const [en,zh,ans,cn]=[
   ['A student says that a ¹²C nucleus must be three times as tightly bound per nucleon as ⁴He because it contains three times as many nucleons. Use the model to test this claim.',
    '有人认为碳-12 的核子数是氦-4 的三倍，所以平均结合能也是三倍。用模型检验这一说法。',
    'For carbon, 92.162 / 12 ≈ 7.68 MeV per nucleon. For helium, 28.296 / 4 ≈ 7.07 MeV per nucleon. Carbon has only about 9% more binding energy per nucleon.',
    '碳的平均结合能约为 7.68 MeV，氦的约为 7.07 MeV。两者相差约 9%。比较时要先把总结合能除以核子数。'],
   ['In a model reaction, 100 nucleons initially have 8.50 MeV of binding energy each on average. The final average is 8.55 MeV. Calculate the energy released.',
    '某模型反应涉及 100 个核子，反应前后平均结合能从 8.50 MeV 升为 8.55 MeV。求释放的能量。',
    'Q = 100 × (8.55 − 8.50) = 5 MeV. The 0.05 MeV difference on the vertical axis is for one nucleon.',
    '纵坐标的差值对应每个核子。乘以总核子数，得到总结合能增加 5 MeV，因此释放 5 MeV。'],
   ['The first run leaves 187 nuclei after 10 s. Does this contradict a half-life of 10 s? Describe a test using repeated trials.',
    '一次实验在 10 秒后剩下 187 个核。这与 10 秒的半衰期矛盾吗？怎样用重复实验检验？',
    'No. Each nucleus has a 50% chance of surviving. Reset to 400 nuclei each time and record N after 10 s. Over many trials the mean should approach 200.',
    '不矛盾。每个核都有一半的概率存留。每次重置为 400 个核，记录 10 秒后的剩余数，多次取平均应接近 200。'],
   ['An activity drops to 30% of its initial value in 18 s. Find the decay constant and half-life.',
    '某样品的活度在 18 秒后降至初值的 30%。求衰变常量和半衰期。',
    'Divide by A₀ and take natural logarithms. ln(0.30) = −18λ, so λ ≈ 0.0669 s⁻¹ and T½ = ln 2 / λ ≈ 10.4 s.',
    '先将活度除以初值，再取自然对数。衰变常量为 −ln(0.30) / 18，半衰期约 10.4 秒。']
 ][i];
 return `<section class="panel strip try"><h3>Check your understanding ${z('随堂思考')}</h3>
 <p>${bi(en,zh)}</p><details><summary>Worked answer ${z('查看解析')}</summary>
 <div class="answer">${bi(ans,cn)}</div></details></section>`;
}
