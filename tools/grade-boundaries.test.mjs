import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const read=name=>readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8');
const {T,data,sources,papers}=runInNewContext(['grade-data','grade-trends','grade-links'].map(read).join('\n')+
 '\n({T:gradeTrends,data:boundaryData,sources:gradeSources,papers:gradePapers})',{URLSearchParams});
test('The three boards have six subjects, dated, ordered grades and identifiable sources',()=>{
 const all=new Set();
 for(const b of Object.keys(T.boards)){
  for(const s of Object.keys(T.subjects)){
   const routes=T.options(b,s);
   assert.ok(routes.length);
   for(const key of routes){
    let prev=0;
    for(const row of data[b][s][key]){
     const [d,code,m]=row;
     assert.ok(d>prev&&d>=201606&&d%100<=12&&d%100>0);
     prev=d;
     assert.match(code,/^[A-Z0-9 ]+$/);
     const marks=row.slice(3,9);
     assert.ok(marks.every((n,i)=>!i&&n===null||Number.isInteger(n)&&n>0&&n<=(marks[i-1]??m)));
     if(b==='cie'&&/^(as|paper)-/.test(key))assert.equal(marks[0],null);
     const src=new URL(sources[row[9]]);
     assert.equal(src.protocol,'https:');
     assert.ok(['www.cambridgeinternational.org','bestexamhelp.com','www.oxfordaqa.com','qualifications.pearson.com'].includes(src.hostname));
     assert.match(src.pathname,/\.pdf$/i);
     all.add(src.href);
    }
   }
  }
 }
 assert.equal(all.size,sources.length);
 assert.ok(all.size>=130);
});
test('China variants and carried AS marks stay separate from linear entries',()=>{
 const c=data.cie.physics;
 assert.deepEqual(Array.from(c['al-1'].at(-1).slice(0,5)),[202606,'14 24 37 44 54',260,210,186]);
 assert.equal(c['al-1'].find(v=>v[0]===202411)[1],'13 23 35 43 53');
 assert.equal(c['al-1'].find(v=>v[0]===202406)[1],'12 22 33 42 52');
 assert.equal(c['cf-j1'].at(-1)[1],'44 54 62');
 assert.equal(c['cf-n1'].at(-1)[1],'44 54 72');
 assert.equal(c['as-1'].at(-1)[3],null);
 assert.equal(c['as-1'].at(-1)[4],104);
 const target=new URL(T.paperLink('cie','physics','cf-j1',c['cf-j1'].at(-1)),'https://example.org');
 assert.equal(target.searchParams.get('components'),'44,54');
 assert.ok(!data.cie.biology['al-1'].some(v=>v[0]===202511));
 assert.ok(T.calendar('cie','biology','al-1',0).includes(202511));
 assert.equal(T.select('edexcel','psychology',null,'cf'),'WPS03');
 assert.equal(T.select('oxfordaqa','psychology',null,'cf'),'PS03');
 assert.equal(T.select('cie','psychology',null,'cf'),'cf-j');
 const psych=data.cie.psychology;
 assert.deepEqual(Array.from(psych['al-main'].at(-1).slice(0,5)),[202606,'12 22 32 42',240,157,141]);
 assert.equal(psych['cf-j'].at(-1)[1],'32 42 88');
 assert.equal(psych['cf-n'].at(-1)[1],'32 42 98');
 assert.equal(data.edexcel.psychology.WPS01.find(row=>row[0]===202506)[4],27);
 assert.equal(data.oxfordaqa.psychology.PS03.at(-1)[4],64);
 assert.equal(data.edexcel.physics.WPH11.at(-1)[1],'WPH11A');
 assert.equal(data.edexcel.mathematics.WMA11.at(-1)[4],46);
 assert.equal(data.oxfordaqa.physics.PH01.at(-1)[4],60);
});
test('Year-on-year changes require the same month and scale, absent scores stay absent',()=>{
 const econ=data.cie.economics['al-main'];
 const mark=T.metrics(econ,'A*',false).find(v=>v.date===202306);
 assert.equal(mark.change,null);
 const score=T.metrics(econ,'A*',true).find(v=>v.date===202306);
 assert.equal(typeof score.change,'number');
 assert.equal(T.metrics(data.cie.physics['as-1'],'A*',false).at(-1).value,null);
 assert.equal(T.metrics(data.cie.physics['al-1'],'A*',false).at(-1).change,8);
 assert.equal(T.metrics(data.cie.physics['al-1'],'A*',false).find(v=>v.date===202106).change,null);
 assert.equal(T.metrics(econ,'A*',false).at(-1).raw,119);
});
test('Links to papers are derived from actual question-paper records',()=>{
 assert.ok(papers.cie.physics[202606].includes('al-1'));
 execFileSync(process.execPath,[fileURLToPath(new URL('./grade-links.mjs',import.meta.url)),'--check']);
});
