import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const {guide,grades,time,events,legends}=runInNewContext(
 ['paper-catalog','competition-data','contest-archives','math-archives','competition-guide','math-marks','competition-marks','competition-time']
 .map(n=>readFileSync(new URL('../'+n+'.js',import.meta.url),'utf8')).join('\n')+
 '\n({guide:competitionGuide,grades:competitionMarks.resolve({...competitions,...contestArchives,...mathArchives}),time:competitionTime,events:contestCatalog.flatMap(s=>s.events.map(e=>e[0])),legends:competitionMarks.legends})');
const when=d=>time.agenda(guide,new Date(d));
const item=(d,id,region='cn')=>when(d).find(r=>r.id===id&&r.region===region);
test('Competition dates resolve to a catalogue entry, area, valid date and public source',()=>{
 const keys=new Set();
 for(const row of guide.schedule){
  assert.ok(events.includes(row.id)&&guide.regions[row.region]);
  const key=[row.id,row.start,row.region,row.channel].join('/');
  assert(!keys.has(key),key);keys.add(key);
  assert.equal(new URL(row.source).protocol,'https:');
  for(const date of [row.open,row.close,row.start,row.end].filter(Boolean))assert.equal(time.shift(date,0),date);
  assert(row.start<=row.end);
  if(row.close)assert(row.close<=row.end);
  if(row.open&&row.close)assert(row.open<row.close);
  if(row.group)assert(grades.some(g=>g.id===row.id&&g.key===row.group));
 }
 assert.deepEqual(new Set(guide.schedule.map(r=>r.id)),new Set(events));
 for(const row of guide.partial){
  assert.match(row.month,/^20\d\d-(0[1-9]|1[012])$/);
  assert.equal(row.start,undefined);
 }
});
test('IPsyO distinguishes qualification from its two July modules',()=>{
 const rows=when('2026-12-29T09:00Z').filter(r=>r.id==='IPsyO');
 assert.equal(rows.length,2);
 const [a,b]=rows;
 assert(a.qualification&&b.qualify);
 assert.deepEqual([a.open,a.close,a.start,b.start],['2027-01-01','2027-06-30','2027-07-10','2027-07-31']);
 const calendar=time.calendar(a,a.id,{open:'Open',close:'Qualify',exam:'A'});
 for(const day of ['20270101','20270630','20270710'])assert(calendar.includes('DTSTART;VALUE=DATE:'+day));
 assert(!calendar.includes('20270731'));
});
test('China countdown uses Beijing midnight and local exam times; UK dates remain independent',()=>{
 const b=d=>item(d,'BBO');
 assert.equal(b('2026-12-28T17:30Z').days,9);
 assert.equal(b('2027-01-05T16:00Z').next,'2027-01-07');
 assert.equal(b('2027-01-06T15:59Z').days,1);
 assert.equal(b('2027-01-06T16:00Z').days,0);
 assert.equal(b('2027-01-07T15:59Z').closed,false);
 assert.equal(b('2027-01-07T16:00Z').kind,'exam');
 assert.equal(b('2027-01-16T01:59Z').kind,'exam');
 assert.equal(b('2027-01-16T02:00Z').kind,'active');
 assert.equal(b('2027-01-16T03:30Z').kind,'past');
 assert.equal(item('2027-01-16T03:30Z','BBO','gb').kind,'active');
 assert.equal(item('2027-01-16T03:30Z','iBO','gb').kind,'open');
 assert.equal(item('2027-01-22T11:30Z','UKChO','gb').kind,'past');
 assert.equal(item('2027-01-22T10:30Z','UKChO').kind,'active');
 assert.equal(item('2026-12-29T17:01Z','CCC','ca').closed,true);
 assert.equal(time.diff('2027-03-29','2027-03-27'),2);
 assert.ok(when('2029-01-01').every(r=>r.ended));
 const months=['2027-02','2027-03','2028-02'];
 for(const date of ['2027-03','2027-02-28','2028-02-29','past'])assert.equal(time.validPeriod(date,months),date);
 for(const bad of ['2027-02-29','2027-03-00','2027-03-32','2027-04','2027-03-1','other']){
  assert.equal(time.validPeriod(bad,months),'upcoming');
 }
});
test('Filters include deadlines in a different month, overlapping windows and month-only dates',()=>{
 const test=when('2026-12-29T02:00Z');
 const nec=test.find(r=>r.id==='NEC'&&r.region==='us'&&r.start==='2027-01-02');
 assert(time.monthsFor([nec],[]).includes('2027-02'));
 assert(time.periodMatch(nec,'2027-02'));
 assert(time.periodMatch(nec,'2027-03-15'));
 assert(!time.periodMatch(nec,'2027-03-16'));
 assert(time.periodMatch(nec,'2026-11-02'));
 assert(time.monthsFor([],guide.partial).includes('2027-08'));
 assert.equal(test.find(r=>r.id==='BBO'&&r.region==='cn').examDays,18);
});
test('iCalendar includes only remaining deadlines, UTC exam times, exclusive end dates and UTF-8-safe folding',()=>{
 const now=new Date('2026-12-29T12:00Z');
 const ics=r=>time.calendar(r,'竞赛日历'.repeat(15)+', A;B',{close:'截止',open:'开放',exam:'考试'},now);
 const bio=ics(item(now,'BBO'));
 assert.match(bio,/DTSTART;VALUE=DATE:20270107\r\nDTEND;VALUE=DATE:20270108/);
 assert.match(bio,/DTSTART:20270116T020000Z\r\nDTEND:20270116T033000Z/);
 assert(bio.split('\r\n').every(s=>Buffer.byteLength(s)<=75));
 assert(bio.includes('\\, A\\;B'));
 assert.equal(ics(item('2027-01-06','BBO')).match(/BEGIN:VEVENT/g).length,2);
 assert.equal(ics(item('2027-01-08','BBO')).match(/BEGIN:VEVENT/g).length,1);
 assert.match(ics(item(now,'IEO','jp')),/DTEND;VALUE=DATE:20270815/);
});
test('Timed deadlines and exam starts preserve announced offsets and local daylight saving rules',()=>{
 const now=new Date('2026-12-29T10:00Z');
 const ics=r=>time.calendar(r,r.id,{close:'close',open:'open',exam:'exam'},now);
 const us=ics(item(now,'USABO','us'));
 assert.match(us,/DTSTART:20270203T210000Z/);
 assert.doesNotMatch(us,/DTEND|20261122/);
 assert.match(ics(item(now,'Semi','us')),/DTSTART:20270302T210000Z/);
 assert.match(ics(item(now,'NEC','cn')),/DTSTART:20270108T155900Z/);
 const ca=item(now,'CCC','ca');
 assert.equal(ca.cutTime,'12:00 EDT');
 assert.match(ics(ca),/DTSTART:20261229T160000Z/);
 assert.equal(item('2026-12-29T15:59Z','CCC','ca').closed,false);
 assert.equal(item('2026-12-29T16:01Z','CCC','ca').closed,true);
 assert.doesNotMatch(ics(item('2026-12-29T16:01Z','CCC','ca')),/SUMMARY:CCC · close/);
 const summer={...ca,close:null,start:'2027-06-03',end:'2027-06-03',time:'16:00–17:00'};
 assert.match(ics(summer),/DTSTART:20270603T200000Z\r\nDTEND:20270603T210000Z/);
 for(const row of when(now)){
  const entries=ics(row).split('BEGIN:VEVENT').slice(1);
  for(const entry of entries){
   assert.equal((entry.match(/DTSTART/g)||[]).length,1);
   assert.doesNotMatch(entry,/undefined|Invalid|NaN/);
  }
 }
});
test('Score rows have real linked sources, unique years and coherent series',()=>{
 assert.deepEqual(new Set(grades.map(g=>g.id)),new Set(events));
 for(const group of grades){
  for(const k of group.columns)assert.ok(legends[k]?.length===2,group.id+' '+k);
  const years=group.rows.map(r=>r.year);
  assert.equal(new Set(years).size,years.length);
  assert.deepEqual(years,years.slice().sort((a,b)=>a-b));
  for(const row of group.rows){
   assert.equal(new URL(row.href).protocol,'https:');
   assert.doesNotMatch(row.href,/undefined|[<>"\s]/);
   assert.equal(row.values.length,group.columns.length);
   const scores=row.values.filter(v=>v!=null);
   assert(scores.length&&scores.every(v=>Number.isFinite(v)&&v>=0&&(!group.percent||v<=100)));
   if(group.columns.includes('gold'))assert.deepEqual(scores,scores.slice().sort((a,b)=>b-a));
  }
 }
 const mark=(id,k,y)=>grades.find(g=>g.id===id&&g.key===k).rows.find(r=>r.year===y).values;
 assert.equal(mark('Bowl','cn1',2026)[1],30);
 assert.equal(mark('Bowl','cn2',2026)[1],36);
 assert.equal(mark('Bowl','top',2026)[1],40);
 assert.equal(mark('SPC','written',2026)[2],null);
 assert.equal(mark('IPC','online',2026)[0],22);
 assert.equal(mark('BBO','global',2024)[0],58.96);
 assert.equal(mark('IEO','individual',2025)[0],151.137);
 assert.deepEqual(Array.from(mark('IPsyO','individual',2025)),[274.67,262.67,239]);
 assert.deepEqual(Array.from(mark('IPsyO','individual',2026)),[346,323,248]);
 assert.equal(mark('AMC10','springA',2021)[0],103.5);
 assert.notEqual(mark('AMC10','springA',2021)[0],mark('AMC10','a',2021)[0]);
});
test('AIME calendar files remain separate for the two registration channels',()=>{
 const now=new Date('2026-12-01T00:00Z');
 const rows=when(now).filter(r=>r.id==='AIME'&&r.region==='cn');
 assert.equal(rows.length,2);
 const ids=rows.flatMap(row=>time.calendar(row,row.id,{close:'close',open:'open',exam:'exam'},now)
  .match(/^UID:.+$/gm));
 assert.equal(new Set(ids).size,ids.length);
 assert.ok(ids.length>=2);
});
