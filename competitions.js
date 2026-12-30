'use strict';
const archives={...competitions,...contestArchives,...mathArchives};
const labels={
 QP:'Paper <span>试卷</span>',QP1:'Section 1',QP2:'Section 2',MS:'Solutions <span>答案</span>',MS1:'Solutions 1 <span>答案</span>',MS2:'Solutions 2 <span>答案</span>',
 Sample:'Sample <span>样题</span>',Notes:'Notes <span>补充说明</span>',Info:'Notes <span>辅助材料</span>',Book:'Answer sheet <span>答题册</span>',ER:'Report <span>考官报告</span>',
 GrandTest:'Grand Test <span>官方题库</span>',SampleKey:'Sample <span>样题含答案</span>',Syllabus:'Syllabus <span>大纲</span>',
 A:'Part A',MA:'A <span>答案</span> · Key',B:'Part B',MB:'B <span>评分</span> · Rubric',C:'Part C',MC:'C <span>答案</span> · Key',D:'Part D',
 PaperA:'Paper A <span>A 卷</span>',PaperB:'Paper B <span>B 卷</span>',I:'AIME I',II:'AIME II',
 SA:'Spring A <span>春季</span>',SB:'Spring B <span>春季</span>',FA:'Fall A <span>秋季</span>',FB:'Fall B <span>秋季</span>',
 Jan:'Jan <span>1 月卷</span>',Dec:'Dec <span>12 月卷</span>',Ext:'Worked solutions <span>详解</span>',
 MCQ:'MCQ <span>选择题</span>',MQ:'MCQ key <span>答案</span>',Combined:'MCQ + key <span>选择题含解答</span>',
 OQ:'OQ <span>开放题</span>',MO:'OQ key <span>答案</span>',Fin:'Finance <span>金融</span>',MF:'Finance key <span>答案</span>',Case:'Case <span>商业案例</span>',
 Micro:'Micro <span>微观</span>',Macro:'Macro <span>宏观</span>',World:'Global <span>国际与时事</span>'
};
const questionKeys=new Set(['QP','QP1','QP2','A','B','C','D','MCQ','OQ','Combined','Fin','Case','Micro','Macro','World',
 'GrandTest','SampleKey','PaperA','PaperB','I','II','SA','SB','FA','FB','Jan','Dec']);
const year=byId('year');
let eventId,subject;
function mathDocuments(files,y){
 const link=(k,title,cls='',name='')=>'<a class="download '+cls+'" aria-label="'+eventId+' '+y+' '+name+' '+title+'" href="'+files[k]+'" target="_blank" rel="noopener noreferrer">'+title+'</a>';
 const names={QP:english?'Paper':'试卷',PaperA:english?'Paper A':'A 卷',PaperB:english?'Paper B':'B 卷',I:'AIME I',II:'AIME II',
  SA:english?'Spring A':'春季 A 卷',SB:english?'Spring B':'春季 B 卷',FA:english?'Fall A':'秋季 A 卷',FB:english?'Fall B':'秋季 B 卷'};
 const lines=Object.keys(names).filter(k=>files[k]).map(k=>{
  const title=names[k],key=k+'Key',solutions=k+'Solutions';
  return link(k,title,'qp')+link(files[key]?key:'MS',english?'Key':'答案','',title)+link(files[solutions]?solutions:'Ext',english?'Solutions':'详解','',title);
 });
 return '<div class="documents math-files">'+lines.join('')+'</div>';
}
function render(){
 const data=archives[eventId];
 const years=year.value?[year.value]:[...year.options].slice(1).map(o=>o.value);
 byId('results').innerHTML='<section class="contest">'+years.map(y=>{
  const files=data.years[y];
  if(data.licensed||files.Ext)return '<div class="row"><strong class="num">'+y+'</strong>'+mathDocuments(files,y)+'</div>';
  const links=Object.keys(labels).filter(k=>files[k]).map(k=>
   '<a class="download '+(questionKeys.has(k)?'qp':'')+'" href="'+files[k]+'" target="_blank" rel="noopener noreferrer">'+(eventId==='CCC'&&['A','B','C'].includes(k)?(k==='C'?'CCO ':'CCC '):'')+labels[k]+'</a>'
  );
  return '<div class="row"><strong class="num">'+y+'</strong><div class="documents">'+links.join('')+'</div></div>';
 }).join('')+(data.resources&&!year.value?'<div class="row"><strong class="num">'+dual('Practice','备考')+'</strong><div class="documents">'+
  Object.entries(data.resources).map(([k,url])=>'<a class="download '+(questionKeys.has(k)?'qp':'')+'" href="'+url+'" target="_blank" rel="noopener noreferrer">'+labels[k]+'</a>').join('')+
  '</div></div>':'')+'</section>';
 saveFilters(year.value?{event:eventId,year:year.value}:{event:eventId});
}
function select(id,y){
 subject=contestCatalog.find(s=>s.events.some(e=>e[0]===id))||
  contestCatalog.find(s=>s.key===params.get('subject'))||contestCatalog[0];
 const [key,,title,zh]=subject.events.find(e=>e[0]===id)||subject.events[0];
 eventId=key;
 byId('calLink').href='?view=calendar&event='+key+'&region=all';
 byId('g5Link').href='?view=g5'+(subject.key==='psychology'?'&major=psychology':'');
 byId('marksLink').href='?view=marks&event='+key;
 const data=archives[eventId];
 showArchive(subject,'competitions');
 byId('events').innerHTML=subject.events.map(([k,name])=>'<button data-event="'+k+'" aria-pressed="'+(k===key)+'">'+name+(k==='Bowl'?' <span>物理碗</span>':'')+'</button>').join('');
 byId('title').innerHTML=title+' <span>'+zh+'</span>';
 byId('source').href=data.source;
 byId('source').innerHTML=data.licensed?'LIVE by Po-Shen Loh <span>授权题库</span>':'Official archive <span>主办方</span>';
 const sample=key==='NEC';
 byId('groupLabel').innerHTML=sample?'Division <span>组别</span>':'Year <span>年份</span>';
 year.replaceChildren(new Option(dual('All','全部')+' ('+Object.keys(data.years).length+')',''));
 const options=Object.keys(data.years);
 if(!sample)options.reverse();
 for(const n of options)year.add(new Option(n,n));
 if(Object.hasOwn(data.years,y))year.value=y;
 render();
}
subjectPicker.onchange=()=>{location.href=contestUrl(contestCatalog.find(s=>s.key===subjectPicker.value))};
year.onchange=render;
byId('events').onclick=e=>{
 const button=e.target.closest('button');
 if(button){select(button.dataset.event);byId('events').querySelector('[aria-pressed="true"]').focus({preventScroll:true})}
};
if(params.get('view')==='papers'||(!params.has('view')&&(params.has('event')||params.has('year')))){
 byId('archive').hidden=false;
 byId('papersLink').setAttribute('aria-current','page');
 select(params.get('event'),params.get('year'));
 archiveReady();
}
