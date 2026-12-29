'use strict';
// Public IB PDFs only. May 2025 includes April exam dates. Filenames come from the
// published documents (including the three hyphens on Economics HL paper 3).
const ibCatalog=(()=>{
 const root='https://www.ibo.org/globalassets/new-structure/';
 const files=root+'university-admission/pdfs/subject-guides-documents/';
 const courses=[
  {i:1,key:'physics',en:'Physics',zh:'物理',
   specimen:root+'programmes/dp/pdfs/physics-hl-sl-specimen-papers-1a-2b-2-en.pdf',
   papers:[
    ['sl','1A','2025-04-29','6710','sl-sample-exam-paper-1a--physics.pdf','sl-mark-scheme-paper-1a--physics.pdf'],
    ['sl','1B','2025-04-29','6711','sl-sample-exam-paper-1b--physics.pdf','sl-mark-scheme-paper-1b--physics.pdf'],
    ['sl','2','2025-04-30','6712','sl-sample-exam-paper-2--physics.pdf','sl-mark-scheme-paper-2--physics.pdf'],
    ['hl','1A','2025-04-29','6707','hl-sample-exam-paper-1a--physics.pdf','hl-mark-scheme-paper-1a--physics.pdf'],
    ['hl','1B','2025-04-29','6708','hl-sample-exam-paper-1b--physics.pdf','hl-mark-scheme-paper-1b--physics.pdf'],
    ['hl','2','2025-04-30','6709','hl-sample-exam-paper-2--physics.pdf','hl-mark-scheme-paper-2--physics.pdf']
   ]},
  {i:2,key:'chemistry',en:'Chemistry',zh:'化学',
   specimen:root+'programmes/dp/pdfs/chemistry-hl-sl-specimen-papers-1a-2b-2-en.pdf',
   papers:[
    ['sl','1A','2025-05-16','6210','sl-sample-exam-paper-1a--chemistry.pdf','sl-mark-scheme-paper-1a--chemistry.pdf'],
    ['sl','1B','2025-05-16','6211','sl-sample-exam-paper-1b--chemistry.pdf','sl-mark-scheme-paper-1b--chemistry.pdf'],
    ['sl','2','2025-05-19','6212','sl-sample-exam-paper-2--chemistry.pdf','sl-mark-scheme-paper-2--chemistry.pdf'],
    ['hl','1A','2025-05-16','6207','hl-sample-exam-paper-1a--chemistry.pdf','hl-mark-scheme-paper-1a--chemistry.pdf'],
    ['hl','1B','2025-05-16','6208','hl-sample-exam-paper-1b--chemistry.pdf','hl-mark-scheme-paper-1b--chemistry.pdf'],
    ['hl','2','2025-05-19','6209','hl-sample-exam-paper-2--chemistry.pdf','hl-mark-scheme-paper-2--chemistry.pdf']
   ]},
  {i:3,key:'biology',en:'Biology',zh:'生物',
   specimen:root+'programmes/dp/pdfs/biology-hl-sl-specimen-papers-1a-2b-2-en.pdf',
   papers:[
    ['sl','1A','2025-05-12','6010','sl-sample-exam-paper-1a--biology.pdf','sl-mark-scheme-paper-1a--biology.pdf'],
    ['sl','1B','2025-05-12','6011','sl-sample-exam-paper-1b--biology.pdf','sl-mark-scheme-paper-1b--biology.pdf'],
    ['sl','2','2025-05-13','6012','sl-sample-exam-paper-2--biology.pdf','sl-mark-scheme-paper-2--biology.pdf'],
    ['hl','1A','2025-05-12','6007','hl-sample-exam-paper-1a--biology.pdf','hl-mark-scheme-paper-1a--biology.pdf'],
    ['hl','1B','2025-05-12','6008','hl-sample-exam-paper-1b--biology.pdf','hl-mark-scheme-paper-1b--biology.pdf'],
    ['hl','2','2025-05-13','6009','hl-sample-exam-paper-2--biology.pdf','hl-mark-scheme-paper-2--biology.pdf']
   ]},
  {i:4,key:'economics',en:'Economics',zh:'经济学',
   specimen:null,
   papers:[
    ['sl','1','2025-05-14','5211','sl-sample-exam-paper-1--economics.pdf','sl-mark-scheme-paper-1--economics.pdf'],
    ['both','2','2025-05-13','5206','sl-and-hl-sample-exam-paper-2--economics.pdf','sl-and-hl-mark-scheme-paper-2--economics.pdf'],
    ['hl','1','2025-05-14','5202','hl-sample-exam-paper-1--economics.pdf','hl-mark-scheme-paper-1--economics.pdf'],
    ['hl','3','2025-05-14','5209','hl-sample-exam-paper-3---economics.pdf','hl-mark-scheme-paper-3--economics.pdf']
   ]},
  {i:5,key:'psychology',en:'Psychology',zh:'心理学',
   specimen:null,
   papers:[
    ['sl','1','2025-05-07','5809','sl-sample-exam-paper-1--psychology.pdf','sl-mark-scheme-paper-1--psychology.pdf'],
    ['sl','2','2025-05-08','5810','sl-sample-exam-paper-2--psychology.pdf','sl-and-hl-mark-scheme-paper-2--psychology.pdf'],
    ['hl','1','2025-05-07','5806','hl-sample-exam-paper-1--psychology.pdf','hl-mark-scheme-paper-1--psychology.pdf'],
    ['hl','2','2025-05-08','5807','hl-sample-exam-paper-2--psychology.pdf','sl-and-hl-mark-scheme-paper-2--psychology.pdf'],
    ['hl','3','2025-05-08','5803','hl-sample-exam-paper-3--psychology.pdf','hl-mark-scheme-paper-3--psychology.pdf']
   ]},
  {i:0,key:'math-aa',en:'Mathematics AA',zh:'数学 AA',
   specimen:root+'university-admission/pdfs/dp-mathematics-analysis-and-approaches-specimen-papers-en.pdf',
   papers:[
    ['sl','1','2025-05-15','7109','sl-sample-exam-paper-1--mathematics-analysis-and-approaches.pdf','sl-mark-scheme-paper-1--mathematics-analysis-and-approaches.pdf'],
    ['sl','2','2025-05-16','7110','sl-sample-exam-paper-2--mathematics-analysis-and-approaches.pdf','sl-mark-scheme-paper-2--mathematics-analysis-and-approaches.pdf'],
    ['hl','1','2025-05-15','7106','hl-sample-exam-paper-1--mathematics-analysis-and-approaches.pdf','hl-mark-scheme-paper-1--mathematics-analysis-and-approaches.pdf'],
    ['hl','2','2025-05-16','7107','hl-sample-exam-paper-2--mathematics-analysis-and-approaches.pdf','hl-mark-scheme-paper-2--mathematics-analysis-and-approaches.pdf'],
    ['hl','3','2025-05-21','7108','hl-sample-exam-paper-3--mathematics-analysis-and-approaches.pdf',null]
   ]},
  {i:0,key:'math-ai',en:'Mathematics AI',zh:'数学 AI',
   specimen:root+'university-admission/pdfs/dp-mathematics-applications-and-interpretation-specimen-papers-en.pdf',
   papers:[
    ['sl','1','2025-05-15','7309','sl-sample-exam-paper-1--mathematics-applications-and-interpretation.pdf','sl-mark-scheme-paper-1--mathematics-applications-and-interpretation.pdf'],
    ['sl','2','2025-05-16','7310','sl-sample-exam-paper-2--mathematics-applications-and-interpretation.pdf','sl-mark-scheme-paper-2--mathematics-applications-and-interpretation.pdf'],
    ['hl','1','2025-05-15','7306','hl-sample-exam-paper-1--mathematics-applications-and-interpretation.pdf','hl-mark-scheme-paper-1--mathematics-applications-and-interpretation.pdf'],
    ['hl','2','2025-05-16','7307','hl-sample-exam-paper-2--mathematics-applications-and-interpretation.pdf','hl-mark-scheme-paper-2--mathematics-applications-and-interpretation.pdf'],
    ['hl','3','2025-05-21','7308','hl-sample-exam-paper-3--mathematics-applications-and-interpretation.pdf','hl-mark-scheme-paper-3--mathematics-applications-and-interpretation.pdf']
   ]}
 ];
 return courses.map(course=>({
  ...course,
  papers:course.papers.map(([level,number,date,id,question,mark])=>({
   level,number,date,code:'2225–'+id,session:'2025-05',
   question:files+question,mark:mark?files+mark:null
  }))
 }));
})();
const ibPapersFor=(course,level)=>course.papers.filter(r=>r.level==='both'||r.level===level)
 .sort((a,b)=>a.number.localeCompare(b.number));
const ibUrl=(course,level)=>'ib-papers.html?subject='+course.key+'&level='+level;
if(typeof module!=='undefined')module.exports={ibCatalog,ibPapersFor,ibUrl};
