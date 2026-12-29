'use strict';
// Timed milestones are the organiser's UK wall clock including the announced offset.
// Untimed dates belong to the test centre. Do not infer an appointment time.
const g5Calendar=(()=>{
 const data=g5Data,clock=competitionTime,uat=['ESAT','TMUA','TARA'];
 const rows=[];
 function event(test,at,zh,en,info={}){
  const exams=test==='UAT'?uat:[test];
  rows.push({index:rows.length,exams,at,title:[zh,en],source:test,...info});
 }
 function window(autumn,open,close,begin,end,scores,cn){
  const round=autumn?'oct':'jan',prefix=autumn?['10 月','October']:['1 月','January'];
  const item=(d,zh,en)=>event('UAT',d,prefix[0]+'场'+zh,prefix[1]+' '+en,{round});
  item(open,'开放预约','booking opens');
  item(close,'预约截止','booking closes');
  item(scores,'出分','results');
  event('UAT',begin,'考试窗口','Testing window',{round,end,region:'other',bookingUntil:close});
  for(const [id,start,last] of cn)event(id,start,'考试','Test day',{round,source:'UAT',region:'cn',end:last,bookingUntil:close});
 }
 event('UAT','2026-06-01T15:00+01:00','账号注册开放','Account registration opens');
 window(true,'2026-07-20T15:00+01:00','2026-09-28T18:00+01:00','2026-10-12','2026-10-16','2026-11-16',[
  ['ESAT','2026-10-12','2026-10-13'],['TARA','2026-10-14'],['TMUA','2026-10-15','2026-10-16']
 ]);
 window(false,'2026-10-28T15:00+00:00','2026-12-21T18:00+00:00','2027-01-04','2027-01-08','2027-02-08',[
  ['ESAT','2027-01-06'],['TARA','2027-01-07'],['TMUA','2027-01-08']
 ]);
 event('STEP','2027-03-01','考点开始报名','Centre registration opens');
 event('STEP','2027-05-04','考点提交截止','Centre registration closes',{note:['考点可能提前截止','Centres may close earlier']});
 event('STEP','2027-06-14','第 2 卷','Paper 2');
 event('STEP','2027-06-21','第 3 卷','Paper 3');
 event('STEP','2027-08-12T08:00+01:00','出分','Results');
 event('AEA','2027-06-22','数学 9811','Mathematics 9811',{source:'tableAEA'});
 event('UCAT','2026-05-20T14:00+01:00','开放注册','Registration opens');
 event('UCAT','2026-06-23T14:00+01:00','开放预约','Booking opens');
 event('UCAT','2026-07-13','首个考试日','Testing starts');
 event('UCAT','2026-09-16T15:00+01:00','注册及预约截止','Registration and booking close');
 event('UCAT','2026-09-24','最后考试日','Last test day');
 event('LNAT','2026-08-01','开放注册与预约','Registration and booking open');
 event('LNAT','2026-09-01','首个考试日','Testing starts');
 const oxcam={unis:['oxford','cambridge'],track:'standard',note:['牛津、剑桥常规申请','Oxford and Cambridge · standard round']};
 event('LNAT','2026-09-15','预约截止','Booking deadline',oxcam);
 event('LNAT','2026-10-15','考试截止','Last test day',oxcam);
 event('LNAT','2026-12-31','考试截止','Last test day',{unis:['lse','ucl'],note:['LSE、UCL','LSE and UCL']});
 event('LNAT','2027-01-13','考试截止','Last test day',{unis:['oxford'],track:'foundation',note:['牛津法律预科','Oxford Law Foundation Year']});
 const mature={unis:['cambridge'],track:'mature',source:'camLaw',note:['剑桥成人 1 月申请批次','Cambridge · January mature round']};
 event('LNAT','2027-01-20','预约截止','Booking deadline',mature);
 event('LNAT','2027-01-25','考试截止','Last test day',mature);
 event('COLLEGE','2026-11-17','语言学','Linguistics',{source:'camA',subjects:['language']});
 event('COLLEGE','2026-11-18','建筑与设计','Architecture and Design',{source:'camA',subjects:['architecture','design']});
 event('COLLEGE','2026-11-19','现代与中世纪语言、历史与现代语言','Modern and Medieval Languages, History and Modern Languages',{source:'camA',subjects:['history','language']});
 const individual={
  CSAT:['按面试邀请安排','With the interview invitation','camCS'],
  COLLEGE:['其余学院评估按面试通知安排','Other assessments are scheduled by the college','camA'],
  UGAA:['通常在 3 月下旬，具体日期以邀请为准','Usually late March. Check the invitation.','ugaa'],
  TST:['10 月至次年 2 月，按月选场次','Monthly sittings from October to February','uclTst'],
  MPharm:['通常在 11 月至次年 4 月，按 UCL 药学院通知参加','Usually November to April. Check your invitation from the School of Pharmacy.','uclPharm']
 };
 function choices(uni,track,major='',related=false){
  const courses=g5Majors.matches(major,related);
  return Object.keys(data.tests).filter(id=>!data.legacy[id]&&courses.some(g=>g.exam===id&&(!uni||g.uni===uni)&&(
   uni==='oxford'?(g.type==='foundation')===(track==='foundation'):
   uni==='cambridge'&&track==='mature'?['ESAT','TMUA','LNAT'].includes(id):true
  )));
 }
 function schedule({uni='',exam='',region='cn',track='standard',major='',related=false},now=new Date()){
  const ids=choices(uni,track,major,related).filter(id=>!exam||id===exam);
  const courses=major?g5Majors.matches(major,related):[];
  const zone=region==='cn'?'Asia/Shanghai':'Europe/London';
  const today=clock.local(now,zone).date;
  const list=[];
  for(const row of rows){
   if(major&&row.subjects&&!row.subjects.includes(major))continue;
   const january=row.round==='jan'&&track==='standard';
   const applies=c=>row.exams.includes(c.exam)&&ids.includes(c.exam)&&(!january||!['oxford','cambridge'].includes(c.uni));
   const selected=courses.filter(applies);
   const exams=row.exams.filter(id=>ids.includes(id)&&(!major||selected.some(c=>c.exam===id)));
   if(!exams.length||row.region&&row.region!==region)continue;
   if(uni&&row.unis&&!row.unis.includes(uni))continue;
   if((uni||major)&&row.track&&row.track!==track)continue;
   if(major&&!uni&&row.unis&&!selected.some(c=>row.unis.includes(c.uni)))continue;
   if(row.round==='jan'&&['oxford','cambridge'].includes(uni)&&track==='standard')continue;
   const timed=row.at.includes('T');
   const {date:start,time}=timed?clock.local(new Date(row.at),zone):{date:row.at};
   const end=row.end||start;
   const ended=timed?+now>=Date.parse(row.at):end<today;
   const days=clock.diff(start,today);
   const universities=[...new Set(selected.map(g=>g.uni))];
   const hint=row.round==='jan'&&!uni?(major?[0,1].map(i=>universities.map(u=>data.schools[u][i]).join(' · ')):
    ['牛剑仅限符合条件的 1 月申请批次','Oxbridge only for eligible January applicants']):row.note;
   const source=data.sources[row.source]||admissionFiles.refs[row.source];
   const bookedOut=!!row.bookingUntil&&+now>=Date.parse(row.bookingUntil);
   list.push({...row,id:row.exams.join('-'),region,channel:'g5-'+row.index,exams,zone,start,time,end,ended,days,hint,source,bookedOut});
  }
  list.sort((a,b)=>a.start.localeCompare(b.start)||(a.time||'').localeCompare(b.time||''));
  const other=ids.filter(id=>individual[id]).flatMap(id=>{
   if(!major||id!=='COLLEGE')return [[id,...individual[id]]];
   if(['architecture','design'].includes(major))return [];
   return courses.filter(g=>g.exam===id).flatMap(g=>g.courses.map(c=>
    [id,c.zh+' · '+c.colleges[0],c.en+' · '+c.colleges[1],'camA']));
  });
  return {list,other};
 }
 return {schedule,choices,rows};
})();
