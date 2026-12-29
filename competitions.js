'use strict';
const archives={...competitions,...contestArchives};
const labels={
 QP:'Paper <span>试卷</span>',QP1:'Section 1',QP2:'Section 2',MS:'Solutions <span>答案</span>',MS1:'Solutions 1 <span>答案</span>',MS2:'Solutions 2 <span>答案</span>',
 Sample:'Sample <span>样题</span>',Notes:'Notes <span>补充说明</span>',Info:'Notes <span>辅助材料</span>',Book:'Answer sheet <span>答题册</span>',ER:'Report <span>考官报告</span>',
 A:'Part A',MA:'A <span>答案</span> · Key',B:'Part B',MB:'B <span>评分</span> · Rubric',C:'Part C',MC:'C <span>答案</span> · Key',D:'Part D',
 MCQ:'MCQ <span>选择题</span>',MQ:'MCQ key <span>答案</span>',Combined:'MCQ + key <span>选择题含解答</span>',
 OQ:'OQ <span>开放题</span>',MO:'OQ key <span>答案</span>',Fin:'Finance <span>金融</span>',MF:'Finance key <span>答案</span>',Case:'Case <span>商业案例</span>',
 Micro:'Micro <span>微观</span>',Macro:'Macro <span>宏观</span>',World:'Global <span>国际与时事</span>'
};
const questionKeys=new Set(['QP','QP1','QP2','A','B','C','D','MCQ','OQ','Combined','Fin','Case','Micro','Macro','World']);
const year=byId('year');
let eventId,subject;
function render(){
 const data=archives[eventId];
 const years=year.value?[year.value]:[...year.options].slice(1).map(o=>o.value);
 byId('results').innerHTML='<section class="contest">'+years.map(y=>{
  const files=data.years[y];
  const links=Object.keys(labels).filter(k=>files[k]).map(k=>
   '<a class="download '+(questionKeys.has(k)?'qp':'')+'" href="'+files[k]+'" target="_blank" rel="noopener noreferrer">'+(eventId==='CCC'&&['A','B','C'].includes(k)?(k==='C'?'CCO ':'CCC '):'')+labels[k]+'</a>'
  );
  return '<div class="row"><strong class="num">'+y+'</strong><div class="documents">'+links.join('')+'</div></div>';
 }).join('')+'</section>';
 saveFilters(year.value?{event:eventId,year:year.value}:{event:eventId});
}
function select(id,y){
 subject=paperCatalog.find(s=>s.events.some(e=>e[0]===id))||paperCatalog[0];
 const [key,,title,zh]=subject.events.find(e=>e[0]===id)||subject.events[0];
 eventId=key;
 byId('calLink').href='?view=calendar&event='+key+'&region=all';
 byId('marksLink').href='?view=marks&event='+key;
 const data=archives[eventId];
 showArchive(subject,'competitions');
 byId('events').innerHTML=subject.events.map(([k,name])=>'<button data-event="'+k+'" aria-pressed="'+(k===key)+'">'+name+(k==='Bowl'?' <span>物理碗</span>':'')+'</button>').join('');
 byId('title').innerHTML=title+' <span>'+zh+'</span>';
 byId('source').href=data.source;
 const sample=key==='NEC';
 byId('groupLabel').innerHTML=sample?'Division <span>组别</span>':'Year <span>年份</span>';
 year.replaceChildren(new Option(dual('All','全部')+' ('+Object.keys(data.years).length+')',''));
 const options=Object.keys(data.years);
 if(!sample)options.reverse();
 for(const n of options)year.add(new Option(n,n));
 if(Object.hasOwn(data.years,y))year.value=y;
 render();
}
subjectPicker.onchange=()=>{location.href=contestUrl(paperCatalog.find(s=>s.key===subjectPicker.value))};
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
