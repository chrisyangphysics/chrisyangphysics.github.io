import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import data from '../exam-calendar-data.js';
import C from '../exam-plan.js';
import X from '../exam-export.js';

const index=C.catalogue(data);
const all=Array.from(index.values());
const china=C.preferences(data);
const ids=keys=>keys.map(k=>'2027/'+k);
const schedule=(keys,location=china)=>C.schedule(index,ids(keys),data,location);
const exam=(key,location)=>{const a=schedule([key],location);assert.equal(a.length,1,key);return a[0]};
const physics=['cie-z5/9702/42','cie-z5/9702/22','cie-z5/9702/52'];
const ial=['ed-ial-january/WPH11 01','ed-ial-january/WCH11 01'];
const mixed=[...physics,...ial,'ap-ap/Biology','ox-Nov/9215/2','cie-z5/0400/02'];
const ap=n=>'ap-ap/'+n;
const sections=s=>s.replace(/\r\n /g,'').split('BEGIN:VEVENT\r\n').slice(1).map(v=>v.split('END:VEVENT')[0]);

test('2027 timetable counts include regional variants and explicitly delimited windows',()=>{
 const expected={CAIE:[2620,95,200],Edexcel:[1410,158,209],OxfordAQA:[221,27,6],'AQA UK':[412,56,36],OCR:[574,80,10],WJEC:[676,79,0],AP:[78,39,0]};
 assert.equal(all.length,5991);
 assert.equal(all.filter(p=>p.end).length,461);
 assert.equal(Object.keys(data.sources).length,62);
 assert.deepEqual(new Set(all.map(p=>p.board)),new Set(Object.keys(expected)));
 for(const [board,[records,subjects,windows]] of Object.entries(expected)){
  const a=all.filter(p=>p.board===board);
  assert.equal(a.length,records,board);
  assert.equal(new Set(a.map(p=>p.subject)).size,subjects,board);
  assert.equal(a.filter(p=>p.end).length,windows,board);
 }
 const docs=JSON.parse(readFileSync(new URL('exams/sources.json',import.meta.url)));
 assert.equal(data.revision,docs.checked);
 const urls=new Set(Object.values(docs.urls));
 for(const [k,s]of Object.entries(data.sources)){
  assert.ok(s.version&&s.board&&s.series&&s.region&&s.count>0,k);
  assert.equal(urls.has(s.url),true,k);
  if(s.times)assert.equal(urls.has(s.times),true,k);
  assert.equal(all.filter(p=>p.src===k).length,s.count,k);
  assert.equal(!!s.provisional,k==='ox-Nov');
 }
 for(const v of [...urls,...Object.values(data.pages)])assert.equal(new URL(v).protocol,'https:');
 assert.ok(data.pages.ib&&data.pages.qcaa);
 assert.ok(!all.some(p=>p.board==='CAIE'&&p.series==='Nov'));
});

test('all records have valid codes, dates, centre times, IDs and a public source',()=>{
 assert.throws(()=>C.catalogue({...data,rows:[data.rows[0],data.rows[0]]}),/Duplicate paper/);
 for(const p of all){
  assert.ok(p.code.trim()&&p.subject&&p.paper&&p.course&&p.info.version,p.id);
  assert.equal(C.iso(C.dateMs(p.start)),p.start,p.id);
  assert.equal(Boolean(p.end),p.slot==='WINDOW',p.id);
  if(p.end){
   assert.ok(p.end>=p.start&&p.end>='2027-01-01',p.id);
   assert.equal(C.iso(C.dateMs(p.end)),p.end,p.id);
  }
  const tim=C.timing(p,data,china);
  assert.ok(tim.until>tim.at,p.id);
  assert.equal(C.today(tim.at,tim.offset),p.start,p.id);
  assert.match(tim.time,/^(?:[0-2]\d:[0-5]\d)?$/);
  if(['WINDOW','DAY'].includes(p.slot)||p.board==='CAIE')assert.equal(tim.time,'',p.id);
  if(!p.mins)assert.ok(['WINDOW','DAY'].includes(p.slot)||p.code==='AP 70',p.id);
 }
});

test('Zone 5 selects individual AS and A Level components without adding other practical variants',()=>{
 const group={board:['CAIE'],series:['Jun'],region:['Zone 5'],subject:['Physics'],course:['AS','A Level']};
 const p=C.search(all,group,'物理 9702');
 assert.deepEqual(p.map(v=>v.code).sort(),['9702/12','9702/22','9702/33','9702/34','9702/42','9702/52']);
 assert.deepEqual(C.search(all,{...group,code:['9702/34','9702/42']}).map(v=>v.code).sort(),['9702/34','9702/42']);
 assert.equal(C.search(all,group,'9702/42').length,1);
 const a=schedule(physics);
 assert.deepEqual(a.map(v=>[v.start,v.slot,v.alert]),[['2027-05-10','PM',''],['2027-05-12','PM','clash'],['2027-05-12','PM','clash']]);
 assert.equal(a[0].mins,120);
 assert.match(a[0].url,/766283-june-2027-zone-5-timetable\.pdf#page=\d+/);
 assert.equal(C.search(all,{...group,region:['Zone 5','Zone 4']},'9702/42').length,2);
 assert.equal(C.search(all,{...group,series:['Mar']}).length,0);
});

test('Edexcel IAL, international GCSE, R and non-R are separate. Only known starts have clocks',()=>{
 assert.equal(C.search(all,{board:['Edexcel'],course:['IAL'],subject:['Physics','Chemistry'],series:['Jan']}).length,12);
 const a=schedule(ial);
 assert.deepEqual(a.map(p=>[p.start,p.time,p.offset,p.alert]),[['2027-01-11','14:00',480,'same'],['2027-01-11','17:00',480,'same']]);
 assert.equal(C.timingText(a[0]),'AM · 14:00 UTC+08:00');
 assert.equal(exam('ed-ial-summer/WPH11 01').time,'13:00');
 assert.equal(exam('ed-ial-october/WPH11 01').time,'16:00');
 assert.equal(exam('ed-int-gcse-r-paper-summer/4PH1 1PR').time,'13:00');
 assert.equal(exam('ed-int-gcse-summer/4PH1 1P').time,'16:00');
 assert.equal(exam('ed-intgcse-november/4PH1 1P').time,'17:00');
 for(const place of ['Other','Bahrain'])assert.equal(exam(ial[0],{...china,place}).time,'');
 const key=all.find(p=>p.src==='ed-int-gcse-summer'&&p.slot==='PM');
 if(key)assert.equal(C.timing(key,data,china).time,'');
});

test('OxfordAQA is independent of UK AQA. Regional starts, UK summer time and provisional dates',()=>{
 assert.equal(exam('ox-Jan/PH01').time,'15:00');
 const nov=exam('ox-Nov/9215/2');
 assert.equal(nov.info.provisional,true);
 assert.equal(nov.time,'');
 assert.equal(exam('ox-Nov/9203/2').time,'15:00');
 assert.equal(exam('wal-wales/1420U30-1').time,'');
 const uk=exam('aqa-aqal/7408/1');
 assert.equal(uk.time,'09:00');
 assert.equal(uk.offset,60);
 assert.match(new Date(uk.at).toISOString(),/^2027-05-21T08:00/);
 assert.ok(all.some(p=>p.board==='OCR'&&p.series==='Nov'&&C.timing(p,data,china).offset===0));
});

test('AP published local times across offsets, deadlines and school-day boundaries',()=>{
 const biology=exam(ap('Biology'));
 assert.deepEqual([biology.start,biology.time,biology.offset,biology.mins],['2027-05-03','13:00',480,180]);
 assert.equal(Object.keys(data.ap.offsets).length,24);
 for(const offset of Object.keys(data.ap.offsets)){
  const p=exam(ap('Biology'),{...china,offset});
  assert.equal(p.time,data.ap.offsets[offset][1]);
  assert.equal(C.today(p.at,p.offset),p.start);
  assert.equal(C.countdown(p,C.dateMs(p.start)-p.offset*60000-1),'1 天');
  assert.equal(C.countdown(p,C.dateMs(p.start)-p.offset*60000),'今天');
  assert.equal(C.status(p,p.at-1).state,'today');
  assert.equal(C.status(p,p.at).state,'active');
  assert.equal(C.status(p,p.until).state,'past');
 }
 assert.equal(C.status(exam(physics[0]),Date.parse('2027-05-09T16:00:00Z')).state,'today');
 assert.equal(C.status(exam(physics[0]),Date.parse('2027-05-10T16:00:00Z')).state,'past');
});

test('selection is anonymous, survives timetable revisions and reports withdrawn entries',()=>{
 const s=C.serialize(new Set(ids([...mixed,'removed'])),china);
 assert.deepEqual(Object.keys(JSON.parse(s)),['version','ids','place','offset']);
 const stored=C.fromSaved(data,index,s);
 assert.deepEqual(stored.ids,ids(mixed));
 assert.deepEqual(stored.missing,['2027/removed']);
 assert.deepEqual(C.fromSaved(data,index,'bad JSON'),{ids:[],missing:[],...china});
 assert.deepEqual(C.preferences(data,{place:'Invalid',offset:'UTC5'}),china);
 assert.equal(schedule([...mixed,...mixed]).length,mixed.length);
 const updated=C.catalogue({...data,rows:data.rows.map(r=>r[0]==='cie-z5'&&r[3]==='9702/42'?r.with(5,'2027-05-11'):r)});
 assert.equal(C.schedule(updated,stored.ids,data,china).find(p=>p.id===ids(physics)[0]).start,'2027-05-11');
});

test('multiple boards, subjects, windows and expired exams retain independent countdowns',()=>{
 const list=schedule(mixed);
 const now=Date.parse('2027-01-07T00:00:00Z');
 const {first,subjects}=C.upcoming(list,now);
 assert.equal(first.code,'WCH11 01');
 assert.equal(C.countdown(first,now,true),'4 days');
 assert.equal(subjects.length,new Set(list.map(p=>p.subject)).size);
 assert.equal(subjects.find(p=>p.subject==='Physics').code,'WPH11 01');
 const win=list.find(p=>p.end);
 assert.equal(C.status(win,now).state,'window');
 assert.equal(win.alert,'');
 assert.equal(C.upcoming(list,Date.parse('2027-12-31')).first,undefined);
 const clash=schedule(['ox-Jan/PH01',ial[1]]);
 assert.deepEqual(clash.map(p=>p.alert),['clash','clash']);
});

test('one projection drives the text, images, PDF and RFC 5545 events, without hidden selection loss',()=>{
 for(const en of [true,false]){
  const model=X.project(schedule(mixed),data,en);
  const raw=X.calendar(model,Date.parse('2026-12-30T11:00:00Z')),events=sections(raw),memo=X.text(model);
  assert.equal(events.length,mixed.length);
  assert.equal(model.exams.length,events.length);
  assert.equal(new Set(events.map(s=>s.match(/^UID:(.+)/m)[1])).size,mixed.length);
  assert.ok(raw.endsWith('END:VCALENDAR\r\n'));
  for(const line of raw.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75,line);
  for(const [i,e] of model.exams.entries()){
   const ve=events[i];
   for(const val of [e.date,e.title,e.session,e.version,e.note]){
    assert.ok(memo.includes(val),val);
    assert.ok(ve.replace(/\\([\\,;])/g,'$1').includes(val),val);
   }
   for(const link of e.links){assert.ok(memo.includes(link));assert.ok(ve.includes(link))}
   assert.ok(ve.includes('STATUS:'+(e.p.info.provisional?'TENTATIVE':'CONFIRMED')));
  }
  const one=code=>events[model.exams.findIndex(e=>e.p.code===code)];
  assert.match(one('9702/42'),/DTSTART;VALUE=DATE:20270510\r\nDTEND;VALUE=DATE:20270511/);
  assert.match(one('0400/02'),/DTSTART;VALUE=DATE:20270101\r\nDTEND;VALUE=DATE:20270501/);
  assert.match(one('WPH11 01'),/DTSTART:20270111T090000Z\r\nDTEND:20270111T103000Z/);
  assert.match(one('AP 20'),/DTSTART:20270503T050000Z/);
  assert.match(one('9215/2'),/STATUS:TENTATIVE/);
  assert.ok(!raw.includes('9702/33')&&!memo.includes('9702/33'));
 }
});

test('unknown and approximate durations never create invented end times',()=>{
 const list=schedule([ap('Networking'),ap('Chinese Language and Culture')]);
 assert.equal(list.length,2);
 assert.ok(list.every(p=>p.mins<=0));
 const raw=X.calendar(X.project(list,data,true));
 assert.ok(!raw.includes('DTEND:'));
 assert.equal(sections(raw).length,2);
 assert.equal(X.fold('甲、乙；'.repeat(40)).replace(/\r\n /g,''),'甲、乙；'.repeat(40));
});
