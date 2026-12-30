'use strict';
(()=>{
 const {schools,sources,tests,groups,modules,status,legacy,entry,checked}=g5Data;
 const {papers,step,refs}=admissionFiles;
 const $=byId,root=$('g5');
 const tr=(zh,en)=>english?en:zh;
 const name=pair=>tr(...pair);
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const label=id=>id==='COLLEGE'?tr('学院评估','College'):id==='MPharm'?'MPharm':id;
 const ids=Object.keys(tests);
 const current=ids.filter(id=>!legacy[id]);
 const scores=['STEP','ESAT','TMUA','TARA','UCAT','LNAT','UGAA'];
 const sections={courses:['专业要求','Courses'],papers:['真题与练习','Practice'],calendar:['加试日历','Dates'],scores:['成绩参考','Scores']};
 const short={oxford:'牛津',cambridge:'剑桥',imperial:'帝国理工',lse:'LSE',ucl:'UCL'};
 const campus=id=>english?schools[id][1]:short[id];
 const compact=id=>english?({oxford:'Oxford',cambridge:'Camb.',imperial:'Imperial',lse:'LSE',ucl:'UCL'})[id]:short[id];
 const heading=tr('英国 G5 本科加试','UK G5 admissions tests');
 const firstTest=uni=>groups.find(g=>!uni||g.uni===uni)?.exam||'ESAT';
 const pick=(value,options,fallback='')=>options.includes(value)?value:fallback;
 const link=(href,title,cls='')=>'<a class="'+cls+'" href="'+esc(href)+'" rel="noopener noreferrer" target="_blank">'+esc(title)+'</a>';
 const official=(url,text=tr('官网','Official'))=>link(url,text,'g-source');
 const pdf=(url,text,cls='')=>link(url,text,'g-file '+cls);
 const option=(v,txt,selected)=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(txt)+'</option>';
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
 const words=s=>s.normalize('NFKC').replace(/([a-z0-9])([\u3400-\u9fff])|([\u3400-\u9fff])([a-z0-9])/ig,'$1$3 $2$4')
  .replace(/(伦敦政治经济学院|伦敦大学学院|帝国理工学院|帝国理工|牛津大学|剑桥大学|牛津|剑桥|伦政经|伦敦政经)/g,' $1 ')
  .trim().split(/\s+/).map(normalize).filter(Boolean);
 const state={};
 function documentsFor(exam,major){
  const rows=papers[exam]||[];
  if(exam!=='COLLEGE'||!major)return rows;
  const topics={language:['ling','hml','mml'],architecture:['arch'],design:['design'],classics:['classics'],history:['hml','mml']};
  return rows.filter(([,topic])=>topics[major]?.includes(topic));
 }
 function read(){
  const p=new URLSearchParams(location.search);
  const section=pick(p.get('section'),Object.keys(sections),'courses');
  let major=g5Majors.lookup.has(p.get('major'))?p.get('major'):'';
  const related=p.get('related')==='1',compare=major&&section==='courses';
  let uni=compare?'':pick(p.get('uni'),Object.keys(schools));
  let exam=compare?'':pick(p.get('test'),ids);
  if(major&&uni&&!g5Majors.testsFor(major,related,uni).length)uni='';
  const relevant=g5Majors.testsFor(major,related,uni);
  const track=uni==='oxford'&&!major?pick(p.get('track'),['foundation'],'standard'):
   uni==='cambridge'?pick(p.get('track'),['mature'],'standard'):'standard';
  if(section==='courses'||section==='calendar'){
   exam=legacy[exam]||exam;
   const offered=section==='courses'?examsFor(uni):g5Calendar.choices(uni,track,major,related);
   if(!offered.includes(exam))exam='';
  }else if(section==='scores'){
   const choices=major?relevant:scores;
   exam=pick(legacy[exam]||exam,choices,relevant.find(id=>scores.includes(id))||relevant[0]||'STEP');
  }
  else if(!exam)exam=relevant[0]||firstTest(uni);
  if(major&&exam&&!relevant.includes(legacy[exam]||exam))major='';
  const year=pick(p.get('year'),documentsFor(exam,major).map(r=>String(r[0])));
  Object.assign(state,{uni,exam,section,track,year,major,related,q:major?'':(p.get('q')||'').slice(0,60),region:p.get('region')==='other'?'other':'cn',
   codes:p.get('codes')==='1',paper:p.get('paper')==='3'?3:2,grade:pick(p.get('grade'),['S','1','2','3'],'1')});
 }
 function address(next={}){
  const v={...state,...next};
  const q=new URLSearchParams({view:'g5'});
  if(v.section!=='courses')q.set('section',v.section);
  const compare=v.major&&v.section==='courses';
  if(v.uni&&!compare)q.set('uni',v.uni);
  if(v.exam&&!compare)q.set('test',v.exam);
  if(v.major&&(compare||!v.exam||g5Majors.testsFor(v.major,v.related,v.uni).includes(legacy[v.exam]||v.exam))){
   q.set('major',v.major);
   if(v.related)q.set('related',1);
  }
  if(v.section==='courses'){
   if(v.q)q.set('q',v.q);
   if(v.codes)q.set('codes',1);
  }
  if(v.section==='papers'&&v.year)q.set('year',v.year);
  if(v.section==='calendar'){
   if(v.track!=='standard')q.set('track',v.track);
   if(v.region==='other')q.set('region',v.region);
  }
  if(v.section==='scores'&&v.exam==='STEP'){
   if(v.grade!=='1')q.set('grade',v.grade);
   if(v.paper!==2)q.set('paper',v.paper);
  }
  return '?'+q;
 }
 function nav(next,title,cls='',active=false){
  return '<a class="'+cls+'" href="'+esc(address(next))+'" data-g5'+(active?' aria-current="page"':'')+'>'+esc(title)+'</a>';
 }
 const action=(section,exam,text,extra={})=>nav({section,exam,year:'',q:'',...extra},text,'g-action');
 const examOptions=(options,active,all)=> (all?option('',tr('全部考试','All tests'),active):'')+
  options.map(id=>option(id,label(id),active)).join('');
 const select=(id,desc,items)=>'<select id="g5-'+id+'" aria-label="'+esc(desc)+'">'+items+'</select>';
 const examsFor=uni=>current.filter(id=>groups.some(g=>g.exam===id&&(!uni||g.uni===uni)));
 function menu(){
  const {exam,section,major,related,uni}=state;
  const selected=legacy[exam]||exam;
  const focus=g5Majors.testsFor(major,related,uni);
  return '<nav class="g-tabs" aria-label="'+heading+'">'+Object.entries(sections).map(([s,title])=>{
   const test=s==='scores'?pick(selected,scores,focus.find(id=>scores.includes(id))||focus[0]||'STEP'):
    s==='papers'?(exam||focus[0]||firstTest(uni)):selected;
   return nav(s===section?{}:{section:s,exam:test,q:'',year:''},name(title),'',s===section);
  }).join('')+'</nav>';
 }
 function universityNav(){
  const keys=Object.keys(schools).filter(id=>!state.major||g5Majors.testsFor(state.major,state.related,id).length);
  return '<nav class="g-schools" aria-label="'+tr('大学','University')+'">'+['',...keys].map(id=>
   nav({uni:id,exam:'',track:'standard'},id?campus(id):tr('全部','All'),'',state.uni===id)).join('')+'</nav>';
 }
 const changeMajor=major=>({major,uni:'',exam:'',q:'',related:false});
 const majorTitle=id=>{
  const major=g5Majors.lookup.get(id);
  return tr(major.zh,major.en);
 };
 function focusLinks(){
  const {major,related,section,exam}=state;
  if(!major||section==='courses')return '';
  const tests=g5Majors.testsFor(major,related).filter(id=>section!=='scores'||scores.includes(id));
  const back=nav({section:'courses'},majorTitle(major)+' · '+tr('五校对照','Compare'));
  const choices=section==='calendar'||tests.length<=1?'':tests.map(id=>nav({exam:id,uni:'',year:''},label(id),'',id===exam)).join('');
  const clear=nav({major:'',related:false,uni:'',exam:section==='calendar'?'':exam,track:'standard'},tr('全部专业','All subjects'),'g-reset');
  return '<nav class="g-focus" aria-label="'+tr('当前专业','Selected subject')+'">'+back+
   (choices?'<div>'+choices+'</div>':'')+clear+'</nav>';
 }
 function subjects(){
  const {major}=state;
  const choices=option('',tr('按专业查','Choose a subject'),major)+g5Majors.catalog.map(([zh,en,rows])=>
   '<optgroup label="'+tr(zh,en)+'">'+rows.map(([id])=>option(id,majorTitle(id),major)).join('')+'</optgroup>').join('');
  const popular=[['maths','数学','Maths'],['cs','计算机','CS'],['physics','物理','Physics'],['economics','经济','Econ'],['engineering','工程','Eng'],['medicine','医学','Med'],['law','法律','Law']];
  return '<div class="g-major">'+select('major',tr('按专业查','Choose a subject'),choices)+
   '<nav aria-label="'+tr('热门专业','Popular subjects')+'">'+popular.map(([id,zh,en])=>nav(changeMajor(id),tr(zh,en),'',major===id)).join('')+'</nav>'+
   (major?nav(changeMajor(''),tr('全部专业','All subjects'),'g-reset'):'')+'</div>';
 }
 const codesToggle=()=>'<button id="g5-codes" aria-pressed="'+state.codes+'">UCAS '+tr('代码','codes')+'</button>';
 function courseTitle(c){
  const title=esc(tr(c.zh,c.en))+(state.codes&&c.code?' <code>'+c.code+'</code>':'');
  return title+(c.colleges?'<small>'+esc(name(c.colleges))+'</small>':'');
 }
 function courses(){
  if(state.major)return subjects()+comparison();
  const {uni,exam}=state;
  return subjects()+universityNav()+'<div class="g-find"><div class="g-input">'+
   '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>'+
   '<input id="g5-query" type="search" maxlength="60" autocomplete="off" placeholder="'+tr('专业、考试或 UCAS 代码','Course, test or UCAS code')+'" aria-label="'+tr('搜索专业或考试','Search courses and tests')+'"></div>'+
   select('exam',tr('考试','Test'),examOptions(examsFor(uni),exam,true))+'</div>'+
   '<div class="g-count"><small id="g5-total" role="status"></small>'+codesToggle()+'</div>'+
   '<div id="g5-groups"></div>';
 }
 function comparison(){
  const {major,related}=state;
  const rows=g5Majors.matches(major,related);
  const count=new Set(rows.filter(r=>r.type==='required').map(r=>r.uni)).size;
  const headline=count?tr(count+' 所院校有必考项目',count+(count===1?' university':' universities')+' with required tests'):
   tr('按课程与学院核对','Check course and college conditions');
  const together=g5Majors.core[major]?'<button id="g5-related" aria-pressed="'+related+'">'+tr('含相关专业','Related courses')+'</button>':'';
  const quick=Object.keys(schools).map(id=>{
   const school=rows.filter(g=>g.uni===id);
   const required=[...new Set(school.filter(g=>g.type==='required').map(g=>label(g.exam)))];
   const exceptions=g5Majors.exclusions(major,id,related);
   const type=school[0]?.type;
   const other=type==='recommended'?tr('建议考','Advised'):type==='alternative'?tr('可选','Optional'):
    type==='college'?tr('按学院','College'):type?tr('看条件','Varies'):
    exceptions[0]?.[5]?name(exceptions[0][5]):exceptions.length?tr('无需笔试','No test'):tr('未收录','No data');
   const varies=required.length>1||(required.length&&exceptions.length);
   const result=varies?tr('分课程','Varies'):required[0]||other;
   return '<button data-school="'+id+'" class="'+(required.length?'required':type?'conditional':'')+'" aria-label="'+
    esc(name(schools[id])+' · '+result+(varies?' · '+required.join(' / '):''))+'">'+compact(id)+'<b>'+result+'</b></button>';
  }).join('');
  const row=g=>{
   const {courses,uni,exam,type,combo,hint,source}=g;
   const both=uni==='ucl'&&exam==='STEP';
   const terms=(both?tr('STEP 或 AEA','STEP or AEA'):label(exam));
   const note=combo?name(modules[combo]):hint&&exam!=='COLLEGE'?name(hint):'';
   const options=courses.map(c=>{
    if(major==='physics'&&uni==='cambridge'&&c.code==='G100')return courseTitle({...c,zh:'数学与物理方向',en:'Mathematics with Physics'});
    return courseTitle(c);
   });
   const item=(test,prefix='')=>action('papers',test,prefix+(['MPharm','TST','COLLEGE'].includes(test)?tr('详情','Details'):tr('练习','Practice')),{uni})+
    action('calendar',test,prefix+tr('考期','Dates'),{uni});
   return '<div class="g-match">'+
    '<div class="g-result"><b>'+terms+'</b><small class="g-kind '+type+'">'+name(status[type])+'</small></div>'+
    '<div class="g-path">'+options.join(exam==='COLLEGE'?'<div class="g-gap"></div>':tr('、',' · '))+(note?'<small>'+esc(note)+'</small>':'')+'</div>'+
    '<div class="g-tools">'+(both?item('STEP','STEP ')+item('AEA','AEA '):item(exam))+
     official(sources[source])+'</div></div>';
  };
  const body=Object.keys(schools).map(id=>{
   const records=rows.filter(g=>g.uni===id&&!(id==='ucl'&&g.exam==='AEA'));
   const no=g5Majors.exclusions(major,id,related);
   const none=no.map(([,,zh,en,source,task,code])=>'<div class="g-match no-test"><b>'+name(task||g5Majors.noTest)+'</b><div class="g-path">'+courseTitle({zh,en,code})+'</div>'+official(sources[source],tr('课程官网','Course'))+'</div>').join('');
   return '<div class="g-university" data-uni="'+id+'" id="g5-'+id+'" tabindex="-1"><h4>'+campus(id)+'</h4><div>'+
    (records.map(row).join('')+none||'<div class="g-unlisted"><small>'+tr('暂无对应加试记录','No matching test on file')+'</small>'+official(sources[id],tr('招生官网','Admissions'))+'</div>')+
    '</div></div>';
  }).join('');
  return '<div class="g-compare-head"><h3>'+esc(majorTitle(major))+'</h3><small role="status">'+headline+'</small>'+
   '<div class="g-count">'+together+codesToggle()+'</div></div>'+
   '<nav class="g-quick" aria-label="'+tr('各校必考项目','Required tests by university')+'">'+quick+'</nav>'+
   '<div class="g-comparison">'+body+'</div>';
 }
 function groupRow(g){
  const {exam,uni,type,courses,combo,source,hint}=g;
  const first=tr('试题','Practice'),info=tr('详情','Details');
  const track=type==='foundation'?'foundation':'standard';
  const canPractice=papers[exam]||['UCAT','ESAT','TARA'].includes(exam);
  const description=combo?'<div class="g-modules">'+name(modules[combo])+'</div>':'';
  return '<div class="g-rule"><div class="g-rule-tag"><b>'+label(exam)+'</b><small class="g-kind '+type+'">'+name(status[type])+'</small></div>'+
   '<div class="g-copy">'+(state.codes||exam==='COLLEGE'&&state.q?'<ul>'+courses.map(c=>'<li>'+courseTitle(c)+'</li>').join('')+'</ul>':
    '<div>'+courses.map(c=>esc(english?c.en:c.zh)).join(tr('、',' · '))+'</div>')+
   description+(hint?'<small>'+name(hint)+'</small>':'')+'</div>'+
   '<div class="g-tools">'+action('papers',exam,canPractice?first:info,{uni})+action('calendar',exam,tr('考期','Dates'),{uni,track})+
   (source!==uni?official(sources[source]):'')+'</div></div>';
 }
 function filterCourses(){
  const {q,uni,exam}=state;
  const terms=words(q);
  const visible=[];
  const matches=(w,fields)=>w.length<=3&&/^[a-z]+$/.test(w)?
   fields.some(v=>v.toLowerCase().split(/[^a-z]+/).includes(w)):fields.some(v=>normalize(v).includes(w));
  for(const g of groups){
   if(uni&&g.uni!==uni||exam&&exam!==g.exam)continue;
   const common=[...schools[g.uni],g.exam,...tests[g.exam].slice(0,2),...status[g.type]];
   const courses=g.courses.filter(c=>{
    const own=[c.zh,c.en,c.code,c.alias,...(c.colleges||[])];
    return terms.every(w=>matches(w,common)||matches(w,own));
   });
   if(courses.length)visible.push({...g,courses});
  }
  const extra=exam||!terms.length?[]:g5Majors.exceptions.filter(([,id,zh,en,,task,code])=>
   (!uni||id===uni)&&terms.every(w=>matches(w,[...schools[id],zh,en,code||'',...(task||g5Majors.noTest)])));
  const unis=Object.keys(schools).filter(id=>visible.some(g=>g.uni===id)||extra.some(r=>r[1]===id));
  const n=visible.length+extra.length;
  $('g5-total').textContent=tr(unis.length+' 所大学 · '+n+' 条记录',unis.length+(unis.length===1?' university':' universities')+' · '+n+' results');
  $('g5-groups').innerHTML=unis.map(id=>{
   const shortcut=schools[id];
   return '<section class="g-panel"><div class="g-panel-head"><h3>'+esc(name(shortcut))+(english?'':' <small>'+shortcut[1]+'</small>')+'</h3>'+
    official(sources[id],tr('招生官网','Admissions'))+'</div>'+
    visible.filter(g=>g.uni===id).map(groupRow).join('')+
    extra.filter(r=>r[1]===id).map(([,,zh,en,src,task,code])=>'<div class="g-rule"><b>'+name(task||g5Majors.noTest)+'</b>'+
     '<div class="g-copy">'+courseTitle({zh,en,code})+'</div><div class="g-tools">'+official(sources[src],tr('课程官网','Course'))+'</div></div>').join('')+'</section>';
  }).join('')||'<div class="g-empty">'+tr('没有匹配的加试记录。','No matching test record. ')+nav({uni:'',exam:'',q:''},tr('重置筛选','Reset filters'))+'</div>';
 }


 const paperLabel={
  s1:['第 1 部分','Section 1'],p1:['卷 1','Paper 1'],p2:['卷 2','Paper 2'],both:['两卷通用','Both papers'],
  practice1:['练习 1','Practice 1'],practice2:['练习 2','Practice 2'],
  step:['STEP 2 / 3','STEP 2 / 3'],step1:['STEP 1 · 旧制','STEP 1 · Legacy'],oldStep:['2014–2018','2014–2018'],
  extra:['加考卷','Extra paper'],ling:['语言学','Linguistics'],arch:['建筑','Architecture'],
  design:['设计','Design'],classics:['古典学','Classics'],hml:['历史与现代语言 · 初学者','History and Modern Languages · ab initio'],mml:['现代与中世纪语言','Modern and Medieval Languages']
 };
 const fileLabel={
  qp:['试卷','Paper'],ms:['评分标准','Mark scheme'],key:['答案','Key'],solution:['解析','Solutions'],zip:['真题包 ZIP','Papers ZIP'],
  report:['报告','Report'],sampleSol:['参考解答','Sample solutions'],sol2:['卷 2 详解','STEP 2 solutions'],sol3:['卷 3 详解','STEP 3 solutions'],
  english:['英语','English'],nonquant:['数学 · 非量化','Maths · non-quantitative'],quant:['数学 · 量化','Maths · quantitative'],
  guide:['说明','Guide'],greek:['希腊语','Greek'],latin:['拉丁语','Latin']
 };
 const guideLabels={ESAT:[['esM1','数学 1','Maths 1'],['math','数学 2','Maths 2'],['esP','物理','Physics'],['esC','化学','Chemistry'],['esB','生物','Biology']],
  TMUA:[['math','数学知识','Mathematics'],['logic','逻辑与证明','Logic and proof']],TARA:[['guideTARA','题型指南','Question guide']],
  STEP:[['cover','卷首说明','Front cover']],UGAA:[['ugaaGuide','试卷结构示例','Example format']]};
 const sims={
  ESAT:[['数学 1','Maths 1','esat-mathematics1','esat-mathematics1-2'],['数学 2','Maths 2','esat-mathematics2','esat-mathematics2-2'],
   ['物理','Physics','esat-physics','esat-physics2'],['化学','Chemistry','esat-chemistry','esat-chemistry2'],['生物','Biology','esat-biology','esat-biology2']],
  TMUA:[['TMUA','TMUA','tmua-sample1','tmua-sample2']],
  TARA:[['批判性思维','Critical thinking','tara-ct-s','tara-ct-p'],['问题解决','Problem solving','tara-ps-s','tara-ps-p'],['写作','Writing','tara-wt-s','tara-wt-p']]
 };
 const additional={
  UCAT:[['官方题库与模拟测试','Question banks and practice tests',sources.pUCAT],['考试结构','Test format','https://www.ucat.ac.uk/about-ucat/test-format-and-scoring/']],
  LNAT:[['官方机考练习','Online sample test','https://lnat.ac.uk/lnat-sample-test'],['写作范文','Sample essays','https://lnat.ac.uk/how-to-prepare/sample-essays/']],
  STEP:[['剑桥 STEP 辅导','STEP Support Programme','https://step.maths.org/'],['按题练习','Question bank','https://step.maths.org/questions']],
  TST:[['选场与报名','Dates and registration',sources.uclTst]],MPharm:[['考核流程','Selection process',sources.uclPharm]]
 };
 function splitView(content,marks=false){
  const {exam}=state;
  const sets=marks?[[['成绩参考','Scores'],scores.includes(exam)?scores:[exam,...scores]]]:[
   [['入学考试','Tests'],current.slice(0,9)],[['院系加试','Departmental'],current.slice(9)],[['旧制试卷','Legacy papers'],Object.keys(legacy)]
  ];
  const item=id=>nav({exam:id,uni:examsFor(state.uni).includes(legacy[id]||id)?state.uni:'',year:''},label(id),'',exam===id);
  const menu=sets.map(([title,ids])=>'<h4>'+name(title)+'</h4><div>'+ids.map(item).join('')+'</div>').join('');
  const dropdown=select('test',tr('选择考试','Select test'),sets.map(([title,ids])=>'<optgroup label="'+name(title)+'">'+
   ids.map(id=>option(id,label(id)+' · '+(english?name(tests[id]):tests[id][0]),exam)).join('')+'</optgroup>').join(''));
  return '<div class="g-split"><nav class="g-index" aria-label="'+tr('考试目录','Tests')+'">'+menu+'</nav><div class="g-main">'+
    dropdown+content+'</div></div>';
 }
 const sourceTitle=tr('官方资料','Official resources');
 function identity(id,marks=false){
  const spec=tests[id],target=legacy[id]||id;
  const full=tr(spec[0],spec[1]);
  const intro=marks?'':tr(spec[2],spec[3]);
  const who=examsFor(state.uni).includes(target)?state.uni:'';
  return '<div class="g-ident"><h3>'+label(id)+'</h3><b>'+full+'</b>'+official(sources[spec[4]],sourceTitle)+'</div>'+
   (intro?'<div class="g-intro">'+intro+'</div>':'')+
   '<div class="g-rel">'+(legacy[id]?action('papers',target,tr('现行考试','Current test')+' · '+target,{uni:who}):
    (state.major?'':action('courses',target,tr('专业要求','Courses'),{uni:who}))+action('calendar',target,tr('加试日历','Dates'),{uni:who})+
    (marks?action('papers',target,tr('真题与练习','Practice')):scores.includes(target)?action('scores',target,tr('成绩参考','Scores')):'')+
    (spec[5]?link(spec[5],id==='STEP'?tr('考点报名','Registration'):tr('官方报名','Registration')):''))+'</div>';
 }
 function resources(id){
  const guides=guideLabels[id]||[];
  const related=Object.keys(legacy).filter(code=>legacy[code]===id);
  const refsHTML=(refs['spec'+id]?pdf(refs['spec'+id],tr('考试大纲','Specification')):'')+
    guides.map(([k,c,e])=>pdf(refs[k],tr(c,e))).join('')+(additional[id]||[]).map(([zh,en,url])=>pdf(url,tr(zh,en))).join('');
  const sample=k=>'https://www.pearsonvue.com/us/en/redirects/uatuk/'+k+'.html';
  return (refsHTML?'<div class="g-guides">'+refsHTML+'</div>':'')+
    (sims[id]?'<div class="g-subhead"><h4>'+tr('官方机考练习','Official practice tests')+'</h4>'+official(sources.simulation,'Pearson VUE')+'</div>'+
     '<div class="g-papers">'+sims[id].map(x=>'<div class="g-doc"><b>'+name(x)+'</b><div>'+
      pdf(sample(x[2]),tr('样题','Specimen'))+pdf(sample(x[3]),tr('模拟练习','Practice'),'main')+'</div></div>').join('')+'</div>':'')+
    (related.length?'<div class="g-related"><small>'+tr('旧制真题','Legacy papers')+'</small>'+
      related.map(k=>nav({exam:k,year:''},k,'g-file')).join('')+'</div>':'');
 }
 function datedPapers(id){
  const all=documentsFor(id,state.major);
  if(!all.length)return '';
  const years=[...new Set(all.map(r=>String(r[0])))];
  const yearLabel=y=>y==='0'?(id==='COLLEGE'?tr('样题与说明','Samples and guides'):tr('样卷','Specimens')):
    id==='STEP'&&y==='2018'?'2014–2018':y;
  const year=state.year;
  const picker=years.length<2?'':select('year',tr('年份','Year'),option('',tr('全部年份','All years'),year)+years.map(y=>option(y,yearLabel(y),year)).join(''));
  const heading=legacy[id]?tr('旧制试卷','Legacy papers'):!all.some(r=>r[0])?tr('样题与资料','Samples and guides'):tr('历年资料','Archive');
  const order=Object.keys(fileLabel);
  const labelFor=(id,tag,links)=>tag==='test'?(id==='PAT'&&!links.qp?tr('招生报告','Admissions report'):id):
   tag.startsWith('spec')?tr('样卷 ','Specimen ')+tag.slice(4):name(paperLabel[tag]);
  const body=years.filter(y=>!year||y===year).map(y=>{
   const rows=all.filter(r=>String(r[0])===y);
   return '<div class="g-docset">'+(years.length>1?'<h5>'+yearLabel(y)+'</h5>':'')+
    '<div class="g-papers">'+rows.map(([,tag,links])=>{
     const keys=order.filter(k=>links[k]);
     const topic=labelFor(id,tag,links);
     return '<div class="g-doc"><b>'+topic+'</b><div>'+keys.map(k=>{
      const desc=(tag.startsWith('spec')||tag.startsWith('practice')||id==='COLLEGE')&&k==='qp'?tr('样题','Sample'):name(fileLabel[k]);
      const aria=label(id)+' '+yearLabel(y)+' '+topic+' '+desc;
      const css=['qp','zip'].includes(k)?'main':'';
      return pdf(links[k],desc,css).replace('<a ','<a aria-label="'+esc(aria)+'" ');
     }).join('')+'</div></div>';
    }).join('')+'</div></div>';
  }).join('');
  return '<div class="g-subhead"><h4>'+heading+'</h4>'+picker+'</div>'+body;
 }
 function practice(){
  const id=state.exam;
  const conditions=id==='COLLEGE'&&state.major?g5Majors.matches(state.major,state.related)
   .filter(g=>g.exam==='COLLEGE').flatMap(g=>g.courses).map(c=>'<div class="g-path g-reading">'+courseTitle(c)+'</div>').join(''):'';
  return splitView(identity(id)+conditions+resources(id)+datedPapers(id));
 }


 const dateText=(key,year=false)=>new Date(key+'T12:00:00Z').toLocaleDateString(english?'en-GB':'zh-CN',
  {year:year?'numeric':undefined,month:'short',day:'numeric',timeZone:'UTC'});
 function dateRows(rows,past){
  let prev='';
  return rows.map(r=>{
   const month=r.start.slice(0,7);
   const monthStart=month===prev?'':'<h4 class="g-month">'+new Date(month+'-01T12:00:00Z').toLocaleDateString(english?'en-GB':'zh-CN',
    {year:'numeric',month:'long',timeZone:'UTC'})+'</h4>';
   prev=month;
   const when=dateText(r.start)+(r.end===r.start?'':' – '+dateText(r.end));
   const what=r.exams.map(label).join(' / ');
   const left=r.days<=0?(r.end===r.start?tr('今天','Today'):tr('进行中','In progress')):tr('还有 '+r.days+' 天',r.days+' days left');
   return monthStart+'<div class="g-date"><time datetime="'+r.start+'">'+when+
    (r.time?'<small>'+r.time+' '+(r.region==='cn'?tr('北京时间','Beijing'):tr('英国时间','UK'))+'</small>':'')+'</time>'+
    '<div class="g-milestone"><b>'+what+'</b> · '+name(r.title)+
    (r.bookedOut&&!past?'<small class="g-closed">'+tr('本场预约已截止','Booking closed')+'</small>':'')+
    (r.hint?'<small>'+name(r.hint)+'</small>':'')+'</div>'+
    '<div class="g-event-tools">'+(past?'':'<b>'+left+'</b>')+official(r.source,tr('来源','Source'))+
    (past?'':'<button data-save="'+r.index+'" aria-label="'+esc(tr('加入日历','Add to calendar')+' '+what+' '+name(r.title)+' '+r.start)+'">'+tr('加入日历','Add to calendar')+'</button>')+'</div></div>';
  }).join('');
 }
 function agenda(){
  const {uni,exam,region,track,major,related}=state;
  const {list,other}=g5Calendar.schedule(state);
  const upcoming=list.filter(r=>!r.ended),past=list.filter(r=>r.ended).reverse();
  const trackName=uni==='oxford'?tr('牛津预科','Foundation Year'):tr('成人 1 月批次','January mature round');
  const showTrack=uni==='oxford'&&!major||uni==='cambridge'&&g5Calendar.choices(uni,'mature',major,related).length;
  const trackSelect=showTrack?select('track',tr('申请批次','Application round'),
    option('standard',tr('常规申请','Standard round'),track)+option(uni==='oxford'?'foundation':'mature',trackName,track)):'';
  const bar='<div class="g-filters">'+trackSelect+
   select('exam',tr('考试','Test'),examOptions(g5Calendar.choices(uni,track,major,related),exam,true))+
   select('region',tr('考区','Test centre'),option('cn',tr('中国内地、香港、澳门','Mainland China, HK, Macao'),region)+option('other',tr('其他考区','Other regions'),region))+'</div>';
  const box=other.map(([id,zh,en,src])=>'<div class="g-individual">'+action('papers',id,label(id))+'<div>'+tr(zh,en)+'</div>'+official(sources[src])+'</div>').join('');
  const apply=tests[exam]?.[5];
  const source=track==='mature'?sources.mature:track==='foundation'?sources.foundation:null;
  return universityNav()+bar+
   ((source||apply)?'<div class="g-rel">'+(source?official(source,trackName):'')+(apply?link(apply,tr('官方报名','Registration')):'')+'</div>':'')+
   '<div class="g-agenda">'+dateRows(upcoming,false)+(box?'<h4 class="g-month">'+tr('按院校安排','School arrangements')+'</h4>'+box:'')+
   (past.length?'<details id="g5-past"'+(!upcoming.length?' open':'')+'><summary>'+tr('已结束','Past dates')+' · '+past.length+'</summary>'+
    dateRows(past,true)+'</details>':'')+'</div>';
 }
 function exportDate(index){
  const r=g5Calendar.schedule(state).list.find(r=>r.index===index&&!r.ended);
  if(!r)return render();
  const a=document.createElement('a'),title=r.exams.map(label).join(' / ');
  const desc=[name(r.title),r.hint&&name(r.hint)].filter(Boolean).join(' · ');
  const file=competitionTime.calendar(r,title,{exam:desc});
  a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));
  a.download=['G5',r.id,r.start,r.region,r.index].join('-')+'.ics';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 function table(labels,rows,caption){
  return '<div class="g-table"><table aria-label="'+esc(caption)+'"><thead><tr>'+labels.map(l=>'<th scope="col">'+l+'</th>').join('')+
   '</tr></thead><tbody>'+rows.map(cells=>'<tr><th scope="row">'+cells[0]+'</th>'+cells.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }
 function stepScores(){
  const {paper,grade}=state,grades=['S','1','2','3'],col=grades.indexOf(grade);
  const points=step.map(([y,s2,s3])=>[y,(paper===2?s2:s3)[col]]);
  const title='STEP '+paper+' · '+tr(grade+' 级最低分','Grade '+grade+' minimum')+' / 120';
  const x=i=>32+i*334/(points.length-1),y=v=>139-0.98*v;
  const plot='<svg class="g-chart" viewBox="0 0 392 167" role="img" aria-label="'+esc(title)+'">'+
   [0,30,60,90,120].map(v=>'<line x1="26" y1="'+y(v)+'" x2="382" y2="'+y(v)+'"/><text x="20" y="'+(y(v)+3)+'" text-anchor="end">'+v+'</text>').join('')+
   '<polyline points="'+points.map(([,v],i)=>x(i)+','+y(v)).join(' ')+'"/>'+
   points.map(([yr,v],i)=>'<g text-anchor="middle"><circle r="3.5" cx="'+x(i)+'" cy="'+y(v)+'"/><text class="value" x="'+x(i)+'" y="'+(y(v)-9)+'">'+v+
    '</text><text x="'+x(i)+'" y="158">'+yr+'</text></g>').join('')+'</svg>';
  const detail=step.slice().reverse().map(r=>[r[0],...r[paper-1].map((n,i)=>i===col?'<strong>'+n+'</strong>':n),official(r[3],'PDF')]);
  return '<div class="g-subhead"><h4>'+tr('STEP 历年等级线','STEP grade boundaries')+'</h4>'+
   select('paper',tr('卷别','Paper'),[2,3].map(p=>option(p,'STEP '+p,paper)).join(''))+'</div>'+
   '<div class="g-stat"><div class="g-grade">'+grades.map(g=>nav({grade:g},g,'',g===grade)).join('')+'</div>'+
   '<b>'+title+'</b>'+plot+'</div>'+table([tr('年份','Year'),...grades,'OCR'],detail,title);
 }
 function scoreView(){
  const id=state.exam;
  const part=(zh,en,text)=>'<div class="g-subhead"><h4>'+tr(zh,en)+'</h4></div><div class="g-reading">'+text+'</div>';
  const source=tr('来源','Source');
  let body;
  if(id==='STEP')body=stepScores();
  else if(['ESAT','TMUA','TARA'].includes(id)){
   const units={ESAT:['各模块分别计分','Modules scored separately'],TMUA:['两卷合并计分','One overall score'],TARA:['批判性思维与问题解决分开计分，写作由院校评估','Two separate reasoning scores. Universities assess the writing task.']};
   body=part('UAT-UK 成绩分布','UAT-UK score distribution',name(units[id])+' · 1.0–9.0')+
    '<div class="g-measures"><div><b>4.5</b>'+tr('10 月标尺中位数','October scale · median')+'</div><div><b>7.0</b>'+tr('10 月标尺第 90 百分位','October scale · 90th percentile')+'</div></div>'+
    '<div class="g-reading">'+tr('各专业独立评估，没有统一录取线。','Universities set their own criteria. No common pass mark.')+' '+official(sources.score,tr('计分规则','Scoring'))+'</div>'+
    [26,25,24].filter(y=>refs[id+y]).map(y=>'<div class="g-report"><b>'+(y===26?tr('2026 年 10 月','October 2026'):'20'+y+'–'+(y+1))+'</b>'+
     pdf(refs[id+y],y===26?tr('分数分布','Distribution'):tr('技术报告','Technical report'))+'</div>').join('');
  }else if(id==='UCAT'){
   body=part('UCAT 总分百分位','UCAT total score percentiles',tr('总分 900–2700，情境判断另评等级。','900–2700, with a separate situational judgement band.'))+
    table([tr('考试年','Test year'),'P10','P50','P90',source],[[2026,1590,1920,2250,official(sources.rUCAT,'UCAT')],[2025,1580,1880,2220,official(sources.rUCAT25,'UCAT')]],'UCAT')+
    part('UCL 医学 · 2026 入学面试邀请最低分','UCL Medicine · 2026 entry interview thresholds',
     tr('海外生 2300 · 英国本土生 2190 · Access UCL 2080','Overseas 2300 · Home 2190 · Access UCL 2080')+' '+official(sources.ucl,'UCL'));
  }else if(id==='LNAT'){
   body=part('UCL 法律 · 2025/26 学年','UCL Law · 2025/26',tr('选择题均分，满分 42。写作由院校另评。','Mean multiple-choice scores out of 42. Essays assessed separately.'))+
    '<div class="g-measures"><div><b>23</b>'+tr('申请人平均分','All applicants')+'</div><div><b>30</b>'+tr('获录取通知者平均分','Offer holders')+'</div></div>'+
    official(sources.ucl,tr('UCL 公布数据','UCL data'));
  }else if(id==='UGAA')body=part('LSE 参考标准','LSE guidance',tr('总分 60%，各部分不低于 50%。部分专业要求更高。','Indicative pass mark 60%, at least 50% per section. Some programmes expect higher scores.')+' '+official(sources.ugaa,'LSE'));
  else body=part('院校要求','Course requirements',id==='AEA'?tr('UCL 数学备选录取方案要求 AEA 数学达到 Distinction。','UCL’s alternative Mathematics offer requires a Distinction in AEA Mathematics.')+' '+official(sources.uclMath,'UCL'):
   tr('暂无公开的统一分数线。','No common score threshold on file.')+' '+official(sources[tests[id][4]],tr('查看考核要求','Assessment details')));
  return splitView(identity(id,true)+body,true);
 }

 function render(){
  read();
  const {section,exam,major}=state;
  const context=major?majorTitle(major):exam?label(exam):name(sections[section]);
  document.title=context+' · '+heading+' | Chris’s Utopia';
  const body=({courses,papers:practice,calendar:agenda,scores:scoreView})[section]();
  root.innerHTML='<div class="g-head" id="g5-head" tabindex="-1"><h2>'+heading+'</h2><small>'+tr(entry+' 年入学',entry+' entry')+'</small></div>'+
   menu()+focusLinks()+body+'<footer><small>'+tr('核对日期 ','Checked ')+checked+'</small>'+official(sources.list,'UAT-UK · '+tr('专业代码表','Course list'))+'</footer>';
  if(section==='courses'&&!major){
   $('g5-query').value=state.q;
   filterCourses();
  }
 }
 function move(to,replace=false,focus=''){
  if(location.protocol==='file:'){location.href=to;return}
  const saved=!!$('g5-past')?.open;
  history[replace?'replaceState':'pushState'](null,'',to);
  const from=state.section;
  render();
  if(from===state.section&&saved&&$('g5-past'))$('g5-past').open=true;
  const target=focus&&$(focus);
  if(target)target.focus({preventScroll:true});
  else if($('g5-head').getBoundingClientRect().top<0)$('g5-head').scrollIntoView({block:'start'});
 }
 root.addEventListener('input',e=>{
  if(e.target.id!=='g5-query')return;
  state.q=e.target.value.slice(0,60);
  if(location.protocol!=='file:')history.replaceState(null,'',address());
  root.querySelector('.g-schools').outerHTML=universityNav();
  filterCourses();
 });
 root.addEventListener('click',e=>{
  const a=e.target.closest('a[data-g5]');
  if(a&&!e.defaultPrevented&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault();
   move(a.getAttribute('href'));
   return;
  }
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.dataset.school){
   const school=$('g5-'+btn.dataset.school);
   school.focus({preventScroll:true});
   school.scrollIntoView({block:'start'});
  }
  if(btn.id==='g5-codes')move(address({codes:!state.codes}),true,btn.id);
  if(btn.id==='g5-related')move(address({related:!state.related}),false,btn.id);
  if(btn.hasAttribute('data-save'))exportDate(Number(btn.dataset.save));
 });
 root.addEventListener('change',e=>{
  const {id,value}=e.target;
  const changes={
   'g5-major':changeMajor(value),
   'g5-exam':{exam:value},
   'g5-test':{exam:value,year:'',uni:examsFor(state.uni).includes(legacy[value]||value)?state.uni:''},
   'g5-track':{track:value,exam:''},
   'g5-region':{region:value},'g5-year':{year:value},'g5-paper':{paper:Number(value)}
  };
  if(Object.hasOwn(changes,id))move(address(changes[id]),false,id);
 });
 window.addEventListener('popstate',render);
 function updateClock(){
  if(state.section!=='calendar'||document.hidden)return;
  const opened=$('g5-past')?.open;
  const tmp=document.createElement('div');
  tmp.innerHTML=agenda();
  const dates=tmp.querySelector('.g-agenda');
  if(opened!==undefined&&dates.querySelector('details'))dates.querySelector('details').open=opened;
  const old=root.querySelector('.g-agenda');
  if(old.innerHTML!==dates.innerHTML)old.replaceWith(dates);
 }
 document.addEventListener('visibilitychange',updateClock);
 setInterval(updateClock,60000);
 render();
 root.hidden=false;
 archiveReady();
})();
