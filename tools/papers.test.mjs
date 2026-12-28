import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8');
const {catalog,rows,events}=runInNewContext(
 ['paper-catalog','physics-data','cie-data','competition-data','contest-archives'].map(read).join('\n')+
 '\n({catalog:paperCatalog,rows:{...sessions,...cieSessions},events:{...competitions,...contestArchives}})'
);
test('All subjects have both syllabuses and correctly assigned AS and A2 components',()=>{
 const codes=new Set();
 for(const s of catalog){
  assert.equal(s.as,s.key==='economics'?'12':'123');
  assert.equal(s.a2,s.key==='economics'?'34':'45');
  for(const code of [s.ig,s.al]){
   assert.ok(!codes.has(code));
   codes.add(code);
   const series=Object.keys(rows).filter(k=>k.startsWith(code+'_'));
   assert.ok(series.length>=60,code);
   for(const season of ['m','s','w'])assert.ok(rows[code+'_'+season+'24']);
  }
 }
 assert.equal(codes.size,8);
});
test('Every question, key and insert belongs to the indicated syllabus, session and variant',()=>{
 const ids=new Set(catalog.flatMap(s=>[s.ig,s.al]));
 for(const [key,row] of Object.entries(rows)){
  assert.ok(ids.has(key.slice(0,4)),key);
  if(row.slug)assert.ok(row.slug.includes(key.slice(0,4))&&/^[a-z0-9-]+$/.test(row.slug));
  else assert.equal(new URL(row.base).hostname,'cdn.qualifiedquest.com');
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
});
test('All competition selectors resolve to official documents, with NEC samples separated',()=>{
 const ids=catalog.flatMap(s=>s.events.map(e=>e[0]));
 assert.equal(ids.length,Object.keys(events).length);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ids){
  const {years,source}=events[id];
  assert.ok(Object.keys(years).length);
  assert.equal(new URL(source).protocol,'https:');
  for(const [year,files] of Object.entries(years)){
   if(id==='NEC')assert.ok(['Adam Smith','David Ricardo'].includes(year));
   else assert.match(year,/^20\d{2}$/);
   assert.ok(Object.keys(files).some(k=>['QP','QP1','A','MCQ','Combined','OQ','Micro'].includes(k)),id+year);
   for(const url of Object.values(files)){
    assert.equal(new URL(url).protocol,'https:');
    assert.doesNotMatch(url,/["<>\s]/);
   }
  }
 }
});
