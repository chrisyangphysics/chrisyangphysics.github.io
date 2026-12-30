'use strict';
(()=>{
 const root=document.documentElement;
 try{
  root.classList.toggle('dark',localStorage.getItem('caie.9702.22.theme')==='dark');
  root.classList.toggle('en',localStorage.getItem('caie.9702.22.zh')==='0');
 }catch{}
 const english=root.classList.contains('en');
 if(english)root.lang='en';
 const $=id=>document.getElementById(id),picker=$('subject');
 const params=new URLSearchParams(location.search);
 const initial=ibCatalog.find(c=>c.key===params.get('subject'))||ibCatalog[0];
 const level=params.get('level')==='hl'?'hl':'sl';
 for(const item of ibCatalog){
  const name=item.i?item.en:item.en.replace('Mathematics','Maths');
  picker.add(new Option(name+(english?'':' · '+(item.i?item.zh:'数学')),item.key));
 }
 const dateLabel=(date,session=false)=>{
  const format={timeZone:'UTC',month:session?'long':'short',...(session?{year:'numeric'}:{day:'numeric'})};
  return new Date((session?date+'-01':date)+'T00:00:00Z').toLocaleDateString('en-GB',format);
 };
 const link=(url,en,zh,context,primary=false)=>'<a class="download'+(primary?' qp':'')+
  '" href="'+url+'" target="_blank" rel="noopener noreferrer" aria-label="'+context+' · '+en+
  (english?'':' '+zh)+'">'+en+' <span>'+zh+'</span></a>';
 function render(course){
  const title='IB '+course.en+' '+level.toUpperCase();
  document.title=title+(english?' past papers':' · 历年真题')+' | Chris’s Utopia';
  $('back').href='index.html#'+(course.i?course.key:'mathematics')+'-'+level+'-files';
  picker.value=course.key;
  for(const stage of ['sl','hl']){
   $(stage).href=ibUrl(course,stage);
   if(stage===level)$(stage).setAttribute('aria-current','page');
  }
  const rows=ibPapersFor(course,level),sessions=[...new Set(rows.map(p=>p.session))].sort().reverse();
  $('results').innerHTML=sessions.map(session=>{
   const label=dateLabel(session,true);
   return '<section><div class="heading"><h2>'+label+'</h2><strong>'+course.en+' · '+level.toUpperCase()+'</strong></div>'+
    rows.filter(row=>row.session===session).map(row=>{
     const name='Paper '+row.number,context=title+' · '+label+' · '+name;
     return '<div class="row"><div class="ib-paper"><strong class="num">'+name+'</strong><small>'+
      (row.level==='both'?'SL / HL · ':'')+dateLabel(row.date)+' · '+row.code+'</small></div><div class="actions">'+
      link(row.question,'Paper','试卷',context,true)+(row.mark?link(row.mark,'Markscheme','评分标准',context):'')+'</div></div>';
    }).join('')+'</section>';
  }).join('')+(course.specimen?'<section class="ib-sample"><h2>Specimen <span>样卷</span></h2>'+
    link(course.specimen,'SL / HL · PDF','合集',course.en+' · Specimen')+'</section>':'');
 }
 picker.onchange=()=>{
  const course=ibCatalog.find(c=>c.key===picker.value);
  if(location.protocol!=='file:')history.replaceState(null,'',ibUrl(course,level));
  render(course);
 };
 render(initial);
})();
