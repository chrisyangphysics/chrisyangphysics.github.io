/* Naming practice is entirely in memory. No answers are stored or sent. */
(()=>{
'use strict';
const topics=[['Ions','离子'],['Ionic compounds','离子化合物'],['Binary molecules','二元分子化合物']];
const groups=[
  [
    ['Nine key ions','九种必记离子','Pair each ion with its signed charge. The nine starred ions are listed in Cambridge AS 9701 §2.3.','记住离子的名称、组成和所带电荷。星号表示 9701 第 2.3 节点名要求的离子。'],
    ['Metal cations','金属阳离子','Keep the element name. Group 1 metal ions carry +1 and Group 2 metal ions carry +2.','沿用元素名。第 1 族金属离子带一个单位正电荷，第 2 族带两个。'],
    ['Variable charges','变价阳离子','Write the metal name with its oxidation state in Roman numerals, e.g. copper(I) and copper(II).','在金属名后括注罗马数字表示氧化数。铜(I) 与铜(II) 所带电荷不同。'],
    ['Single-atom anions','单原子阴离子','Use the element stem with -ide. Group 17 ions usually carry −1 and Group 16 ions −2.','元素词根加 -ide。第 17 族常见阴离子带一个单位负电荷，第 16 族带两个。'],
    ['Other ion names · Extra','更多离子 · 拓展','For related oxyanions, -ite usually has fewer O atoms than -ate. Hydrogen added as H⁺ reduces the negative charge by one.','同系列中 -ite 通常比 -ate 少氧。每加入一个 H⁺，负电荷数减少一。']
  ],[
    ['Simple salts','简单离子化合物','Name the cation first and the anion second. Use the smallest whole-number ratio that balances the charges.','先读阳离子，再读阴离子。按电荷平衡求最简整数比，不加数量前缀。'],
    ['Roman numerals','变价金属','Infer a variable metal charge from the anions. The Roman numeral gives the oxidation number of one metal atom.','从阴离子总电荷反推每个金属离子的电荷。罗马数字表示金属元素的氧化数。'],
    ['Polyatomic ions','多原子离子','Keep a polyatomic ion together. Put parentheses around it only when the formula needs two or more copies.','多原子离子作为整体处理。需要两个或更多相同原子团时，用括号括起再写下标。'],
    ['Hydrates · Extra','水合物 · 拓展','Follow the salt name with a number prefix and hydrate. A centred dot separates the salt from its water of crystallisation.','盐名后加数词前缀和 hydrate。化学式用居中圆点分隔盐与结晶水。']
  ],[
    ['Counting atoms','原子数与前缀','Name the first element, then the second with -ide. Use prefixes for actual atom counts. Usually omit mono- on the first element.','先写第一元素名，第二元素用词根加 -ide。前缀表示真实原子数，第一种元素只有一个时通常省去 mono-。'],
    ['Oxides','氧化物','Use monoxide, dioxide and trioxide. Conventional contractions include tetroxide and pentoxide. Keep the molecular formula unreduced.','常用写法包括 monoxide、dioxide、trioxide，另有 tetroxide 和 pentoxide 等缩合写法。分子式不能随意约分。'],
    ['Familiar names','常用名','Some molecules have established names, such as ammonia. Distinguish a hydrogen halide from its aqueous acid.','部分分子有通用名称，如 ammonia。区分卤化氢和它的水溶液。'],
    ['Larger counts · Extra','更多前缀 · 拓展','Use hexa-, hepta-, octa-, nona- and deca- for 6 through 10 atoms. Keep each number attached to its own element.','6 至 10 分别用 hexa-、hepta-、octa-、nona- 和 deca-，注意各前缀修饰的是哪种元素。']
  ]
];
const prefixes=['mono','di','tri','tetra','penta','hexa','hepta','octa','nona','deca'];
const sub=s=>String(s).replace(/[0-9]/g,x=>'₀₁₂₃₄₅₆₇₈₉'[+x]);
const charge=n=>(Math.abs(n)===1?'':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.abs(n)])+(n>0?'⁺':'⁻');
const names=[[],[],[]],ions={};
function ion(group,id,n,name,zh,aliases=''){
  const symbol=id.split(':')[0];
  const q={
    group,symbol,n,name,zh,aliases,formula:sub(symbol)+charge(n),
    parts:[sub(symbol),charge(n)],
    hint:n>0?['Cation · positive charge','阳离子 · 正电荷']:['Anion · negative charge','阴离子 · 负电荷'],
    why:[(n>0?'Positive':'Negative')+' charge of '+Math.abs(n)+' per ion. '+(group===2?'Use parentheses around the oxidation number.':'Write the charge at the upper right.'),
      '每个离子带 '+Math.abs(n)+' 个单位'+(n>0?'正':'负')+'电荷，电荷标在右上角。']
  };
  names[0].push(q);ions[id]=q;
}
[
 [0,'NO3',-1,'nitrate','硝酸根','nitrate(V)'],
 [0,'CO3',-2,'carbonate','碳酸根'],
 [0,'SO4',-2,'sulfate','硫酸根','sulfate(VI)'],
 [0,'OH',-1,'hydroxide','氢氧根'],
 [0,'NH4',1,'ammonium','铵根'],
 [0,'Zn',2,'zinc','锌','zinc(II)'],
 [0,'Ag',1,'silver','银','silver(I)'],
 [0,'HCO3',-1,'hydrogencarbonate','碳酸氢根','bicarbonate|hydrogen carbonate'],
 [0,'PO4',-3,'phosphate','磷酸根','phosphate(V)'],
 [1,'Na',1,'sodium','钠'],[1,'K',1,'potassium','钾'],[1,'Li',1,'lithium','锂'],
 [1,'Ca',2,'calcium','钙'],[1,'Mg',2,'magnesium','镁'],[1,'Ba',2,'barium','钡'],
 [1,'Al',3,'aluminium','铝','aluminium(III)'],
 [2,'Cu:2',2,'copper(II)','铜(II)','cupric'],[2,'Cu:1',1,'copper(I)','铜(I)','cuprous'],
 [2,'Fe:2',2,'iron(II)','铁(II)','ferrous'],[2,'Fe:3',3,'iron(III)','铁(III)','ferric'],
 [2,'Pb:2',2,'lead(II)','铅(II)'],[2,'Pb:4',4,'lead(IV)','铅(IV)'],
 [2,'Sn:2',2,'tin(II)','锡(II)'],[2,'Sn:4',4,'tin(IV)','锡(IV)'],
 [3,'Cl',-1,'chloride','氯离子'],[3,'Br',-1,'bromide','溴离子'],[3,'I',-1,'iodide','碘离子'],
 [3,'F',-1,'fluoride','氟离子'],[3,'O',-2,'oxide','氧离子'],[3,'S',-2,'sulfide','硫离子'],
 [3,'N',-3,'nitride','氮离子'],[3,'P',-3,'phosphide','磷离子'],[3,'H',-1,'hydride','氢负离子'],
 [4,'H:1',1,'hydrogen','氢离子','proton'],[4,'H3O',1,'hydronium','水合氢离子','oxonium'],
 [4,'NO2',-1,'nitrite','亚硝酸根','nitrate(III)'],[4,'SO3',-2,'sulfite','亚硫酸根','sulfate(IV)'],
 [4,'HSO4',-1,'hydrogensulfate','硫酸氢根','bisulfate|hydrogen sulfate'],
 [4,'HPO4',-2,'hydrogenphosphate','磷酸氢根','hydrogen phosphate'],
 [4,'H2PO4',-1,'dihydrogenphosphate','磷酸二氢根','dihydrogen phosphate'],
 [4,'ClO',-1,'hypochlorite','次氯酸根','chlorate(I)'],[4,'ClO2',-1,'chlorite','亚氯酸根','chlorate(III)'],
 [4,'ClO3',-1,'chlorate','氯酸根','chlorate(V)'],[4,'ClO4',-1,'perchlorate','高氯酸根','chlorate(VII)'],
 [4,'MnO4',-1,'permanganate','高锰酸根','manganate(VII)'],[4,'CrO4',-2,'chromate','铬酸根','chromate(VI)'],
 [4,'Cr2O7',-2,'dichromate','重铬酸根','dichromate(VI)'],[4,'CH3COO',-1,'ethanoate','乙酸根','acetate'],
 [4,'O2',-2,'peroxide','过氧根'],[4,'CN',-1,'cyanide','氰根']
].forEach(args=>ion(...args));
function gcd(a,b){return b===0?a:gcd(b,a%b)}
function unit(i,k){
  const poly=/[A-Z].*[A-Z]/.test(i.symbol);
  return (poly&&k>1?'('+sub(i.symbol)+')':sub(i.symbol))+(k>1?sub(k):'');
}
function variants(q){return [q.name,...q.aliases.split('|').filter(Boolean)]}
function salt(g,s,t,h=0){
  const a=ions[s],b=ions[t],d=gcd(a.n,-b.n),m=-b.n/d,n=a.n/d;
  const hydrate=h?' '+prefixes[h-1]+'hydrate':'';
  const full=variants(a).flatMap(x=>variants(b).map(y=>x+' '+y+hydrate));
  const total=m*a.n;
  const parts=[m+' × '+a.formula,n+' × '+b.formula];
  if(h)parts.push(h+' × H₂O');
  names[1].push({
    group:g,formula:unit(a,m)+unit(b,n)+(h?'·'+h+'H₂O':''),name:full[0],aliases:full.slice(1).join('|'),parts,
    hint:[a.formula+' and '+b.formula+' must balance.','正负电荷总量应相等。'],
    why:['+'+total+' and −'+total+' cancel. '+m+' cation(s) pair with '+n+' anion(s).'+(h?' Add '+h+' waters per formula unit.':''),
      '总电荷为零，阳离子与阴离子的最简个数比为 '+m+'∶'+n+'。'+(h?'每个化学式单位还含 '+h+' 个结晶水分子。':'')]
  });
}
[
 'Na/Cl Mg/O Al/O K/Br Ca/Cl Na/S Li/F Mg/Cl Ba/I Zn/S Ag/Br Al/N Mg/N Ca/F K/O',
 'Cu:2/O Cu:1/O Fe:2/Cl Fe:3/Cl Fe:3/O Fe:2/O Cu:2/Cl Pb:2/I Pb:4/O Sn:2/O Sn:4/O',
 'Ca/NO3 Na/CO3 K/SO4 Na/OH NH4/Cl NH4/SO4 NH4/NO3 Mg/OH Al/SO4 Ca/PO4 Na/HCO3 Zn/NO3 Ag/NO3 Ba/SO4 Fe:3/OH Cu:2/SO4 Fe:2/SO4 Fe:3/SO4',
 'Cu:2/SO4/5 Mg/SO4/7 Na/CO3/10 Ca/SO4/2'
].forEach((items,g)=>items.split(' ').forEach(group=>{const [a,b,n]=group.split('/');salt(g,a,b,Number(n||0))}));
[
 [0,'PCl3','phosphorus trichloride','phosphorus(III) chloride'],
 [0,'CCl4','carbon tetrachloride','tetrachloromethane'],[0,'BF3','boron trifluoride'],
 [0,'CS2','carbon disulfide'],[0,'NF3','nitrogen trifluoride'],[0,'SF4','sulfur tetrafluoride'],
 [0,'ClF3','chlorine trifluoride'],[0,'N2F4','dinitrogen tetrafluoride'],[0,'SiCl4','silicon tetrachloride'],
 [1,'CO','carbon monoxide','carbon(II) oxide|carbon monooxide'],[1,'CO2','carbon dioxide','carbon(IV) oxide'],
 [1,'SO2','sulfur dioxide','sulfur(IV) oxide'],[1,'SO3','sulfur trioxide','sulfur(VI) oxide'],
 [1,'NO','nitrogen monoxide','nitric oxide|nitrogen(II) oxide'],[1,'NO2','nitrogen dioxide','nitrogen(IV) oxide'],
 [1,'N2O','dinitrogen monoxide','nitrous oxide|dinitrogen monooxide'],
 [1,'N2O3','dinitrogen trioxide'],[1,'N2O4','dinitrogen tetroxide','dinitrogen tetraoxide'],
 [1,'N2O5','dinitrogen pentoxide','dinitrogen pentaoxide'],
 [2,'H2O','water','dihydrogen monoxide'],[2,'NH3','ammonia','nitrogen trihydride|azane'],
 [2,'CH4','methane','carbon tetrahydride'],[2,'HCl','hydrogen chloride'],
 [2,'HF','hydrogen fluoride'],[2,'HBr','hydrogen bromide'],[2,'H2S','hydrogen sulfide','dihydrogen sulfide'],
 [2,'H2O2','hydrogen peroxide','dihydrogen dioxide'],
 [3,'SF6','sulfur hexafluoride'],[3,'IF7','iodine heptafluoride'],
 [3,'P4O6','tetraphosphorus hexoxide','tetraphosphorus hexaoxide|phosphorus(III) oxide'],
 [3,'P4O10','tetraphosphorus decaoxide','tetraphosphorus decoxide|phosphorus(V) oxide']
].forEach(([group,formula,name,aliases=''])=>{
  const parts=Array.from(formula.matchAll(/([A-Z][a-z]?)(\d*)/g),([_,e,n])=>(n||1)+' × '+e);
  const counts=parts.map(p=>Number(p.split(' ')[0]));
  const why=group===2
    ? ['Use the familiar name of the individual molecule. HCl(aq) is hydrochloric acid.','用分子的常用名。以 HCl 为例，其水溶液才称为盐酸。']
    : ['The first count gives '+(counts[0]===1?'no prefix':prefixes[counts[0]-1]+'-')+' and the second gives '+prefixes[counts[1]-1]+'-.','第二元素用 -ide 结尾。分子中两元素的原子个数分别为 '+counts.join(' 和 ')+'。'];
  names[2].push({group,name,formula:sub(formula),aliases,parts,hint:[parts.join(' · '),'按每个分子中实际的原子个数判断。'],why});
});
const clean=s=>s.normalize('NFKC').trim().replace(/[−–—]/g,'-');
const basic=s=>clean(s).replace(/\s+/g,'').replace(/[.*•⋅×]/g,'·').replace(/\^([0-9]*[+-])$/,'$1');
const english=s=>clean(s).toLowerCase().replace(/sulph/g,'sulf').replace(/aluminum/g,'aluminium')
  .replace(/\s*\(([ivx]+)\)\s*/g,'($1) ').replace(/\s+/g,' ').trim();
function accepts(q,input,mode,topic){
  if(mode==='name'){
    let entry=english(input);
    if(topic===0)entry=entry.replace(/ ion$/,'');
    return variants(q).some(x=>english(x)===entry);
  }
  const raw=basic(input),f=basic(q.formula);
  if(raw===f)return true;
  if(topic===0){
    const sign=q.n>0?'+':'-',value=Math.abs(q.n);
    if(raw===q.symbol+sign+value||raw===q.symbol+value+sign||raw===q.symbol+sign.repeat(value))return true;
    if(q.symbol==='CH3COO'&&['C2H3O2-','CH3CO2-'].includes(raw))return true;
  }
  return false;
}
const el=id=>document.getElementById('nm-'+id);
const root=document.documentElement;
const bi=(a,b)=>a+(b?' <span class="cn" lang="zh">'+b+'</span>':'');
let topic=1,mode='name',rule=-1,deck=[],pos=0,reviewing=false,answered=false;
const attempts=new Map(),missed=new Set();
const current=()=>deck[pos],key=q=>mode+'|'+q.formula;
const isCN=()=>!root.classList.contains('en');
const input=el('answer'),feedback=el('feedback');
const activePool=()=>names[topic].filter(q=>rule===-1||rule===q.group);
function rulesList(){
  const labels=[['All rules','全部规则'],...groups[topic]];
  el('rule').innerHTML=labels.map(([a,b],i)=>'<option value="'+(i-1)+'">'+a+(isCN()?' · '+b:'')+'</option>').join('');
  el('rule').value=rule;
}
function progress(){
  const seen=deck.filter(q=>attempts.has(key(q)));
  const count=seen.filter(q=>attempts.get(key(q))).length;
  el('score').innerHTML=bi('First try','首次答对')+' '+count+' / '+seen.length;
  el('index').innerHTML=bi(reviewing?'Review':'Practice',reviewing?'复习':'练习')+' · '+(pos+1)+' / '+deck.length;
  el('progress').max=deck.length;el('progress').value=seen.length;
  el('next').innerHTML=pos===deck.length-1?(reviewing?bi('Return','返回本组'):bi('First','回到首题'))+' ↺':bi('Next','下一题')+' →';
  const wrong=activePool().filter(q=>missed.has(key(q))).length;
  el('review').disabled=!wrong;
  el('review').innerHTML=bi('Review','错题重练')+' · '+wrong;
}
function present(focus=false){
  const q=current(),r=groups[topic][q.group];
  answered=false;
  input.value='';input.readOnly=false;el('check').disabled=false;
  el('show').disabled=el('hint').disabled=false;
  input.removeAttribute('aria-invalid');
  feedback.replaceChildren();
  el('ask').innerHTML=mode==='name'?bi('Give the English name','写出英文名称'):bi(topic===0?'Write the ion with its charge':'Write the formula',topic===0?'写出带电荷的离子符号':'写出化学式');
  el('question').className=mode==='formula'?'name':'';
  el('question').textContent=mode==='name'?q.formula:q.name+(topic===0?' ion':'');
  el('format').innerHTML=mode==='name'
    ?bi('Use English. Include a Roman numeral for variable metal charges.','用英文作答，变价金属需标明罗马数字。')
    :bi('Match capital letters. Plain digits work, e.g. '+(topic===0?(q.formula==='SO₄²⁻'?'CO3^2- or CO₃²⁻':'SO4^2- or SO₄²⁻'):(q.formula==='Ca(OH)₂'?'Mg(OH)2 or Mg(OH)₂':'Ca(OH)2 or Ca(OH)₂'))+'.','注意元素符号大小写，可用普通数字或角标。');
  input.placeholder=mode==='name'?'English name':'Chemical formula';
  el('tip').innerHTML='<b>'+bi(r[0],r[1])+'</b>'+bi(r[2],r[3]);
  progress();
  if(focus)input.focus({preventScroll:true});
}
function renderRules(){
  el('rules').innerHTML=groups[topic].map(([a,b,c,d],i)=>{
    const q=names[topic].filter(x=>x.group===i).at(-1);
    return '<div class="nm-ref-row"><div><strong>'+bi(a,b)+'</strong><p>'+bi(c,d)+'</p></div>'+
      '<button data-rule="'+i+'">'+q.formula+' · '+q.name+'<small>'+bi('Practise','练习本规则')+' →</small></button></div>';
  }).join('');
}
function switchSet(t,g=-1,first=null){
  topic=t;rule=g;reviewing=false;
  deck=activePool();pos=Math.max(0,deck.indexOf(first));
  [...el('topics').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===t));
  renderRules();rulesList();present();
}
function showSolution(correct){
  const q=current();
  if(!attempts.has(key(q)))attempts.set(key(q),correct);
  if(correct)missed.delete(key(q));else missed.add(key(q));
  answered=true;input.readOnly=true;el('check').disabled=true;
  el('show').disabled=el('hint').disabled=true;
  input.removeAttribute('aria-invalid');
  feedback.innerHTML='<b>'+bi(correct?'Correct':'Answer',correct?'正确':'参考答案')+' · '+q.formula+' · '+q.name+'</b>'+
    '<div class="nm-parts">'+q.parts.map(p=>'<span>'+p+'</span>').join('')+'</div>'+bi(...q.why);
  progress();
}
function check(){
  if(answered){next();return}
  const q=current();
  if(!input.value.trim()){input.focus();return}
  if(accepts(q,input.value,mode,topic)){showSolution(true);return}
  if(!attempts.has(key(q)))attempts.set(key(q),false);
  missed.add(key(q));progress();
  const wrongCase=mode==='formula'&&basic(input.value).toLowerCase()===basic(q.formula).toLowerCase();
  input.setAttribute('aria-invalid','true');
  feedback.innerHTML='<b class="nm-warn">'+bi('Try again','再试一次')+'</b>'+
    (wrongCase?bi('Check capital and lower-case letters.','请核对元素符号的大小写。'):bi(...q.hint));
  input.focus({preventScroll:true});input.select();
}
function next(){
  if(reviewing&&pos===deck.length-1){
    switchSet(topic,rule);
    input.focus({preventScroll:true});
    return;
  }
  pos=(pos+1)%deck.length;present(true);
}
function jump(){el('topics').scrollIntoView({block:'start'});input.focus({preventScroll:true})}
function prefs(){
  document.getElementById('lang').setAttribute('aria-checked',isCN());
  const theme=document.getElementById('theme');
  theme.innerHTML=themeIcon();
  theme.setAttribute('aria-label',root.classList.contains('dark')?'Light theme':'Dark theme');
  rulesList();
}
function setPref(k,v){try{localStorage.setItem('caie.9702.22.'+k,v)}catch{}prefs()}
const setNav=mountChemLabs('naming.html');
setNav('chemistry','naming-practice');
document.getElementById('lang').onclick=()=>setPref('zh',root.classList.toggle('en')?'0':'1');
document.getElementById('theme').onclick=()=>setPref('theme',root.classList.toggle('dark')?'dark':'light');
prefs();
el('topics').innerHTML=topics.map(([a,b])=>'<button>'+bi(a,b)+'</button>').join('');
[...el('topics').children].forEach((button,i)=>button.onclick=()=>switchSet(i));
[...el('modes').children].forEach(button=>button.onclick=()=>{
  if(mode===button.dataset.mode)return;
  mode=button.dataset.mode;
  [...el('modes').children].forEach(b=>b.setAttribute('aria-pressed',b===button));
  switchSet(topic,rule,current());
});
el('rule').onchange=e=>switchSet(topic,Number(e.target.value));
el('form').onsubmit=e=>{e.preventDefault();check()};
el('hint').onclick=()=>{
  if(!answered)feedback.innerHTML='<b>'+bi('Hint','提示')+'</b>'+bi(...current().hint);
};
el('show').onclick=()=>{if(!answered)showSolution(false)};
el('retry').onclick=()=>present(true);
el('next').onclick=next;
el('reset').onclick=()=>{
  for(const q of activePool()){attempts.delete(key(q));missed.delete(key(q))}
  switchSet(topic,rule);
};
el('review').onclick=()=>{
  const errors=activePool().filter(q=>missed.has(key(q)));
  if(!errors.length)return;
  deck=errors;pos=0;reviewing=true;present(true);
};
el('rules').onclick=e=>{
  const b=e.target.closest('button[data-rule]');if(!b)return;
  switchSet(topic,+b.dataset.rule);jump();
};
el('ions').innerHTML=groups[0].map(([a,b],g)=>'<h3>'+bi(a,b)+'</h3><div class="nm-ion-grid">'+
  names[0].map((q,i)=>q.group===g?'<button data-i="'+i+'"><strong>'+(!g?'★ ':'')+q.formula+'</strong><span>'+q.name+'</span><span class="cn">'+q.zh+'</span></button>':'').join('')+'</div>').join('');
el('ions').onclick=e=>{
  const b=e.target.closest('button[data-i]');if(!b)return;
  const q=names[0][+b.dataset.i];switchSet(0,q.group,q);jump();
};
el('prefixes').innerHTML=prefixes.map((p,i)=>'<span><b>'+(i+1)+'</b> · '+p+'-</span>').join('');
switchSet(topic);
})();
