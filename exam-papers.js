'use strict';
(()=>{
 const $=id=>document.getElementById(id),E=examBoards;
 const query=new URLSearchParams(location.search);
 const board=query.get('board')==='aqa'?'aqa':'edexcel';
 const choose=(value,options,defaultValue)=>options.includes(value)?value:defaultValue;
 const subs={physics:['Physics','物理'],chemistry:['Chemistry','化学'],biology:['Biology','生物'],psychology:['Psychology','心理学'],economics:['Economics','经济'],mathematics:['Mathematics','数学']};
 let sub=choose(query.get('subject'),Object.keys(subs),'physics');
 let level=choose(query.get('level'),E.levels,'ial');
 const selectedUnit=query.get('unit')||'';
 let stage=level==='ial'?choose(query.get('stage'),['as','a2'],selectedUnit&&E.unitStage(selectedUnit)==='a2'?'a2':'as'):'';
 let en=false,limit=3,rows=[];
 try{
  const pref=k=>localStorage.getItem('caie.9702.22.'+k);
  en=pref('zh')==='0';
  document.documentElement.classList.toggle('dark',pref('theme')==='dark');
 }catch{}
 document.documentElement.classList.toggle('en',en);
 document.documentElement.lang=en?'en':'zh-CN';
 const t=(zh,eng)=>en?eng:zh;
 const all=t('全部','All'),spec=t('样卷','Specimen');
 const month=m=>t(m+' 月',({1:'Jan',6:'Jun',10:'Oct',11:'Nov'})[m]);
 const year=d=>d?String(Math.floor(d/100)):'specimen';
 const unique=values=>[...new Set(values)];
 const baseUnit=u=>u.replace(/[AR]$/,'');
 const unitKey=r=>level==='ial'?r[3]:r[3]+'/'+r[4];
 const num=r=>level==='ial'?(board==='edexcel'?baseUnit(r[3])+'/'+r[4]:r[3]):unitKey(r);
 const valid=(b,s,l)=>!!E.codes(b,s,l);
 const codeOrder=c=>E.codes(board,sub,level).split(' ').indexOf(baseUnit(c));
 function filterSelect(id,items,value){
  $(id).replaceChildren(...items.map(([k,n])=>new Option(n,k,false,k===value)));
 }
 function init(){
  if(!valid(board,sub,level))level=level==='ig'&&valid(board,sub,'gcse')?'gcse':'al';
  const intl=!E.uk(level);
  const [name,zh]=subs[sub];
  const title=E.title(board,level)+(intl?'':' UK');
  document.title=title+' · '+(en?name+' past papers':zh+'历年真题')+' | Chris’s Utopia';
  $('programme').textContent=title+' · '+E.labels[level];
  $('title').textContent=(en?name:zh)+t('试卷',' papers');
  $('back').href='index.html#'+sub+'-files';
  const dest=(b,uk)=>{
   const l=uk?(intl?level==='ig'?'gcse':stage==='as'?'as':'al':level):intl?level:level==='gcse'?'ig':'ial';
   const target=valid(b,sub,l)?l:uk?'al':'ial';
   return E.href(b,sub,target,intl?stage:level==='as'?'as':'');
  };
  $('boards').innerHTML=[['edexcel',false,'Edexcel'],['aqa',false,'OxfordAQA'],['edexcel',true,'Edexcel UK'],['aqa',true,'AQA UK']].map(([b,uk,label])=>
   '<a href="'+dest(b,uk)+'"'+(b===board&&uk!==intl?' aria-current="page"':'')+'>'+label+'</a>').join('');
  filterSelect('subject',Object.entries(subs).map(([k,[a,b]])=>[k,en?a:a+' · '+b]),sub);
  const levels=intl?[['ig','','IGCSE'],['ial','as','AS'],['ial','a2','A2']]:[['gcse','','GCSE'],['as','','AS'],['al','','A Level']];
  document.querySelector('.courses').innerHTML=levels.filter(([l])=>valid(board,sub,l)).map(([l,s,label])=>
   '<a href="'+E.href(board,sub,l,s)+'"'+(l===level&&s===stage?' aria-current="page"':'')+'>'+label+'</a>').join('');
  rows=examFiles.filter(([l,s,d,c])=>l===level&&s===sub&&(!stage||[stage,'both'].includes(E.unitStage(c))))
   .sort((a,b)=>b[2]-a[2]||codeOrder(a[3])-codeOrder(b[3])||Number(b[3].endsWith('A'))-Number(a[3].endsWith('A'))||unitKey(a).localeCompare(unitKey(b)));
  const years=unique(rows.map(r=>year(r[2])));
  const dates=unique(rows.filter(r=>r[2]).map(r=>r[2]%100)).sort((a,b)=>a-b);
  const units=unique(rows.map(unitKey)).sort((a,b)=>codeOrder(a.split('/')[0])-codeOrder(b.split('/')[0])||a.localeCompare(b));
  const sampleOnly=years.length===1&&years[0]==='specimen';
  filterSelect('year',[['',all],...years.map(y=>[y,y==='specimen'?spec:y])],sampleOnly?'specimen':query.get('year'));
  filterSelect('month',[['',all],...dates.map(m=>[String(m),month(m)])],query.get('month'));
  filterSelect('unit',[['',all],...units.map(u=>[u,level==='ial'?u+' · '+E.unitName(u):u])],query.get('unit'));
  $('year').disabled=sampleOnly;
  $('unit-text').textContent=level==='ial'?t('单元','Unit'):t('试卷','Paper');
  $('q').placeholder=level==='ial'?(board==='aqa'?E.codes(board,sub,level).split(' ')[1]:E.codes(board,sub,level).split(' ')[0]):units[0]||'';
  $('q').value=(query.get('q')||'').slice(0,64);
  $('boundaries').hidden=level!=='ial';
  $('specimen').hidden=sampleOnly||!years.includes('specimen');
  render();
  document.querySelector('main').hidden=false;
  $('loading').remove();
 }
 function pdf(url,text,cls=''){
  if(!url)return '';
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.className=cls;
  link.title=link.hostname;link.innerHTML=text;
  return link.outerHTML;
 }
 function card(r){
  const [,,date,c,f,qp,ms,insert,report]=r;
  const tag=level==='ial'?E.unitName(c):/^4W/.test(c)?t('模块制','Modular'):f.endsWith('R')?t('区域卷','Regional'):'';
  const regional=level==='ial'&&board==='edexcel'&&c.endsWith('A');
  const tier=level==='ial'?'':({H:'Higher',F:'Foundation',C:'Core',E:'Extension'})[f.at(-1)];
  const badge=regional?t('中国卷','China'):c.endsWith('R')?t('区域卷','Regional'):/^WEC0/.test(c)?t('旧考纲','Legacy'):'';
  const title=level==='ig'&&board==='aqa'&&tier?tier:level==='gcse'&&['H','F'].includes(f.at(-1))?tier:tag;
  return '<div class="row"><div class="ident"><strong class="num">'+num(r)+'</strong>'+
   (title?'<small>'+title+'</small>':'')+(badge?'<i>'+badge+'</i>':'')+'</div>'+
   '<div class="links">'+pdf(insert,'Insert <span>附页</span>')+pdf(report,'ER <span>考官报告</span>')+'</div>'+
   '<div class="actions">'+pdf(qp,'QP <span>试卷</span>','download qp')+
   (pdf(ms,'MS <span>答案</span>','download ms')||'<div class="missing">'+t('答案暂缺','MS —')+'</div>')+'</div></div>';
 }
 function render(reset=true){
  if(reset)limit=3;
  const y=$('year').value,m=$('month').value,k=$('unit').value;
  $('specimen').href=E.href(board,sub,level,stage)+(y==='specimen'?'':'&year=specimen');
  $('specimen').textContent=y==='specimen'?t('历年真题','Past papers'):spec;
  $('month').disabled=y==='specimen'||$('month').options.length<=1;
  if($('month').disabled)$('month').value='';
  const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
  const q=normalize($('q').value);
  const map=new Map();
  for(const r of rows){
   const d=r[2];
   if(y&&year(d)!==y||!$('month').disabled&&m&&d%100!==Number(m)||k&&unitKey(r)!==k)continue;
   if(q&&![unitKey(r),num(r),r[4],d||spec,level==='ial'?E.unitName(r[3]):'',r[5].split('/').at(-1)].some(v=>normalize(String(v)).includes(q)))continue;
   if(!map.has(d))map.set(d,[]);
   map.get(d).push(r);
  }
  const current=[...map.values()].flat();
  $('count').textContent=current.length+t(' 份试卷',' papers')+' · '+current.filter(r=>r[6]).length+t(' 份答案',' mark schemes');
  $('results').innerHTML=[...map].slice(0,limit).map(([d,list])=>'<section><div class="heading"><h2>'+
   (d?year(d)+' · '+month(d%100):spec)+'</h2><small>'+list.length+t(' 份',' papers')+'</small></div>'+list.map(card).join('')+'</section>').join('')||
   '<p>'+t('没有匹配的试卷','No matching papers')+'</p>';
  $('more').hidden=map.size<=limit;
  const state=new URLSearchParams({board,subject:sub,level});
  if(stage)state.set('stage',stage);
  for(const id of ['year','month','unit'])if($(id).value)state.set(id,$(id).value);
  if(q)state.set('q',q.slice(0,64));
  if(location.protocol!=='file:')history.replaceState(null,'','?'+state);
  if(level==='ial'){
   const mark=new URLSearchParams({board:board==='aqa'?'oxfordaqa':'edexcel',subject:sub});
   const c=k||current[0]?.[3];
   if(c&&!c.startsWith('WEC0'))mark.set('route',baseUnit(c));
   if(y&&y!=='specimen'&&m){mark.set('season',m);mark.set('date',Number(y)*100+Number(m))}
   $('boundaries').textContent=t('中国考区 A Level 分数线趋势','Grade boundaries · Mainland China');
   $('boundaries').href='grade-boundaries.html?'+mark;
  }
 }
 $('subject').onchange=()=>{
  const s=$('subject').value;
  location.href=E.href(board,s,valid(board,s,level)?level:level==='ig'&&valid(board,s,'gcse')?'gcse':'al',stage);
 };
 for(const id of ['unit','year','month'])$(id).onchange=()=>render();
 $('q').oninput=()=>render();
 $('more').onclick=()=>{limit+=4;render(false)};
 document.querySelector('form').onsubmit=e=>e.preventDefault();
 document.querySelector('form').onreset=e=>{
  e.preventDefault();
  for(const id of ['month','unit','year','q'])if(!$(id).disabled||id==='month')$(id).value='';
  render();
 };
 const script=document.createElement('script');script.src=board+'-papers.js?v=3';script.onload=init;document.head.append(script);
})();
