'use strict';
try{
 const pref=k=>localStorage.getItem('caie.9702.22.'+k);
 document.documentElement.classList.toggle('dark',pref('theme')==='dark');
 document.documentElement.classList.toggle('en',pref('zh')==='0');
}catch{}
const names={R0:'BPhO · Round 0',R1:'BPhO · Round 1',R2:'BPhO · Round 2',IPC:'Intermediate Physics Challenge',SPC:'Senior Physics Challenge',Bowl:'PhysicsBowl · AAPT'};
const notes={
 R1:'By exam date. <span>按考试年份排列，部分早期文件名使用下一年份。</span>',
 R2:'2009 unavailable. <span>官方目录缺少 2009 年试卷。</span>',
 IPC:'No paper in 2021. <span>2021 年未出卷。</span>',
 SPC:'No paper in 2021. <span>2021 年未出卷。</span>',
 Bowl:'2020 cancelled. <span>2020 年赛事取消。</span>'
};
const labels={QP:'Paper <span>试卷</span>',QP1:'Section 1',QP2:'Section 2',MS:'Solutions <span>答案</span>',MS1:'Solutions 1 <span>答案</span>',MS2:'Solutions 2 <span>答案</span>',Notes:'Notes <span>补充说明</span>',Sample:'Sample <span>样题</span>'};
const get=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const year=get('year');
let eventId;
function render(){
 const data=competitions[eventId];
 const years=year.value?[year.value]:Object.keys(data.years).reverse();
 get('results').innerHTML='<section class="contest">'+years.map(y=>{
  const files=data.years[y];
  const links=Object.keys(labels).filter(k=>files[k]).map(k=>
   '<a class="download '+(k.startsWith('QP')?'qp':'')+'" href="'+files[k]+'" target="_blank" rel="noopener noreferrer">'+labels[k]+' ↗</a>'
  );
  if(!files.MS&&!files.MS1)links.push('<small>No key <span>未提供答案</span></small>');
  return '<div class="row"><strong class="num">'+y+'</strong><div class="documents">'+links.join('')+'</div></div>';
 }).join('')+'</section>';
 if(location.protocol!=='file:')history.replaceState(null,'','?event='+eventId+(year.value?'&year='+year.value:''));
}
function select(id,y){
 eventId=Object.hasOwn(competitions,id)?id:'R1';
 const data=competitions[eventId];
 for(const btn of document.querySelectorAll('[data-event]'))btn.setAttribute('aria-pressed',btn.dataset.event===eventId);
 get('title').textContent=names[eventId];
 get('source').href=data.source;
 get('note').innerHTML='Official PDFs <span>点击打开主办方 PDF，可在阅读器中下载。</span> '+(notes[eventId]||'');
 year.replaceChildren(new Option('All · 全部 ('+Object.keys(data.years).length+')',''));
 for(const n of Object.keys(data.years).reverse())year.add(new Option(n,n));
 if(Object.hasOwn(data.years,y))year.value=y;
 render();
}
year.onchange=render;
for(const btn of document.querySelectorAll('[data-event]'))btn.onclick=()=>select(btn.dataset.event);
select(params.get('event'),params.get('year'));
