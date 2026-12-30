'use strict';
// The home, subject, archive and lab views are independent. Preserve the
// original deep links so bookmarks and links shared in class continue to work.
function createStudyPaths(subjects,physicsLevels=['ig','as','a2']){
 const stages={
  ig:['IG','IGCSE','衔接阶段'],
  as:['AS','AS Level','AS 阶段'],
  a2:['A2','A Level · Year 2','A2 阶段'],
  sl:['SL','Standard Level','标准课程'],
  hl:['HL','Higher Level','高水平课程']
 };
 const hasStage=s=>Object.hasOwn(stages,s);
 const physicsIndex=subjects.indexOf('physics');
 const path=(i,s='',type='')=>{
  const base=i<0?({videos:'videos',papers:'papers'}[type]||'downloads'):subjects[i];
  return '#'+[base,s,i>=0&&type].filter(Boolean).join('-')
 };
 function labPath(i,stage='',topic=''){
  if(i<0)return '#labs';
  const physics=i===physicsIndex;
  return '#'+['labs',subjects[i],physics&&physicsLevels.includes(stage)&&stage,physics&&topic].filter(Boolean).join('-')
 }
 function read(hash){
  const [part,second,third,fourth]=hash.replace(/^#/,'').split('-');
  const lab=part==='labs'||part==='models';
  const i=subjects.indexOf(lab?second:part);
  const stage=hasStage(second)?second:'';
  const section=stage?third:second;
  if(lab||(i>=0&&['labs','models','lessons'].includes(section))){
   const level=lab?third:stage;
   const active=i===physicsIndex&&physicsLevels.includes(level)?level:'';
   return {view:'labs',type:'labs',i,stage:active,topic:i===physicsIndex?(lab&&!active?third:fourth)||'':''}
  }
  if(i<0&&!['downloads','papers','videos','resources','courses','files','practice','revision'].includes(part)){
   return {view:'home',type:'',i:-1,stage:''}
  }
  let type=i<0?'files':'';
  const area=i<0?part:section;
  if(['files','papers','videos'].includes(area))type=area;
  return {view:'shelf',type,i,stage}
 }
 return {read,stages,hasStage,path,labPath}
}

function createCourseNav(){
 const routes=createStudyPaths(keys,physicsLevels);
 const {stages,path}=routes;
 const programmes={cambridge:['ig','as','a2'],ib:['sl','hl']};
 const codes=Object.fromEntries(paperCatalog.map(s=>[s.i,[s.ig,s.al]]));
 const isIB=s=>programmes.ib.includes(s);
 const code=(i,s)=>codes[i][s==='ig'?0:1];
 const ibRoot='https://www.ibo.org/';
 const ibPDF=ibRoot+'globalassets/new-structure/';
 function guides(i,s){
  if(!isIB(s)){
   const url='https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-'+
    (s==='ig'?'igcse-':'international-as-and-a-level-')+keys[i]+'-'+code(i,s)+'/';
   return [[url,'Cambridge syllabus','官方大纲']]
  }
  if(i===0){
   const base=ibRoot+'contentassets/5895a05412144fe890312bad52b17044/subject-brief-dp-math-';
   return [[base+'analysis-and-approaches-en.pdf','AA · Analysis and approaches','分析与方法'],
    [base+'applications-and-interpretations-en.pdf','AI · Applications and interpretation','应用与解释']]
  }
  if(keys[i]==='psychology')return [[ibRoot+'programmes/diploma-programme/curriculum/individuals-and-societies/psychology/','IB Psychology','官方课程简介']];
  return [[ibPDF+(i===4?'programmes/dp/pdfs/'+s+'-economics-en.pdf':
    'recognition/pdfs/dp_sciences_'+keys[i]+'_subject-brief_jan_2022_e.pdf'),'IB subject brief','官方课程简介']]
 }
 const ext=([url,en,zh])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer"><span>'+en+' '+cn(zh)+'</span></a>';
 const symbols=[
  'M3 20 12 4l9 16H3Zm5-8h8M12 4v16M9 17h3',
  'M12 12h.01M20.5 3.5c-4-4-21 13-17 17s21-13 17-17ZM3.5 3.5c4-4 21 13 17 17s-21-13-17-17Z',
  groups.labs[2],
  'M4 20 15 9M6 18C-2 5 15 7 20 3c1 13-6 18-14 15ZM10 14h5M10 14v-3',
  'M3 7c0-4 14-4 14 0S3 11 3 7Zm0 0v5c0 2 4 3 7 3M3 12v4c0 2 3 3 6 3M17 7v3M21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  'M2 12Q12-2 22 12Q12 26 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'
 ];
 function overview(i,s){
  if(currentType==='labs'){
   $('stagePicker').replaceChildren();
   $('stageInfo').replaceChildren();
   return
  }
  $('stagePicker').innerHTML=['',...Object.keys(stages)].map(k=>{
   const text=k?(isIB(k)?'IB ':'')+stages[k][0]:'All '+cn('全部阶段');
   return '<a href="'+path(i,k,currentType)+'"'+(k===s?' aria-current="page"':'')+'>'+text+'</a>'
  }).join('');
  $('stageInfo').hidden=!s||i<0||!!currentType;
  if($('stageInfo').hidden)return;
  const title=(isIB(s)?'IB · ':'Cambridge ')+stages[s][1]+(isIB(s)?'':' · '+code(i,s));
  $('stageInfo').innerHTML='<b>'+title+' '+cn(stages[s][2])+'</b>'+guides(i,s).map(ext).join('')
 }
 function searchItems(){
  return models.flatMap(([en,zh],i)=>Object.entries(stages).map(([s,[id,title,label]])=>{
   const ib=isIB(s),prefix=(ib?'IB ':'')+id;
   return {i,type:'subjects',path:path(i,s),en:prefix+' · '+en,zh,tag:ib?title:code(i,s),
    stage:s,keywords:title+' '+label+(ib&&i===0?' AA AI':'')+(ib?' IB Diploma':s==='ig'?' IGCSE':' A Level')}
  }))
 }

 // Both curricula use the same six subjects. Expose the levels without a nested menu.
 const nav=$('nav'),button=$('navToggle'),directory=$('subjectMenu');
 const narrow=matchMedia('(max-width: 960px)');
 const menus=[...nav.querySelectorAll('.menu')];
 directory.innerHTML='<div class="level-labels"><a href="#subjects">All subjects '+cn('全部学科')+
  '</a><span>IGCSE · A Level</span><span>IB</span></div>'+
  models.map(([en,zh],i)=>'<div class="level-line"><a href="'+path(i)+'">'+graphic(symbols[i])+en+' '+cn(zh)+'</a>'+
   Object.keys(stages).map(k=>'<a href="'+path(i,k)+'" aria-label="'+en+' '+(isIB(k)?'IB ':'')+stages[k][1]+
    '">'+stages[k][0]+'</a>').join('')+'</div>').join('');
 let active=null,opener,closer,hovered=false;
 function select(menu=null,hover=false){
  clearTimeout(opener);clearTimeout(closer);
  for(const m of menus){
   const selected=m===menu;
   m.firstElementChild.setAttribute('aria-expanded',String(selected));
   m.lastElementChild.hidden=!selected
  }
  if(menu?.lastElementChild===directory){
   for(const a of directory.querySelectorAll('a')){
    if(a.hash===location.hash)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current')
   }
  }
  active=menu;hovered=hover
 }
 function close(){
  select();button.setAttribute('aria-expanded','false');
  nav.classList.remove('expanded')
 }
 button.onclick=()=>{
  if(nav.classList.contains('expanded'))return close();
  button.setAttribute('aria-expanded','true');
  nav.classList.add('expanded')
 };
 for(const m of menus){
  const trigger=m.firstElementChild,panel=m.lastElementChild;
  m.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||narrow.matches)return;
   clearTimeout(closer);clearTimeout(opener);
   if(active!==m)opener=setTimeout(()=>select(m,true),140)
  };
  m.onpointerleave=e=>{
   clearTimeout(opener);
   if(e.pointerType==='mouse'&&!narrow.matches&&active===m&&hovered&&!panel.contains(document.activeElement))
    closer=setTimeout(()=>select(),190)
  };
  if(trigger.tagName==='BUTTON')trigger.onclick=()=>select(m!==active||hovered?m:null);
  trigger.onkeydown=e=>{
   if(e.key!=='ArrowDown'||(narrow.matches&&trigger.tagName==='A'))return;
   e.preventDefault();select(m);panel.querySelector('a').focus()
  }
 }
 document.addEventListener('click',e=>{
  if(button.contains(e.target))return;
  if(!nav.contains(e.target)||e.target.closest('a'))close();
  else if(active&&!active.contains(e.target))select()
 });
 document.addEventListener('focusin',e=>{
  if(!nav.contains(e.target)&&!button.contains(e.target))close();
  else if(active&&!active.contains(e.target))select()
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(active){
   const trigger=active.firstElementChild;
   select();trigger.focus({preventScroll:true})
  }else if(nav.classList.contains('expanded')){
   close();button.focus({preventScroll:true})
  }
 });
 narrow.addEventListener('change',close);
 addEventListener('hashchange',close);
 return {...routes,close,overview,searchItems,
  symbols,stageIndex:s=>Object.keys(stages).indexOf(s),stageName:(i,s)=>(isIB(s)?'IB ':'')+stages[s][0]+(isIB(s)?'':' · '+code(i,s))}
}
