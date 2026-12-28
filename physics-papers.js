'use strict';
const byId=id=>document.getElementById(id);
try{
 const pref=k=>localStorage.getItem('caie.9702.22.'+k);
 document.documentElement.classList.toggle('dark',pref('theme')==='dark');
 document.documentElement.classList.toggle('en',pref('zh')==='0');
}catch{}
const host='https://pastpapers.papacambridge.com/';
const pdf=host+'directories/CAIE/CAIE-pastpapers/upload/';
const series={w:'Oct / Nov',s:'May / Jun',m:'Feb / Mar'};
const archive=Object.entries(sessions).map(([key,{slug,files}])=>{
 const numbers=[...new Set(Object.keys(files).filter(k=>/^(ms|qp)\d/.test(k)).map(k=>k.slice(2)))].sort((a,b)=>a-b);
 return {code:key.slice(0,4),year:'20'+key.slice(-2),season:key[5],slug,files,numbers};
}).sort((a,b)=>b.year-a.year||b.season.localeCompare(a.season));
const params=new URLSearchParams(location.search);
const controls=['year','series','paper','query'].map(byId);
const [year,season,paper,query]=controls;
let code,limit=3;
function choose(value){
 code=value==='9702'?'9702':'0625';
 const ig=code==='0625';
 for(const button of document.querySelectorAll('[data-code]'))button.setAttribute('aria-pressed',button.dataset.code===code);
 byId('official').href='https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-'+(ig?'igcse-physics-0625':'international-as-and-a-level-physics-9702')+'/past-papers/';
 year.replaceChildren(new Option('All · 全部',''));
 for(const y of new Set(archive.filter(r=>r.code===code).map(r=>r.year)))year.add(new Option(y,y));
 paper.replaceChildren(new Option('All · 全部',''));
 if(!ig){paper.add(new Option('AS · P1–3','as'));paper.add(new Option('A2 · P4–5','a2'))}
 for(let n=1;n<=6;n++)paper.add(new Option(!ig&&n===6?'P6 · Legacy 旧卷':'Paper '+n,n));
}
function external(url,text,cls='',title=''){
 return '<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+url+'" title="'+title+'">'+text+'</a>';
}
function action(file,type){
 if(!file)return '<div class="file">— <span>暂缺</span></div>';
 const label=type==='qp'?'QP <span>试卷</span> ↓':'MS <span>答案</span> ↓';
 return '<div class="file">'+external(host+'download_file.php?files='+encodeURIComponent(pdf+file),label,'download '+type,file)+external(pdf+file,'PDF ↗','preview','Preview · 预览 '+file)+'</div>';
}
function section({year,season,files,numbers,slug}){
 const links=[['gt','GT <span>分数线</span>'],['er','ER <span>考官报告</span>'],['ms','MS <span>合并答案</span>']]
  .map(([k,label])=>files[k]?external(pdf+files[k],label):'').join('');
 return '<section><div class="heading"><h2>'+year+' · '+series[season]+'</h2><div class="links">'+links+
 external(host+'papers/caie/'+slug,'Source <span>来源目录</span> ↗')+'</div></div>'+
 numbers.map(n=>'<div class="row"><strong class="num">'+code+' / '+n+'</strong><div class="actions">'+action(files['qp'+n],'qp')+action(files['ms'+n]||files.ms,'ms')+'</div></div>').join('')+'</section>';
}
function render(reset=true){
 if(reset)limit=3;
 byId('stageLinks').hidden=code!=='9702';
 for(const btn of document.querySelectorAll('[data-stage]')){
  const level=paper.value.length===1?(Number(paper.value)<=3?'as':paper.value==='6'?'legacy':'a2'):paper.value;
  btn.setAttribute('aria-pressed',btn.dataset.stage===level);
 }
 const stage=code==='0625'?'ig':['as','a2'].includes(paper.value)?paper.value:'';
 byId('back').href='index.html#physics'+(stage?'-'+stage:'')+'-files';
 query.placeholder='22, s24, '+code+'_s24_qp_22';
 const q=query.value.trim().toLowerCase().replace(/\.pdf$/,'').replace(/^(?:p|paper)\s*(?=\d)/,'');
 const matches=[];
 for(const r of archive){
  if(r.code!==code||year.value&&year.value!==r.year||season.value&&season.value!==r.season)continue;
  const numbers=r.numbers.filter(n=>{
   const p=paper.value;
   if(p&&!(p==='as'?+n[0]<=3:p==='a2'?['4','5'].includes(n[0]):n.startsWith(p)))return false;
   if(/^\d{1,2}$/.test(q))return n.startsWith(q);
   return [r.year,r.files['qp'+n],r.files['ms'+n],code+'/'+n].some(v=>v?.toLowerCase().includes(q));
  });
  if(numbers.length)matches.push({...r,numbers});
 }
 const total=matches.reduce((sum,m)=>sum+m.numbers.filter(n=>m.files['qp'+n]).length,0);
 byId('count').innerHTML=total+' papers <span>份试卷</span> · '+matches.length+' series <span>个考季</span>';
 byId('results').innerHTML=matches.slice(0,limit).map(section).join('')||'<p>No results. <span>没有匹配的卷号，请调整筛选条件。</span></p>';
 byId('more').hidden=limit>=matches.length;
 const state=new URLSearchParams({code});
 for(const el of [year,season,paper])if(el.value)state.set(el.id,el.value);
 if(location.protocol!=='file:')history.replaceState(null,'','?'+state);
}
for(const btn of document.querySelectorAll('[data-stage]'))btn.onclick=()=>{
 paper.value=btn.dataset.stage;query.value='';render();
};
choose(params.get('code'));
for(const el of controls){
 if(el!==query&&Array.from(el.options).some(o=>o.value===params.get(el.id)))el.value=params.get(el.id);
 el.oninput=()=>{
  if(el===query){
   const match=query.value.trim().match(/^(0625|9702)[_/]/);
   if(match&&match[1]!==code){choose(match[1]);season.value=''}
  }
  render();
 };
}
for(const button of document.querySelectorAll('[data-code]'))button.onclick=()=>{
 choose(button.dataset.code);query.value=season.value='';render();
};
document.querySelector('form').onreset=e=>{e.preventDefault();for(const el of controls)el.value='';render()};
document.querySelector('form').onsubmit=e=>e.preventDefault();
byId('more').onclick=()=>{limit+=5;render(false)};
render();
