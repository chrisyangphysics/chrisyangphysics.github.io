'use strict';
// The scenery is decorative. All study resources are accessible without motion.
const island=$('island'), flight=$('fly'), motionButton=$('animateScene');
flight.innerHTML=subjectArt.campus();
let frozen=false;
function motion(){
 const off=reduce.matches||frozen;
 root.classList.toggle('paused',off);
 flight.disabled=off;
 motionButton.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(off?'M7 5l11 7-11 7Z':'M9 5v14M15 5v14')+'"/></svg>';
 motionButton.setAttribute('aria-label',off?'Play illustrations':'Pause illustrations');
 if(off){island.style.removeProperty('--px');island.style.removeProperty('--py');flight.classList.remove('flying')}
}
motionButton.onclick=()=>{frozen=!frozen;motion()};
reduce.addEventListener('change',motion);
motion();
new IntersectionObserver(([v])=>island.classList.toggle('quiet',!v.isIntersecting)).observe(island);
island.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||flight.disabled)return;
 const r=island.getBoundingClientRect();
 island.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*11+'px');
 island.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*9+'px')
});
island.onpointerleave=()=>{island.style.removeProperty('--px');island.style.removeProperty('--py')};
flight.onclick=()=>flight.classList.add('flying');
flight.onanimationend=e=>{if(e.animationName==='airmail')flight.classList.remove('flying')};


// A single resource list supplies the directory, navigation and search.
const groups={
 lessons:['Lessons','课程','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14'],
 labs:['Labs','实验','M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14q3-2 8 0'],
 practice:['Practice','练习','m16 4 2-2 4 4-2 2-4-4Zm0 0L5 15l-1 5 5-1L20 8M3 22h18'],
 revision:['Revision','复习','M3 7h15v14H3zM7 3h14v14M6 12h9M6 16h6'],
 files:['Downloads','下载','M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5'],
 models:['3D models','三维模型','m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5']
};
const graphic=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const records=[];
const register=(i,stage='',meta='')=>(type,en,zh,path,tag='',keywords='',hidden=false)=>{
 records.push({i,stage,type,en,zh,path,tag,hidden,keywords:keywords+' '+meta})
};
const physicsIG=register(1,'ig','IGCSE 0625 IG PDF 资料');
const physicsA2=register(1,'a2','A Level 9702');
const chemistryAS=register(2,'as','A Level 9701');
const chapters=[
 ['19','Capacitance','电容','capacitance.html#capacitance','capacitor 电容器',9,12],
 ['22','Quantum physics','量子物理','quantum.html#home','quanta photon',4,6],
 ['23','Nuclear physics','核物理','nuclear.html#nuclear','nucleus radioactivity',8,10]
];
for(const [n,en,zh,url,alias,qs,cards] of chapters){
 physicsA2('lessons',en,zh,url,'9702 · '+n,alias);
 physicsA2('practice',en,zh,'nuclear.html#workbook-'+n,'Ch. '+n+' · '+qs+' Qs',alias+' workbook questions 练习册 习题 答案');
 physicsA2('revision',en,zh,'nuclear.html#cards-'+n,'Ch. '+n+' · '+cards+' cards',alias+' flashcards 知识卡片 总结')
}
physicsA2('lessons','Photon energy & momentum','光子能量与动量','quantum.html#photon','22.1','photon planck 普朗克',true);
physicsA2('labs','Physics lab index','物理实验目录','labs.html#all','13 labs','interactive 互动实验 实验室',true);
const labs=[
 ['Charge flow','电荷流动','labs.html#flow','3D current electrons 电流 电子 电路', '3D'],
 ['Capacitor plates','电荷分离与平行板','capacitance.html#plates','charge separation capacitor farad 孤立球 法拉',19],
 ['Capacitor networks','电容器串并联','capacitance.html#networks','series parallel',19],
 ['Energy stored','电容器储能','capacitance.html#storage','V Q graph energy',19],
 ['RC circuits','充电与放电','capacitance.html#rc','charging discharge time constant 时间常数 充放电',19],
 ['Photoelectric effect','光电效应','quantum.html#intro','work function threshold 逸出功 阈频',22],
 ['Photoelectric lab','光电实验','quantum.html#lab','光电效应实验 stopping potential photocurrent 遏止电压 光电流',22],
 ['Electron diffraction','电子衍射','quantum.html#diffraction','de Broglie 德布罗意',22],
 ['Line spectra','线状光谱','quantum.html#spectra','hydrogen emission absorption energy levels 氢 发射 吸收 能级',22],
 ['Mass defect','质量亏损与结合能','nuclear.html#mass','binding energy',23],
 ['Binding energy curve','平均结合能曲线','nuclear.html#curve','fusion fission nuclear reactions Fe 铁 聚变 裂变 核反应',23],
 ['Random decay','随机衰变','nuclear.html#random','activity radioactivity 活度 放射性',23],
 ['Half-life','半衰期','nuclear.html#half','exponential decay 指数衰减',23]
];
for(const [en,zh,url,alias,n] of labs){
 const ch=chapters.find(c=>c[0]==n);
 physicsA2('labs',en,zh,url,ch?'Ch. '+n:n,alias+(ch?' '+ch[1]+' '+ch[2]:''))
}
const chem=[
 ['Molecular shape & polarity','分子形状与极性','shape','dipole electronegativity lone pairs 键角 极性 电负性 偶极 孤对电子 H2O CO2 NH3 VSEPR'],
 ['Intermolecular forces','分子间作用力','imf','IMF London dispersion id-id pd-pd 范德华力 接触点 电子数 hydrogen bonding 氢键'],
 ['Group trends','族趋势与熔点沸点','trends','halogens hydrides group 14 group 15 group 16 group 17 MP BP 卤素 氢化物 周期表'],
 ['Hydrogen bonding in water','氢键与水的性质','water','water ice density viscosity volatility solubility surface tension 冰 密度 黏度 粘度 挥发性 溶解性 表面张力'],
 ['IMF summary & quiz','作用力总结与自测','summary','revision practice questions 练习 考点 复习 自测']
];
chem.forEach(([en,zh,id,tags],i)=>chemistryAS(i===4?'revision':'lessons',en,zh,'chemistry.html#'+id,i===4?'08 Qs':'9701 · 0'+(i+1),'chemical bonding 化学键 分子 互动 模型 interactive '+tags));
const downloads=[
 ['All physics downloads','全部物理资料','downloads.html','9 PDFs','zip 打包 整包 习题'],
 ['Motion, forces & energy','运动、力与能量','ig-motion-forces-energy.pdf','PDF','mechanics 力学 笔记 notes'],
 ['Thermal physics','热学','ig-thermal-physics.pdf','PDF','temperature 温度 笔记 notes'],
 ['Waves','波','ig-waves.pdf','PDF','sound light 光 声 笔记 notes'],
 ['Electricity & magnetism','电与磁','ig-electricity-magnetism.pdf','PDF','electric field 电磁学 笔记 notes'],
 ['85 key definitions','85 个必背定义','ig-definitions.pdf','PDF','definitions 词汇'],
 ['Definition practice & answers','定义默写与答案','downloads.html#definitions','4 PDFs','ordered shuffled 乱序 正序 答案 81 题 练习']
];
downloads.forEach(a=>physicsIG('files',...a));
for(const [mode,order] of [['ordered','正序'],['shuffled','乱序']]){
 for(const [part,cnPart] of [['questions','题目'],['answers','答案']]){
  physicsIG('files','Definitions · '+mode+' '+part,order+'默写'+cnPart,'ig-'+mode+'-'+part+'.pdf','PDF','81 定义 练习',true)
 }
}
models.forEach(([, ,en,zh],i)=>{
 register(i)('models',en,zh,'model:'+i,'3D','rotate interactive 三维模型 旋转');
 const mini=subjectMinis[keys[i]];
 if(mini)register(i)('practice',mini.en,mini.zh,'mini:'+i,'1 min',mini.keywords+' mini quiz 自测 挑战')
});
const shortMenu=r=>'<a href="'+r.path+'">'+r.en+'<small class="cn">'+r.zh+'</small></a>';
for(const id of ['practice','revision']){
 $(id).innerHTML='<a href="#'+id+'-all">'+groups[id][0]+' <small class="cn">全部'+groups[id][1]+'</small></a>'+
 '<small class="subject-label">Physics '+cn('物理')+'</small>'+records.filter(r=>r.type===id&&r.i===1).map(shortMenu).join('')+
 '<small class="subject-label">Chemistry '+cn('化学')+'</small>'+shortMenu(records.find(r=>r.i===2&&r.type==='revision'))
}


// Stable hashes also work from lessons, from a bookmark and with Back/Forward.
const library=$('courses'), finder=$('finder'), quick=$('quick'), query=$('query');
const pageTypes={'practice-all':'practice','revision-all':'revision',models:'models'};
const subjectNames=models.map(([en,zh])=>en+' '+cn(zh));
const folderLinks=models.map(([en,zh],i)=>({i,en,zh,path:'#'+keys[i],type:'subjects',tag:'',keywords:i===1?'9702':i===2?'9701':''}));
$('subjectLinks').innerHTML=models.map(([en,zh],i)=>'<a href="#'+keys[i]+'"><span>'+en+' '+cn(zh)+'</span>'+arrow+'</a>').join('');
let current=1,currentType='',currentStage='';
const courseNav=createCourseNav();
function rowItem(r,context=false){
 const [en,zh,d]=groups[r.type]||['Subject','学科','M3 6h7l2 2h9v12H3z'];
 const info=context?(models[r.i][0]+' · '+en+' '+cn(zh)+(r.tag?' · '+r.tag:'')):r.tag;
 const contents='<span class="glyph">'+graphic(d)+'</span><span class="rowname">'+r.en+' '+cn(r.zh)+'</span><small>'+info+'</small>'+arrow;
 return r.path.includes(':')?'<button type="button" class="resource" data-action="'+r.path+'">'+contents+'</button>':'<a class="resource" href="'+r.path+'">'+contents+'</a>'
}
function belongs(r,i,type){
 return (i<0||r.i===i)&&(!type||r.type===type||type==='practice'&&r.i===2&&r.type==='revision')
}
function options(){
 const name=([en,zh])=>en+(root.classList.contains('en')?'':' · '+zh);
 $('pick').innerHTML=(current<0?'<option value="">'+name(groups[currentType])+'</option>':'')+
   models.map((m,i)=>'<option value="'+keys[i]+'">'+name(m)+'</option>').join('');
 $('pick').value=keys[current]||''
}
$('pick').onchange=()=>{if($('pick').value)location.hash=courseNav.path(keys.indexOf($('pick').value),currentStage)};
$('lang').addEventListener('click',options);
const previewObserver=new ResizeObserver(([item])=>{if(item.target.isConnected)paint(item.target,current,1.2,true)});
function miniSpread(i){
 const m=models[i], activity=subjectMinis[keys[i]];
 $('resources').innerHTML='<div class="spread">'+
  '<section class="collection spotlight"><button data-action="model:'+i+'"><canvas id="modelPreview" aria-hidden="true"></canvas>'+
  '<strong>'+m[2]+' '+cn(m[3])+'</strong><span class="model-description">'+m[6]+' '+cn(m[7])+'</span>'+
  '<span class="launch">'+cube+'<span>Explore in 3D '+cn('打开模型')+'</span>'+arrow+'</span></button></section>'+
  '<section class="collection exercise"><h3>'+activity.en+' '+cn(activity.zh)+'</h3><div id="activity"></div></section></div>';
 activity.mount($('activity'));
 const canvas=$('modelPreview');
 previewObserver.observe(canvas);
}
function physicsShelf(stage){
 const lessonRows=chapters.map(([n,en,zh,path])=>
  '<div class="chapter"><a href="'+path+'"><b>'+n+'</b><span>'+en+' '+cn(zh)+'</span></a>'+
  ['practice','revision'].map(kind=>{
   const row=records.find(r=>r.i===1&&r.type===kind&&r.tag.startsWith('Ch. '+n));
   return '<a aria-label="'+en+' · '+groups[kind][0]+'" href="'+row.path+'">'+graphic(groups[kind][2])+groups[kind][0]+' '+cn(groups[kind][1])+'</a>'
  }).join('')+'</div>').join('');
 const sets=stage==='a2'?[['#physics-a2-labs','labs','13 interactive labs','互动实验']]:[
  ['#physics-labs','labs','13 interactive labs','互动实验'],
  ['#resources','files','IGCSE 0625','物理资料下载'],
  ['#physics-models','models','Atomic model','原子模型']
 ];
 return '<section class="collection lessons"><h3>A2 Physics · 9702 '+cn('物理课程')+'</h3>'+lessonRows+'</section>'+
 '<div class="launchers">'+sets.map(([hash,kind,en,zh])=>{
  const tag=kind==='models'?'button':'a',attr=kind==='models'?'data-action="model:1"':'href="'+hash+'"';
  return '<'+tag+' '+attr+'><span class="glyph">'+graphic(groups[kind][2])+'</span><span>'+en+' '+cn(zh)+'</span>'+arrow+'</'+tag+'>'
 }).join('')+'</div>'
}
function renderDirectory(i,type='',stage=''){
 previewObserver.disconnect();
 const all=records.filter(r=>!r.hidden&&belongs(r,i,'')&&(!stage||stage===r.stage));
 current=i;currentType=type;currentStage=stage;
 $('shelfMail').hidden=i<0;
 const name=i<0?groups[type]:models[i];
 $('currentName').innerHTML=name[0]+' '+cn(name[1]);
 document.querySelectorAll('#subjectLinks a').forEach((a,k)=>{
  a.href=courseNav.path(k,stage);
  if(k===i)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 });
 options();
 courseNav.overview(i,stage);
 const kinds=Object.keys(groups).filter(t=>all.some(r=>r.type===t));
 $('filters').hidden=i<0||kinds.length<=2;
 $('filters').innerHTML=i<0?'':['',...kinds].map(t=>{
  const [en,zh]=i===2&&t==='revision'?['Review & quiz','复习与自测']:groups[t]||['All','全部'];
  return '<a href="'+courseNav.path(i,stage)+(t?'-'+t:'')+'"'+(t===type?' aria-current="page"':'')+'>'+en+' '+cn(zh)+'</a>'
 }).join('');
 if(stage&&!all.length){
  $('resources').innerHTML='<section class="collection"><h3>Related activities '+cn('站内拓展 · 非本阶段专属')+'</h3>'+
   courseNav.related(i,stage).map(r=>rowItem(r)).join('')+'</section>';
  return
 }
 if(!type&&i>=0&&subjectMinis[keys[i]])return miniSpread(i);
 if(!type&&i===1&&stage!=='ig'){$('resources').innerHTML=physicsShelf(stage);return}
 const shown=all.filter(r=>belongs(r,i,type));
 const sections=i<0?[...new Set(shown.map(r=>r.i))].sort():[...new Set(shown.map(r=>r.type))];
 $('resources').innerHTML=sections.map(k=>{
  const rows=shown.filter(r=>(i<0?r.i:r.type)===k);
  const label=i<0?subjectNames[k]:i===2&&k==='revision'?'Review & quiz '+cn('复习与自测'):k==='files'?'IGCSE 0625 · PDF '+cn('物理资料'):k==='lessons'?(i===2?'Chemical bonding '+cn('化学键'):'A Level 9702 '+cn('物理课程')):groups[k][0]+' '+cn(groups[k][1]);
  const more=k==='labs'?'<a href="labs.html#all">Lab index '+cn('实验目录')+' ↗</a>':k==='files'?'<a href="downloads.html">All downloads '+cn('下载页')+' ↗</a>':'';
  return '<section class="collection"><div class="row"><h3>'+label+'</h3>'+more+'</div>'+rows.map(r=>rowItem(r)).join('')+'</section>'
 }).join('');
}
function route(scroll=true){
 const hash=location.hash.slice(1),[subject,part,subtype]=hash.split('-');
 const stage=courseNav.hasStage(part)?part:'',filter=stage?subtype:part;
 const i=keys.indexOf(subject);
 if(i>=0)renderDirectory(i,Object.hasOwn(groups,filter)&&records.some(r=>!r.hidden&&belongs(r,i,filter)&&(!stage||r.stage===stage))?filter:'',stage);
 else if(Object.hasOwn(pageTypes,hash))renderDirectory(-1,pageTypes[hash]);
 else if(hash==='resources'||hash==='courses')renderDirectory(1,hash==='resources'?'files':'');
 else return;
 if(scroll){
  $('currentName').focus({preventScroll:true});
  library.scrollIntoView({block:'start'})
 }
}
renderDirectory(1);
addEventListener('hashchange',()=>route());
if(location.hash)requestAnimationFrame(()=>route());
$('theme').addEventListener('click',()=>{if($('modelPreview'))paint($('modelPreview'),current,1.2,true)});
function openModel(i){
 $('model').showModal();
 show(i);art.focus({preventScroll:true});checkView()
}
$('model').addEventListener('close',checkView);
function openMini(i){
 const item=subjectMinis[keys[i]];
 $('miniTitle').innerHTML=item.en+' '+cn(item.zh);
 $('miniHost').replaceChildren();
 $('mini').showModal();
 item.mount($('miniHost'));$('mini').scrollTop=0
}
document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const d of [finder,$('mini'),$('model'),$('mailbox')]){
 d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
}


// A query is matched only in memory. Never echo it as markup or pass it to analytics.
const norm=x=>x.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g,'');
const indexItems=[...folderLinks,...records,...courseNav.searchItems()].map(r=>{
 const names=norm(r.en+r.zh),subject=norm(models[r.i][0]+models[r.i][1]);
 const kind=groups[r.type]||['subjects','学科'];
 return {r,names,subject,text:names+subject+norm(kind[0]+kind[1]+r.tag+r.keywords)}
});
function find(value){
 const terms=value.normalize('NFKC').toLowerCase().trim()
  .replace(/([a-z0-9])([\u3400-\u9fff])|([\u3400-\u9fff])([a-z0-9])/g,'$1$3 $2$4')
  .replace(/(数学|物理|化学|生物|经济学|练习册|练习|实验|自测|复习|课程|下载|卡片|资料)/g,' $1 ')
  .split(/\s+/).map(norm).filter(Boolean);
 if(!terms.length)return [];
 const stageTerms=terms.filter(w=>courseNav.hasStage(w)||w==='ib');
 return indexItems.filter(x=>terms.every(w=>{
   if(w==='ib')return ['sl','hl'].includes(x.r.stage);
   if(courseNav.hasStage(w))return x.r.stage===w;
   return x.text.includes(w)
 })).map(x=>({
   data:x.r,score:(stageTerms.length&&x.r.type==='subjects'?12:0)+(x.names.includes(norm(value))?15:norm(x.r.keywords).includes(norm(value))?4:0)+terms.reduce((n,w)=>n+(norm(x.r.en)===w||norm(x.r.zh)===w?20:x.names.includes(w)?8:x.subject.includes(w)?2:1),x.r.hidden?-1:0)
 })).sort((a,b)=>b.score-a.score).map(x=>x.data)
}
function listing(data,short=false){
 if(!data.length)return '<div class="no-match">Try a topic or syllabus code. '+cn('试试章节名或大纲代码。')+'<div>'+['9702','IGCSE','DNA','IMF'].map(word=>'<button type="button" data-term="'+word+'">'+word+'</button>').join('')+'</div></div>';
 return (short?data.slice(0,5):data).map(r=>rowItem(r,true)).join('')+
 (short&&data.length>5?'<button type="button" class="see-all" data-expand>All results ('+data.length+') '+cn('查看全部')+' →</button>':'')
}
function displayResults(){
 const term=query.value.trim();
 const data=term?find(term):folderLinks;
 $('resultCount').innerHTML=term?data.length+' results '+cn('条结果'):'Subjects '+cn('学科');
 $('results').innerHTML=listing(data);
 $('results').scrollTop=0
}
function collapse(){$('matches').hidden=true;quick.setAttribute('aria-expanded','false')}
function suggest(){
 if(!quick.value.trim()){collapse();return}
 $('matches').innerHTML=listing(find(quick.value),true);
 $('matches').hidden=false;quick.setAttribute('aria-expanded','true')
}
function openFinder(term=''){
 collapse();courseNav.close();
 query.value=term;displayResults();finder.showModal();query.focus();query.select()
}
$('search').onclick=()=>openFinder();
$('findInShelf').onclick=()=>openFinder();
$('lookup').onsubmit=e=>{
 e.preventDefault();
 if(find(quick.value).length===1){
  suggest();
  $('matches').querySelector('.resource').click()
 }else openFinder(quick.value)
};
query.oninput=displayResults;quick.oninput=suggest;quick.onclick=suggest;
finder.addEventListener('close',collapse);
$('lookup').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('lookup').contains(e.relatedTarget))collapse()});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-term]');
 if(t){
  const box=finder.open?query:quick;
  box.value=t.dataset.term;box.focus();
  if(finder.open)displayResults();else suggest();
  return
 }
 if(e.target.closest('[data-expand]')){openFinder(quick.value);return}
 const target=e.target.closest('a,[data-action]');
 if(!$('lookup').contains(e.target)||target)collapse();
 if(!target)return;
 if(finder.open)finder.close();
 const command=target.dataset.action;
 if(command){
  const [kind,id]=command.split(':');
  if(kind==='model')openModel(+id);else openMini(+id)
 }else if(target.hash&&target.hash===location.hash&&target.getAttribute('href').startsWith('#'))route()
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){
  e.preventDefault();openFinder();return
 }
 const inQuick=$('lookup').contains(e.target);
 if(!finder.open&&!inQuick)return;
 if(e.target===quick&&e.key==='ArrowDown'&&$('matches').hidden)suggest();
 const box=inQuick?quick:query;
 if(e.key==='Escape'&&inQuick){e.preventDefault();box.focus();collapse();return}
 const rows=[...(inQuick?$('matches'):$('results')).querySelectorAll('a,button')];
 if(!rows.length||inQuick&&$('matches').hidden)return;
 if(e.target===query&&e.key==='Enter'){e.preventDefault();rows[0].click();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();
  const index=rows.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
  (rows[index]||box).focus()
 }
});
