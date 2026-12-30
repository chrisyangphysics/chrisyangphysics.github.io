'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const root=document.documentElement;
 let en=root.classList.contains('en');
 const t=(cn,english)=>en?english:cn;
 if(typeof examSchedule==='undefined'||typeof ExamPlan==='undefined'||typeof ExamExport==='undefined'){
  $('loading').textContent=t('考试数据加载失败，请刷新页面。','Unable to load the timetable. Please refresh.');
  return;
 }
 const C=ExamPlan,X=ExamExport,D=examSchedule,index=C.catalogue(D),all=[...index.values()];
 const tr=k=>C.tr(k,en);
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const join=a=>C.unique(a.filter(Boolean)).join(' · ');
 const link=(url,label)=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(label)+'</a>';
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const glyph={
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  filter:'M4 7h7m4 0h5M4 17h3m4 0h9M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  calendar:'M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm2-2v5m10-5v5M3 10h18M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1',
  png:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 5-6 4 5M10 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  pdf:'M6 2h8l5 5v15H5V2Zm8 0v6h5M8 12h8m-8 4h8',
  memo:'M9 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-3M9 3h6v4H9ZM8 12h8m-8 4h6',
  print:'M6 8V3h12v5M6 18H2v-8q0-2 2-2h16q2 0 2 2v8h-4M6 14h12v7H6Zm11-3h1'
 };
 const boardPages={CAIE:'cie',Edexcel:'pear',OxfordAQA:'ox','AQA UK':'aqa',OCR:'ocr',WJEC:'wjec',AP:'ap',IB:'ib',QCAA:'qcaa'};
 const pending=['IB','QCAA'];
 const fields=['series','region','course','subject','code'];
 const fieldName=f=>({
  series:t('考季','Series'),region:t('考区 / Zone','Region / Zone'),course:t('课程体系','Qualification'),
  subject:t('科目','Subject'),code:t('卷号','Paper code')
 })[f];
 const initFilters=()=>({board:['CAIE'],series:['Jun'],region:['Zone 5'],course:[],subject:[],code:[]});
 let filters=initFilters(),limit=36,byDate=true,found=[],view='browse',display='list',month='',day='';
 let entries=[],selected=new Map(),exporting=false,storageOK=true,toastTimer,activeSignature='';
 const read=key=>{try{return localStorage.getItem(key)}catch{storageOK=false;return null}};
 const write=(key,v)=>{try{localStorage.setItem(key,v)}catch{storageOK=false}};
 const initial=C.fromSaved(D,index,read(C.storageKey));
 let missing=initial.missing;
 const ids=new Set(initial.ids);
 let prefs=C.preferences(D,initial);
 const dialog=$('picker');
 function notify(message){
  $('toast').hidden=false;
  $('toast').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').hidden=true,3200);
 }
 function save(){
  write(C.storageKey,C.serialize([...ids,...missing],prefs));
  // The homepage only needs a small snapshot, never the full timetable or identity data.
  const events=entries.map(({at,until,offset,start,end,code,subject})=>({at,until,offset,start,end,code,subject}));
  write(C.summaryKey,JSON.stringify({revision:D.revision,events}));
 }
 function status(){
  $('saved').textContent=storageOK?t('仅保存在这台设备上','Saved on this device only'):t('设备存储不可用，请及时导出','Storage unavailable. Export before leaving.');
  const notices=[];
  if(missing.length)notices.push(t(missing.length+' 项原有选择已变更，请对照准考证重新选择。',missing.length+' previous selections have changed. Check your entry.'));
  if(!storageOK)notices.push($('saved').textContent);
  $('notice').hidden=!notices.length;
  $('notice').textContent=notices.join(' ');
 }
 function recalc(persist=true){
  entries=C.schedule(index,ids,D,prefs);
  selected=new Map(entries.map(p=>[p.id,p]));
  if(persist)save();
  status();
 }
 function syncBottom(){
  $('num').textContent=ids.size;
  $('bottom').hidden=view!=='browse'||!ids.size;
  const clash=C.unique(entries.filter(p=>p.alert==='clash').map(p=>p.start)).length;
  $('bottom').innerHTML='<span>'+t('已选 '+ids.size+' 项',ids.size+' selected')+
    (clash?'<small>'+t(clash+' 天可能冲突',clash+(clash===1?' possible clash':' possible clashes'))+'</small>':'')+
    '</span><button data-show="plan">'+t('查看日程','View schedule')+'</button>';
 }
 function checkSelection(id,checked){
  if(!index.has(id))return;
  if(checked)ids.add(id);else ids.delete(id);
  recalc();
  if(view==='plan'){
   if(!entries.some(p=>inMonth(p,month)))month='';
   renderPlan();
  }else{
   for(const el of $('papers').querySelectorAll('[data-pick]')){
    el.checked=ids.has(el.dataset.pick);
    el.closest('.exam-row').classList.toggle('picked',el.checked);
    el.closest('.exam-row').querySelector('.row-flags').innerHTML=flags(selected.get(el.dataset.pick)||index.get(el.dataset.pick));
   }
  }
  syncBottom();
 }
 function show(which,scroll=true){
  view=which;
  $('browseTab').setAttribute('aria-pressed',view==='browse');
  $('planTab').setAttribute('aria-pressed',view==='plan');
  $('pick').hidden=view!=='browse';
  $('plan').hidden=view!=='plan';
  if(view==='browse')renderBrowse();else renderPlan();
  syncBottom();
  if(scroll)window.scrollTo({top:0,behavior:'instant'});
 }
 function placeLabel(p){return p==='Other'?t('其他地区','Other'):tr(p)}
 function labels(){
  $('toast').hidden=true;
  root.lang=en?'en':'zh-CN';
  root.classList.toggle('en',en);
  $('lang').textContent=en?'中文':'中 / EN';
  $('sources').setAttribute('aria-label',t('官方考期','Sources'));
  $('location').innerHTML=icon(glyph.pin)+'<span>'+escape(placeLabel(prefs.place))+' · UTC'+prefs.offset+'</span>';
  $('location').title=t('考点与时区','Centre and time zone');
  $('sourceDate').textContent=t('考期核对 · ','Sources · ')+D.revision;
  $('multitext').textContent=t('多选','Multi-select');
  $('query').placeholder=t('搜索科目或卷号，例如 9702/42、WPH11','Search subjects or codes, e.g. 9702/42, WPH11');
  $('query').setAttribute('aria-label',t('搜索试卷','Search papers'));
  $('reset').textContent=t('重置','Reset');
  status();
 }

 function modal(title,body,actions='',finder=''){
  $('dialogTitle').textContent=title;
  $('dialogBody').innerHTML=body;
  $('finder').innerHTML=finder;
  $('actions').innerHTML=actions;
  $('dialogBody').onchange=null;
  if(!dialog.open)dialog.showModal();
  $('dialogBody').scrollTop=0;
 }
 function chooseLocation(){
  const places=C.locations(D);
  const list=C.unique(['China','Hong Kong','Singapore',...places,'Other']);
  const offsets=Object.keys(D.ap.offsets).sort((a,b)=>C.offsetMin(a)-C.offsetMin(b));
  const options=(a,v,label)=>a.map(k=>'<option value="'+escape(k)+'"'+(k===v?' selected':'')+'>'+escape(label(k))+'</option>').join('');
  modal(t('考点与时区','Centre and time zone'),
   '<label class="field">'+t('爱德思国际课程与 OxfordAQA 考点','Edexcel international and OxfordAQA centre')+
   '<select id="place">'+options(list,prefs.place,placeLabel)+'</select></label>'+
   '<label class="field">'+t('AP 开考时间与未定时场次的倒计时','AP start times and date-only countdowns')+
   '<select id="offset">'+options(offsets,prefs.offset,k=>'UTC'+k)+'</select></label>'+
   '<small>'+t('选择考试当天考点所在的时区。剑桥行政区在选卷时单独设置。','Use the UTC offset on exam day. Cambridge zones are selected separately.')+'</small>',
   '<button class="solid" id="usePlace">'+t('保存','Save')+'</button>');
  $('place').onchange=()=>{
   const value=$('place').value;
   const possible=C.unique(Object.values(D.times).map(tbl=>tbl[value]?.[0]).filter(Number.isFinite));
   if(possible.length===1){
    const key=C.utcLabel(possible[0]).slice(3);
    if(offsets.includes(key))$('offset').value=key;
   }
  };
  $('usePlace').onclick=()=>{
   prefs=C.preferences(D,{place:$('place').value,offset:$('offset').value});
   dialog.close();recalc();labels();show(view,false);
  };
 }
 function sourceList(){
  const boards=Object.entries(boardPages).map(([board,key])=>{
   const srcs=Object.entries(D.sources).filter(([,info])=>info.board===board);
   const count=srcs.reduce((n,[,info])=>n+info.count,0);
   const papers=srcs.map(([id,s])=>{
    const courses=C.unique(all.filter(p=>p.src===id).map(p=>p.course));
    const label=join([tr(s.series),tr(s.region),courses.join(' / '),s.version,s.count]);
    return link(s.url,label);
   });
   const times=C.unique(srcs.flatMap(([,s])=>[s.times,s.codes]).filter(Boolean)).map(u=>link(u,decodeURIComponent(u.split('/').at(-1))));
   return '<details><summary>'+escape(board)+'<small>'+(count?t(count+' 项',count+' entries'):t('2027 待发布','2027 pending'))+
     '</small></summary><div class="refs">'+link(D.pages[key],t('官方考试安排','Official schedule'))+papers.join('')+
     (times.length?'<p>'+t('场次时间与代码','Start times and codes')+'</p>'+times.join(''):'')+'</div></details>';
  });
  modal(t('官方考期','Official timetables'),'<p><small>'+t('数据核对日期 ','Checked ')+D.revision+'</small></p>'+
   '<p>'+t('剑桥 11 月、IB 与 QCAA 的 2027 分卷时间待发布。OxfordAQA 11 月为暂定安排。','Cambridge November, IB and QCAA 2027 paper dates are pending. OxfordAQA November is provisional.')+'</p>'+boards.join(''));
 }
 function showDetails(id){
  const p=selected.get(id)||C.schedule(index,[id],D,prefs)[0];
  if(!p)return;
  const e=X.project([p],D,en).exams[0];
  const values=[
   [t('课程与考区','Qualification'),e.meta],[t('日期','Date'),e.date],
   [t('场次','Session'),C.timingText(p,en)],[t('时长','Duration'),C.formatDuration(p.mins,en)],
   [t('版本','Version'),e.version],[t('核对日期','Checked'),D.revision]
  ];
  modal(e.title,'<h3>'+escape(p.paper)+'</h3>'+flags(p)+'<dl>'+
   values.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+escape(v)+'</dd></div>').join('')+
   '</dl><p>'+escape(e.note)+'</p><div class="refs">'+
   link(p.url,t('官方时间表','Official timetable')+(p.page?' · p.'+p.page:''))+
   (p.info.times?link(p.info.times,t('官方场次时间','Official start times')):'')+
   (p.board==='AP'&&D.ap.details[p.subject]?link(D.ap.details[p.subject],t('科目与时长','Subject and duration')):'')+'</div>',
   '<button id="pickThis" class="solid">'+(ids.has(id)?t('从日程移除','Remove from my exams'):t('加入日程','Add to my exams'))+'</button>');
  $('pickThis').onclick=()=>{dialog.close();checkSelection(id,!ids.has(id))};
 }
 function clearPlan(){
  modal(t('清空我的日程','Clear my exams'),'<p>'+t('移除本机已选的 '+ids.size+' 项考试安排？','Remove all '+ids.size+' selections on this device?')+'</p>',
   '<button class="quiet" id="cancel">'+t('取消','Cancel')+'</button><button class="solid" id="clearAll">'+t('确认清空','Clear all')+'</button>');
  $('cancel').onclick=()=>dialog.close();
  $('clearAll').onclick=()=>{
   ids.clear();missing=[];month=day='';dialog.close();recalc();show('plan');
  };
 }
 function optionsFor(field){
  const upstream=['board',...fields.slice(0,fields.indexOf(field))];
  const group=Object.fromEntries(upstream.map(k=>[k,filters[k]]));
  const opts=new Map();
  for(const p of all){
   if(!C.matchPaper(p,group))continue;
   const key=p[field];
   if(!opts.has(key))opts.set(key,{n:0,sub:p.subject,hay:C.norm(key+' '+tr(key)),value:key});
   const opt=opts.get(key);
   opt.n++;
   if(field==='code')opt.hay=C.norm(key+' '+p.subject);
  }
  const priority={series:['Jan','Mar','May','Jun','Late','Oct','Nov'],course:['IGCSE','IGCSE (9–1)','AS','A Level','IAL','International GCSE','International AS','International A Level'],region:['Zone 1','Zone 2','Zone 3','Zone 3 UK','Zone 4','Zone 4 India','Zone 5','Zone 6','Intl','Standard','R','UK']};
  const rank=k=>{const n=priority[field]?.indexOf(k)??-1;return n<0?100:n};
  const collator=new Intl.Collator('en',{numeric:true});
  return [...opts.values()].sort((a,b)=>rank(a.value)-rank(b.value)||collator.compare(a.value,b.value));
 }
 function filterDialog(field){
  const opts=optionsFor(field);
  const picked=new Set(filters[field]);
  const search=opts.length>10;
  modal(fieldName(field),'','<button class="quiet" id="unset">'+t('不限','Any')+'</button><button class="solid" id="useFilter"></button>',
    search?'<label class="search"><input type="search" id="filterQuery" autocomplete="off" placeholder="'+t('搜索','Search')+'" aria-label="'+t('搜索选项','Search options')+'"></label>':'');
  function caption(){
   $('useFilter').textContent=t('确定','Apply')+(picked.size?' ('+picked.size+')':'');
  }
  function populate(){
   const q=search?C.norm($('filterQuery').value):'';
   const filtered=opts.filter(o=>!q||o.hay.includes(q)||C.norm(C.aliases[o.sub]||'').includes(q));
   $('dialogBody').innerHTML=filtered.map(({value,sub,n})=>{
    const label=['region','series'].includes(field)?tr(value):value;
    return '<label class="option"><input type="checkbox" value="'+escape(value)+'"'+(picked.has(value)?' checked':'')+'><span>'+
      escape(label)+(field==='code'?' · '+escape(sub):'')+'</span><small>'+n+'</small></label>';
   }).join('')||'<p>'+t('没有匹配项','No matches')+'</p>';
   $('dialogBody').scrollTop=0;
   caption();
  }
  $('dialogBody').onchange=e=>{
   if(e.target.checked)picked.add(e.target.value);else picked.delete(e.target.value);
   caption();
  };
  if(search)$('filterQuery').oninput=populate;
  $('unset').onclick=()=>{picked.clear();if(search)$('filterQuery').value='';populate()};
  $('useFilter').onclick=()=>{
   filters[field]=[...picked];
   for(const lower of fields.slice(fields.indexOf(field)+1)){
    if(!filters[lower].length)continue;
    const available=new Set(optionsFor(lower).map(o=>o.value));
    filters[lower]=filters[lower].filter(v=>available.has(v));
   }
   dialog.close();limit=36;renderBrowse();
  };
  populate();
 }

 function changeBoard(board){
  let boards=[board];
  if($('multi').checked){
   boards=filters.board.includes(board)?filters.board.filter(b=>b!==board):[...filters.board,board];
   if(!boards.length)boards=[board];
  }
  filters=boards.length===1&&boards[0]==='CAIE'?initFilters():{board:boards,series:[],region:[],course:[],subject:[],code:[]};
  $('query').value='';limit=36;
  renderBrowse();
 }
 function flags(p){
  const list=[p.info.provisional&&tr('provisional'),p.alert&&tr(p.alert)].filter(Boolean);
  return list.map(s=>'<span class="flag">'+escape(s)+'</span>').join('');
 }
 function row(p,planned=false){
  const checked=ids.has(p.id),id=escape(p.id);
  const period=p.end?p.start+' – '+p.end:p.start;
  const pickText=join([p.board,p.course,p.code,p.subject,period,tr(p.region)]);
  const meta=join([p.board,p.course,tr(p.series),C.areaText(p,en)]);
  const title='<code>'+escape(p.code)+'</code>'+(p.code.includes(p.subject)?'':escape(p.subject));
  const session=C.timingText(p,en);
  return '<article class="exam-row'+(checked&&!planned?' picked':'')+'">'+
    '<label class="pick-label"><input type="checkbox" data-pick="'+id+'" aria-label="'+escape(pickText)+'"'+(checked?' checked':'')+'></label>'+
    '<div class="exam-date"><strong>'+escape(C.dayText(p.start,en,false))+'</strong><small>'+
       (p.end?t('至 ','to ')+p.end:planned?C.countdown(p,Date.now(),en):p.start)+'</small></div>'+
    '<div class="exam-title"><strong>'+title+'</strong><span class="paper">'+escape(p.paper)+'</span>'+
      '<div class="row-meta"><small>'+escape(meta)+'</small><span class="row-flags">'+flags(p)+'</span></div></div>'+
    '<div class="slot"><b>'+escape(session)+'</b><small>'+escape(C.formatDuration(p.mins,en))+'</small></div>'+
    '<button class="details" data-detail="'+id+'" aria-haspopup="dialog" aria-label="'+escape(t('详情 ','Details ')+p.code)+'">'+t('详情','Details')+'</button></article>';
 }
 function resultList(){
  const list=found.slice(0,limit);
  const html=list.map(p=>row(selected.get(p.id)||{...p,...C.timing(p,D,prefs)})).join('');
  $('papers').innerHTML=html||'<div class="empty"><h2>'+t('未找到匹配的试卷','No matching papers')+'</h2><button class="lite" data-reset>'+t('清除筛选','Clear filters')+'</button></div>';
  $('more').hidden=limit>=found.length;
  $('more').textContent=t('查看更多','Show more')+' · '+Math.min(limit,found.length)+' / '+found.length;
 }
 function results(){
  found=C.search(all,filters,$('query').value);
  const collator=new Intl.Collator('en',{numeric:true});
  const dateOrder=(a,b)=>a.start.localeCompare(b.start)||a.slot.localeCompare(b.slot);
  const paperOrder=(a,b)=>collator.compare(a.code,b.code)||a.board.localeCompare(b.board);
  found.sort((a,b)=>byDate?dateOrder(a,b)||paperOrder(a,b):paperOrder(a,b)||dateOrder(a,b));
  const wins=found.filter(p=>p.end).length;
  $('found').innerHTML=t('共 '+found.length+' 项',found.length+(found.length===1?' entry':' entries'))+
   (wins?'<small>'+t('含 '+wins+' 个考试窗口','incl. '+wins+(wins===1?' window':' windows'))+'</small>':'');
  $('order').textContent=byDate?t('按卷号排序','Sort by code'):t('按日期排序','Sort by date');
  resultList();
 }
 function renderBrowse(){
  $('boards').innerHTML=Object.keys(boardPages).map(k=>'<button data-board="'+k+'" aria-pressed="'+filters.board.includes(k)+'">'+k+'</button>').join('');
  const notAvailable=filters.board.filter(b=>pending.includes(b));
  const onlyPending=notAvailable.length===filters.board.length;
  for(const el of [$('filters'),$('query').closest('.querybar'),$('found').parentElement,$('papers')])el.hidden=onlyPending;
  $('pending').innerHTML=notAvailable.map(k=>link(D.pages[boardPages[k]],k+t(' 官方考期',' schedule'))+t('2027 分卷日期待发布','2027 paper dates pending')).join('<br>');
  if(onlyPending){$('more').hidden=true;return}
  const buttons=fields.slice(0,-1).map(k=>{
   const val=filters[k].map(v=>['series','region'].includes(k)?tr(v):v);
   const label=val.length?val[0]+(val.length>1?' +'+(val.length-1):''):t('不限','Any');
   return '<button data-filter="'+k+'" class="filter'+(val.length?' on':'')+'" aria-haspopup="dialog" title="'+escape(val.join(', '))+'"><small>'+
       fieldName(k)+'</small><b>'+escape(label)+'</b>'+icon(glyph.filter)+'</button>';
  });
  $('filters').innerHTML=buttons.join('');
  $('codes').textContent=fieldName('code')+(filters.code.length?' ('+filters.code.length+')':'');
  results();
 }
 function reset(){
  filters={board:filters.board,series:[],region:[],course:[],subject:[],code:[]};
  $('query').value='';limit=36;byDate=true;renderBrowse();
 }
 function overview(){
  const now=Date.now(),{first,subjects}=C.upcoming(entries,now);
  activeSignature=entries.map(p=>C.status(p,now).state+'-'+C.status(p,now).days).join(',');
  const days=first?C.countdown(first,now,en):t('已结束','Ended');
  const next=first?'<div class="next-content"><p>'+t('最近一场','Next exam')+'</p><h2>'+escape(join([first.code,first.code.includes(first.subject)?'':first.subject]))+'</h2>'+
    '<p>'+escape(join([first.board,first.course,first.start+(first.end?' – '+first.end:''),C.timingText(first,en)]))+'</p></div>'+
    '<div class="remaining"><b>'+escape(days)+'</b><span id="countClock"></span></div>':
    '<div class="next-content"><h2>'+t('本次日程已结束','All exams completed')+'</h2></div>';
  const subjectsHTML=subjects.map(p=>'<button class="subject" data-detail="'+escape(p.id)+'" aria-haspopup="dialog"><span>'+escape(p.subject)+
    '</span><b>'+escape(C.countdown(p,now,en))+'</b><small>'+escape(join([p.code,p.start]))+'</small></button>').join('');
  const alerts=C.unique(entries.filter(p=>p.alert).map(p=>p.start));
  const alertHTML=alerts.map(d=>{
   const exams=entries.filter(p=>p.start===d&&p.alert);
   return '<p><b>'+escape(d)+' · '+tr(exams.some(p=>p.alert==='clash')?'clash':'same')+'</b>　'+escape(exams.map(p=>p.code).join(' / '))+'</p>';
  }).join('');
  $('overview').innerHTML='<div class="next">'+next+'</div>'+
   (subjectsHTML?'<div class="subjects">'+subjectsHTML+'</div>':'')+
   (alertHTML?'<div class="alert-box">'+alertHTML+'</div>':'');
  clock(first,now);
 }
 function clock(first,now){
  if(!$('countClock')||!first?.time||first.at<=now)return;
  const seconds=Math.ceil((first.at-now)/1000),wholeDays=Math.floor(seconds/86400);
  const remaining=$('countClock').previousElementSibling;
  remaining.hidden=!wholeDays;
  if(wholeDays)remaining.textContent=wholeDays+t(' 天',wholeDays===1?' day':' days');
  $('countClock').classList.toggle('last-day',!wholeDays);
  $('countClock').textContent=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(C.pad).join(':');
 }
 function refresh(){
  if(view!=='plan'||!entries.length||document.hidden)return;
  const now=Date.now();
  const sig=entries.map(p=>C.status(p,now).state+'-'+C.status(p,now).days).join(',');
  if(sig!==activeSignature){overview();drawSchedule()}
  else clock(C.upcoming(entries,now).first,now);
 }

 function addMonth(value,n){
  const d=new Date(C.dateMs(value+'-01'));
  d.setUTCMonth(d.getUTCMonth()+n);
  return C.iso(d.getTime()).slice(0,7);
 }
 const inMonth=(p,m)=>p.start.slice(0,7)<=m&&(p.end||p.start).slice(0,7)>=m;
 const onDay=(p,d)=>p.start<=d&&(p.end||p.start)>=d;
 function monthSchedule(){
  const first=entries[0].start.slice(0,7);
  const last=entries.map(p=>(p.end||p.start).slice(0,7)).sort().at(-1);
  const now=Date.now(),today=C.today(now,C.offsetMin(prefs.offset));
  const next=C.upcoming(entries,now).first;
  if(!month||month<first||month>last){
   month=(next?.end&&onDay(next,today)?today:next?.start||entries[0].start).slice(0,7);
  }
  if(!day.startsWith(month))day='';
  let options='';
  for(let m=first;m<=last;m=addMonth(m,1)){
   const label=new Intl.DateTimeFormat(en?'en-GB':'zh-CN',{timeZone:'UTC',month:'long',year:'numeric'}).format(new Date(C.dateMs(m+'-01')));
   options+='<option value="'+m+'"'+(m===month?' selected':'')+'>'+escape(label)+'</option>';
  }
  const picker='<div class="pager"><button class="quiet" data-delta="-1"'+(month===first?' disabled':'')+'>'+t('上月','Previous')+'</button>'+
    '<select id="month" aria-label="'+t('选择月份','Select month')+'">'+options+'</select>'+
    '<button class="quiet" data-delta="1"'+(month===last?' disabled':'')+'>'+t('下月','Next')+'</button></div>';
  const dates=[],inView=entries.filter(p=>inMonth(p,month));
  const lead=(new Date(C.dateMs(month+'-01')).getUTCDay()+6)%7;
  const headings=(en?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['一','二','三','四','五','六','日']);
  for(let d=month+'-01';d.startsWith(month);d=C.shift(d,1)){
   const exams=inView.filter(p=>onDay(p,d));
   const conflict=exams.some(p=>p.alert==='clash');
   const names=exams.map(p=>p.code);
   const preview=exams.slice(0,2).map(p=>'<span class="short'+(p.end?' window':'')+'">'+escape(p.code)+'</span>').join('');
   const active=day===d, content='<b>'+Number(d.slice(-2))+'</b>';
   if(!exams.length)dates.push('<div class="day'+(d===today?' today':'')+'">'+content+'</div>');
   else dates.push('<button class="day occupied'+(conflict?' conflict':'')+(d===today?' today':'')+'" data-day="'+d+'" aria-pressed="'+active+'" aria-label="'+
    escape(join([d,names.join(', '),conflict&&tr('clash')]))+'">'+content+'<small>'+exams.length+'</small>'+preview+'</button>');
  }
  if(day&&!inView.some(p=>onDay(p,day)))day='';
  const agenda=day?inView.filter(p=>onDay(p,day)):inView;
  const heading=day?'<div class="listtop"><h2>'+escape(C.dayText(day,en))+'</h2><button class="quiet" data-day="">'+t('本月全部','Full month')+'</button></div>':'';
  return '<div class="calendar">'+picker+'<div class="grid">'+headings.map(x=>'<span class="weekday">'+x+'</span>').join('')+
   '<div class="day"></div>'.repeat(lead)+dates.join('')+'</div></div>'+heading+
   (agenda.map(p=>row(p,true)).join('')||'<div class="empty">'+t('本月没有已选考试','No exams this month')+'</div>');
 }
 function drawSchedule(){
  $('planTools').innerHTML='<div class="seg"><button data-display="list" aria-pressed="'+(display==='list')+'">'+t('列表','List')+'</button>'+
    '<button data-display="month" aria-pressed="'+(display==='month')+'">'+t('月历','Month')+'</button></div>'+
    '<button class="quiet" data-clear>'+t('清空日程','Clear schedule')+'</button>';
  $('schedule').innerHTML=display==='list'?entries.map(p=>row(p,true)).join(''):monthSchedule();
 }
 function renderPlan(){
  if(!entries.length){
   $('overview').innerHTML='<div class="empty"><h2>'+t('还没有已选试卷','No papers selected')+'</h2><button class="solid" data-show="browse">'+t('选择试卷','Select papers')+'</button></div>';
   $('exports').innerHTML=$('planTools').innerHTML=$('schedule').innerHTML='';
   return;
  }
  overview();
  const types=[['ics','calendar',t('ICS 日历','ICS')],['png','png',t('高清 PNG','HD PNG')],['pdf','pdf','PDF'],['memo','memo',t('备忘录','Memo')],['print','print',t('打印','Print')]];
  $('exports').innerHTML='<b>'+t('导出全部 '+entries.length+' 项','Export all '+entries.length)+'</b><div class="pills">'+
   types.map(([kind,img,name])=>'<button class="lite" data-export="'+kind+'"'+(exporting?' disabled':'')+'>'+icon(glyph[img])+name+'</button>').join('')+'</div>';
  drawSchedule();
 }
 function memo(value){
  modal(t('备忘录','Memo'),'<textarea id="memo" aria-label="'+t('已选日程','My exams')+'" readonly></textarea><small id="copyResult" role="status"></small>',
    '<button class="quiet" id="saveText">'+t('下载 TXT','Save TXT')+'</button><button id="copy" class="solid">'+t('复制','Copy')+'</button>');
  $('memo').value=value;
  $('saveText').onclick=()=>X.download(new Blob([value],{type:'text/plain;charset=utf-8'}),'Exams-'+D.year+'.txt');
  const copy=async()=>{
   try{
    await navigator.clipboard.writeText(value);
    $('copyResult').textContent=t('已复制到剪贴板','Copied to clipboard');
   }catch{
    if(!$('memo'))return;
    $('memo').focus();$('memo').select();$('memo').setSelectionRange(0,value.length);
    let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    $('copyResult').textContent=ok?t('已复制到剪贴板','Copied to clipboard'):t('请长按选中文本复制','Select the text and copy it');
   }
  };
  $('copy').onclick=copy;
  copy();
 }
 function preparePrint(){
  $('printView')?.remove();
  if(!entries.length)return;
  const sheet=document.createElement('section');
  sheet.id='printView';
  const model=X.project(entries,D,en);
  sheet.innerHTML='<h1>'+D.year+' · '+t('我的考试日历','My exam calendar')+'</h1><p>'+t('考期核对 ','Checked ')+D.revision+'</p>'+
    model.exams.map(e=>'<article><b>'+escape(join([e.date,e.title,e.flag]))+'</b><p>'+escape(join([e.paper,e.meta]))+'</p><p>'+
      escape(join([e.session,e.note]))+'</p>'+link(e.p.url,join([e.source,e.version]))+'</article>').join('');
  document.body.append(sheet);
 }
 async function exportPlan(kind){
  if(!entries.length||exporting)return;
  const model=X.project(entries,D,en);
  const base='Exams-'+D.year+'.';
  if(kind==='memo'){memo(X.text(model));return}
  if(kind==='print'){preparePrint();window.print();return}
  if(kind==='ics'){X.download(new Blob([X.calendar(model)],{type:'text/calendar;charset=utf-8'}),base+'ics');return}
  const disable=v=>{exporting=v;for(const b of document.querySelectorAll('[data-export]'))b.disabled=v};
  disable(true);
  try{
   const result=await X.graphic(model,kind==='pdf',(n,total)=>notify(t('正在生成 ','Preparing ')+n+' / '+total));
   X.download(result.blob,base+result.ext);
   notify(result.ext==='zip'?t('多页 PNG 已打包为 ZIP','PNG pages packed in ZIP'):t('已生成 ','Ready · ')+result.ext.toUpperCase());
  }catch(err){
   console.error(err);
   notify(t('导出失败，请尝试打印或下载备忘录。','Export failed. Try Print or Memo.'));
  }finally{disable(false)}
 }

 $('lang').onclick=()=>{
  en=!en;write('caie.9702.22.zh',en?'0':'1');labels();show(view,false);
 };
 $('theme').onclick=()=>write('caie.9702.22.theme',root.classList.toggle('dark')?'dark':'light');
 $('browseTab').onclick=()=>show('browse');
 $('planTab').onclick=()=>show('plan');
 $('sources').onclick=$('sourceDate').onclick=sourceList;
 $('location').onclick=chooseLocation;
 $('close').onclick=()=>dialog.close();
 $('query').oninput=()=>{limit=36;results()};
 $('codes').onclick=()=>filterDialog('code');
 $('reset').onclick=reset;
 $('order').onclick=()=>{byDate=!byDate;limit=36;results()};
 $('more').onclick=()=>{limit+=36;resultList()};
 $('multi').onchange=()=>{
  if(!$('multi').checked&&filters.board.length>1)changeBoard(filters.board[0]);
 };
 $('app').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button){
   const row=event.target.closest('.exam-row');
   if(row&&!event.target.closest('label,input')&&window.getSelection()?.isCollapsed!==false)row.querySelector('[data-pick]').click();
   return;
  }
  if(button.disabled)return;
  const d=button.dataset;
  if(d.board)changeBoard(d.board);
  else if(d.filter)filterDialog(d.filter);
  else if(d.detail)showDetails(d.detail);
  else if(d.show)show(d.show);
  else if(d.export)exportPlan(d.export);
  else if('clear' in d)clearPlan();
  else if('reset' in d)reset();
  else if(d.display){display=d.display;day='';drawSchedule()}
  else if(d.delta){month=addMonth(month,Number(d.delta));day='';drawSchedule()}
  else if('day' in d){day=day===d.day?'':d.day;drawSchedule()}
 });
 $('app').addEventListener('change',event=>{
  const el=event.target;
  if(el.dataset.pick)checkSelection(el.dataset.pick,el.checked);
  else if(el.id==='month'){month=el.value;day='';drawSchedule()}
 });
 window.addEventListener('beforeprint',preparePrint);
 window.addEventListener('afterprint',()=>$('printView')?.remove());
 window.addEventListener('storage',event=>{
  if(event.key!==C.storageKey)return;
  const data=C.fromSaved(D,index,event.newValue);
  ids.clear();for(const id of data.ids)ids.add(id);
  missing=data.missing;prefs=C.preferences(D,data);
  recalc(false);labels();show(view,false);
 });
 document.addEventListener('visibilitychange',refresh);
 setInterval(refresh,1000);
 recalc(ids.size>0||missing.length>0);
 labels();
 $('loading').hidden=true;
 $('app').hidden=false;
 show(ids.size?'plan':'browse',false);
})();
