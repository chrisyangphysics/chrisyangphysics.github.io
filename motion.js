// Common interactions for the stand-alone chapters.
const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
function themeIcon(){
 return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(!document.documentElement.matches('[data-theme=dark],.dark')?
 '<path d="M21 14a9.2 9.2 0 0 1-11-11A9.2 9.2 0 1 0 21 14Z"/>':
 '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>')+'</svg>';
}
function hoverMenu(box,button,toggle,isOpen){
 let delay,preview=false;
 function change(open){
   clearTimeout(delay);preview=false;toggle(open);
 }
 box.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse')return;
   clearTimeout(delay);
   if(!isOpen())delay=setTimeout(()=>{toggle(true);preview=true},145);
 });
 box.addEventListener('pointerleave',e=>{
   clearTimeout(delay);
   if(e.pointerType==='mouse' && !box.querySelector(':focus-visible'))
     delay=setTimeout(()=>change(false),240);
 });
 button.addEventListener('click',e=>{
   e.preventDefault();
   change((preview&&e.detail>0)||!isOpen());
 });
 button.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'){
     e.preventDefault();change(true);box.querySelector('a').focus();
   }
 });
 box.addEventListener('focusout',e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))change(false)});
 document.addEventListener('click',e=>{
   if(!box.contains(e.target)||e.target.closest('a'))change(false);
 });
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&isOpen()){
     if(box.contains(document.activeElement))button.focus();
     change(false);
   }
 });
}
// Keep chapter menus local to the current subject and route the three site links through the hub.
function mountCourseNav(subject,contents){
 const bar=document.querySelector('header'),id=s=>document.getElementById(s);
 const zh=s=>'<span class="zh" lang="zh">'+s+'</span>';
 const files=bar.dataset.topic==='downloads';
 bar.innerHTML=`<div class="course-width course-top">
 <a class="course-brand utopia-home" href="index.html" aria-label="Chris’s Utopia · Home"><img src="utopia.svg?v=1" width="222" height="32" alt="Chris’s Utopia"></a>
 <div role="navigation" aria-label="Course" class="course-nav">
 <div class="picker"><button id="chapters" aria-expanded="false" aria-controls="options">${files?'Contents '+zh('目录'):'Chapters '+zh('章节')}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg></button>
 <div id="options" hidden>${contents}</div></div>
 <a id="downloads" href="index.html#downloads">Downloads ${zh("资料下载")}</a>
 <a href="index.html#videos">Videos ${zh("视频")}</a>
 <a id="labHub" href="index.html#labs-${subject}">Labs ${zh("实验室")}</a>
 </div>
 <div class="course-tools"><button id="lang" role="switch" aria-label="中文辅助">中文 <i></i></button>
 <button id="theme" aria-label="Switch theme">${themeIcon()}</button></div></div>`;
 // A lab with its own experiment switcher has no course chapter menu.
 if(contents===null){
   bar.querySelector('.picker').remove();
   id('labHub').classList.add('active');
   id('labHub').setAttribute('aria-current','location');
   return;
 }
 function menu(open){
   id('options').hidden=!open;
   id('chapters').setAttribute('aria-expanded',open);
 }
 hoverMenu(bar.querySelector('.picker'),id('chapters'),menu,()=>!id('options').hidden);
 const active=files?'downloads':bar.dataset.topic==='lab'?'labHub':'chapters';
 id(active).classList.add('active');
 if(active!=='chapters')id(active).setAttribute('aria-current','location');
 return function navigation(topic,slug){
   menu(false);
   for(const link of id('options').querySelectorAll('a')){
     if(link.hash==='#'+slug)link.setAttribute('aria-current','page');
     else link.removeAttribute('aria-current');
   }
 };
}
// Shared lesson structure for the original physics chapters.
const courseUI=(()=>{
 const topic=document.querySelector('header').dataset.topic;
 if(topic==='chemistry')return;
 if(topic==='waves'||topic==='physics-lab'){mountCourseNav('physics',null);return}
 const zh=s=>'<span class="zh" lang="zh">'+s+'</span>';
 const pair=(a,b)=>a+' '+zh(b);
 const quantum=[
  ['intro','Photoelectric effect','光电效应','Why does red light fail to eject electrons from some metals, even at high intensity?','为什么对有些金属，即使增强红光也打不出电子？','22.2'],
  ['lab','Photoelectric lab','光电效应实验','How do frequency and intensity affect the stopping potential and photocurrent?','频率和光强分别怎样影响遏止电压和光电流？','22.2–22.3'],
  ['diffraction','Electron diffraction','电子衍射','What happens to the rings when electrons move faster?','电子速度增大时，衍射环如何变化？','22.3'],
  ['spectra','Line spectra','线状光谱','Why does hydrogen emit light at only certain wavelengths?','为什么氢原子只发出特定波长的光？','22.4']
 ];
 const nuclear=[
 ['mass','Mass defect','质量亏损与结合能','Why is the mass of a nucleus less than the sum of its nucleon masses?','为什么原子核的质量小于组成它的自由核子质量之和？','23.1 · 1, 3','Compare free and bound masses. Convert the difference into the energy needed to separate the nucleus.','比较结合前后的质量，用质能方程计算拆散原子核所需的能量。'],
 ['curve','3D nuclear reactions','核反应与结合能曲线','How can both joining nuclei and splitting them release energy?','为什么聚变和裂变都可能释放能量？','23.1 · 2, 4–7','Sketch the curve, balance a nuclear equation and calculate the energy released in a reaction.','画出平均结合能曲线，配平核方程，计算核反应释放的能量。'],
 ['random','Random decay','随机衰变与活度','Can you predict which nucleus will decay next?','能预测下一个发生衰变的原子核吗？','23.2 · 1–3','Compare repeated counts over equal times. Distinguish randomness from spontaneity and relate activity to the number of nuclei.','比较等时计数，分清随机性与自发性，理解活度与未衰变核数的关系。'],
 ['half','Half-life','半衰期与指数衰减','What happens to a count rate after three half-lives?','经过三个半衰期，计数率会变成多少？','23.2 · 4–6','Vary the half-life and read an exponential graph for population, activity or count rate.','改变半衰期，从指数曲线读取未衰变核数、活度或计数率。']
];
 const capacitance=[
  ['plates','Charge separation','电荷分离','How can a neutral capacitor store charge?','电容器整体呈电中性，为什么还能储存电荷？','19.1','Compare a pair of plates with an isolated conducting sphere. Identify the reference potential in each case.','比较平行板与孤立导体球，找出各自的电势参考点。'],
  ['networks','Series & parallel','串联与并联','Which capacitor takes the larger share of the voltage?','两个电容器中，哪一个分到的电压更大？','19.1','Derive both combination rules from Q = CV. Check the charge and voltage on each capacitor.','从 Q = CV 推导两种连接的等效电容，核对各电容器的电荷量和电压。'],
  ['storage','Stored energy','电场储能','Why does doubling the voltage quadruple the energy?','电压翻倍，为什么储能变成四倍？','19.2','Trace the area under a potential–charge graph. Swap axes to measure capacitance from the gradient.','读出电压对电荷量图线下的面积，交换坐标轴后从斜率求电容。'],
  ['rc','The RC circuit','RC 充放电','How long does it take to lose half the charge?','电容器放掉一半电荷需要多久？','19.3','Read voltage, charge and current at one time constant. Use a log plot to measure RC.','读取一个时间常数时的电压、电荷量和电流，用对数图测定 RC。']
 ];
 const courses={19:capacitance,22:quantum,23:nuclear};
 const names={19:pair('Capacitance','电容'),22:pair('Quantum physics','量子物理'),23:pair('Nuclear physics','核物理')};
 const current=Number(document.querySelector('header').dataset.topic);
 const path=topic=>topic===current?'':({19:'capacitance.html',22:'quantum.html',23:'nuclear.html'})[topic];
 const overview=topic=>path(topic)+({19:'#capacitance',22:'#home',23:'#nuclear'})[topic];
 const study=(type,topic)=>path(23)+'#'+type+'-'+topic;
 const topicColumn=t=>`<div><a class="topic-link" href="${overview(t)}"><b>${t}</b> ${names[t]}</a>
 ${t===22?`<a href="${path(22)}#photon">Photon energy ${zh("光子能量与动量")}</a>`:""}
 ${courses[t].map(([slug,en,cn])=>`<a href="${path(t)}#${slug}">${pair(en,cn)}</a>`).join('')}</div>`;
 const labOnly=topic==='lab'||new URLSearchParams(location.search).get('view')==='lab';
 const contents=topic==='downloads'
  ? `<div><a href="#notes">${pair('Topic notes','知识点总结')}</a><a href="#definitions">${pair('Definitions','必背定义与默写')}</a></div>`
  : [19,22,23].map(topicColumn).join('');
 const navigation=mountCourseNav('physics',labOnly?null:contents)||(()=>{});
 function tiles(t,art){
   const others=[19,22,23].filter(n=>n!==t);
   return `<div class="lab-heading"><h2>${pair('Interactive labs','互动实验')}</h2>
   <div class="adjacent">${others.map(n=>`<a href="${overview(n)}">${n<t?'← ':''}${n} · ${names[n]}${n>t?' →':''}</a>`).join('')}</div></div>
   <div class="lab-grid">${courses[t].map(([slug,en,cn],i)=>`<a href="#${slug}" class="lab-link ${t===22?'module':'tile'}">
    <div class="lab-number">${code(t,i)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></div>
    ${art(i)}<h3>${en}</h3>${zh(cn)}</a>`).join('')}</div>`;
 }
 function code(t,i){return (t!==23?courses[t][i][5]:i<2?'23.1':'23.2')+'　/　Lab 0'+(i+1)}
 const keyIdeas={
 plates:['C = Q / V','For two plates, Q is the magnitude of the charge on either plate and V is the potential difference between them.','Q 取任一极板上电荷量的绝对值，V 是两极板间的电势差。'],
 networks:['Q = CV','Initially uncharged capacitors in series acquire equal charge magnitudes. In parallel each capacitor has the same potential difference.','初始不带电的电容器串联后带等量电荷，并联时两端电压相同。'],
 storage:['W = ½QV','An extra charge dQ requires work V dQ. For constant C, the potential rises linearly from zero.','每转移微小电荷 dQ 需做功 V dQ。电容恒定时，电压从零线性增大。'],
 rc:['τ = RC','During discharge, voltage, charge and current magnitude each fall to 1/e of their initial values in one time constant.','放电经过一个时间常数，电压、电荷量和电流大小均降至初值的 1/e。'],
 intro:['hf₀ = Φ','One photon must supply at least the work function.','单个光子的能量至少要达到逸出功。'],
 lab:['eVₛ = hf − Φ','Above threshold, frequency sets the maximum kinetic energy for a given metal.','对同一种金属，超过阈频后，频率决定光电子的最大初动能。'],
 diffraction:['λ = h / p','Greater momentum means a shorter wavelength and smaller diffraction rings.','动量越大，波长越短，衍射环越小。'],
 spectra:['hf = |ΔE|','The energy gap sets the photon frequency.','两能级的能量差决定光子频率。'],
 mass:['B = Δmc²','Divide the binding energy by A to compare binding per nucleon.','总结合能除以核子数 A，得到平均结合能。'],
 curve:['B / A','Sketch one peak near Fe. The rise is steeper than the fall.','铁附近只有一个峰，左侧陡升，右侧缓降。'],
 random:['A = λN','Activity is the expected number of decays per second.','活度是每秒发生衰变的平均次数。'],
 half:['T½ = ln 2 / λ','Each half-life halves the expected number still undecayed.','每过一个半衰期，未衰变核数的期望值减半。']
 };
 function lessonHead(t,i){
   const [slug,en,cn,q,question]=courses[t][i], [eq,idea,translation]=keyIdeas[slug];
   if(labOnly)return `<div class="lesson-head"><div class="lesson-meta"><a href="index.html#labs-physics">← ${pair('Physics labs','物理实验室')}</a><span>${code(t,i)}</span></div>
   <h1>${pair(en,cn)}</h1></div>`;
   return `<div class="lesson-head"><div class="lesson-meta"><a href="${overview(t)}">← ${names[t]}</a><span>${code(t,i)} / 04</span></div>
   <h1>${pair(en,cn)}</h1><p>${pair(q,question)}</p>
   <details class="key-idea"><summary>${pair('Key idea','核心知识')} <strong>${eq}</strong></summary><p>${pair(idea,translation)}</p></details></div>`;
 }
 function lessonFoot(t,i,[en,cn,ans,explain]){
   const prev=courses[t][i-1],next=courses[t][i+1];
   if(labOnly)return `<div class="lesson-next">
   ${prev?' <a href="#'+prev[0]+'">← '+pair(prev[1],prev[2])+'</a>':''}
   <a href="index.html#labs-physics">${pair('Physics labs','物理实验室')}</a>
   ${next?'<a href="#'+next[0]+'">'+pair(next[1],next[2])+' →</a>':''}</div>`;
   return `<section class="self-check"><h3>${pair('Check your understanding','随堂思考')}</h3>
   <p>${pair(en,cn)}</p><details><summary>${pair('Worked answer','查看解析')}</summary><p>${pair(ans,explain)}</p></details></section>
   <div class="lesson-next"><a href="${prev?'#'+prev[0]:overview(t)}">← ${prev?prev[1]:'Overview'}</a>
   <a href="${study('cards',t)}">${pair('Flashcards','知识卡片')}</a>
   <a href="${next?'#'+next[0]:study('workbook',t)}">${next?next[1]:'Workbook'} →</a></div>`;
 }
 return {labOnly,navigation,tiles,lessonHead,lessonFoot,nuclear,quantum,capacitance};
})();

const observePage=(()=>{
 if(!courseUI)return;
 const progress=document.createElement('div');
 progress.className='reader-progress';
 const bar=document.querySelector('header');
 bar.append(progress);
 let pending=0,story=null,stage=-1,targets=[];
 function move(){
   pending=0;
   const y=Math.max(0,window.scrollY);
   progress.style.transform='scaleX('+Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
   bar.classList.toggle('compact',y>64);
   if(story){
     const edge=innerHeight*(innerWidth<761?.73:.53);
     const index=targets.reduce((result,el,i)=>el.getBoundingClientRect().top<=edge?i:result,0);
     if(index!==stage){
       stage=index;
       story.dataset.stage=stage;
       targets.forEach((el,i)=>el.classList.toggle('current',i===stage));
       story.querySelector('output').textContent=400/(2**stage);
       story.querySelector('.elapsed').textContent=(stage*10)+' s';
       story.querySelectorAll('.sample i').forEach((dot,i)=>dot.classList.toggle('faded',(i*137)%400>=400/(2**stage)));
     }
   }

 }
 function schedule(){if(!pending)pending=requestAnimationFrame(move)}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 new ResizeObserver(schedule).observe(document.body);
 const reveal=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     entry.target.classList.add('entered');reveal.unobserve(entry.target);
   }
 },{rootMargin:'0px 0px -4% 0px'});
 return container=>{
   reveal.disconnect();
   story=container.querySelector('.sequence');stage=-1;
   targets=story?[...story.querySelectorAll('.phase')]:[];
   const items=container.querySelectorAll('.lab-link,.lab-heading,.self-check,.sequence,.strip,.feature-title,.heading');
   items.forEach((el,i)=>{
     el.classList.add('reveal');
     el.style.setProperty('--lag',el.matches('.tile,.module')?(i%4*55)+'ms':'0ms');
     reveal.observe(el);
   });
   schedule();
 };
})();
function decayStory(){
 const steps=[
  ['Start with 400 nuclei','从 400 个核开始','Each dot represents an undecayed nucleus. The half-life of this sample is 10 seconds.','每个点代表一个未衰变的核。这个样本的半衰期为 10 秒。'],
  ['One half-life','第一个半衰期','After 10 seconds we expect 200 nuclei to remain. In a single experiment the count can be higher or lower.','10 秒后预计剩下 200 个核。单次实验的结果可能比这个数多，也可能更少。'],
  ['Half of the remainder','再减去剩余量的一半','Another 10 seconds halves the remaining 200. We expect 100 nuclei, one quarter of the initial number.','再过 10 秒，剩余的 200 个核再减半，期望值为 100，正好是初始数量的四分之一。'],
  ['Three half-lives','三个半衰期','After 30 seconds the expected number is 400 × (½)³ = 50. Change the half-life in the lab to see how the curve responds.','30 秒后，未衰变核数的期望值为 50。试着改变半衰期，看看衰减曲线会怎样变化。']
 ];
 return `<section class="sequence wrap" aria-label="Half-life walkthrough">
 <div class="sample-view">
 <div class="row"><span class="eyebrow">23.2　/　Half-life ${z('半衰期')}</span><span class="elapsed">0 s</span></div>
 <div class="sample" aria-hidden="true">${'<i></i>'.repeat(400)}</div>
 <div class="row sample-caption"><span>Expected number ${z('未衰变核数期望值')}</span><output>400</output></div>
 </div><div class="phases">
 ${steps.map(([title,cn,line,zh],i)=>`<article class="phase"><span class="eyebrow">t = ${i*10} s</span>
 <h2>${title} ${z(cn)}</h2><p>${bi(line,zh)}</p>${i===3?'<a class="pill primary" href="#half">Half-life lab '+z('半衰期实验')+arrow+'</a>':''}</article>`).join('')}
 </div></section>`
}
