'use strict';
// Exam dates are calendar dates at the centre. Never parse them in the device timezone.
const ExamPlan=(()=>{
 const DAY=86400000,MIN=60000;
 const storageKey='utopia.exams.v1',summaryKey='utopia.exams.next.v1';
 const labels={
  Jan:['January','1 月'],Mar:['March','3 月'],May:['May','5 月'],Jun:['May / June','5–6 月'],Oct:['October','10 月'],Nov:['November','11 月'],Late:['May · late','5 月补考'],
  'Zone 5':['Zone 5 · China & others','Zone 5 · 含中国大陆'],'Zone 4 India':['Zone 4 · India','Zone 4 · 印度'],'Zone 3 UK':['Zone 3 · UK','Zone 3 · 英国'],
  'Intl':['International','国际考区'],UK:['UK','英国'],AP:['AP · by UTC offset','AP · 按时区'],Standard:['Standard · non-R','常规卷 · 非 R'],R:['Regional · R','区域卷 · R'],
  Wales:['Wales','威尔士'],England:['England','英格兰'],'Outside Wales':['Outside Wales','威尔士以外'],'Outside England':['Outside England','英格兰以外'],
  AM:['AM','上午场'],PM:['PM','下午场'],EV:['Evening','晚场'],S1:['Session 1','场次 1'],S2:['Session 2','场次 2'],
  DAY:['Time TBC','时刻待确认'],WINDOW:['Exam window','考试窗口'],LOCAL:['Exam','考试'],
  clash:['Possible clash','时间可能冲突'],same:['Same day','同日多场'],provisional:['Provisional','暂定'],unknown:['Duration TBC','时长待确认'],
  'AS':['AS','AS'],'A Level':['A Level','A Level'],China:['China','中国大陆'],'Hong Kong':['Hong Kong','中国香港'],Macao:['Macao','中国澳门'],
  Singapore:['Singapore','新加坡'],Japan:['Japan','日本'],Malaysia:['Malaysia','马来西亚'],Thailand:['Thailand','泰国'],Australia:['Australia','澳大利亚']
 };
 const aliases={
  'Physics':'物理','Chemistry':'化学','Mathematics':'数学','Biology':'生物','Psychology':'心理学','Economics':'经济学','Computer Science':'计算机科学',
  'Further Mathematics':'进阶数学','English Language':'英语语言','English Literature':'英语文学','Combined Science':'综合科学',
  'Chinese':'中文 汉语 语文','Accounting':'会计','Business':'商科 商务 商业','Geography':'地理','History':'历史','Art':'艺术',
  'French':'法语','German':'德语','Spanish':'西班牙语','Japanese':'日语','Statistics':'统计学','Pure Mathematics':'纯数','Calculus':'微积分',
  'Environmental':'环境','Music':'音乐','Law':'法律','Design':'设计','Sociology':'社会学','Engineering':'工程','Information Technology':'信息技术','Science':'科学',
  'CAIE':'cie cambridge 剑桥','Edexcel':'爱德思 培生 pearson','OxfordAQA':'牛津 aqa','AQA UK':'英国 aqa','AP':'college board 美国'
 };
 const tr=(k,en=false)=>labels[k]?.[en?0:1]||k;
 const pad=n=>String(n).padStart(2,'0');
 const dateMs=s=>Date.parse(s+'T00:00:00Z');
 const iso=ms=>new Date(ms).toISOString().slice(0,10);
 const shift=(d,n)=>iso(dateMs(d)+n*DAY);
 const today=(now,offset)=>iso(now+offset*MIN);
 const utcLabel=n=>'UTC'+(n>=0?'+':'-')+pad(Math.floor(Math.abs(n)/60))+':'+pad(Math.abs(n)%60);
 const offsetMin=v=>(v[0]==='-'?-1:1)*(Number(v.slice(1,3))*60+Number(v.slice(4,6)));
 const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
 const text=(k,v,en)=>en?k:v;
 function ukOffset(d){
  const last=m=>{const t=dateMs(d.slice(0,4)+'-'+m+'-31');return t-new Date(t).getUTCDay()*DAY};
  return dateMs(d)>=last('03')&&dateMs(d)<last('10')?60:0;
 }
 function unique(a){return [...new Set(a)]}
 function locations(data){
  return unique(Object.values(data.times).flatMap(x=>Object.keys(x))).sort((a,b)=>a.localeCompare(b,'en'));
 }
 function catalogue(data){
  if(data.schema!==1)throw Error('Unsupported timetable schema');
  const index=new Map(),words=new Map();
  for(const [src,course,subject,code,paper,start,end,slot,mins,page,subkey]of data.rows){
   const info=data.sources[src],{board,series,region}=info;
   const id=data.year+'/'+src+'/'+(subkey||code);
   if(index.has(id))throw Error('Duplicate paper '+id);
   const name=board+' '+subject;
   if(!words.has(name))words.set(name,Object.entries(aliases).filter(([k])=>name.toLowerCase().includes(k.toLowerCase())).map(a=>a[1]).join(' '));
   const haystack=norm([name,course,code,paper,series,region,words.get(name),tr(series),tr(region),course==='IAL'?'International A Level':'',course==='International GCSE'?'IGCSE':'',board==='CAIE'&&course==='A Level'?'A2':''].join(' '));
   const url=info.url+(page?'#page='+page:'');
   index.set(id,{id,src,course,subject,code,paper,start,end,slot,mins,page,board,series,region,info,url,haystack});
  }
  return index;
 }
 function matchPaper(p,filters,ignore=''){
  for(const field of ['board','course','series','region','subject','code']){
   if(field!==ignore&&filters[field]?.length&&!filters[field].includes(p[field]))return false;
  }
  return true;
 }
 function search(list,filters,q=''){
  const terms=q.trim().split(/[\s,，]+/).map(norm).filter(Boolean);
  return list.filter(p=>matchPaper(p,filters)&&terms.every(k=>p.haystack.includes(k)));
 }
 function preferences(data,input={}){
  const valid=new Set(locations(data));
  return {place:valid.has(input?.place)||input?.place==='Other'?input.place:'China',
          offset:Object.hasOwn(data.ap.offsets,input?.offset)?input.offset:'+08:00'};
 }
 function fromSaved(data,index,raw){
  let s={};
  try{s=JSON.parse(raw)||{}}catch{}
  const ids=unique(Array.isArray(s?.ids)?s.ids.filter(v=>typeof v==='string'):[]);
  return {...preferences(data,s),ids:ids.filter(x=>index.has(x)),missing:ids.filter(x=>!index.has(x))};
 }
 function serialize(ids,prefs){
  return JSON.stringify({version:1,ids:unique([...ids]),place:prefs.place,offset:prefs.offset});
 }
 function timing(p,data,prefs){
  let offset=offsetMin(prefs.offset),time='',locality='';
  const {info,board,slot,region,start,src}=p;
  const table=data.times[src];
  if(board==='AP'){
   time=data.ap.offsets[prefs.offset][slot==='S1'?0:1];
   locality=utcLabel(offset);
  }else if(table){
   locality=prefs.place;
   const local=table[prefs.place];
   if(local){
    offset=local[0];
    if(['AM','PM','LOCAL'].includes(slot))time=local[slot==='PM'?2:1];
   }
  }else if(info.uk||['UK','Zone 3 UK','England','Wales','Eduqas','WJEC','Outside Wales','Outside England'].includes(region)){
   offset=ukOffset(start);
   if(info.uk&&['AM','PM'].includes(slot))time=slot==='AM'?'09:00':'13:30';
  }else if(region==='Zone 4 India')offset=330;
  const clock=time?Number(time.slice(0,2))*60+Number(time.slice(3)):0;
  const at=dateMs(start)+(clock-offset)*MIN;
  const until=time&&p.mins>0?at+p.mins*MIN:dateMs(p.end||start)+DAY-offset*MIN;
  return {time,offset,at,until,locality};
 }
 function status(p,now=Date.now()){
  const days=Math.round((dateMs(p.start)-dateMs(today(now,p.offset)))/DAY);
  if(now>=p.until)return {days,state:'past'};
  if(days>0)return {days,state:'future'};
  if(p.end)return {days:0,state:'window'};
  if(!p.time||now<p.at)return {days:0,state:'today'};
  return {days:0,state:p.mins>0?'active':'started'};
 }
 function countdown(p,now,en=false){
  const {days,state}=status(p,now);
  if(state==='future')return en?days+(days===1?' day':' days'):days+' 天';
  return {past:['Ended','已结束'],window:['Window open','窗口开放中'],active:['In progress','考试中'],today:['Today','今天'],started:['Started','已开考']}[state][en?0:1];
 }
 function formatDuration(mins,en=false){
  if(!mins)return tr('unknown',en);
  const n=Math.abs(mins),h=Math.floor(n/60),m=n%60;
  return (mins<0?'≈ ':'')+(h?h+(en?'h':' 小时'):'')+(h&&m?' ':'')+(m?m+(en?'m':' 分钟'):'');
 }
 function schedule(index,ids,data,prefs){
  const entries=[...new Set(ids)].map(id=>index.get(id)).filter(Boolean).map(p=>({...p,...timing(p,data,prefs),alert:''}));
  entries.sort((a,b)=>a.start.localeCompare(b.start)||a.at-b.at||a.slot.localeCompare(b.slot)||a.code.localeCompare(b.code,'en'));
  const groups=new Map();
  for(const r of entries){
   if(r.end)continue;
   const day=groups.get(r.start)||[];
   for(const o of day){
    const timed=!!(r.time&&o.time);
    const conflict=timed?(r.at===o.at||r.mins>0&&o.mins>0&&r.at<o.until&&o.at<r.until):
     r.slot===o.slot&&['AM','PM','EV','S1','S2'].includes(r.slot);
    if(conflict)r.alert=o.alert='clash';
    else{r.alert||='same';o.alert||='same'}
   }
   day.push(r);
   groups.set(r.start,day);
  }
  return entries;
 }
 function upcoming(list,now=Date.now()){
  // Open windows are shown separately so a multi-month window cannot hide tomorrow's written paper.
  const active=list.filter(p=>now<p.until);
  const sorted=active.sort((a,b)=>Number(Boolean(a.end)&&a.at<=now)-Number(Boolean(b.end)&&b.at<=now)||a.at-b.at);
  const subjects=new Map();
  for(const e of sorted)if(!subjects.has(e.subject))subjects.set(e.subject,e);
  return {first:sorted[0],subjects:[...subjects.values()]};
 }
 function dayText(d,en=false,withYear=true){
  return new Intl.DateTimeFormat(en?'en-GB':'zh-CN',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',...(withYear?{year:'numeric'}:{})}).format(new Date(dateMs(d)));
 }
 function sessionText(p,en=false){
  // Pearson's AM/PM are session codes, even where a centre starts after noon.
  return p.locality&&['AM','PM'].includes(p.slot)?p.slot:tr(p.slot,en);
 }
 function timingText(p,en=false){
  const local=p.time?p.time+' '+utcLabel(p.offset):'';
  const label=p.slot==='LOCAL'&&local?'':sessionText(p,en);
  return [label,local].filter(Boolean).join(' · ');
 }
 function note(p,en=false){
  if(p.end)return text('Window only. Confirm the actual day and time with your school.','考试窗口，具体日期和时刻以学校通知为准。',en);
  if(!p.time)return text('Confirm the start time with your school.','具体开考时间以学校通知为准。',en);
  if(p.board==='AP')return text('Published local start. Check the school start time.','按考点所在时区列出，实际时间以学校通知为准。',en);
  return text('Published start. Check your statement of entry.','官方场次时间，以准考证为准。',en);
 }
 function areaText(p,en=false){
  if(p.board==='AP')return '';
  const local=p.locality?(p.locality==='Other'?text('Other','其他地区',en):tr(p.locality,en)):'';
  return [tr(p.region,en),local].filter(Boolean).join(' · ');
 }
 return {storageKey,summaryKey,tr,unique,norm,labels,aliases,DAY,MIN,pad,iso,dateMs,shift,today,utcLabel,offsetMin,locations,catalogue,matchPaper,search,preferences,fromSaved,serialize,timing,status,countdown,formatDuration,schedule,upcoming,dayText,sessionText,timingText,areaText,note};
})();
if(typeof module!=='undefined')module.exports=ExamPlan;
