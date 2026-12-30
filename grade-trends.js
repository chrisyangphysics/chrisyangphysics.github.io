'use strict';
// A component mark, an AS award and a weighted A Level award are different series.
// Keep the exact entry combination with the sitting, including carried AS codes.
const gradeTrends=(()=>{
 const boards={cie:'CIE',edexcel:'Edexcel',oxfordaqa:'OxfordAQA'};
 const subjects={mathematics:['Mathematics','数学','9709'],physics:['Physics','物理','9702'],chemistry:['Chemistry','化学','9701'],biology:['Biology','生物','9700'],economics:['Economics','经济','9708'],psychology:['Psychology','心理学','9990']};
 const grades=['A*','A','B','C','D','E'];
 const unitName=key=>{
  const math={MA01:'P1',MA02:'PSM1',MA03:'P2',MA04:'S2',MA05:'M2',WDM11:'D1'};
  if(math[key])return math[key];
  const prefix={WMA:'P',WST:'S',WME:'M'}[key.slice(0,3)];
  return prefix?prefix+key.at(-1):'Unit '+key.at(-1);
 };
 const kind=(board,key)=>board==='cie'?key.split('-')[0]:'unit';
 const options=(board,subject)=>Object.keys(boundaryData[board][subject]);
 const select=(board,subject,requested,preferred)=>{
  const keys=options(board,subject);
  if(subject==='psychology'&&board!=='cie'&&preferred==='cf'&&!keys.includes(requested)){
   return board==='edexcel'?'WPS03':'PS03';
  }
  return keys.includes(requested)?requested:
   keys.find(key=>kind(board,key)===preferred)||keys[0];
 };
 const dateStr=date=>Math.floor(date/100)+'.'+String(date%100).padStart(2,'0');
 const maxIndex=2;
 function metrics(rows,grade,percent){
  const index=grades.indexOf(grade)+3;
  const raw=row=>row[index];
  const value=row=>raw(row)==null?null:percent?100*raw(row)/row[maxIndex]:raw(row);
  return rows.map((row,i)=>{
   const date=row[0],prev=rows.find(r=>r[0]===date-100);
   const compare=prev&&value(prev)!=null&&value(row)!=null&&(percent||row[maxIndex]===prev[maxIndex]);
   return {date,raw:raw(row),value:value(row),max:row[maxIndex],code:row[1],i,
    change:compare?value(row)-value(prev):null,source:gradeSources[row[9]]};
  });
 }
 function calendar(board,sub,key,season){
  const rows=boundaryData[board][sub][key].filter(r=>!season||r[0]%100===season);
  const months=[...new Set(rows.map(r=>r[0]%100))].sort((a,b)=>a-b);
  if(!rows.length)return [];
  // Include missing sessions in the time axis. Do not invent a grade for a
  // cancelled exam or join a line across an unpublished combination.
  const first=rows[0][0],last=rows.at(-1)[0],axis=[];
  for(let y=Math.floor(first/100);y<=Math.floor(last/100);y++)for(const m of months){
   const date=y*100+m;
   if(date>=first&&date<=last)axis.push(date);
  }
  return axis;
 }
 function paperLink(board,sub,key,row){
  const [date,code]=row,year=Math.floor(date/100),month=date%100;
  if(board==='cie'){
   const params=new URLSearchParams({code:subjects[sub][2],year,series:month===6?'s':'w',route:key});
   const part=kind(board,key);
   if(part==='as')params.set('paper','as');
   if(part==='cf')params.set('paper','a2');
   const components=code.split(' ');
   if(part==='cf')components.pop();
   params.set(components.length===1?'variant':'components',components.join(','));
   return 'papers.html?'+params;
  }
  const id=board==='edexcel'?'edexcel':'aqa';
  const params=new URLSearchParams({board:id,subject:sub,level:'ial',year,month,unit:code});
  return 'exam-papers.html?'+params;
 }
 return {boards,subjects,grades,kind,options,select,unitName,dateStr,metrics,calendar,paperLink};
})();
