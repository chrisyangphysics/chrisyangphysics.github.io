import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const {ibCatalog,ibPapersFor,ibUrl}=createRequire(import.meta.url)('../ib-catalog.js');
const subject=key=>ibCatalog.find(c=>c.key===key);

test('IB papers, markschemes and separate specimens have distinct public IB addresses',()=>{
 const files=new Set(),codes=new Set();
 const add=url=>{
  assert.match(url,/^https:\/\/www\.ibo\.org\/globalassets\/new-structure\/[a-z0-9-\/]+\.pdf$/);
  assert(!files.has(url),url);
  files.add(url);
 };
 for(const c of ibCatalog){
  if(c.specimen){
   add(c.specimen);
   assert.match(c.specimen,/specimen-papers/);
  }
  for(const r of c.papers){
   assert(!codes.has(r.code));
   codes.add(r.code);
   assert.match(r.code,/^2225–\d{4}$/);
   assert.equal(r.session,'2025-05');
   assert.match(r.date,/^2025-0[45]-\d\d$/);
   assert.equal(new Date(r.date).toISOString().slice(0,10),r.date);
   add(r.question);
   const q=new URL(r.question).pathname.split('/').pop();
   const variant=c.key==='math-aa'?'mathematics-analysis-and-approaches':c.key==='math-ai'?'mathematics-applications-and-interpretation':c.key;
   const prefix=r.level==='both'?'sl-and-hl':r.level;
   assert.equal(q.replace('---economics','--economics'),prefix+'-sample-exam-paper-'+r.number.toLowerCase()+'--'+variant+'.pdf');
   if(!r.mark){assert.equal(r.code,'2225–7108');continue}
   if(c.key==='psychology'&&r.number==='2'){
    assert.equal(r.mark,r.question.replace(/(sl|hl)-sample-exam/,'sl-and-hl-mark-scheme'));
    if(r.level==='sl')add(r.mark);
    else assert.equal(r.mark,c.papers.find(p=>p.level==='sl'&&p.number==='2').mark);
    continue;
   }
   add(r.mark);
   assert.equal(r.mark,r.question.replace('sample-exam','mark-scheme').replace('---economics','--economics'));
  }
 }
 assert.equal(codes.size,37);
 assert.equal(files.size,77);
});
test('IB stage links preserve subject, level and paper order across the two maths tracks',()=>{
 const urls=new Set();
 for(const c of ibCatalog)for(const level of ['sl','hl']){
  const slug=ibUrl(c,level);
  urls.add(slug);
  const url=new URL(slug,'https://example.org/');
  assert.equal(url.pathname,'/ib-papers.html');
  assert.equal(url.searchParams.get('subject'),c.key);
  assert.equal(url.searchParams.get('level'),level);
  assert.deepEqual(ibPapersFor(c,level).map(r=>r.number),[1,2,3].includes(c.i)?['1A','1B','2']:level==='hl'?['1','2','3']:['1','2']);
 }
 assert.equal(urls.size,14);
});
test('Economics SL and HL use the same paper 2 but distinct paper 1 files',()=>{
 const e=subject('economics'),sl=ibPapersFor(e,'sl'),hl=ibPapersFor(e,'hl');
 assert.equal(sl[1],hl[1]);
 assert.equal(sl[1].code,'2225–5206');
 assert.notEqual(sl[0].question,hl[0].question);
 assert(hl[2].question.endsWith('hl-sample-exam-paper-3---economics.pdf'));
 assert(hl[2].mark.endsWith('hl-mark-scheme-paper-3--economics.pdf'));
});
