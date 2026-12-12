// Each entry links a prompt and its explanation back to the relevant lab.
// Workbook entries add a list of choices and a zero-based answer index.
const studyData={
 23:{
 workbook:[
 ['mass','A nucleus has a mass defect of 0.0250 u. Find its binding energy. Use 1 u c² = 931.5 MeV.','某核质量亏损为 0.0250 u，求结合能。','B = Δmc² = 0.0250 × 931.5 = 23.3 MeV.','求整个核的结合能，无需再除以核子数。',['0.0250 MeV','23.3 MeV','37 260 MeV'],1],
 ['curve','Complete the reaction ¹⁰₅B + ⁴₂He → ¹³₇N + X.','配平核方程，找出粒子 X。','A = 10 + 4 − 13 = 1 and Z = 5 + 2 − 7 = 0. X is a neutron.','质量数为 1，电荷数为 0，缺少的是中子。',['¹₀n','¹₁H','⁰₀γ'],0],
 ['curve','The total rest mass falls by 3.0 × 10⁻²⁹ kg in a reaction. How much energy is released?','反应前后总静质量减小了 3.0 × 10⁻²⁹ kg，求释放的能量。','Q = Δmc² = 3.0 × 10⁻²⁹ × (3.0 × 10⁸)² J.','质量以 kg 计，光速要平方，得到的能量单位为 J。',['9.0 × 10⁻²¹ J','2.7 × 10⁻¹¹ J','2.7 × 10⁻¹² J'],2],
 ['curve','A nucleus has 16 nucleons and a total binding energy of 128 MeV. Where is its point on a B/A versus A graph?','某核有 16 个核子，总结合能为 128 MeV。在平均结合能图上坐标是多少？','The horizontal axis is A. The vertical value is 128 / 16 = 8 MeV per nucleon.','横轴为核子数，纵轴为总结合能除以核子数。',['(16, 128)','(16, 8)','(8, 16)'],1],
 ['random','Repeated counts in equal short intervals are 44, 39, 46 and 41. Which feature of decay do these fluctuations illustrate?','等长短时间内的计数为 44、39、46、41。波动体现哪一性质？','The time of each decay is unpredictable. Spontaneous means no trigger is required.','每次衰变发生的时刻不可预测。自发性是指无需外界触发。',['Randomness · 随机性','Fixed intervals · 固定间隔','Increasing activity · 活度上升'],0],
 ['random','N = 2.0 × 10⁶ and λ = 4.0 × 10⁻⁴ s⁻¹. Find the activity.','已知未衰变核数和衰变常量，求活度。','A = λN = 8.0 × 10² Bq.','将衰变常量与未衰变核数相乘，活度为 800 Bq。',['5.0 × 10⁹ Bq','80 Bq','800 Bq'],2],
 ['half','The half-life is 5.0 min. Find λ in s⁻¹.','半衰期为 5.0 分钟，求衰变常量，单位为 s⁻¹。','T½ = 300 s, so λ = 0.693 / 300 = 0.00231 s⁻¹.','先将分钟换成秒，再用 0.693 除以半衰期。',['0.139 s⁻¹','0.00231 s⁻¹','0.00333 s⁻¹'],1],
 ['half','A detector reads 86 s⁻¹ initially and 16 s⁻¹ after 12 min. The background is 6 s⁻¹. Find the half-life.','起初每秒计数 86 次，12 分钟后为 16 次，本底为每秒 6 次，求半衰期。','Net rates are 80 and 10 s⁻¹. The sequence 80 → 40 → 20 → 10 takes three half-lives.','先分别扣除本底。净计数率降到八分之一，经历了三个半衰期，每个为 4 分钟。',['4 min','6 min','3 min'],0]
 ],
 cards:[
 ['mass','What is mass defect?','什么是质量亏损？','The sum of the masses of the free nucleons minus the rest mass of the bound nucleus.','各自由核子质量之和减去原子核的静质量。'],
 ['mass','What does binding energy measure?','结合能衡量什么？','The minimum energy needed to separate a nucleus fully into free nucleons. B = Δmc².','把原子核完全分离为自由核子所需的最小能量。'],
 ['curve','Which totals balance in a nuclear equation?','核方程要配平哪两项？','Total nucleon number A and electric charge Z in units of e.','总核子数与总电荷分别守恒。'],
 ['curve','How do you sketch B/A against A?','平均结合能曲线怎么画？','Rise steeply to a single peak near Fe (A ≈ 56), then fall gently. Omit small fluctuations.','左侧陡升，在铁（Fe，A ≈ 56）附近画一个峰，右侧缓降。省略局部起伏。'],
 ['curve','Why can fusion and fission both release energy?','聚变和裂变为什么都可能释能？','Light nuclei can join and heavy nuclei can split to give products with greater total binding energy. Q = (mᵢ − m_final)c².','轻核结合或重核分裂后，若总结合能增大，静质量差对应的能量就会释放。'],
 ['random','Random or spontaneous?','随机性和自发性如何区分？','Random means the decay time cannot be predicted. Spontaneous means no external trigger is needed.','随机指时刻不可预测，自发指无需外界触发。'],
 ['random','What is the decay constant λ?','什么是衰变常量？','Probability of decay per unit time for an undecayed nucleus. Its SI unit is s⁻¹.','每个未衰变核在单位时间内发生衰变的概率，国际单位为 s⁻¹。'],
 ['random','What is activity?','什么是活度？','The mean number of decays per unit time. A = λN. One becquerel is one decay per second.','单位时间内平均衰变的核数。1 Bq 表示平均每秒发生一次衰变。'],
 ['half','What is the half-life T½?','什么是半衰期？','The time for activity to halve. T½ = ln 2 / λ ≈ 0.693 / λ.','活度降至原来一半所需的时间。'],
 ['half','When does x = x₀ exp(−λt) apply?','哪些物理量遵循指数衰减？','For one radionuclide, use the expected N, activity or background-corrected count rate at fixed efficiency.','单一核素的未衰变核数期望值、活度，以及探测效率不变时扣除本底后的计数率。']
 ]},
 22:{
 workbook:[
 ['photon','A photon has frequency 6.0 × 10¹⁴ Hz. Find its energy using h = 6.63 × 10⁻³⁴ J s.','光子频率为 6.0 × 10¹⁴ Hz，求能量。','E = hf = 3.978 × 10⁻¹⁹ J.','用普朗克常量乘以频率，取两位有效数字。',['1.1 × 10⁻⁴⁸ J','4.0 × 10⁻¹⁹ J','2.0 × 10⁻²⁵ J'],1],
 ['lab','Photons of energy 4.5 eV strike a metal with a work function of 2.0 eV. Find the stopping potential.','光子能量为 4.5 eV，金属逸出功为 2.0 eV。求遏止电压的大小。','Maximum kinetic energy = 4.5 − 2.0 = 2.5 eV. Use eVₛ = Kmax.','最大初动能为 2.5 eV，对应遏止电压为 2.5 V。',['6.5 V','4.5 V','2.5 V'],2],
 ['diffraction','An electron’s momentum doubles. What happens to its de Broglie wavelength?','电子动量变为原来的两倍，德布罗意波长如何变化？','λ = h/p, so doubling p halves λ.','波长与动量成反比。',['λ / 2','2λ','4λ'],0],
 ['spectra','An electron falls from −1.51 eV to −3.40 eV. Find the emitted photon energy.','电子从 −1.51 eV 跃迁到 −3.40 eV，求发射的光子能量。','E = Eᵢ − E_final = −1.51 − (−3.40) = 1.89 eV.','用初态能量减去末态能量。',['4.91 eV','1.89 eV','−1.89 eV'],1]
 ],
 cards:[
 ['photon','How are photon energy and momentum related?','光子的能量和动量有何关系？','E = hf = hc/λ and p = h/λ = E/c in vacuum.','真空中光子能量和动量均与波长成反比。'],
 ['intro','What is the work function Φ?','什么是逸出功？','The minimum energy needed to remove an electron from a metal surface. Φ = hf₀.','电子从金属表面逸出所需的最小能量。'],
 ['lab','What sets the maximum photoelectron energy?','光电子最大初动能由什么决定？','Kmax = hf − Φ for f ≥ f₀. For a given metal it depends on frequency.','频率达到阈值后，入射光子能量减去逸出功就是最大初动能。'],
 ['diffraction','Why do electrons diffract?','电子为什么能发生衍射？','Electrons have wave properties. Diffraction is pronounced when λ = h/p is comparable to the lattice spacing.','电子具有波动性。当德布罗意波长与晶格间距相近时，衍射明显。'],
 ['spectra','Why are emission lines discrete?','为什么发射光谱是分立的？','Only certain energy levels are allowed. A downward transition emits a photon of energy hf = ΔE.','允许的能级是分立的，向低能级跃迁时，光子能量等于能级差。'],
 ['spectra','What produces an absorption line?','吸收线是怎样形成的？','Atoms absorb photons matching allowed upward energy transitions, reducing intensity at those wavelengths.','原子吸收能量与允许跃迁能级差匹配的光子，这些波长处的光强降低。']
 ]}
};

function studyPage(kind,topic){
 const quiz=kind==='workbook',list=studyData[topic][kind],count=list.length;
 const key='v1.'+kind+topic;
 let state;
 try{state=JSON.parse(pref(key))}catch{}
 if(!state||!Array.isArray(state.answers)||!Number.isInteger(state.index)||!list[state.index])state={index:0,answers:[]};
 const answers=state.answers;
 let flipped=false;
 const good=i=>quiz?answers[i]===list[i][6]:answers[i]===1;
 const seen=i=>Number.isInteger(answers[i]);
 const link=id=>'#'+kind+'-'+id;
 const tabs=['22','23'].map(id=>`<a href="${link(id)}" class="chip ${id===topic?'selected':''}">${id} · ${id==='22'?'Quantum':'Nuclear'}</a>`).join('');
 $('app').innerHTML=`<section class="wrap sheet">
 <div class="row"><a class="back" href="${topic==='22'?'quantum.html':'#nuclear'}">← ${topic==='22'?'Quantum':'Nuclear'} physics</a><div class="controls">${tabs}</div></div>
 <h1>${quiz?'Workbook '+z('练习册'):'Flashcards '+z('知识卡片')}</h1>
 <div id="deck" class="deck"></div></section>`;
 function go(n){
   state.index=(n+count)%count;flipped=false;paint();if(document.getElementById('deck').getBoundingClientRect().top<105)document.getElementById('deck').scrollIntoView();
 }
 function turn(direction){
   go(state.index+direction);
   const next=$('flip');
   next.focus({preventScroll:true});
   if(!quietMotion.matches)next.animate([{transform:'translateX('+direction*26+'px)',opacity:.45},{transform:'none',opacity:1}],{duration:250,easing:'ease-out'});
 }
 function paint(){
   const i=state.index,[slug,en,cn,ex,zh,choices,correct]=list[i];
   const finished=list.every((_,j)=>seen(j)),score=list.filter((_,j)=>good(j)).length;
   const target=topic==='22'?'quantum.html#'+slug:'#'+slug;
   const dots=list.map((_,j)=>`<button aria-label="Go to ${j+1}" class="${seen(j)?good(j)?'seen':'miss':''} ${j===i?'now':''}"></button>`).join('');
   const saved=pref(key,JSON.stringify(state))!==null;
   const question=()=>`<h2>${bi(en,cn)}</h2>
     ${choices.map((s,j)=>{
       const parts=s.split(' · ');
       return `<button class="choice ${seen(i)?j===correct?'good':answers[i]===j?'bad':'':''}">${'ABC'[j]}　${parts[0]}${parts[1]?z(parts[1]):''}</button>`
     }).join('')}
     <div aria-live="polite">${seen(i)?`<div class="answer"><b>${good(i)?'Correct '+z('正确'):'Answer '+z('正确答案')+' · '+'ABC'[correct]}</b><p>${bi(ex,zh)}</p></div>`:''}</div>`;
   const flash=()=>`<button class="flash" id="flip"><strong>${flipped?bi(ex,zh):bi(en,cn)}</strong><small>↻　${flipped?'Question '+z('查看问题'):'Reveal '+z('翻看答案')}</small></button>
   <p class="note">← →　Swipe or use arrow keys ${z('左右滑动或按方向键换卡')}</p>
   <div class="controls"><button id="again" class="chip ${answers[i]===0?'selected':''}">Review again ${z('再复习')}</button><button id="know" class="chip ${good(i)?'selected':''}">Got it ${z('已掌握')}</button></div>`;
   $('deck').innerHTML=`<div class="row"><span class="eyebrow">${quiz?'Question':'Card'} ${i+1} / ${count}</span>
   <span class="note">${quiz?'Correct '+z('答对'):'Known '+z('掌握')}　${score} / ${count}</span></div>
   <div class="progress">${dots}</div>${quiz?question():flash()}
   <div class="row next"><button class="pill" id="prev">← ${z('上一项')} Prev</button><a href="${target}">Lab ${z('回到实验')} ↗</a>
   <button id="next" class="pill primary">Next ${z('下一项')} →</button></div>
   ${finished?`<div class="answer"><div class="row"><strong>${score===count?'Complete '+z('全部完成'):'Review '+z('需复习')+' · '+(count-score)}</strong>
    ${score<count?`<button class="more" id="review">Review now ${z('去复习')} →</button>`:''}<button id="restart">Restart ${z('重做')}</button></div></div>`:''}
   <p class="note">${saved?'Progress saved in this browser. '+z('进度保存在当前浏览器。'):'Progress in memory only. '+z('当前浏览器无法存储进度。')}</p>`;
   document.querySelectorAll('.progress button').forEach((b,j)=>b.onclick=()=>go(j));
   $('next').onclick=()=>go(i+1);$('prev').onclick=()=>go(i-1);
   if(quiz){
     document.querySelectorAll('.choice').forEach((b,j)=>b.onclick=()=>{answers[i]=j;paint()});
   }else{
     $('flip').onclick=()=>{flipped=!flipped;paint();$('flip').focus({preventScroll:true})};
     const face=$('flip');
     let start;
     face.onpointerdown=e=>{
       if(!e.isPrimary||e.button!==0)return;
       start=[e.clientX,e.clientY];face.setPointerCapture(e.pointerId);
     };
     face.onpointercancel=()=>start=null;
     face.onpointerup=e=>{
       if(!start)return;
       const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
       if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.5))turn(dx<0?1:-1);
     };
     face.onkeydown=e=>{
       if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
         e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);
       }
     };
     $('again').onclick=()=>{answers[i]=0;go(i+1)};
     $('know').onclick=()=>{answers[i]=1;go(i+1)};
   }
   if(finished){
     $('restart').onclick=()=>{answers.length=0;go(0)};
     if(score<count)$('review').onclick=()=>{
       for(let n=1;n<=count;n++)if(!good((i+n)%count)){go(i+n);break}
     };
   }
 }
 paint();
}
