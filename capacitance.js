const $=id=>document.getElementById(id);
const root=document.documentElement, labs=courseUI.capacitance;
const z=s=>`<span class="zh" lang="zh">${s}</span>`;
const bi=(a,b)=>a+`<span class="zh sub" lang="zh">${b}</span>`;
const pair=(a,b)=>a+' '+z(b);
const fmt=n=>String(Number(n.toPrecision(4))).replace('-', '−');
const value=id=>Number($(id).value);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const arrow='<svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const textAt=(x,y,t,anchor='middle',color='currentColor')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}">${t}</text>`;
const line=(d,c='currentColor',w=2,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
const teal='var(--teal)',rust='var(--rust)',grid='var(--line)';
const point=(x,y,r=6,c=rust)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`;
function tileArt(i){
 const p=`<g fill="none" stroke-width="3"><path d="M19 68H79M181 68H241" stroke="currentColor"/>
 ${[rust,teal].map((c,k)=>`<g stroke="${c}" transform="translate(${79+102*k} 0)"><path d="M0 19V117" stroke-width="7"/>${repeat(4,j=>`<path transform="translate(${k?-14:14} ${33+j*23})" d="M-5 0h10${k?'':'M0 -5V5'}"/>`)}</g>`).join('')}
 ${repeat(4,j=>line(`M109 ${33+j*23}h42l-7-5m7 5-7 5`,teal))}</g>`;
 const circuit=line('M15 68H54V36H121M139 36H206V100H139M121 100H54V68M206 68H245')+
 line('M121 13V59M121 77V123',rust,6)+line('M139 13V59M139 77V123',teal,6)+point(54,68,5,teal)+point(206,68,5,teal);
 const graph=line('M30 18V113H236')+line('M30 66H234M130 18V113',grid,1);
 const exp=Array.from({length:101},(_,n)=>[30+2*n,113-93*Math.exp(-n/25)]);
 const paths=[p,circuit,graph+`<path d="M30 113L206 28V113Z" fill="${rust}" opacity=".19"/>`+line('M30 113L206 28',rust,3)+line('M206 28V113',rust,2,'stroke-dasharray="4 4"')+point(206,28)+textAt(172,96,'½QV','middle',rust),
 graph+line('M'+exp.join('L'),teal,3)+line('M80 113V79H30',rust,2,'stroke-dasharray="4 4"')+point(...exp[25])+textAt(80,130,'τ','middle',rust)];
 return `<svg class="art" viewBox="0 0 260 136" aria-hidden="true">${paths[i]}</svg>`;
}
function landing(){
 $('app').innerHTML=`<section class="hero"><div class="wrap">
 <div class="copy"><div class="eyebrow">CAIE 9702 <i></i> Topic 19</div>
 <h1>Capacitance</h1><div class="zh cn" lang="zh">电容</div>
 <p class="intro">${bi('Two plates, equal and opposite charges. Where does the energy go when the circuit closes?','两块极板，等量异号的电荷。闭合放电回路，能量去了哪里？')}</p>
 <div class="actions"><button class="pill primary" id="explore">Explore ${z('开始探索')} ${arrow}</button><button class="pill" id="openGuide"><svg viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/></svg> Study guide ${z('学习指南')}</button></div></div>
 <figure class="plate"><div id="heroModel">${capacitorModel.apparatus('hero')}</div>
 <div class="sign plus">+Q</div><div class="sign minus">−Q</div>
 <figcaption>Fig. 19.1　${pair('Electric field','电场')}</figcaption>
 <button class="round" id="pause"></button></figure></div></section>
 <section class="wrap labs" id="labs" tabindex="-1">${courseUI.tiles(19,tileArt)}<a class="flow-link" href="labs.html#flow">3D　/　${pair("Charge in motion","电荷的运动")} ↗</a></section>
 <section class="wrap story"><div class="story-text"><div class="eyebrow">19.3　/　${pair('Time constant','时间常数')}</div>
 <h2>${pair('One second later','一秒之后')}</h2><p>${bi('A 100 μF capacitor discharges through 10 kΩ. Step through the first three seconds. Does the same amount of charge leave every second?','100 μF 的电容器通过 10 kΩ 的电阻放电。逐秒观察，看看每秒放走的电荷量是否相同。')}</p>
 <a class="pill primary" href="#rc">${pair('Try the RC circuit','进入 RC 实验')} ${arrow}</a></div>
 <div class="panel"><div class="row"><span>${pair('Charge left','剩余电荷')}</span><strong id="remaining"></strong></div>
 <div id="bars">${'<i></i>'.repeat(100)}</div><div id="seconds" class="controls"></div></div></section>`;
 $('explore').onclick=e=>{$('labs').scrollIntoView({behavior:quietMotion.matches?'instant':'smooth'});if(!e.detail)$('labs').focus({preventScroll:true})};
 $('openGuide').onclick=()=>{
   $('outline').innerHTML='<div class="eyebrow">Topic 19 · CAIE 9702</div><h2>Study guide '+z('学习指南')+'</h2>'+labs.map(l=>`<a href="#${l[0]}">${l[5]}　${pair(l[1],l[2])} ↗<p>${bi(l[6],l[7])}</p></a>`).join('');
   $('guide').showModal();
 };
 choices('seconds',['0 s','1 s','2 s','3 s'],t=>{
   const percent=100*Math.exp(-t);
   $('remaining').textContent=percent.toFixed(1)+'%';
   [...$('bars').children].forEach((bar,i)=>bar.style.transform='scaleY('+Math.max(0,Math.min(1,percent-i))+')');
 },1);
 let playing=!quietMotion.matches,visible=false,phase=0,previous,raf;
 function update(t){
   if(previous)phase+=Math.min(60,t-previous)*.001;
   previous=t;
   capacitorModel.setGap($('heroModel'),3+1.6*Math.sin(phase));
   if(playing&&visible)raf=requestAnimationFrame(update);
 }
 function toggle(){
   cancelAnimationFrame(raf);previous=0;
   $('pause').setAttribute('aria-label',playing?'Pause motion':'Play motion');
   $('pause').innerHTML=`<svg viewBox="0 0 24 24">${playing?'<path d="M9 5v14m6-14v14" stroke-width="3"/>':'<path d="M8 5l11 7-11 7Z"/>'}</svg>`;
   update(performance.now());
 }
 const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;toggle()});
 $('pause').onclick=()=>{playing=!playing;toggle()};
 toggle();watch.observe($('heroModel'));
 return ()=>{watch.disconnect();cancelAnimationFrame(raf)};
}
function choices(id,list,fn,initial=0){
 const group=$(id);
 group.innerHTML=list.map(name=>`<button class="chip">${name}</button>`).join('');
 function choose(i){
   [...group.children].forEach((button,j)=>{button.classList.toggle('selected',i===j);button.setAttribute('aria-pressed',i===j)});
   fn(i);
 }
 [...group.children].forEach((button,i)=>button.onclick=()=>choose(i));
 choose(initial);
}
function slider(id,en,cn,unit,min,max,initial,step=1){
 return `<div class="adjust"><label for="${id}"><span>${pair(en,cn)}</span> <output id="${id}Out" for="${id}" data-unit="${unit}"></output></label>
 <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${initial}"></div>`;
}
function sync(){
 document.querySelectorAll('.adjust input').forEach(el=>{
   const out=$(el.id+'Out');
   out.textContent=fmt(+el.value)+' '+out.dataset.unit;
 });
}
function readings(items){
 $('readings').innerHTML=items.map(([name,n,unit])=>`<div>${name}<strong>${fmt(n)} <small>${unit}</small></strong></div>`).join('');
}
function workspace(title,body,controls,extra=''){
 $('experiment').innerHTML=`<div class="bench"><div class="display">
 <div class="controls" id="mode"></div>${body}<div class="meters" id="readings"></div></div>
 <div class="knobs"><div class="row"><h3>${title}</h3><button class="restore" id="restore">↺ ${pair('Reset','重置')}</button></div>${controls}
 <div id="formula"></div></div></div>${extra}`;
 $('restore').onclick=()=>{cleanup?.();cleanup=experiments[labs.findIndex(l=>l[0]===location.hash.slice(1))]()};
}
const explainer=(title,cn,eq,en,zh)=>`<section class="panel strip"><h3>${pair(title,cn)}</h3><div class="formula">${eq}</div><p>${bi(en,zh)}</p></section>`;
const note=(eq,en,zh)=>`<div class="formula">${eq}</div><p>${bi(en,zh)}</p>`;

function plates(){
 workspace(pair('Geometry','几何参数'),'<div id="geometry" role="img"></div><p class="hint" id="fieldLabel"></p>',
 `<div id="planeControls">${slider('area','Area A','面积','cm²',50,400,200,10)}${slider('gap','Gap d','板间距','mm',.5,5,2,.1)}</div>
 <div id="roundControls" hidden>${slider('radius','Radius r','半径','cm',2,20,10)}</div>
 ${slider('voltage','Potential V','电压','V',0,12,6,.5)}
 <label class="lock"><input id="isolated" type="checkbox"> ${pair('Disconnect · fix Q','断开电源，保持 Q')}</label>`,
 explainer('What does one farad mean?','法拉的定义','1 F = 1 C V⁻¹',
 'A capacitance of 1 F means that 1 C of charge corresponds to a potential difference of 1 V. Use μF = 10⁻⁶ F, nF = 10⁻⁹ F and pF = 10⁻¹² F.',
 '电容为 1 F 表示电势差为 1 V 时带电量为 1 C。注意 μ、n、p 依次对应 10⁻⁶、10⁻⁹、10⁻¹²。'));
 $('experiment').querySelector('.knobs').insertAdjacentHTML('beforeend',`<a class="flow-link" href="labs.html#flow">${pair('Watch electrons in 3D','观察电子流动')} ↗</a>`);
 let sphere=false,held=null,q;
 function draw(){
   sync();
   // ε₀ in pF/m. Geometry inputs use cm², mm and cm.
   const C=sphere?4*Math.PI*8.854*value('radius')/100:8.854*value('area')*.1/value('gap');
   const V=held===null?value('voltage'):held/C;
   q=held===null?C*V:held;
   $('voltageOut').textContent=fmt(V)+' V';
   $('geometry').setAttribute('aria-label',sphere?'Conducting sphere with electric field relative to infinity':'Opposite charges on parallel plates, field from positive to negative');
   $('voltage').previousElementSibling.firstElementChild.innerHTML=sphere?pair('Potential V','电势'):pair('Voltage V','电压');
   if(sphere)$('geometry').innerHTML=capacitorModel.sphere(value('radius'),q);
   else capacitorModel.setGap($('geometry'),value('gap'),V/8,value('area'));
   $('fieldLabel').innerHTML=sphere?pair('Vacuum · V = 0 at infinity','真空，取无穷远为零电势'):pair('Ideal plates in vacuum · gap enlarged','真空平行板，忽略边缘效应，间距已放大');
   readings([['C',C,'pF'],[sphere?'Q':'|Q|',q,'pC'],['V',V,'V']]);
   $('formula').innerHTML=sphere?note('C = 4πε₀r','At the surface V = Q/(4πε₀r). Double r at fixed Q and the surface potential halves.','球面电势 V = Q/(4πε₀r)。固定电荷量，半径加倍，球面电势减半。'):
     note('C = ε₀A / d',held===null?'Double the gap at fixed voltage. The capacitance and charge both halve. No charge crosses the gap.':'Double the gap with the source removed. Charge stays fixed and the voltage doubles.',held===null?'保持电压不变，板间距加倍，电容和电荷量都减半。电荷不会穿过间隙。':'断开电源后，板间距加倍，电荷量不变，电压加倍。');
 }
 $('isolated').onchange=()=>{held=$('isolated').checked?q:null;$('voltage').disabled=held!==null;draw()};
 $('experiment').querySelectorAll('input[type=range]').forEach(el=>el.oninput=draw);
 choices('mode',[pair('Parallel plates','平行板'),pair('Isolated sphere','孤立球')],n=>{
   sphere=!!n;held=null;$('isolated').checked=$('voltage').disabled=false;
   $('roundControls').hidden=!sphere;$('planeControls').hidden=sphere;
   if(!sphere)$('geometry').innerHTML=capacitorModel.apparatus('lab',true);
   draw();
 });
}
function networks(){
 workspace(pair('Circuit','电路'),'<div id="network"></div><div id="branches"></div>',
 slider('c1','Capacitor C₁','电容','μF',1,12,3)+slider('c2','Capacitor C₂','电容','μF',1,12,6)+slider('supply','Supply V','电源','V',1,18,9),
 '<div class="panel strip" id="proof"></div>');
 let series,flow;
 $('experiment').querySelector('.bench').insertAdjacentHTML('beforebegin',`<h2 class="flow-section">${pair('Fully charged','充满时的稳态')}</h2>`);
 function draw(){
   sync();
   const a=value('c1'),b=value('c2'),v=value('supply');
   const C=series?a*b/(a+b):a+b,q=C*v,q1=series?q:a*v,q2=series?q:b*v;
   const symbol=(x,y,k)=>line(`M${x-10} ${y-32}v64`,rust,6)+line(`M${x+10} ${y-32}v64`,teal,6)+textAt(x,y-43,k)+textAt(x-29,y-11,'+','middle',rust)+textAt(x+29,y-11,'−','middle',teal);
   const bottom=line('M55 129V275H290M310 275H545V129','currentColor',3)+line('M290 241V309',rust,5)+line('M310 256V294',teal,9)+textAt(262,261,'+')+textAt(338,261,'−')+textAt(207,258,v+' V');
   const top=series?line('M55 129H180M200 129H400M420 129H545','currentColor',3)+symbol(190,129,'C₁')+symbol(410,129,'C₂'):
     line('M55 129H137V70H290M310 70H463V190H310M290 190H137V129M463 129H545','currentColor',3)+symbol(300,70,'C₁')+symbol(300,190,'C₂')+point(137,129,6,teal)+point(463,129,6,teal);
   $('network').innerHTML=`<svg viewBox="0 0 600 325" role="img" aria-label="Two capacitors in ${series?'series':'parallel'} connected across ${v} volts">${top+bottom}</svg>`;
   $('branches').innerHTML=[q1,q2].map((n,i)=>`<div><b>${i?'C₂':'C₁'}　${i?b:a} μF</b>${fmt(n)} μC　/　${fmt(n/(i?b:a))} V</div>`).join('');
   readings([[pair('Total C','总电容'),C,'μF'],[pair('Supply Q','电源转移'),q,'μC'],['W',.5*q*v,'μJ']]);
   $('formula').innerHTML=series?note('1/C = 1/C₁ + 1/C₂','Each capacitor carries the same charge magnitude. The smaller capacitance takes a larger voltage.','电荷量相等，电容越小，分到的电压越大。'):note('C = C₁ + C₂','The voltage is common. The larger capacitance stores more charge.','两端电压相等，电容越大，储存的电荷量越多。');
   $('proof').innerHTML=`<h3>${pair('Derive the rule','推导等效电容')}</h3>`+(series?note('V = V₁ + V₂ = Q/C₁ + Q/C₂','The isolated middle conductor starts neutral. Its two ends gain equal and opposite charges. Put V = Q/C and divide by Q.','中间导体初始电中性，两端感应出等量异号电荷。代入 V = Q/C，两边同除以 Q。'):note('Q = Q₁ + Q₂ = C₁V + C₂V','Both branches connect to the same two nodes. Replace Q with CV and divide by the common voltage.','两条支路接在相同的两点之间。总电荷量代入 CV，再除以公共电压 V。'));
 }
 ['c1','c2','supply'].forEach(id=>$(id).oninput=()=>{draw();flow.refresh()});
 choices('mode',[pair('Series','串联'),pair('Parallel','并联')],i=>{
   series=!i;draw();flow?.topology(series?'series':'parallel');
 });
 flow=mountCircuitFlow('networks');
 return ()=>flow.dispose();
}
// Coordinates shared by both plots. Readout is kept outside the plotting area.
const gx=92,gy=316,gw=498,gh=254;
function axes(xname,yname,xmax,ymax,negative=false){
 let g='';
 for(let i=0;i<=5;i++){
   let x=gx+gw*i/5,y=gy-gh*i/5;
   g+=line(`M${x} ${gy}v-${gh}M${gx} ${y}h${gw}`,grid,1,'stroke-dasharray="4 5"');
   g+=textAt(x,346,fmt(xmax*i/5))+textAt(gx-12,y+7,fmt(negative?i-5:+(ymax*i/5).toPrecision(3)),'end');
 }
 return g+line(`M${gx} 62V316h${gw}`)+textAt(gx,35,yname,'start')+textAt(gx+gw,383,xname,'end');
}
function graph(content,label){
 $('graph').innerHTML=`<svg viewBox="0 0 640 398" role="img" aria-label="${label}">${content}</svg>`;
}
function scrub(fn){
 const el=$('graph');
 function read(e){
   const rect=el.getBoundingClientRect();
   fn(Math.min(1,Math.max(0,((e.clientX-rect.left)*640/rect.width-gx)/gw)));
 }
 el.onpointerdown=e=>{if(e.isPrimary&&e.button===0){el.setPointerCapture(e.pointerId);read(e)}};
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))read(e)};
}
function storage(){
 workspace(pair('Charging','充电过程'),'<div id="graph"></div><div class="hint" id="gradient"></div>',
 slider('cap','Capacitance C','电容','μF',1,25,10)+slider('volt','Voltage V','电压','V',0,10,6,.001)+
 `<div class="controls"><button class="chip" id="halfV">½ V</button><button class="chip" id="twiceV">2 V</button></div>`,
 explainer('Where does the other half go?','另一半能量去了哪里？','Wₛ = QV　·　W = ½QV',
 'Charge an empty capacitor through a resistor from a constant voltage supply V. At full charge the supply has delivered QV. Half is stored in the field and half has heated the resistor.',
 '恒压电源通过电阻给初始不带电的电容器充电。充满时电源做功 QV，一半储存在电场中，另一半转化为电阻的内能。'));
 let swap;
 const chargeScale=c=>[25,50,100,150,200,250].find(n=>n>=10*c);
 function draw(){
   sync();
   const c=value('cap'),v=value('volt'),q=c*v,w=q*v/2;
   // Use the same scale for nearby values of C so the change in slope is visible.
   const qMax=chargeScale(c);
   const x=gx+gw*(swap?v/10:q/qMax),y=gy-gh*(swap?q/qMax:v/10);
   const endX=gx+gw*(swap?1:c*10/qMax),endY=gy-gh*(swap?c*10/qMax:1);
   const axesData=swap?['V / V','Q / μC',10,qMax]:['Q / μC','V / V',qMax,10];
   graph(axes(...axesData)+`<path d="M${gx} ${gy}L${x} ${y}V${gy}Z" fill="${rust}" opacity=".23"/>`+
    line(`M${gx} ${y}H${x}V${gy}`,rust,2,'stroke-dasharray="6 5"')+
    line(`M92 316L${endX} ${endY}`,teal,4)+point(x,y,9),swap?'Charge against voltage':'Potential difference against charge');
   $('gradient').innerHTML=pair('Gradient','斜率')+' = '+(swap?`C = ${c} μF`:`1/C = ${fmt(1/c)} V/μC`);
   readings([['Q',q,'μC'],['V',v,'V'],['W',w,'μJ']]);
   $('formula').innerHTML=note('W = ½QV = ½CV²',swap?'Here the gradient is C. For this straight line through the origin, the shaded area also equals ½QV.':'Drag the point. The work needed to add charge is the area under V against Q. The average voltage is V/2.',swap?'此时斜率为 C。对于这条过原点的直线，阴影面积也等于 ½QV。':'拖动图上的点。V 对 Q 图线下的面积是充电所做的功，平均电压为 V/2。')+
     `<p class="math">½ × ${fmt(q)} × ${fmt(v)} ≈ ${fmt(w)} μJ</p>`;
   $('twiceV').disabled=v>5||!v;$('halfV').disabled=!v||Math.round(v*1000)%2!==0;
 }
 function set(v){$('volt').value=v;draw()}
 $('twiceV').onclick=()=>set(value('volt')*2);
 $('halfV').onclick=()=>set(value('volt')/2);
 $('volt').oninput=$('cap').oninput=draw;
 scrub(p=>{
   const c=value('cap'),limit=chargeScale(c);
   set(Math.round(p*(swap?10:limit/c)*10)/10);
 });
 choices('mode',['V vs Q','Q vs V'],i=>{swap=i;draw()});
}
function rc(){
 workspace(pair('Parameters','实验参数'),`<div class="controls quantities" id="measure"></div><div id="graph"></div>
 <div class="timeRow"><button class="pill primary" id="run"></button>
 ${slider('time','Time','时间','s',0,10,2,.001)}</div>
 <label class="lock playback"><input type="checkbox" id="pace"> 5τ in 10 s <span class="zh" lang="zh">用 10 秒演示 5τ</span></label><div class="controls times"><button class="chip" data-t="0">0 s</button><button class="chip" data-t="0.69314718056">t½</button><button class="chip" data-t="1">1τ</button><button class="chip" data-t="2">2τ</button><button class="chip" data-t="5">5τ</button></div>`,
 slider('res','Resistance R','电阻','kΩ',1,40,10)+slider('micro','Capacitance C','电容','μF',10,500,100,10)+slider('emf','Voltage U','电压','V',1,12,6)+
 '<div id="tau"></div><label class="lock compare"><input type="checkbox" id="compare"><span class="dash"></span> Compare 2R <span lang="zh" class="zh">对比双倍电阻</span></label><div id="wiring"></div>',
 `<section class="strip panel"><div class="row"><h3>${pair('Lab notes','实验记录')}</h3><div class="controls"><button class="chip" id="record">＋ ${pair('Record','记录')}</button><button class="chip" id="clear">${pair('Clear','清空')}</button></div></div>
 <div id="records" aria-live="polite"></div></section>`+
 explainer('Measure RC from a gradient','由斜率求时间常数','ln(X/X₀) = −t / RC',
 'For discharge, choose X = V, Q or |I|. Plot the natural log of the ratio against time. A gradient of −0.50 s⁻¹ gives RC = 2.0 s. The units agree because Ω F = (V/A)(C/V) = s.',
 '放电时，X 可取电压、电荷量或电流大小。比值的自然对数对时间作图，若斜率为 −0.50 s⁻¹，则 RC = 2.0 s。由单位也能验证 Ω F = (V/A)(C/V) = s。'));
 $('experiment').querySelector('.bench').insertAdjacentHTML('beforebegin',`<h2 class="flow-section">${pair('Time graphs','同步曲线')}</h2>`);
 $('pace').checked=true;
 let flow;
 let charge=false,mode=0,u=1,playing=false,raf,last,records=[];
 function showFlow(){
   flow?.update(circuit3D.state('single',charge,u,value('emf'),value('res'),value('micro')),playing);
 }
 const tau=()=>value('res')*value('micro')/1000;
 function data(){
   const T=tau(),v=value('emf'),factor=Math.exp(-u),ratio=charge?1-factor:factor;
   return {T,v,factor,ratio,t:u*T,V:v*ratio,Q:v*ratio*value('micro'),I:v*factor/value('res')};
 }
 function draw(){
   const {T,v,factor,ratio,t,V,Q,I}=data();
   showFlow();
   $('time').max=5*T;$('time').value=t;sync();
   $('timeOut').textContent=fmt(t)+' s';
   const log=mode===3,rise=charge&&mode!==2;
   const ymax=[v,v*value('micro'),v/value('res'),1][mode];
   const X=['V','Q','|I|','ln(V/V₀)'][mode];
   const yname=['V / V','Q / μC','|I| / mA','ln(V/V₀)'][mode];
   const xx=a=>gx+gw*a/5,yy=a=>gy-gh*(log?1-a/5:rise?1-Math.exp(-a):Math.exp(-a));
   // Hold C and source voltage fixed. Doubling R also halves the initial current.
   const ref=$('compare').checked&&repeat(121,i=>{
     const a=i/24;
     const y=mode===2?gy-gh*.5*Math.exp(-a/2):yy(a/2);
     return `${i?'L':'M'}${xx(a)} ${y}`;
   });
   const path=repeat(121,i=>`${i?'L':'M'}${xx(i/24)} ${yy(i/24)}`);
   graph(axes('t / s',yname,5*T,ymax,log)+line(`M${xx(1)} 62V316`,rust,2,'stroke-dasharray="4 6"')+
     textAt(xx(1),46,'τ','middle',rust)+($('compare').checked?line(ref,rust,3,'stroke-dasharray="10 7"'):'')+line(path,teal,4)+
     line(`M${gx} ${yy(u)}H${xx(u)}V316`,rust,2,'stroke-dasharray="5 5"')+point(xx(u),yy(u),9),
     X+' against time');
   readings([['V',V,'V'],['Q',Q,'μC'],['|I|',I,'mA']]);
   $('tau').innerHTML=`<b>τ = RC = ${fmt(T)} s</b><span>t½ = ${fmt(T*Math.LN2)} s</span>`;
   const ratioX=mode===2?factor:ratio;
   $('emfOut').title=charge?'Supply voltage':'Initial voltage';
   $('emf').previousElementSibling.firstElementChild.innerHTML=charge?pair('U · supply','电源电压'):pair('U · initial','初始电压');
   const eq=log?'ln(V/V₀) = −t / τ':X+' = '+(rise?X+'<sub>f</sub> (1 − e<sup>−t/τ</sup>)':X+'₀ e<sup>−t/τ</sup>');
   $('formula').innerHTML=note(eq,log?`Gradient = ${fmt(-1/T)} s⁻¹. The marked point is at ${fmt(-u)} on the vertical axis.`:
     `${X} is ${(ratioX*100).toFixed(1)}% of its ${rise?'final':'initial'} value. At τ this fraction is ${rise?'63.2':'36.8'}%.`,
     log?'斜率为 −1/RC。放电时 Q 和 |I| 取相对初值的对数也得到这条直线。':rise?'充电经过 τ，电压与电荷量达到终值的 63.2%。':'经过 τ，该量降至初值的 36.8%，减少了 63.2%。');
   if($('compare').checked)$('formula').innerHTML+=`<p class="comparison">${bi('Dashed curve · τ = '+fmt(2*T)+' s. Doubling R halves the initial current.','虚线的时间常数加倍，初始电流大小减半。')}</p>`;
   document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('selected',Math.abs(+b.dataset.t-u)<.0001));
 }
 function wiring(){
   // The changeover switch selects the source or the return wire. R is in both loops.
   $('wiring').innerHTML=`<svg viewBox="0 0 420 172" role="img" aria-label="Switch at ${charge?'A, charging':'B, discharging'}">
    ${line('M47 85V32H99M47 99V147H363V100M363 86V32H301M231 32H146M122 66V147','currentColor',2.8)}
    ${line('M23 85h48M34 99h26','currentColor',5)}
    ${line('M330 86h66',rust,5)+line('M330 100h66',teal,5)}
    ${line('M231 18h70v28h-70Z','currentColor',3)}
    ${line(charge?'M146 32H99':'M146 32L122 66',rust,4)}
    ${point(99,32,5)+point(146,32,5)+point(122,66,5)+point(122,147,5,teal)}
    ${textAt(99,20,'A')+textAt(100,74,'B')+textAt(266,77,'R')+textAt(306,101,'C')+textAt(13,81,'+')}
    ${line(charge?'M171 32h38l-10 -7m10 7-10 7':'M209 32h-38l10 -7m-10 7 10 7',teal,4)}
    ${textAt(190,65,'I','middle',teal)}
   </svg>`;
 }
 function play(state){
   playing=state;cancelAnimationFrame(raf);last=performance.now();showFlow();
   $('run').innerHTML=state?pair('Pause','暂停'):pair('Run','运行');
   if(state)raf=requestAnimationFrame(tick);
 }
 function tick(now){
   u=Math.min(5,u+Math.min(80,now-last)/(1000*($('pace').checked?2:tau())));
   last=now;draw();
   if(u>=5)play(false);else raf=requestAnimationFrame(tick);
 }
 function seek(a){play(false);u=a;draw()}
 $('compare').onchange=draw;
 $('time').oninput=()=>seek(value('time')/tau());
 $('run').onclick=()=>{if(!playing&&u>=5)u=0;play(!playing)};
 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>seek(+b.dataset.t));
 ['res','micro','emf'].forEach(id=>$(id).oninput=()=>seek(Math.min(5,value('time')/tau())));
 scrub(p=>seek(5*p));
 choices('mode',[pair('B · Discharge','放电'),pair('A · Charge','充电')],i=>{
   charge=!!i;if(charge&&mode===3)mode=0;
   wiring();play(false);
   choices('measure',charge?['V','Q','|I|']:['V','Q','|I|','ln(V/V₀)'],m=>{mode=m;draw()},mode);
 });
 function showNotes(){
   $('records').innerHTML=records.length?`<table><thead><tr>${['A/B','R / kΩ','C / μF','U / V','t / s','V / V','Q / μC','|I| / mA'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead>
   <tbody>${records.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table>`:
   `<p class="note">${bi('Pause at one time constant and record a reading. Change R and compare at the same time. Readings last until you reset or leave this lab.','在一个时间常数处暂停并记录，改变 R 后对比同一时刻的读数。重置或离开实验后记录会清空。')}</p>`;
   $('clear').disabled=!records.length;
 }
 $('record').onclick=()=>{
   play(false);
   const {v,t,V,Q,I}=data();
   records.unshift([charge?'A':'B',value('res'),value('micro'),v,...[t,V,Q,I].map(fmt)]);
   showNotes();
 };
 $('clear').onclick=()=>{records=[];showNotes()};
 showNotes();
 flow=mountCircuitFlow('rc',{seek,play,phase:on=>$('mode').children[on?1:0].click()});
 $('pace').onchange=showFlow;
 showFlow();
 return ()=>{cancelAnimationFrame(raf);flow.dispose()};
}
const checks=[
 ['An isolated metal sphere of radius 5.0 cm is at 900 V relative to infinity. Find its charge.','半径 5.0 cm 的孤立金属球相对无穷远的电势为 900 V，求其所带电荷量。','C = 4πε₀ × 0.050 = 5.56 pF. Thus Q = CV ≈ 5.0 nC.','半径换算成米，先求出电容 5.56 pF，再乘以电势，得到 5.0 nC。'],
 ['A 3 μF and a 6 μF capacitor in series are connected to 9 V. Which capacitor stores more energy?','3 μF 与 6 μF 串联接入 9 V，哪个储能更多？','Each holds 18 μC. W = Q²/(2C), so the 3 μF capacitor stores 54 μJ and the 6 μF capacitor stores 27 μJ.','两者带电荷量均为 18 μC。电荷量相同时，储能与电容成反比，3 μF 的储能是另一个的两倍。'],
 ['The voltage across a 10 μF capacitor falls from 6 V to 3 V. How much energy leaves it?','10 μF 电容器电压由 6 V 降至 3 V，释放多少能量？','Subtract the final energy from the initial energy. ½ × 10 × (6² − 3²) = 135 μJ.','分别计算初末储能再相减，得到 135 μJ。注意要用两个电压的平方差。'],
 ['The voltage falls to half its initial value in 3.0 s with R = 20 kΩ. Determine C.','放电时电压在 3.0 s 内降到一半，电阻为 20 kΩ，求电容。','½ = exp(−3.0/RC), so RC = 3.0/ln 2 ≈ 4.33 s. C = 4.33/20 000 ≈ 2.2 × 10⁻⁴ F.','先取自然对数，有 t½ = RC ln 2。求出时间常数约为 4.33 s，再除以电阻，得约 220 μF。']
];
const experiments=[plates,networks,storage,rc];
const inLibrary=document.querySelector('header').dataset.topic==='lab';
let cleanup;
function render(){
 cleanup?.();cleanup=null;$('guide').close();
 const key=location.hash.slice(1),i=labs.findIndex(l=>l[0]===key);
 courseUI.navigation(19,key||'capacitance');
 document.title=(i>=0?labs[i][1]:inLibrary?'Lab':'Capacitance · Topic 19')+' · Physics Lab';
 if(i<0){
   if(key==='flow'){
     document.title='3D charge flow · Physics Lab';
     $('app').innerHTML=`<article class="wrap sheet course-lesson"><div class="lesson-head">
       <div class="lesson-meta"><a href="index.html#labs-physics">← ${pair('Physics labs','物理实验室')}</a><span>3D　/　${pair('Electricity','电学')}</span></div>
       <h1>${pair('Charge in motion','电荷的运动')}</h1>
       <p>${pair('Pause the circuit and switch views. Which way do the electrons move?','暂停后切换视图，判断电子和电流各自的方向。')}</p></div>
       <div id="experiment"></div>
       <div class="lesson-next"><a href="#networks">${pair('Series & parallel','串并联计算')} ↗</a><a href="#rc">${pair('RC graphs','充放电曲线')} ↗</a></div>
     </article>`;
     const flow=mountCircuitFlow('flow');cleanup=()=>flow.dispose();
   }else if(inLibrary)labDirectory();else cleanup=landing();
 }else{
   $('app').innerHTML=`<article class="wrap sheet course-lesson">${courseUI.lessonHead(19,i)}<div id="experiment"></div>${courseUI.lessonFoot(19,i,checks[i])}</article>`;
   if(inLibrary){
     document.querySelector('.lesson-meta').innerHTML=`<a href="index.html#labs-physics">← ${pair('Physics labs','物理实验室')}</a><a href="capacitance.html">${pair('Capacitance','电容')} ↗</a>`;
     document.querySelector('.lesson-next').innerHTML=`<a href="index.html#labs-physics">← ${pair('Physics labs','物理实验室')}</a><a href="nuclear.html#workbook-19">${pair('Workbook','练习册')} →</a>`;
   }
   cleanup=experiments[i]();
 }
 window.scrollTo(0,0);observePage($('app'));
}
$('guide').querySelector('button').onclick=()=>$('guide').close();
function preferences(){
 $('theme').innerHTML=themeIcon();
 $('lang').setAttribute('aria-checked',!root.classList.contains('english'));
 $('theme').title=root.dataset.theme==='dark'?'Light mode · 浅色模式':'Dark mode · 深色模式';
}
$('lang').onclick=()=>{pref('zh',root.classList.toggle('english')?'0':'1');preferences()};
$('theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';pref('theme',root.dataset.theme);preferences()};
addEventListener('hashchange',render);
preferences();render();
