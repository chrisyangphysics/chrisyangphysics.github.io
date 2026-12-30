import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const file=name=>new URL('../'+name+'.js',import.meta.url);
const read=name=>readFileSync(file(name),'utf8');
const {tables,T,cie}=runInNewContext(['physics-data','cie-data','math-papers','grade-data','grade-trends'].map(read).join('\n')+
 '\n({tables:boundaryData,T:gradeTrends,cie:{...sessions,...cieSessions,...mathsSessions}})');
const available={};
for(const board of Object.keys(tables)){
 available[board]={};
 const name=board==='oxfordaqa'?'aqa':board;
 const papers=board==='cie'||!existsSync(file(name+'-papers'))?[]:
  runInNewContext(read(name+'-papers')+'\nexamFiles');
 const questionPapers=new Set(papers.filter(row=>row[0]==='ial'&&row[5]).map(row=>row[1]+'-'+row[2]+'-'+row[3]));
 for(const [subject,groups] of Object.entries(tables[board])){
  const keys=available[board][subject]={};
  for(const [key,rows] of Object.entries(groups)){
   for(const row of rows){
    const [d,code]=row;
    let found;
    if(board==='cie'){
     const entry=T.subjects[subject][2]+'_'+(d%100===6?'s':'w')+String(d).slice(2,4);
     const components=code.split(' ');
     if(key.startsWith('cf-'))components.pop();
     found=components.every(c=>cie[entry]?.files['qp'+c]);
    }else found=questionPapers.has(subject+'-'+d+'-'+code);
    if(found)(keys[d]??=[]).push(key);
   }
  }
 }
}
const result="'use strict';\n// Regenerate with node tools/grade-links.mjs after updating either archive.\nconst gradePapers="+JSON.stringify(available)+";\n";
if(process.argv.includes('--check')){
 if(read('grade-links')!==result)throw Error('Stale links from boundaries to question papers');
}else writeFileSync(file('grade-links'),result);
