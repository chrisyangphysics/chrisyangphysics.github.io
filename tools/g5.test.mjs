import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const {data,majors,files,dates,clock}=runInNewContext(
 ['competition-time','g5-data','g5-archive','g5-calendar']
 .map(n=>readFileSync(new URL('../'+n+'.js',import.meta.url),'utf8')).join('\n')+
 '\n({data:g5Data,majors:g5Majors,files:admissionFiles,dates:g5Calendar,clock:competitionTime})'
);
const schools=Object.keys(data.schools);
const now=new Date('2026-12-29T10:00:00Z');
const schedule=(options={},asOf=now)=>dates.schedule(options,asOf).list;
const codes=(key,uni,related=false)=>Array.from(majors.matches(key,related).filter(g=>g.uni===uni),g=>g.exam+' '+g.type);
function validSource(href){
 const url=new URL(href);
 assert.equal(url.protocol,'https:');
 assert(!/undefined|\s|[<>]/.test(href),href);
}
test('2027 G5 course routes use official sources, valid modules and current tests only',()=>{
 assert.deepEqual(schools,['oxford','cambridge','imperial','lse','ucl']);
 assert.equal(data.entry,2027);
 for(const url of Object.values(data.sources))validSource(url);
 for(const [id,t] of Object.entries(data.tests)){
  assert(t[0]&&t[1]&&data.sources[t[4]],id);
  if(t[5])validSource(t[5]);
  if(data.legacy[id])assert(!data.legacy[data.legacy[id]]&&files.papers[id]);
  else assert(data.groups.some(g=>g.exam===id));
 }
 for(const {uni,exam,type,source,combo,courses} of data.groups){
  assert(schools.includes(uni)&&data.tests[exam]&&!data.legacy[exam]&&data.status[type]&&courses.length);
  assert.equal(!!combo,exam==='ESAT');
  assert(!combo||data.modules[combo]);
  validSource(data.sources[source]);
  assert(dates.choices(uni,type==='foundation'?'foundation':'standard').includes(exam));
  for(const c of courses){
   assert(c.zh&&c.en);
   if(c.code)assert.match(c.code,/^[A-Z0-9]{4}( [A-Z0-9]{4})*$/);
   if(exam==='COLLEGE')assert(c.colleges[0]&&c.colleges[1],c.en);
  }
 }
});
test('Every major resolves to actual courses. Joint courses are opt-in for core subjects',()=>{
 assert.equal(majors.lookup.size,42);
 const all=new Set();
 for(const [key,major] of majors.lookup){
  for(const flag of [false,true]){
   const rows=majors.matches(key,flag);
   assert(rows.length&&major.zh&&major.en,key);
   for(const r of rows){
    assert(r.courses.length&&r.type!=='foundation'&&r.type!=='invited');
    for(const c of r.courses)all.add(c);
   }
   for(const s of schools)for(const [,,zh,en,src]of majors.exclusions(key,s,flag)){
    assert(zh&&en&&data.sources[src]);
   }
  }
 }
 for(const g of data.groups)if(!['invited','foundation'].includes(g.type)){
  for(const c of g.courses)assert(all.has(c),g.uni+' '+c.en+' not reachable from major selector');
 }
 assert.equal(majors.matches('<unknown>').length,0);
 assert.deepEqual(codes('cs','oxford'),['TMUA required']);
 assert.deepEqual(codes('cs','cambridge'),['TMUA required','CSAT college']);
 assert.deepEqual(codes('cs','imperial'),['TMUA required']);
 assert.deepEqual(codes('cs','ucl'),['TARA required']);
 assert.deepEqual(codes('cs','lse'),[]);
 assert.equal(majors.exclusions('cs','lse').length,0);
 assert.deepEqual(codes('psychology','oxford'),['TARA required']);
 assert.deepEqual(codes('psychology','cambridge'),['COLLEGE college']);
 for(const [uni,ids] of [['ucl',['C800','C810','CB86','CB87']],['lse',['C800']]]){
  const rows=majors.exclusions('psychology',uni);
  assert.deepEqual(Array.from(rows,r=>r[6]),ids);
  assert(rows.every(r=>r[5]===majors.notListed&&new URL(data.sources[r[4]]).hostname==='www.'+uni+'.ac.uk'));
 }
 assert.equal(majors.exclusions('cs','ucl',true)[0][3],'Philosophy and Computer Science BA');
 assert.deepEqual(codes('maths','cambridge'),['TMUA required','STEP offer']);
 assert.deepEqual(codes('maths','imperial'),['TMUA required','STEP conditional']);
 assert.deepEqual(codes('maths','ucl'),['STEP alternative','AEA alternative']);
 assert(codes('maths','ucl',true).includes('TARA required'));
 assert.deepEqual(codes('maths','lse'),['TMUA recommended']);
 assert.deepEqual(codes('economics','lse'),['TMUA required']);
 assert.deepEqual(codes('economics','lse',true),['TMUA required','TMUA recommended']);
 assert.deepEqual(codes('history','cambridge'),['COLLEGE college']);
 assert(majors.matches('english')[0].courses[0].colleges[0].includes('Gonville'));
 assert.equal(majors.exclusions('music','oxford')[0][5][1],'Video');
 assert.equal(majors.exclusions('architecture','ucl')[0][5][1],'Portfolio');
});
test('Different application routes cannot leak into other subjects, departments or test modules',()=>{
 assert.deepEqual(codes('medicine','cambridge'),['UCAT required']);
 assert(majors.matches('medicine').every(g=>g.courses.every(c=>c.code==='A100')));
 assert.deepEqual(codes('veterinary','cambridge'),['ESAT required']);
 assert(majors.matches('law').every(g=>g.exam==='LNAT'&&g.type==='required'));
 assert.deepEqual(codes('physics','cambridge'),['ESAT required','TMUA required','STEP offer']);
 assert.deepEqual(codes('physics','imperial'),['ESAT required']);
 assert.deepEqual(codes('chemistry','imperial'),[]);
 assert.equal(majors.exclusions('chemistry','imperial').length,1);
 assert.equal(majors.exclusions('bioengineering','imperial')[0][5],majors.noTest);
 assert.equal(majors.exclusions('chemistry','ucl')[0][5],majors.notListed);
 assert.deepEqual(Array.from(majors.exclusions('physics','ucl'),r=>r[6]),['F300','F303']);
 assert.equal(majors.matches('chemistry')[0].courses[0].en,'Natural Sciences');
 const modules=(major,uni)=>majors.matches(major).find(g=>g.uni===uni)?.combo;
 assert.equal(modules('chemical','imperial'),'chemistry');
 assert.equal(modules('chemical','oxford'),'physics');
 assert.equal(modules('chemical','cambridge'),'any');
 assert.equal(modules('biology','imperial'),'bio');
 assert.equal(modules('design','imperial'),'maths');
 assert.equal(modules('electrical','ucl'),'any');
 assert.deepEqual(codes('mechanical','ucl'),['TARA required']);
});
test('Practice and dates follow the chosen subject without adding tests from unrelated courses',()=>{
 assert.deepEqual([...majors.testsFor('cs')],['TMUA','TARA','CSAT']);
 assert.deepEqual([...majors.testsFor('medicine')],['UCAT']);
 assert.deepEqual([...majors.testsFor('economics',false,'ucl')],['TMUA']);
 assert.deepEqual([...majors.testsFor('maths',false,'ucl')],['STEP','AEA']);
 assert.deepEqual([...dates.choices('','standard','cs')].sort(),['CSAT','TARA','TMUA']);
 assert(!schedule({major:'chemistry'}).some(r=>r.round==='jan'));
 assert(!schedule({major:'physics',exam:'TMUA'}).some(r=>r.round==='jan'));
 assert(schedule({major:'physics',exam:'ESAT'}).find(r=>r.round==='jan').hint[1].includes('Imperial'));
 assert(!schedule({major:'law'}).some(r=>r.track==='foundation'));
 assert(schedule({major:'cs',uni:'cambridge',track:'mature'}).some(r=>r.round==='jan'));
 const english=dates.schedule({major:'english'},now);
 assert.equal(english.list.length,0);
 assert.match(english.other[0][2],/Gonville/);
 assert.deepEqual(Array.from(schedule({major:'architecture'}),r=>r.start),['2026-11-18']);
});
test('Every published G5 file has a distinct institutional link with no template URLs',()=>{
 const urls=[...Object.values(files.refs),...files.step.map(r=>r[3])];
 for(const [id,rows]of Object.entries(files.papers)){
  const keys=new Set();
  for(const [year,topic,links]of rows){
   assert(year===0||year>=2000&&year<data.entry,id);
   assert(!keys.has([year,topic].join('/')),id+' '+year+' '+topic);
   keys.add([year,topic].join('/'));
   assert(Object.keys(links).length>0);
   urls.push(...Object.values(links));
  }
 }
 const sites=['uat-wp.s3.eu-west-2.amazonaws.com','www.ocr.org.uk','www.maths.ox.ac.uk','www.physics.ox.ac.uk','qualifications.pearson.com','www.lse.ac.uk','step.maths.org','lnat.ac.uk','openclimb.io','www.undergraduate.study.cam.ac.uk'];
 for(const u of urls){
  validSource(u);
  assert.match(u,/\.(zip|pdf)$/i);
  assert(sites.includes(new URL(u).hostname),u);
 }
 assert.equal(new Set(urls).size,urls.length);
 assert.equal(urls.length,338);
 assert.equal(urls.filter(u=>/\.zip$/i.test(u)).length,8);
 for(const id of ['BMAT','ENGAA','NSAA','TSA'])assert(files.papers[id].every(r=>r[1]==='s1'));
 const pat=files.papers.PAT.find(r=>r[0]===2024)[2];
 assert(pat.report&&!pat.qp);
 for(let y=2016;y<=2023;y++){
  const pair=files.papers.TMUA.filter(r=>r[0]===y&&['p1','p2'].includes(r[1]));
  assert.equal(pair.length,2);
  assert(pair.every(r=>r[2].qp&&r[2].solution));
 }
});
test('OCR STEP boundaries keep papers, grades and years separate',()=>{
 assert.deepEqual(Array.from(files.step,r=>r[0]),[2019,2020,2021,2022,2023,2024,2025,2026]);
 for(const [,s2,s3,source] of files.step){
  assert.equal(new URL(source).hostname,'www.ocr.org.uk');
  for(const values of [s2,s3]){
   assert.equal(values.length,4);
   assert(values.every((v,i)=>Number.isInteger(v)&&v>0&&v<(values[i-1]||121)));
  }
 }
 assert.deepEqual([...files.step.at(-1)[1]],[84,62,52,34]);
 assert.deepEqual([...files.step.at(-1)[2]],[80,56,48,30]);
});

test('Standard Oxbridge UAT sittings exclude January, with separate January applicant routes',()=>{
 for(const uni of ['oxford','cambridge']){
  for(const test of ['ESAT','TMUA']){
   const rows=schedule({uni,exam:test});
   assert(rows.some(r=>r.round==='oct'));
   assert(!rows.some(r=>r.round==='jan'));
  }
 }
 assert(schedule({uni:'oxford',track:'foundation',exam:'ESAT'}).some(r=>r.start==='2027-01-06'));
 assert(!dates.choices('oxford','foundation').includes('TMUA'));
 assert(!dates.choices('cambridge','mature').includes('UCAT'));
 assert(schedule({uni:'cambridge',track:'mature',exam:'TMUA'}).some(r=>r.start==='2027-01-08'));
 for(const [exam,day]of [['ESAT','06'],['TARA','07'],['TMUA','08']]){
  const rows=schedule({uni:'ucl',exam});
  assert(rows.some(r=>r.start==='2027-01-'+day&&r.end===r.start&&r.days===Number(day)+2&&!r.ended));
  assert(!rows.some(r=>r.start==='2027-01-04'));
  const uk=schedule({uni:'ucl',exam,region:'other'});
  assert(uk.some(r=>r.start==='2027-01-04'&&r.end==='2027-01-08'));
 }
});
test('G5 calendar uses local deadlines, never gives invitation-only tests invented times, and exports ICS',()=>{
 const uk=schedule({region:'other',exam:'ESAT'});
 const cn=schedule({exam:'ESAT'});
 const closed=cn.find(r=>r.at.startsWith('2026-12-21'));
 assert.equal(closed.start,'2026-12-22');
 assert.equal(closed.time,'02:00');
 assert.equal(cn.find(r=>r.at.startsWith('2026-09-28')).time,'01:00');
 assert.equal(uk.find(r=>r.at===closed.at).time,'18:00');
 const endsAt=t=>schedule({exam:'ESAT'},new Date(t)).find(r=>r.at===closed.at).ended;
 assert.equal(endsAt('2026-12-21T17:59:59Z'),false);
 assert.equal(endsAt('2026-12-21T18:00:00Z'),true);
 const ics=r=>clock.calendar(r,r.exams.join('/'),{exam:r.title[1]},now);
 assert.match(ics(closed),/DTSTART:20261221T180000Z/);
 const jan=cn.find(r=>r.start==='2027-01-06');
 assert.equal(jan.bookedOut,true);
 assert.equal(schedule({exam:'ESAT'},new Date('2026-12-21T17:59:59Z')).find(r=>r.start===jan.start).bookedOut,false);
 assert.match(ics(jan),/DTSTART;VALUE=DATE:20270106\r\nDTEND;VALUE=DATE:20270107/);
 assert.match(ics(uk.find(r=>r.start==='2027-01-04')),/DTEND;VALUE=DATE:20270109/);
 for(const exam of ['CSAT','MPharm','UGAA','TST']){
  const r=dates.schedule({exam},now);
  assert.equal(r.list.length,0);
  assert.equal(r.other[0][0],exam);
 }
 for(const event of schedule()){
  validSource(event.source);
  assert(event.start<=event.end);
  assert.equal(clock.shift(event.start,0),event.start);
  assert(event.exams.every(id=>data.tests[id]&&!data.legacy[id]));
 }
});
test('LNAT deadlines and STEP dates stay tied to the relevant institution and round',()=>{
 const last=(uni,track)=>schedule({uni,exam:'LNAT',track}).at(-1)?.start;
 assert.equal(last('cambridge'),'2026-10-15');
 assert.equal(last('oxford'),'2026-10-15');
 assert.equal(last('oxford','foundation'),'2027-01-13');
 assert.equal(last('cambridge','mature'),'2027-01-25');
 assert.equal(last('ucl'),'2026-12-31');
 assert.equal(last('lse'),'2026-12-31');
 assert.equal(last('imperial'),undefined);
 const row=schedule({uni:'cambridge',exam:'STEP'});
 assert.deepEqual(Array.from(row,r=>r.start),['2027-03-01','2027-05-04','2027-06-14','2027-06-21','2027-08-12']);
 assert.equal(row.at(-1).time,'15:00');
});
