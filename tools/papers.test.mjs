import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8');
const {catalog,contests,rows,events}=runInNewContext(
 ['paper-catalog','physics-data','cie-data','math-papers','competition-data','contest-archives','math-archives'].map(read).join('\n')+
 '\n({catalog:paperCatalog,contests:contestCatalog,rows:{...sessions,...cieSessions,...mathsSessions},events:{...competitions,...contestArchives,...mathArchives}})'
);
test('All subjects have both syllabuses and correctly assigned AS and A2 components',()=>{
 const codes=new Set();
 for(const s of catalog){
  assert.equal(s.as,['economics','psychology'].includes(s.key)?'12':s.i===0?'1245':'123');
  assert.equal(s.a2,['economics','psychology'].includes(s.key)?'34':s.i===0?'3456':'45');
  for(const code of [s.ig,s.al]){
   assert.ok(!codes.has(code));
   codes.add(code);
   const series=Object.keys(rows).filter(k=>k.startsWith(code+'_'));
   if(code==='0266'){
    assert(s.igSpecimen);
    assert.deepEqual(series,['0266_p27']);
    assert.equal(Object.keys(rows['0266_p27'].files).length,4);
    continue;
   }
   assert.ok(series.length>=(s.i===0?19:code==='9990'?27:60),code);
   for(const season of ['m','s','w'])assert.ok(rows[code+'_'+season+'24']);
  }
 }
 assert.equal(codes.size,12);
});
test('Psychology papers and specimens each have their own mark scheme',()=>{
 const counts={as:0,a2:0};
 for(const [key,row] of Object.entries(rows)){
  if(!/^(0266|9990)_/.test(key))continue;
  for(const part of Object.keys(row.files).filter(k=>k.startsWith('qp'))){
   const number=part.slice(2);
   assert(row.files['ms'+number],key+' / '+number);
   if(key[5]!=='p')counts[Number(number[0])<=2?'as':'a2']++;
  }
 }
 assert(counts.as>=120&&counts.a2>=118);
});
test('Every question, key and insert belongs to the indicated syllabus, session and variant',()=>{
 const ids=new Set(catalog.flatMap(s=>[s.ig,s.al]));
 for(const [key,row] of Object.entries(rows)){
  assert.ok(ids.has(key.slice(0,4)),key);
  if(row.slug)assert.ok(row.slug.includes(key.slice(0,4))&&/^[a-z0-9-]+$/.test(row.slug));
  else if(key[5]==='p')assert.equal(new URL(row.base).hostname,'www.cambridgeinternational.org');
  else if(key.startsWith('9990_'))assert(['cdn.qualifiedquest.com','bestexamhelp.com','exam.now','pastpapers.papacambridge.com'].includes(new URL(row.base).hostname));
  else assert.equal(new URL(row.base).hostname,/^(9709|0580)_/.test(key)?'bestexamhelp.com':'cdn.qualifiedquest.com');
  assert.ok(Object.keys(row.files).some(k=>k.startsWith('qp')),key);
  for(const [k,file] of Object.entries(row.files)){
   assert.ok(file.startsWith(key+'_'+k.slice(0,2)),file);
   assert.match(file,/^[a-zA-Z0-9_%]+\.pdf$/);
   if(!k.slice(2))continue;
   const suffix=file.slice(12,-4);
   if(suffix.includes('%2B'))assert.ok(suffix.split('%2B').every(n=>n.startsWith(k.slice(2))),file);
   else assert.equal(Number(suffix.replace(/^o/,'0')),Number(k.slice(2)),file);
  }
 }
 assert.equal(rows['9700_m20'].files.qp22,'9700_m20_qp_22.pdf');
 for(const k of ['qp12','ms12']){
  const econ=rows['9708_s24'];
  assert.equal(new URL(econ.sources[k]).pathname.split('/').at(-1),econ.files[k]);
 }
});
test('Cambridge maths has paired papers, including the independently checked 33 and 41 files',()=>{
 let count=0;
 for(const [id,row] of Object.entries(rows)){
  if(!/^(0580|9709)_/.test(id))continue;
  for(const k of Object.keys(row.files).filter(k=>k.startsWith('qp'))){
   assert.ok(row.files['ms'+k.slice(2)],id+' '+k);
   count++;
  }
 }
 assert.ok(count>=448);
 assert.equal(rows['0580_s21'].files.ms33,'0580_s21_ms_33.pdf');
 assert.match(decodeURIComponent(rows['0580_s26'].sources.ms41),/June 2026 Mark Scheme +41\.pdf$/);
});
test('Verified alternative files preserve their exact syllabus, series and component',()=>{
 const alt=runInNewContext(read('paper-catalog')+'\n'+read('cie-sources')+'\nalternatePdf');
 const seen=new Set();
 for(const course of Object.values(rows))for(const file of Object.values(course.files)){
  const href=alt(file);
  if(!href)continue;
  const url=new URL(href);
  assert.equal(url.protocol,'https:');
  assert.ok(['exam.now','www.cienotes.com','bestexamhelp.com'].includes(url.hostname));
  assert.equal(url.pathname.split('/').at(-1),file);
  seen.add(file);
 }
 assert.equal(seen.size,2548);
 assert.equal(alt('9702_s26_ms_21.pdf'),'');
 assert.equal(alt('9700_w09_qp_32.pdf'),'');
 assert.equal(alt('9701_w03_ms.pdf'),'');
 assert.equal(alt('9702_s26_qp_14.pdf'),'https://bestexamhelp.com/exam/cambridge-international-a-level/physics-9702/2026/9702_s26_qp_14.pdf');
});
test('Mathematics keeps spring and autumn papers, keys and worked solutions together',()=>{
 const ids=contests.find(s=>s.key==='mathematics').events.map(e=>e[0]);
 const years=ids.flatMap(id=>Object.values(events[id].years));
 assert.equal(ids.length,9);
 assert.equal(years.length,231);
 const links=years.flatMap(row=>Object.values(row));
 assert.equal(links.length,814);
 assert.equal(new Set(links).size,links.length);
 for(const key of ['SA','SB','FA','FB']){
  const year=events.AMC10.years[2021];
  assert.ok(year[key]&&year[key+'Key']&&year[key+'Solutions']);
 }
 assert.equal(events.AMC8.years[2021],undefined);
 for(const event of ['JMC','IMC','SMC'])for(const row of Object.values(events[event].years)){
  assert.ok(row.QP&&row.MS&&row.Ext);
 }
});
test('All competition selectors resolve to official or licensed papers, with NEC samples separated',()=>{
 const ids=contests.flatMap(s=>s.events.map(e=>e[0]));
 assert.equal(ids.length,Object.keys(events).length);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ids){
  const {years,source}=events[id];
  assert.ok(Object.keys(years).length);
  assert.equal(new URL(source).protocol,'https:');
  for(const [year,files] of Object.entries(years)){
   if(id==='NEC')assert.ok(['Adam Smith','David Ricardo'].includes(year));
   else assert.match(year,/^(19|20)\d{2}$/);
   assert.ok(Object.keys(files).some(k=>['GrandTest','QP','QP1','A','MCQ','Combined','OQ','Micro','I','PaperA','SA','Jan'].includes(k)),id+year);
   for(const url of Object.values(files)){
    assert.equal(new URL(url).protocol,'https:');
    assert.doesNotMatch(url,/["<>\s]/);
   }
  }
 }
});
