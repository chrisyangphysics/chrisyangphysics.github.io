'use strict';
const host='https://pastpapers.papacambridge.com/';
const defaultPdf=host+'directories/CAIE/CAIE-pastpapers/upload/';
const series={w:'Oct / Nov',s:'May / Jun',m:'Feb / Mar'};
const archive=Object.entries({...sessions,...cieSessions}).map(([key,row])=>{
 const numbers=[...new Set(Object.keys(row.files).filter(k=>/^(ms|qp)\d/.test(k)).map(k=>k.slice(2)))].sort((a,b)=>a-b);
 return {...row,code:key.slice(0,4),year:'20'+key.slice(-2),season:key[5],numbers};
}).sort((a,b)=>b.year-a.year||b.season.localeCompare(a.season));
const [year,season,paper,query]=['year','series','paper','query'].map(byId);
const subjectFor=value=>paperCatalog.find(s=>s.ig===value||s.al===value);
let code,subject,limit,stage;

function choose(value,filter=''){
 subject=subjectFor(value)||paperCatalog[0];
 const ig=value!==subject.al;
 code=ig?subject.ig:subject.al;
 stage=ig?'ig':['as','a2'].find(k=>k===filter||filter&&subject[k].includes(filter[0]))||'';
 showArchive(subject,stage);
 byId('official').href='https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-'+
  (ig?'igcse-':'international-as-and-a-level-')+subject.key+'-'+code+'/past-papers/';
 const rows=archive.filter(r=>r.code===code);
 const all=()=>new Option(dual('All','全部'),'');
 year.replaceChildren(all());
 for(const y of new Set(rows.map(r=>r.year)))year.add(new Option(y,y));
 paper.replaceChildren(all());
 const current=ig?(subject.ig==='0455'?'12':'123456'):subject.as+subject.a2;
 for(const n of [...new Set(rows.flatMap(r=>r.numbers.map(n=>n[0])))].sort()){
  if(!ig&&stage&&!subject[stage].includes(n))continue;
  paper.add(new Option(current.includes(n)?'Paper '+n:'P'+n+' · '+dual('Legacy','旧卷'),n));
 }
 const example=stage==='a2'?subject.a2[0]+'2':'22';
 query.placeholder=example+', s24, '+code+'_s24_qp_'+example;
}

function external(url,text,cls='',title=''){
 return '<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+url+'" title="'+title+'">'+text+'</a>';
}
function action(file,type,base){
 const qp=type==='qp';
 if(!file)return '<div class="file missing">'+(qp?'QP':'MS')+' — <span>暂缺</span></div>';
 const label=qp?'QP <span>试卷</span>':'MS <span>答案</span>';
 if(base)return '<div class="file">'+external(base+file,label,'download '+type,file)+'</div>';
 const url=defaultPdf+file;
 const alternate=alternatePdf(file);
 if(alternate)return '<div class="file">'+external(alternate,label,'download '+type,file)+
  external(url,english?'Backup':'备用','preview','PapaCambridge · '+file)+'</div>';
 return '<div class="file">'+external(host+'download_file.php?files='+encodeURIComponent(url),label,'download '+type,file)+external(url,'PDF','preview','Preview · 预览 '+file)+'</div>';
}
function section({year,season,files,numbers,slug,base,archive}){
 const prefix=base||defaultPdf;
 const links=[['gt','GT <span>分数线</span>'],['er','ER <span>考官报告</span>'],['ms','MS <span>合并答案</span>']]
  .map(([k,label])=>files[k]?external(alternatePdf(files[k])||prefix+files[k],label):'').join('');
 const source=external(archive||host+'papers/caie/'+slug,(base?'Qualified Quest':'Source')+' <span>来源目录</span>');
 return '<section><div class="heading"><h2>'+year+' · '+series[season]+'</h2><div class="links">'+links+source+'</div></div>'+
  numbers.map(n=>{
   const insert=files['in'+n];
   return '<div class="row"><div class="ident"><strong class="num">'+code+' / '+n+'</strong>'+
    (insert?external(alternatePdf(insert)||prefix+insert,'Insert <span>附页</span>'):'')+'</div><div class="actions">'+
    action(files['qp'+n],'qp',base)+action(files['ms'+n]||files.ms,'ms',base)+'</div></div>';
  }).join('')+'</section>';
}
function matchesPaper(n,r,q){
 const p=paper.value;
 if(stage&&stage!=='ig'&&!subject[stage].includes(n[0]))return false;
 if(p&&!n.startsWith(p))return false;
 if(/^\d{1,2}$/.test(q))return n.startsWith(q);
 return [r.year,r.files['qp'+n],r.files['ms'+n],r.files['in'+n],code+'/'+n].some(v=>v?.toLowerCase().includes(q));
}
function render(reset=true){
 if(reset)limit=3;
 byId('back').href='index.html#'+subject.key+(stage?'-'+stage:'')+'-files';
 const q=query.value.trim().toLowerCase().replace(/\.pdf$/,'').replace(/^(?:p|paper)\s*(?=\d)/,'').replace(/\s*\/\s*/g,'/');
 const matches=[];
 for(const r of archive){
  if(r.code!==code||year.value&&year.value!==r.year||season.value&&season.value!==r.season)continue;
  const numbers=r.numbers.filter(n=>matchesPaper(n,r,q));
  if(numbers.length)matches.push({...r,numbers});
 }
 const total=matches.reduce((sum,m)=>sum+m.numbers.filter(n=>m.files['qp'+n]).length,0);
 byId('count').innerHTML=total+' papers <span>份试卷</span> · '+matches.length+' series <span>个考季</span>';
 byId('results').innerHTML=matches.slice(0,limit).map(section).join('')||'<p>No results. <span>没有匹配的卷号，请调整筛选条件。</span></p>';
 byId('more').hidden=limit>=matches.length;
 const state={code};
 if(stage==='as'||stage==='a2')state.paper=stage;
 for(const el of [year,season,paper])if(el.value)state[el.id]=el.value;
 if(/^\d{1,2}$/.test(q))state.variant=q;
 saveFilters(state);
}
subjectPicker.onchange=()=>{
 const next=paperCatalog.find(s=>s.key===subjectPicker.value);
 location.href=paperUrl(next,stage);
};
choose(params.get('code'),params.get('paper')||'');
for(const el of [year,season,paper]){
 if([...el.options].some(o=>o.value===params.get(el.id)))el.value=params.get(el.id);
 el.onchange=()=>render();
}
if(/^\d{1,2}$/.test(params.get('variant')))query.value=params.get('variant');
query.oninput=()=>{
 const match=query.value.trim().toLowerCase().match(/^(\d{4})(?:\s*\/\s*|_(?:[msw]\d{2}_(?:qp|ms|in)_)?)(\d{0,2})/);
 if(match&&subjectFor(match[1])){
  const [,next,n]=match;
  if(next!==code||n&&stage!=='ig'&&!subject[stage]?.includes(n[0]))choose(next,n);
  year.value=season.value=paper.value='';
 }
 render();
};
document.querySelector('form').onreset=e=>{e.preventDefault();year.value=season.value=paper.value=query.value='';render()};
document.querySelector('form').onsubmit=e=>e.preventDefault();
byId('more').onclick=()=>{limit+=5;render(false)};
render();
archiveReady();
