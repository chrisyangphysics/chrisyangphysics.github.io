'use strict';
(()=>{
 const root=document.documentElement;
 const $=byId;
 const tr=(en,zh)=>english?en:zh;
 const lang=pair=>pair[english?0:1];
 root.lang=english?'en':'zh-CN';
 $('lang').textContent=english?'中文':'中 / EN';
 function pref(key,value){
  try{localStorage.setItem('caie.9702.22.'+key,value);return true}catch{return false}
 }
 $('theme').setAttribute('aria-pressed',root.classList.contains('dark'));
 $('theme').onclick=()=>{
  const dark=root.classList.toggle('dark');
  $('theme').setAttribute('aria-pressed',dark);
  pref('theme',dark?'dark':'light');
 };
 $('lang').setAttribute('aria-pressed',!english);
 $('lang').onclick=()=>{if(pref('zh',english?'1':'0'))location.reload()};
 if(!$('archive').hidden)return;
 if(params.get('view')==='g5'){
  $('g5Link').setAttribute('aria-current','page');
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='g5.css?v=1';
  document.head.append(css);
  // Keep the additional archive off the critical path of the competition calendar.
  for(const file of ['g5-data','g5-archive','g5-calendar','g5']){
   const script=document.createElement('script');
   script.async=false;script.src=file+'.js?v=2';
   document.head.append(script);
  }
  return;
 }
 const {checked,regions,partial}=competitionGuide;
 const {agenda,local,shift,milestones,monthsFor,periodMatch}=competitionTime;
 const {legends,resolve}=competitionMarks;
 const grades=resolve(archives);
 const events=contestCatalog.flatMap(s=>s.events.map(([id,name,en,zh])=>({id,name:id==='NEC'?'NEC':name,en,zh,subject:s})));
 const event=id=>events.find(e=>e.id===id);
 const short=id=>id==='Bowl'&&!english?'PhysicsBowl 物理碗':event(id).name;
 const full=id=>english?event(id).en:event(id).zh;
 const picker=$('contestPicker'),region=$('region'),content=$('content');
 const marks=params.get('view')==='marks';
 const mode=marks?'marks':'calendar';
 const tab=marks?'marksLink':'calLink';
 $(tab).setAttribute('aria-current','page');
 $('hub').hidden=false;
 document.title=dual(marks?'Competition cut-offs':'Competition calendar',marks?'历年分数线':'竞赛日历')+' · Chris’s Utopia';
 const zones=[['all','All regions','全部赛区'],...Object.entries(regions).map(([k,[en,zh]])=>[k,en,zh])];
 region.hidden=marks;
 for(const [key,en,zh] of zones)region.add(new Option(tr(en,zh),key));
 const state={};
 const paperLink=(id,y)=>contestUrl(event(id).subject,id)+(y?'&year='+y:'');
 const page=(view,id,group)=>'?view='+view+(id?'&event='+id:'')+(group?'&group='+group:'');
 const external=(url,label,title='')=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer"'+(title?' title="'+title+'" aria-label="'+label+' · '+title+'"':'')+'>'+label+'</a>';
 const byMonth=(date,fmt={month:'short',day:'numeric'})=>new Date(date+'T12:00:00Z').toLocaleDateString(english?'en-GB':'zh-CN',{...fmt,timeZone:'UTC'});
 const dateText=d=>byMonth(d,{year:'numeric',month:'short',day:'numeric'});
 const monthText=m=>byMonth(m+'-01',{year:'numeric',month:'long'});
 const monthOf=d=>d.slice(0,7);
 const register={open:tr('Registration opens','报名开始'),close:tr('Registration deadline','报名截止'),exam:tr('Exam','考试')};
 const datesFor=r=>r.qualification?{...register,close:tr('Qualification deadline','资格截止')}:register;
 const gradeLink=(id,group)=>'<a href="'+page('marks',id,group)+'">'+tr('Cut-offs','分数线')+'</a>';
 const paperAction=id=>'<a href="'+paperLink(id)+'">'+(id==='NEC'?tr('Samples','样题'):tr('Papers','真题'))+'</a>';
 function restore(){
  const q=new URLSearchParams(location.search);
  state.id=event(q.get('event'))?.id||'';
  state.subject=contestCatalog.find(s=>s.key===q.get('subject'))?.key||'';
  if(state.id&&state.subject&&event(state.id).subject.key!==state.subject)state.subject='';
  state.group=q.get('group')||'';
  state.award=q.get('award')||'';
  state.year=q.get('year')||'';
  state.period=q.get('period')||'upcoming';
  state.region=zones.some(z=>z[0]===q.get('region'))?q.get('region'):(state.id||state.subject?'all':'cn');
  state.month=q.get('month')||'';
  render();
 }
 function update(props,replace=false){
  Object.assign(state,props);
  render();
  if(location.protocol==='file:')return;
  const q=new URLSearchParams({view:mode});
  for(const key of marks?['subject','id','group','award','year']:['subject','id','region','period','month']){
   if(state[key]&&state[key]!=='upcoming')q.set(key==='id'?'event':key,state[key]);
  }
  history[replace?'replaceState':'pushState'](null,'','?'+q);
 }
 function render(){
  const focus=document.activeElement;
  const key=focus?.dataset?.focus;
  const choices=events.filter(e=>!state.subject||e.subject.key===state.subject);
  if(!choices.some(e=>e.id===state.id))state.id=marks?(choices.find(e=>grades.some(g=>g.id===e.id))||choices[0]).id:'';
  picker.replaceChildren();
  if(!marks)picker.add(new Option(tr('All competitions','全部竞赛'),''));
  for(const {id} of choices)picker.add(new Option(short(id),id));
  picker.value=state.id;
  region.value=state.region;
  $('disciplines').innerHTML=[{key:'',en:'All',zh:'全部'},...contestCatalog].map(s=>
   '<button data-focus="sub-'+s.key+'" data-subject="'+s.key+'" aria-pressed="'+(state.subject===s.key)+'">'+tr(s.key==='mathematics'?'Maths':s.en,s.zh)+'</button>').join('');
  const subjectQuery=state.subject?'&subject='+state.subject:'';
  let selected=state.id;
  if(marks){
   $('calLink').href=page('calendar',selected)+'&region=all'+subjectQuery;
   renderMarks();
  }else{
   const visible=renderCalendar();
   // With no explicit competition, follow the scoped agenda instead of the first subject in the catalogue.
   if(!selected&&(state.subject||!['cn','all'].includes(state.region)||!['upcoming','past'].includes(state.period))){
    selected=visible?.id||'';
   }
   $('marksLink').href=page('marks',selected,selected===visible?.id?visible.group:'')+subjectQuery;
  }
  const first=selected||choices[0].id;
  $('papersLink').href=paperLink(first);
  $('g5Link').href='?view=g5'+(event(first).subject.key==='psychology'?'&major=psychology':'');
  if(key)document.querySelector('[data-focus="'+key+'"]')?.focus({preventScroll:true});
 }
 $('disciplines').onclick=e=>{
  const item=e.target.closest('button');
  if(item)update({subject:item.dataset.subject,id:'',group:'',period:'upcoming',month:'',award:'',year:''});
 };
 picker.onchange=()=>update({id:picker.value,period:'upcoming',month:'',group:'',award:'',year:''});
 region.onchange=()=>update({region:region.value,period:'upcoming',month:''});
 window.addEventListener('popstate',restore);
 function match(row){
  return (!state.subject||event(row.id).subject.key===state.subject)&&(!state.id||state.id===row.id)&&(state.region==='all'||state.region===row.region);
 }
 function countdown(r){
  if(r.ended)return tr('Ended','已结束');
  if(r.active&&r.start===r.end&&!r.time)return tr('Today','今天考试');
  if(r.active&&r.time&&!r.time.includes('–'))return tr('Started','已开考');
  if(r.active)return tr('In progress','进行中');
  if(!r.days)return {exam:tr('Today','今天考试'),close:tr('Due today','今天截止'),open:tr('Opens today','今天开放')}[r.kind];
  const label={close:r.qualification?tr('to qualify','距资格截止'):tr('to register','距报名截止'),open:tr('until registration','距报名开始'),exam:tr('to exam','距考试')}[r.kind];
  const days='<strong>'+r.days+'</strong> '+tr(r.days===1?'day':'days','天');
  return english?days+' '+label:label+' '+days;
 }
 function agendaItem(r){
  const {id,start,end}=r,s=event(id).subject;
  const units=item=>'<small>'+item+'</small>';
  const close=r.close?(r.open?dateText(r.open)+' – ':'')+dateText(r.close)+(r.cutTime?' '+r.cutTime:''):
   r.open?dateText(r.open)+' '+tr('onwards','起'):r.rule?lang(r.rule):r.qualify?tr('By invitation','受邀参加'):tr('See host','见主办方');
  const period=start===end?dateText(start):dateText(start)+' – '+(start.slice(0,4)===end.slice(0,4)?byMonth(end):dateText(end));
  const session=r.label?' · '+lang(r.label):'';
  const registration=r.qualification?tr('Registration / Qualification deadline','报名开始 / 资格截止'):r.close&&!r.open?tr('Register by','报名截止'):tr('Registration','报名');
  return '<article class="meeting '+s.key+'">'+
   '<div class="topline"><div class="discipline">'+tr(s.en,s.zh)+' · '+lang(regions[r.region])+session+'</div>'+
   '<div class="count '+(r.ended?'ended':r.kind)+'">'+countdown(r)+'</div></div>'+
   '<h3>'+short(id)+'</h3>'+
   '<dl><div><dt>'+registration+'</dt><dd>'+close+(r.closed&&!r.ended?units(tr('Closed','已截止')):'')+
    (r.close&&r.qualify?units(tr('Invited','仅限晋级')):r.close&&r.rule?units(lang(r.rule)):'')+'</dd></div>'+
   '<div><dt>'+tr('Exam','考试')+'</dt><dd>'+period+(r.time?' <b>'+r.time+'</b>':'')+
    (['open','close'].includes(r.kind)?'<small class="exam-days">'+tr('in '+r.examDays+(r.examDays===1?' day':' days'),r.examDays+' 天后')+'</small>':'')+'</dd></div></dl>'+
   '<div class="tools">'+external(r.source,r.secondary?tr('Source','来源'):tr('Host','主办方'))+paperAction(id)+
   (grades.some(g=>g.id===id)&&!(r.label&&r.label[0]==='Practical final')&&!(['R0','CCC','NEC'].includes(id)&&r.region!=='cn')?gradeLink(id,r.group):'')+
   (r.ended?'':'<button data-ics="'+r.index+'">'+tr('Add to calendar','加入日历')+'</button>')+'</div></article>';
 }
 function monthView(rows,months){
  const m=state.month;
  const today=local(new Date(),regions[state.region]?.[2]||'Asia/Shanghai').date;
  const first=m+'-01',pad=(new Date(first+'T00:00:00Z').getUTCDay()+6)%7;
  let calendar=tr(['M','T','W','T','F','S','S'],[...'一二三四五六日']).map(s=>'<small>'+s+'</small>').join('')+'<i></i>'.repeat(pad);
  for(let date=first;monthOf(date)===m;date=shift(date,1)){
   const day=Number(date.slice(-2));
   const hits=rows.flatMap(r=>milestones(r).filter(([d])=>d===date).map(([,kind])=>({name:short(r.id),kind,label:datesFor(r)[kind]})));
   const tag=hits.map(h=>h.name+' '+(h.label||tr('Last day','考试结束'))).join(' · ');
   const dots=[...new Set(hits.map(h=>['open','close'].includes(h.kind)?'reg':'sit'))];
   const num='<b'+(date===today?' aria-current="date"':'')+'>'+day+'</b>';
   calendar+=hits.length?'<button data-focus="day-'+date+'" data-period="'+date+'" aria-pressed="'+(date===state.period)+'" aria-label="'+dateText(date)+' '+tag+'" title="'+tag+'">'+num+'<i>'+dots.map(d=>'<em class="'+d+'"></em>').join('')+'</i></button>':num;
  }
  return '<aside><div class="month"><select id="month" data-focus="month" aria-label="'+tr('Calendar month','日历月份')+'">'+months.map(s=>'<option value="'+s+'"'+(s===m?' selected':'')+'>'+monthText(s)+'</option>').join('')+'</select>'+
   '<div class="grid">'+calendar+'</div><div class="keys"><em class="reg"></em>'+tr('Registration','报名')+'<em class="sit"></em>'+tr('Exam','考试')+'</div></div></aside>';
 }
 function renderCalendar(){
  const rows=agenda(competitionGuide).filter(match);
  const pending=partial.filter(match);
  const list=monthsFor(rows,pending);
  state.period=competitionTime.validPeriod(state.period,list);
  if(!['past','upcoming'].includes(state.period))state.month=monthOf(state.period);
  if(!list.includes(state.month))state.month=rows.length&&!rows[0].ended?monthOf(rows[0].next):pending[0]?.month||monthOf(rows[0]?.next||checked);
  const filtered=rows.filter(r=>periodMatch(r,state.period));
  if(!['past','upcoming'].includes(state.period))filtered.sort((a,b)=>a.start.localeCompare(b.start));
  const incomplete=pending.filter(r=>state.period==='upcoming'?r.month>=local(new Date(),regions[r.region][2]).date.slice(0,7):state.period===r.month);
  const times=[['upcoming',tr('Upcoming','近期赛程')],['past',tr('Past','已结束')]];
  if(list.length)times.splice(1,0,[state.month,monthText(state.month)]);
  const day=state.period.length===10;
  const tools='<div class="period">'+times.map(([k,v])=>'<button data-period="'+k+'" data-focus="period-'+k+'" aria-pressed="'+(state.period===k)+'">'+v+'</button>').join('')+'</div>';
  const pendingList=incomplete.map(r=>'<article class="pending"><b>'+short(r.id)+' · '+lang(r.label)+'</b> '+monthText(r.month)+' · '+tr('Day TBA','日期待定')+' '+external(r.source,tr('Host','主办方'))+'</article>').join('');
  const emptyAction=state.period==='upcoming'&&rows.some(r=>r.ended)?'<button data-period="past">'+tr('Past events','查看往期赛程')+'</button>':'<button data-reset>'+tr('Show all','查看全部赛程')+'</button>';
  const empty='<div class="empty">'+tr('No matching dates','暂无匹配的赛程')+emptyAction+'</div>';
  content.innerHTML='<div class="planner'+(list.length?'':' single')+'">'+(list.length?monthView(rows,list):'')+
   '<div class="agenda">'+tools+(day?'<h2>'+dateText(state.period)+'</h2>':'')+
   '<div role="status" class="sr">'+(filtered.length+incomplete.length)+tr(' entries',' 场')+'</div>'+
   (filtered.length||incomplete.length?filtered.map(agendaItem).join('')+pendingList:empty)+'</div></div>';
  return filtered[0]||incomplete[0]||rows[0]||pending[0];
 }
 function chart(group,visible,year){
  const {rows,columns,percent}=group;
  if(rows.length<2)return '';
  const start=rows[0].year,last=rows[rows.length-1].year;
  const max=Math.max(...rows.flatMap(r=>r.values).filter(v=>v!=null));
  const step=Math.max(1,Math.ceil(max/4/(max>120?10:max>=40?5:2)))*(max>120?10:max>=40?5:2);
  const top=step*4;
  const width=Math.max(260,Math.min(994,$('hub').clientWidth-42)),h=width<520?192:238;
  const left=percent?46:38,right=width-20;
  const x=y=>left+(right-left)*(y-start)/(last-start),y=v=>h+12-v/top*h;
  const tickCount=Math.ceil((last-start)*50/(right-left));
  const items=[];
  for(let i=0;i<=4;i++){
   const t=y(step*i);
   items.push('<path class="rule" d="M'+left+' '+t+'H'+right+'"/><text text-anchor="end" x="'+(left-8)+'" y="'+(t+4)+'">'+step*i+(percent?'%':'')+'</text>');
  }
  for(let j=start;j<=last;j++){
   if(j===start||j===last||((j-start)%tickCount===0&&x(last)-x(j)>42))items.push('<text x="'+x(j)+'" y="'+(h+36)+'" text-anchor="middle">'+j+'</text>');
  }
  items.push('<path class="cursor" d="M'+x(year)+' 12V'+(h+12)+'"/>');
  columns.forEach((k,i)=>{
   if(visible&&visible!==k)return;
   let path='',dots='',prev=null;
   for(const r of rows){
    const v=r.values[i];
    if(v==null)continue;
    const a=x(r.year),b=y(v);
    path+=(!group.separateScales&&prev===r.year-1?'L':'M')+a+' '+b;
    prev=r.year;
    dots+='<circle cx="'+a+'" cy="'+b+'" r="4"><title>'+r.year+' · '+lang(legends[k])+' '+v+(percent?'%':'')+'</title></circle>';
   }
   items.push('<g class="series s'+i+'"><path d="'+path+'"/>'+dots+'</g>');
  });
  for(const {year} of rows){
   const range=Math.min(52,(right-left)/(last-start));
   items.push('<rect data-choose="'+year+'" x="'+(x(year)-range/2)+'" width="'+range+'" height="'+(h+44)+'" fill="transparent"/>');
  }
  return '<div class="plot"><svg width="100%" height="'+(h+44)+'" viewBox="0 0 '+width+' '+(h+44)+'" role="img" aria-label="'+short(group.id)+' '+lang(group.title)+' · '+tr('Yearly cut-offs, values listed below','历年变化，数值见下表')+'">'+items.join('')+'</svg></div>';
 }
 function renderMarks(){
  const id=state.id;
  const options=grades.filter(g=>g.id===id);
  const caption='<div class="caption"><div><h2>'+event(id).name+'</h2><small>'+full(id)+'</small></div>'+paperAction(id)+'</div>';
  if(!options.length){
   content.innerHTML=caption+'<div class="empty">'+tr('No verified cut-offs yet','暂无已核实的分数线')+external(archives[id].source,tr('Host','主办方'))+'</div>';
   return;
  }
  const group=options.find(g=>g.key===state.group)||options[0];
  const {columns,percent,rows}=group;
  state.group=group.key;
  if(!columns.includes(state.award))state.award='';
  const selected=state.award;
  const show=v=>v==null?'—':v+(percent?'%':'');
  const tabs=options.length===1?'<b class="category">'+lang(group.title)+'</b>':'<div class="switch">'+options.map(g=>'<button data-focus="group-'+g.key+'" data-group="'+g.key+'" aria-pressed="'+(g===group)+'">'+lang(g.title)+'</button>').join('')+'</div>';
  const reversed=rows.slice().reverse(),latest=reversed.find(r=>String(r.year)===state.year)||reversed[0];
  const previous=group.separateScales?null:rows.find(r=>r.year===latest.year-1);
  state.year=String(latest.year);
  const summary=columns.map((k,i)=>{
   const v=latest.values[i],prior=previous?.values[i];
   const change=v==null||prior==null?null:Number((v-prior).toFixed(3));
   return '<button class="stat s'+i+'" data-focus="award-'+k+'" data-award="'+k+'" aria-pressed="'+(selected===k)+'"><small>'+lang(legends[k])+'</small>'+
    '<strong>'+show(v)+'</strong>'+(change==null?'':'<small class="delta">'+(change>0?'+':'')+change+(percent?tr(' pp',' 个百分点'):'')+'</small>')+'</button>';
  }).join('');
  const yearLabel=y=>group.fall2021&&y===2021?tr('2021 Fall','2021 秋'):y;
  const table=reversed.map(r=>{
   const label=r.ref.secondary?tr('Secondary','第三方'):r.ref.name;
   return '<tr'+(latest===r?' class="chosen"':'')+'><th scope="row">'+yearLabel(r.year)+'</th>'+r.values.map((v,i)=>'<td class="s'+i+(selected===columns[i]?' selected':'')+'">'+show(v)+'</td>').join('')+
    '<td class="meta">'+external(r.href,label,r.ref.secondary?r.ref.name:'')+(r.hasPaper?'<a href="'+paperLink(id,r.year)+'">'+tr('Paper','真题')+'</a>':'')+'</td></tr>';
  }).join('');
  const details=previous?tr('vs '+yearLabel(previous.year),'较 '+yearLabel(previous.year)+(group.fall2021&&previous.year===2021?'':' 年')):'';
  const yearSelect=rows.length===1?latest.year:'<select id="markYear" data-focus="year" aria-label="'+tr('Year','年份')+'">'+reversed.map(r=>'<option value="'+r.year+'"'+(r===latest?' selected':'')+'>'+yearLabel(r.year)+'</option>').join('')+'</select>';
  const unit=id==='AIME'?tr('US index','美国晋级指数'):percent?tr('Score (%)','得分率'):tr('Points','分数');
  content.innerHTML=caption+tabs+'<section class="trend"><div class="plotHead">'+yearSelect+'<b>'+unit+'</b>'+
   (rows.length<2?'':'<small>'+details+'</small><button data-focus="all-series" data-award="" aria-pressed="'+!selected+'">'+tr('All','全部')+'</button>')+'</div>'+
   '<div class="stats">'+summary+'</div>'+chart(group,selected,latest.year)+'</section>'+
   '<div class="tableBox" style="--count:'+columns.length+'"><table aria-label="'+short(id)+' · '+lang(group.title)+'"><thead><tr><th scope="col">'+tr('Year','年份')+'</th>'+columns.map((k,i)=>'<th class="s'+i+'" scope="col">'+lang(legends[k])+'</th>').join('')+
   '<th scope="col">'+tr('Links','来源')+'</th></tr></thead><tbody>'+table+'</tbody></table></div>';
 }
 content.onchange=e=>{
  if(e.target.id==='month')update({month:e.target.value,period:e.target.value});
  if(e.target.id==='markYear')update({year:e.target.value},true);
 };
 content.onclick=e=>{
  if(e.target.dataset.choose)return update({year:e.target.dataset.choose},true);
  const button=e.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if(d.period)update({period:d.period});
  if(d.reset!=null)update({region:'all',period:'upcoming',id:state.region==='all'?'':state.id,month:''});
  if(d.group)update({group:d.group,award:'',year:''});
  if(d.award!=null)update({award:state.award===d.award?'':d.award},true);
  if(d.ics!=null){
   const row=agenda(competitionGuide).find(r=>r.index===Number(d.ics));
   const title=[short(row.id),row.label&&lang(row.label),lang(regions[row.region])].filter(Boolean).join(' · ');
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([competitionTime.calendar(row,title,datesFor(row))],{type:'text/calendar;charset=utf-8'}));
   a.download=[row.id,row.region,row.channel,row.start].filter(Boolean).join('-')+'.ics';
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
 };
 document.querySelector('footer').textContent=tr('Updated ','更新于 ')+checked+(marks?'':tr(' · Venue local time',' · 赛区当地时间'));
 archiveReady();
 restore();
 let width=$('hub').clientWidth;
 window.addEventListener('resize',()=>{
  if(marks&&width!==$('hub').clientWidth){width=$('hub').clientWidth;render()}
 });
 if(!marks){
  const refresh=()=>{if(!document.hidden)render()};
  document.addEventListener('visibilitychange',refresh);
  setInterval(refresh,60000);
 }
})();
