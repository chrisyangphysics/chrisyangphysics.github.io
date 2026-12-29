'use strict';
// The catalogue and the two programme menus share stage URLs and the same list of resources.
function createCourseNav(){
 const stages={
  ig:['IG','IGCSE','衔接阶段'],
  as:['AS','AS Level','AS 阶段'],
  a2:['A2','A Level · Year 2','A2 阶段'],
  sl:['SL','Standard Level','标准课程'],
  hl:['HL','Higher Level','高水平课程']
 };
 const programmes={cambridge:['ig','as','a2'],ib:['sl','hl']};
 const codes=Object.fromEntries(paperCatalog.map(s=>[s.i,[s.ig,s.al]]));
 const isIB=s=>programmes.ib.includes(s);
 const code=(i,s)=>codes[i][s==='ig'?0:1];
 const path=(i,s='',type='')=>'#'+(i<0?(type==='videos'?'videos':'downloads'):keys[i])+
  (s?'-'+s:'')+(i>=0&&type?'-'+type:'');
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
 function panelBody(programme,i){
  const ib=programme==='ib',subject=!ib&&paperCatalog.find(s=>s.i===i);
  const contests=!ib&&contestCatalog.find(s=>s.i===i);
  const stagesHTML=programmes[programme].map(s=>{
   const [key,title]=stages[s],target=path(i,s);
   const links=['files','videos'].map(kind=>{
    const [en,zh,icon]=groups[kind];
    return '<a href="'+path(i,s,kind)+'">'+graphic(icon)+'<span>'+en+' '+cn(zh)+'</span></a>'
   }).join('');
   const sample=s==='ig'&&subject?.igSpecimen;
   const paperLink=(url,en,zh)=>'<a href="'+url+'">'+graphic('M5 3h14v18H5zM9 8h6M9 12h6M9 16h4')+'<span>'+en+' '+cn(zh)+'</span></a>';
   const papers=subject?paperLink(paperUrl(subject,s),sample?'Specimen':'Papers',sample?'样卷':'真题'):
    ibCatalog.filter(c=>c.i===i).map(c=>paperLink(ibUrl(c,s),i===0?c.key.slice(-2).toUpperCase():'Papers','真题')).join('');
   const selected=current===i&&currentStage===s;
   return '<div class="level level-'+s+'"><a class="level-head" href="'+target+'"'+
    (selected?' aria-current="page"':'')+'><strong>'+key+'</strong><span>'+
    (s==='a2'?'Year 2':title)+(s==='ig'?' '+cn('衔接'):'')+(ib?'':' · '+code(i,s))+'</span></a>'+
    '<div class="level-links">'+papers+links+'</div></div>'
  }).join('');
  return '<div class="directory-title"><h2>'+models[i][0]+' '+cn(models[i][1])+'</h2>'+
   '<a href="'+path(i)+'">Overview '+cn('学科概览')+'</a></div>'+
   '<div class="level-grid">'+stagesHTML+'</div>'+
   '<div class="common-links">'+(contests?
    '<a href="'+contestUrl(contests)+'">Competitions '+cn('竞赛')+'</a>':'')+
   '<a href="#labs-'+keys[i]+'">'+graphic(groups.labs[2])+models[i][0]+' labs '+cn(models[i][1]+'实验室')+'</a></div>'
 }
 function overview(i,s){
  for(const [id,list] of Object.entries(programmes)){
   $(id).previousElementSibling.classList.toggle('in-programme',list.includes(s))
  }
  if(currentType==='labs'){
   $('stagePicker').replaceChildren();
   $('stageInfo').replaceChildren();
   return
  }
  $('stagePicker').innerHTML=['',...Object.keys(stages)].map(k=>{
   const text=k?(isIB(k)?'IB ':'')+stages[k][0]:'All stages '+cn('全部阶段');
   return '<a href="'+path(i,k,currentType)+'"'+(k===s?' aria-current="page"':'')+'>'+text+'</a>'
  }).join('');
  $('stageInfo').hidden=!s||i<0;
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

 const mobile=matchMedia('(max-width:880px)');
 const compact=matchMedia('(max-width:720px)');
 const menus=[...document.querySelectorAll('header .menu')];
 let active,hoverOpen=false,openTimer,closeTimer,subjectTimer;
 function select(panel,i){
  const main=panel.querySelector('.directory-main');
  if(main.dataset.index===String(i))return;
  if(compact.matches)panel.scrollTop=0;
  main.dataset.index=i;
  main.innerHTML=panelBody(panel.id,i);
  panel.querySelectorAll('[data-subject]').forEach((button,k)=>{
   button.setAttribute('aria-pressed',i===k);
   button.tabIndex=i===k?0:-1
  })
 }
 function build(panel){
  panel.innerHTML='<div class="directory-side"><a href="#subjects">Subjects '+cn('学科')+'</a>'+
   '<div role="group" aria-label="Select subject · 选择学科">'+models.map(([en,zh,,,tint,ink],i)=>
   '<button data-subject="'+i+'" aria-controls="'+panel.id+'-resources"><span class="emblem" style="background:'+tint+';color:'+ink+'">'+
   graphic(symbols[i])+'</span><span>'+en+' '+cn(zh)+'</span></button>').join('')+
   '</div></div><div class="directory-main" id="'+panel.id+'-resources"></div>';
  const buttons=[...panel.querySelectorAll('[data-subject]')];
  buttons.forEach((button,i)=>{
   button.onpointerenter=e=>{
    if(e.pointerType!=='mouse'||compact.matches)return;
    clearTimeout(subjectTimer);
    subjectTimer=setTimeout(()=>select(panel,i),135)
   };
   button.onpointerleave=()=>clearTimeout(subjectTimer);
   button.onclick=()=>select(panel,i);
   button.onkeydown=e=>{
    if(e.key==='ArrowRight'&&!compact.matches||e.key==='Enter'||e.key===' '){
     e.preventDefault();select(panel,i);panel.querySelector('.level-head').focus();return
    }
    const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
    if(!step)return;
    e.preventDefault();
    const next=(i+step+buttons.length)%buttons.length;
    select(panel,next);buttons[next].focus()
   }
  })
 }
 function toggle(menu,hover=false){
  clearTimeout(openTimer);clearTimeout(closeTimer);clearTimeout(subjectTimer);
  active=menu;hoverOpen=hover;
  for(const m of menus){
   const on=m===menu,panel=m.lastElementChild;
   if(on&&panel.hidden&&m.classList.contains('programme')){
    build(panel);select(panel,current<0?1:current);
    panel.scrollTop=0
   }
   panel.hidden=!on;
   m.firstElementChild.setAttribute('aria-expanded',on)
  }
 }
 function close(){toggle()}
 for(const m of menus){
  const trigger=m.firstElementChild,panel=m.lastElementChild;
  const hoverable=()=>!mobile.matches||m.classList.contains('programme')&&!compact.matches;
  m.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||!hoverable())return;
   clearTimeout(closeTimer);clearTimeout(openTimer);
   if(m!==active)openTimer=setTimeout(()=>toggle(m,true),125)
  };
  m.onpointerleave=e=>{
   if(e.pointerType!=='mouse'||!hoverable())return;
   clearTimeout(openTimer);
   if(active&&!active.lastElementChild.contains(document.activeElement))closeTimer=setTimeout(()=>toggle(),240)
  };
  if(trigger.tagName==='BUTTON')trigger.onclick=()=>toggle(m!==active||hoverOpen?m:null);
  trigger.onkeydown=e=>{
   if(e.key!=='ArrowDown')return;
   e.preventDefault();toggle(m);
   (panel.querySelector('[aria-pressed="true"]')||panel.querySelector('a,button')).focus()
  }
 }

 document.addEventListener('click',e=>{
  if(e.target.closest('.menu>button,.directory [data-subject]'))return;
  if(e.target.closest('.directory')&&!e.target.closest('a,[data-action]'))return;
  if(active&&e.target.closest('[data-action]'))active.firstElementChild.focus({preventScroll:true});
  close()
 });
 document.addEventListener('focusin',e=>{
  if(active&&!active.contains(e.target))toggle();
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(active){
   const trigger=active.firstElementChild;
   toggle();trigger.focus({preventScroll:true})
  }
 });
 for(const media of [mobile,compact])media.addEventListener('change',close);
 addEventListener('hashchange',close);
 return {close,path,overview,searchItems,hasStage:s=>Object.hasOwn(stages,s),
  symbols,stageName:(i,s)=>(isIB(s)?'IB ':'')+stages[s][0]+(isIB(s)?'':' · '+code(i,s))}
}
