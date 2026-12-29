'use strict';
// All day differences use date keys, so a weekend crossing DST is still two days.
const competitionTime=(()=>{
 const day=86400000;
 const shift=(key,n)=>new Date(Date.parse(key+'T00:00:00Z')+n*day).toISOString().slice(0,10);
 const diff=(a,b)=>(Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/day;
 const formats=new Map();
 function local(now,zone){
  // Some WeChat engines lack Intl. Current 2026–27 DST rules for listed locations.
  try{
   if(!formats.has(zone))formats.set(zone,new Intl.DateTimeFormat('en-GB',{
    timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
   }));
   const parts={};
   for(const x of formats.get(zone).formatToParts(now))parts[x.type]=x.value;
   return {date:parts.year+'-'+parts.month+'-'+parts.day,time:parts.hour+':'+parts.minute};
  }catch{
   const y=now.getUTCFullYear();
   const sun=(m,d,h)=>{const t=Date.UTC(y,m,d,h);return t+(7-new Date(t).getUTCDay())%7*day};
   const offset=zone==='Asia/Shanghai'?8:zone==='Asia/Tokyo'?9:zone==='Europe/London'?
    +(now>=sun(2,25,1)&&now<sun(9,25,1)):now>=sun(2,8,7)&&now<sun(10,1,6)?-4:-5;
   const iso=new Date(+now+offset*3600000).toISOString();
   return {date:iso.slice(0,10),time:iso.slice(11,16)};
  }
 }
 // Convert the organiser's wall time, independently of the student's system time zone.
 function instant(date,time,zone,offset){
  const wall=date+'T'+time.slice(0,5)+':00';
  if(offset)return new Date(wall+offset);
  const target=Date.parse(wall+'Z');
  let guess=new Date(target);
  for(let n=0;n<3;n++){
   const value=local(guess,zone);
   const drift=target-Date.parse(value.date+'T'+value.time+':00Z');
   if(!drift)return guess;
   guess=new Date(+guess+drift);
  }
  return null;
 }
 function status(row,clock,deadline){
  const {date,time}=clock;
  const {start,end,close,open,cutTime}=row;
  const range=(row.time||'').split('–');
  const lastDay=deadline?.date||close,cutoff=deadline?.time||cutTime?.slice(0,5);
  const closed=!!lastDay&&(lastDay<date||lastDay===date&&!!cutoff&&time>cutoff);
  const ended=end<date||end===date&&!!range[1]&&time>=range[1];
  const active=!ended&&start<=date&&(start<date||!range[0]||time>=range[0].slice(0,5));
  let kind='exam',next=start;
  if(ended){kind='past';next=end}
  else if(open&&open>date){kind='open';next=open}
  else if(!closed&&lastDay&&lastDay<start){kind='close';next=lastDay}
  else if(active){kind='active';next=end}
  return {kind,next,days:diff(next,date),closed,ended,active,today:date,examDays:diff(start,date)};
 }
 function agenda(guide,now=new Date()){
  const clocks={};
  return guide.schedule.map((row,index)=>{
   const zone=guide.regions[row.region][2];
   if(!clocks[zone])clocks[zone]=local(now,zone);
   const deadline=row.cutOffset?local(instant(row.close,row.cutTime,zone,row.cutOffset),zone):null;
   return {...row,index,zone,...status(row,clocks[zone],deadline)};
  }).sort((a,b)=>Number(a.ended)-Number(b.ended)||(a.ended?b.end.localeCompare(a.end):
   a.next.localeCompare(b.next)||a.start.localeCompare(b.start))||a.id.localeCompare(b.id));
 }
 function milestones(r){
  const a=[];
  if(r.open)a.push([r.open,'open']);
  if(r.close)a.push([r.close,'close']);
  a.push([r.start,'exam']);
  if(r.end!==r.start)a.push([r.end,'end']);
  return a;
 }
 function monthsFor(rows,partial){
  const months=new Set(partial.map(r=>r.month));
  for(const r of rows){
   milestones(r).forEach(([date])=>months.add(date.slice(0,7)));
   for(let d=r.start;d<r.end;d=shift(d,1))months.add(d.slice(0,7));
  }
  return [...months].sort();
 }
 function validPeriod(period,months){
  if(period==='past')return period;
  const match=/^(20\d\d-\d\d)(?:-(\d\d))?$/.exec(period);
  if(!match||!months.includes(match[1]))return 'upcoming';
  if(match[2]&&shift(match[1]+'-01',Number(match[2])-1)!==period)return 'upcoming';
  return period;
 }
 function periodMatch(r,p){
  if(p==='upcoming')return !r.ended;
  if(p==='past')return r.ended;
  const last=p.length===7?p+'-31':p;
  return (r.start<=last&&r.end>=p)||milestones(r).some(([d])=>d.startsWith(p));
 }
 // Fold by UTF-8 bytes, including non-ASCII event names.
 function fold(line){
  let out='',length=0;
  for(const c of line){
   const n=encodeURIComponent(c).replace(/%../g,'x').length;
   if(length+n>75){out+='\r\n ';length=1}
   out+=c;length+=n;
  }
  return out;
 }
 function calendar(row,title,strings,now=new Date()){
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
  const escape=s=>s.replace(/[\\,;]/g,'\\$&').replace(/\r?\n/g,'\\n');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chris Utopia//Competitions//EN','CALSCALE:GREGORIAN'];
  function entry(key,first,last,label){
   const uid=[row.id,row.region,row.channel,row.start,key].filter(Boolean).join('-')+'@chrisyangphysics.github.io';
   lines.push('BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stamp(now),'SUMMARY:'+escape(title+' · '+label),'URL:'+row.source);
   const time=key==='exam'?row.time:key==='close'?row.cutTime:null;
   const [start,end]=(time||'').split('–');
   const from=start&&instant(first,start,row.zone,key==='close'?row.cutOffset:null);
   const to=end&&instant(last,end,row.zone);
   if(from){
    lines.push('DTSTART:'+stamp(from));
    if(to)lines.push('DTEND:'+stamp(to));
   }else lines.push('DTSTART;VALUE=DATE:'+first.replace(/-/g,''),'DTEND;VALUE=DATE:'+shift(last,1).replace(/-/g,''));
   lines.push('DESCRIPTION:'+escape([time,row.source].filter(Boolean).join('\n')),'END:VEVENT');
  }
  if(row.open&&row.open>=row.today)entry('open',row.open,row.open,strings.open);
  if(row.close&&!row.closed)entry('close',row.close,row.close,strings.close);
  entry('exam',row.start,row.end,strings.exam);
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n')+'\r\n';
 }
 return {agenda,calendar,local,status,shift,diff,milestones,monthsFor,validPeriod,periodMatch};
})();
if(typeof module!=='undefined')module.exports=competitionTime;
