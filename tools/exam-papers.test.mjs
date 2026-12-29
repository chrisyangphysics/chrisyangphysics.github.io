import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const load=(names,expr)=>runInNewContext(
 names.map(name=>readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8')).join('\n')+'\n'+expr,
 {URLSearchParams});
const E=load(['exam-catalog'],'examBoards');
const {T,marks,links}=load(['grade-data','grade-trends','grade-links'],'({T:gradeTrends,marks:boundaryData,links:gradePapers})');
const subjects=['physics','chemistry','biology','economics','mathematics','psychology'];
for(const board of ['edexcel','aqa']){
 const files=load([board+'-papers'],'examFiles');
 test(board+' catalogue has real sessions for each offered course and distinguishes specimens',()=>{
  const ids=new Set(),papers=new Set(),schemes=new Set();
  for(const row of files){
   const [level,subject,date,code,form,qp,ms]=row;
   const id=row.slice(0,5).join(':');
   assert.equal(row.length,9,id);
   assert.ok(!ids.has(id)&&!papers.has(qp),id);
   ids.add(id);papers.add(qp);
   assert.ok(subjects.includes(subject)&&E.levels.includes(level),id);
   assert.ok(E.codes(board,subject,level).split(' ').includes(code.replace(/[AR]$/,'')),id);
   if(date===0)assert.ok(board==='aqa'&&!E.uk(level),id);
   else assert.match(String(date),/^20\d\d(01|06|10|11)$/,id);
   assert.match(form,/^[0-9A-Z]*$/);
   assert.ok(qp,id);
   if(subject==='psychology')assert.ok(ms,id);
   if(ms){assert.ok(!schemes.has(ms),id);schemes.add(ms)}
   for(const url of row.slice(5)){
    if(url===null)continue;
    const parsed=new URL(url);
    assert.equal(parsed.protocol,'https:');
    assert.equal(parsed.username+parsed.password,'');
    assert.doesNotMatch(url,/[\s"<>]/);
    assert.match(parsed.pathname,/\.pdf$/i);
   }
  }
  for(const url of schemes)assert.ok(!papers.has(url),url);
  for(const subject of subjects)for(const level of E.levels){
   const group=files.filter(([l,s])=>l===level&&s===subject);
   assert.equal(!!group.length,!!E.codes(board,subject,level),subject+' '+level);
   if(!group.length)continue;
   if(board==='aqa'&&level==='ig'&&subject==='economics')assert.ok(group.some(r=>!r[2]));
   else assert.ok(group.some(r=>r[2]),subject+' '+level);
   if(level==='ial')for(const stage of ['as','a2'])
    assert.ok(group.some(r=>r[2]&&E.unitStage(r[3])===stage),subject+' '+stage);
  }
  assert.ok(files.filter(r=>r[2]&&r[6]).length>=(board==='edexcel'?1509:772));
 });
 test(board+' grade trends link only to the indicated year, month, subject and variant',()=>{
  const b=board==='aqa'?'oxfordaqa':board;
  const units=new Set(files.filter(r=>r[0]==='ial'&&r[2]).map(r=>[r[1],r[2],r[3]].join(':')));
  for(const subject of subjects){
   let count=0;
   for(const [key,rows] of Object.entries(marks[b][subject])){
    for(const row of rows){
     const [date,unit]=row;
     const found=units.has([subject,date,unit].join(':'));
     assert.equal(!!links[b][subject][date]?.includes(key),found);
     if(!found)continue;
     count++;
     const p=new URL(T.paperLink(b,subject,key,row),'https://example.org/').searchParams;
     assert.deepEqual(['board','subject','level','unit','year','month'].map(k=>p.get(k)),
      [board,subject,'ial',unit,String(Math.floor(date/100)),String(date%100)]);
    }
   }
   assert.ok(count>0,subject);
  }
 });
 test(board+' retains distinct variants and matching solutions',()=>{
  const has=(d,c,f)=>files.find(r=>r[2]===d&&r[3]===c&&r[4]===f);
  if(board==='edexcel'){
   assert.notEqual(has(202510,'WPH11','01')[5],has(202510,'WPH11A','01A')[5]);
   assert.match(has(202510,'WPH11A','01A')[6],/01a/i);
   assert.ok(has(202201,'WEC13','01')[6]);
   assert.doesNotMatch(has(202506,'WME03','01')[5],/202501/);
  }else{
   for(const letter of 'ABCDE')assert.ok(has(202506,'7408','3B'+letter)[6]);
   assert.ok(has(201906,'CH05','')[6]);
   assert.ok(has(202511,'9260','1C')[6]);
  }
 });
}
test('Each 2019–2025 mainland boundary links to its exact component or set of question papers',()=>{
 let count=0;
 for(const [board,subjects] of Object.entries(marks)){
  for(const [subject,routes] of Object.entries(subjects)){
   for(const [route,rows] of Object.entries(routes))for(const [date] of rows){
    if(date<201901||date>202512)continue;
    assert.ok(links[board][subject][date]?.includes(route),[board,subject,route,date].join(' '));
    count++;
   }
  }
 }
 assert.ok(count>=1645);
});
test('Stage selection separates AS and A2, keeping flexible maths units accessible',()=>{
 for(const code of ['WPS01','WPS02','PS02','WMA12R','WPH13A','WEC12','CH02','PH02'])assert.equal(E.unitStage(code),'as',code);
 for(const code of ['WPS03','WPS04','PS03','WMA13A','WPH14','WEC13','CH03','MA03','WST02'])assert.equal(E.unitStage(code),'a2',code);
 for(const code of ['WME01','WST01A','WDM11'])assert.equal(E.unitStage(code),'both',code);
});
