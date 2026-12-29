'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 let english=false;
 try{
  const pref=k=>localStorage.getItem('caie.9702.22.'+k);
  english=pref('zh')==='0';
  document.documentElement.classList.toggle('dark',pref('theme')==='dark');
 }catch{}
 document.documentElement.classList.toggle('en',english);
 document.documentElement.lang=english?'en':'zh-CN';
 const t=(zh,en)=>english?en:zh;
 const T=gradeTrends;
 const {subjects,boards,grades}=T;
 const p=new URLSearchParams(location.search);
 const valid=(value,list,otherwise)=>list.includes(value)?value:otherwise;
 let board=valid(p.get('board'),Object.keys(boards),'cie');
 let sub=valid(p.get('subject'),Object.keys(subjects),'physics');
 let route=T.select(board,sub,p.get('route'),p.get('stage'));
 let season=Number(p.get('season')||0);
 let grade=valid(p.get('grade'),grades,grades[0]);
 let percent=p.get('mode')==='percent',active=Number(p.get('date'));
 let rows=[],points=[],dates=[],lastWidth=0;
 const monthNames={1:'Jan',6:'Jun',10:'Oct',11:'Nov'};
 const month=m=>t(m+' 月',monthNames[m]);
 const caption=d=>t(Math.floor(d/100)+' 年 '+month(d%100),month(d%100)+' '+Math.floor(d/100));
 const kinds={al:t('A Level 全考','A Level · Linear'),as:'AS',cf:t('A2 合分','A2 + prior AS'),paper:t('单卷','Component'),unit:t('单元','Unit')};
 const kind=()=>T.kind(board,route);
 const options=()=>T.options(board,sub);
 const sourceLabel=t('分数线原表','Source PDF');
 const qp=t('真题','Papers');
 const thead=document.querySelector('thead'),tbody=document.querySelector('tbody');
 $('region').textContent=t('中国大陆考区','MAINLAND CHINA');
 $('title').textContent=t('A Level 分数线','A Level boundaries');
 $('subject-label').textContent=t('学科','Subject');
 $('kind-label').textContent=t('报考方式','Entry');
 $('season-label').textContent=t('考季','Session');
 $('history').textContent=t('历年分数线','Past boundaries');
 $('boards').setAttribute('aria-label',t('考试局','Exam board'));
 $('scale').setAttribute('aria-label',t('分数单位','Scale'));
 $('grades').setAttribute('aria-label',t('等级','Grade'));
 $('active-source').textContent=sourceLabel;
 $('active-paper').textContent=qp;
 function fill(id,items,selected){
  $(id).replaceChildren(...items.map(([value,label])=>new Option(label,value,false,String(value)===String(selected))));
 }
 function desc(key){
  const type=T.kind(board,key),id=key.split('-')[1];
  if(type==='unit')return T.unitName(key)+' · '+key;
  if(type==='paper'){
   if(sub==='mathematics')return ['P1','P2','P3','M1','S1','S2'][Number(id)-1]+' · Paper '+id;
   if(id==='31'||id==='32')return 'Paper 3 · '+(id==='31'?'33 / 35 / 37':'34 / 36 / 38');
   return 'Paper '+id;
  }
  if(type==='cf'){
   const series=id[0]==='j'?month(6):month(11);
   const as=t('带入 '+series+' AS','AS from '+series);
   if(sub==='mathematics')return as+' · '+({m:'M1 + P3, S1',s:'S1 + P3, M1',ss:'S1 + P3, S2'}[id.slice(1)]);
   if(sub==='economics'||sub==='psychology')return as;
   return as+' · P3 '+(id.endsWith('1')?(id[0]==='j'?'33 / 37':'35 / 37'):(id[0]==='j'?'34 / 38':'36 / 38'));
  }
  const codes=boundaryData[board][sub][key].at(-1)[1].split(' ').join(' + ');
  if(sub==='mathematics')return ({ms:'M1 + S1',ss:'S1 + S2',m:'P1 + M1',s:'P1 + S1',p:'P1 + P2'}[id])+'  ·  '+codes.replaceAll(' + ',' / ');
  return codes;
 }
 function seriesDate(d){return T.dateStr(d)}
 const star=()=>board==='edexcel'?'a*':'A*';
 const label=g=>g==='A*'?star():g;
 const button=(key,text,on)=>'<button type="button" data-value="'+key+'" aria-pressed="'+on+'">'+text+'</button>';
 function render(){
  const group=kind(),keys=options().filter(k=>T.kind(board,k)===group);
  const full=boundaryData[board][sub][route];
  const months=[...new Set(full.map(row=>row[0]%100))].sort((a,b)=>a-b);
  if(!months.includes(season))season=0;
  $('boards').innerHTML=Object.entries(boards).map(([id,title])=>'<a href="?board='+id+'&amp;subject='+sub+'" data-board="'+id+'"'+(board===id?' aria-current="page"':'')+'>'+title+'</a>').join('');
  $('options').classList.toggle('units',group==='unit');
  $('kind-filter').hidden=group==='unit';
  $('route-label').textContent=group==='unit'?kinds.unit:group==='paper'?kinds.paper:t('试卷组合','Components');
  fill('subject',Object.entries(subjects).map(([id,s])=>[id,(english?s[0]:s[1])+(board==='cie'?' · '+s[2]:'')]),sub);
  fill('kind',[...new Set(options().map(k=>T.kind(board,k)))].map(k=>[k,kinds[k]]),group);
  fill('route',keys.map(k=>[k,desc(k)]),route);
  fill('season',[[0,t('全部考季','All sessions')],...months.map(m=>[m,month(m)])],season);
  rows=full.filter(r=>!season||r[0]%100===season);
  const allowed=grades.filter((g,i)=>rows.some(r=>r[i+3]!=null));
  grade=valid(grade,allowed,allowed[0]);
  $('grades').innerHTML=allowed.map(g=>button(g,label(g),grade===g)).join('');
  $('scale').innerHTML=button('marks',t('分数','Marks'),!percent)+button('percent','%',percent);
  points=T.metrics(rows,grade,percent);
  dates=T.calendar(board,sub,route,season);
  if(!points.some(r=>r.date===active&&r.value!==null))active=points.filter(r=>r.value!==null).at(-1).date;
  $('range').textContent=seriesDate(rows[0][0])+' – '+seriesDate(rows.at(-1)[0]);
  const scope=group==='cf'?t('A Level 加权总分，含 AS 成绩','Weighted A Level total including AS'):
   group==='paper'?t('单卷原始分','Component raw marks'):
   group==='unit'?(grade==='A*'?t('单元原始分 · '+star()+' 换算点','Unit raw marks · '+star()+' conversion point'):t('单元原始分','Unit raw marks')):
   (group==='as'?'AS':'A Level')+t(' 加权总分',' weighted marks');
  $('scope').textContent=scope;
  $('back').href='index.html#'+sub+'-files';
  document.title=boards[board]+' '+subjects[sub][english?0:1]+' · '+$('title').textContent+' | Chris’s Utopia';
  table();show(active);draw();
 }
 function link(row){
  if(!row||!gradePapers[board]?.[sub]?.[row[0]]?.includes(route))return '';
  return T.paperLink(board,sub,route,row);
 }
 const combo=code=>code.replaceAll(' ',' · ');
 function table(){
  const displayed=grades.filter((g,i)=>rows.some(row=>row[i+3]!=null));
  const cols=[t('考季','Session'),kind()==='unit'?t('单元','Unit'):t('卷号','Papers'),t('满分','Max'),...displayed,t('资料','Files')];
  $('history').textContent=t('历年分数线','Past boundaries')+' · '+label(grade);
  thead.innerHTML='<tr>'+cols.map(c=>'<th scope="col"'+(c===grade?' class="highlight"':'')+'>'+label(c)+'</th>').join('')+'</tr>';
  const history=rows.slice();
  if(board==='cie'&&sub==='biology'&&route==='al-1'&&(!season||season===11)){
   const other=boundaryData.cie.biology['al-2'].find(row=>row[0]===202511);
   if(other&&!history.some(row=>row[0]===other[0])){
    history.push([202511,'14 24 37 44 54',260,null,null,null,null,null,null,other[9]]);
    history.sort((a,b)=>a[0]-b[0]);
   }
  }
  tbody.innerHTML=history.reverse().map(row=>{
   const [d,c,m]=row,url=link(row);
   const dateLabel=row[4]==null?seriesDate(d):'<button type="button" data-date="'+d+'" aria-label="'+caption(d)+'">'+seriesDate(d)+'</button>';
   return '<tr data-date="'+d+'"><th scope="row">'+dateLabel+'</th>'+
    '<td>'+combo(c)+'</td><td>'+m+'</td>'+displayed.map(g=>{
     const value=row[grades.indexOf(g)+3];
     return '<td'+(g===grade?' class="highlight"':'')+'>'+(value??'–')+'</td>';
    }).join('')+'<td>'+(url?'<a href="'+url+'" aria-label="'+caption(d)+' '+qp+'">'+qp+'</a>':'')+
    '<a href="'+gradeSources[row[9]]+'" aria-label="'+caption(d)+' '+sourceLabel+'" target="_blank" rel="noopener noreferrer">PDF</a></td></tr>';
  }).join('');
  document.querySelector('table').style.setProperty('--grades',displayed.length);
 }
 function save(){
  if(location.protocol==='file:')return;
  const state=new URLSearchParams({board,subject:sub,route,grade});
  if(season)state.set('season',season);
  if(percent)state.set('mode','percent');
  if(active!==points.at(-1)?.date)state.set('date',active);
  history.replaceState(null,'','?'+state);
 }
 function show(date){
  const point=points.find(r=>r.date===date);
  if(!point||point.value==null)return;
  active=date;
  const row=rows[point.i],delta=point.change,linkTo=link(row);
  $('plot-title').textContent=caption(date)+' · '+label(grade);
  $('point').textContent=percent?point.value.toFixed(1)+'%':point.value;
  $('maximum').textContent=percent?'('+point.raw+' / '+point.max+')':'/ '+point.max;
  $('change').textContent=delta==null?'':t('同比 ','YoY ')+(delta>0?'+':'')+(percent?delta.toFixed(1)+t(' 个百分点',' pp'):delta+t(' 分',' marks'));
  $('combination').textContent=combo(point.code);
  let extra='';
  if(kind()==='cf'){
   const june=route.startsWith('cf-j');
   const year=Math.floor(date/100)-(june&&date%100===11?0:1);
   extra=t('带入 ','AS from ')+caption(year*100+(june?6:11))+t(' AS','');
  }else if(board==='cie')extra=subjects[sub][2]+' · '+kinds[kind()];
  else extra=boards[board]+' · '+T.unitName(route);
  $('variant').textContent=extra;
  $('active-source').href=point.source;
  $('active-paper').hidden=!linkTo;
  if(linkTo)$('active-paper').href=linkTo;else $('active-paper').removeAttribute('href');
  for(const r of tbody.rows)r.classList.toggle('current',Number(r.dataset.date)===active);
  for(const g of $('chart').querySelectorAll('[data-date]'))g.setAttribute('aria-pressed',String(+g.dataset.date===active));
  const dot=$('chart').querySelector('[data-date="'+date+'"]');
  if(dot)$('cursor').setAttribute('transform','translate('+dot.dataset.x+' '+dot.dataset.y+')');
  save();
 }
 function draw(){
  const chart=$('chart'),w=chart.clientWidth;
  if(!w)return;
  lastWidth=w;
  const h=w<520?204:250,top=28,bottom=h-32,left=percent?44:33,right=w-12;
  const vals=points.filter(r=>r.value!=null).map(r=>r.value);
  const lo=Math.min(...vals),hi=Math.max(...vals);
  const step=[1,2,3,4,5,8,10,15,20,25,30,40,50,75,100].find(v=>v>=Math.max((hi-lo)/4,1));
  const floor=Math.max(0,Math.floor((lo-step*.25)/step)*step),ceil=Math.ceil((hi+step*.25)/step)*step;
  const x=d=>dates.length===1?(left+right)/2:left+(right-left)*dates.indexOf(d)/(dates.length-1);
  const y=v=>bottom-(v-floor)/(ceil-floor)*(bottom-top);
  const text=(xx,yy,s,anchor='middle',cls='')=>'<text x="'+xx+'" y="'+yy+'" text-anchor="'+anchor+'" class="'+cls+'">'+s+'</text>';
  let svg='<svg viewBox="0 0 '+w+' '+h+'" role="group" aria-label="'+t('历年分数线变化','Boundary changes')+'">';
  for(let v=floor;v<=ceil;v+=step){
   if(percent&&v>100)continue;
   svg+='<path d="M'+left+' '+y(v)+' H'+right+'" class="rule"/>'+text(left-7,y(v)+4,v+(percent?'%':''),'end');
  }
  const pivot=points.find(r=>board==='cie'?sub!=='psychology'&&r.date>=202506:board==='edexcel'&&r.code.endsWith('A'));
  if(pivot&&pivot.i>0){
   const split=(x(pivot.date)+x(points[pivot.i-1].date))/2;
   svg+='<path d="M'+split+' '+(top-4)+' V'+bottom+'" class="split"/>'+text(split-5,14,t('大陆卷启用','New variant'),'end','change-note');
  }
  let d='',previous;
  const visible=points.filter(q=>q.value!=null);
  for(const q of visible){
   const contiguous=previous&&dates.indexOf(previous.date)+1===dates.indexOf(q.date)&&(percent||previous.max===q.max);
   d+=(contiguous?' L':' M')+x(q.date)+' '+y(q.value);
   previous=q;
  }
  svg+='<path d="'+d+'" class="trace"/>';
  let ticks=Math.min(dates.length,1+Math.max(1,Math.floor((right-left)/86)));
  while(ticks>2&&Math.floor((dates.length-1)/(ticks-1))*(right-left)/(dates.length-1)<80)ticks--;
  for(let i=0;i<ticks;i++){
   const index=ticks===1?0:Math.round(i*(dates.length-1)/(ticks-1)),id=dates[index];
   svg+=text(x(id),h-9,seriesDate(id),ticks===1?'middle':i===0?'start':i===ticks-1?'end':'middle');
  }
  const current=visible.find(q=>q.date===active);
  svg+='<g pointer-events="none" id="cursor" transform="translate('+x(active)+' '+y(current.value)+')"><circle r="12" class="cursor"/></g>';
  const reach=Math.min(30,(right-left)/Math.max(1,dates.length-1)/2);
  for(const q of visible){
   const a=x(q.date),b=y(q.value),name=caption(q.date)+' · '+label(grade)+' '+q.raw+'/'+q.max;
   svg+='<g data-date="'+q.date+'" data-x="'+a+'" data-y="'+b+'" role="button" aria-label="'+name+'" aria-pressed="'+(q.date===active)+'" tabindex="0">'+
    '<title>'+name+'</title><rect x="'+(a-reach)+'" width="'+reach*2+'" y="'+(top-10)+'" height="'+(bottom-top+20)+'" fill="transparent"/>'+
    '<circle class="dot" cx="'+a+'" cy="'+b+'" r="'+(w<480?4:5)+'"/></g>';
  }
  chart.innerHTML=svg+'</svg>';
 }
 function reset(){active=0;render()}
 $('subject').onchange=e=>{
  const previous=kind();sub=e.target.value;route=T.select(board,sub,route,previous);reset();
 };
 $('boards').onclick=e=>{
  const a=e.target.closest('[data-board]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();board=a.dataset.board;route=T.select(board,sub);reset();
 };
 $('kind').onchange=e=>{route=T.select(board,sub,null,e.target.value);grade='A*';reset()};
 $('route').onchange=e=>{route=e.target.value;reset()};
 $('season').onchange=e=>{season=+e.target.value;reset()};
 $('grades').onclick=e=>{if(e.target.dataset.value){grade=e.target.dataset.value;render();$('grades').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
 $('scale').onclick=e=>{if(e.target.dataset.value){percent=e.target.dataset.value==='percent';render();$('scale').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
 $('options').onsubmit=e=>e.preventDefault();
 $('chart').onclick=e=>show(Number(e.target.closest('[data-date]')?.dataset.date));
 $('chart').onkeydown=e=>{
  if(['Enter',' '].includes(e.key)){e.preventDefault();show(+e.target.dataset.date)}
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();
   const el=e.key==='ArrowRight'?e.target.nextElementSibling:e.target.previousElementSibling;
   if(el?.dataset.date){el.focus();show(+el.dataset.date)}
  }
 };
 tbody.onclick=e=>{
  const b=e.target.closest('button[data-date]');
  if(!b)return;
  show(+b.dataset.date);$('chart').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  document.querySelector('.plot').scrollIntoView({block:'nearest'});
 };
 $('loading').remove();
 document.querySelector('main').hidden=false;
 render();
 new ResizeObserver(()=>{if($('chart').clientWidth!==lastWidth)draw()}).observe($('chart'));
})();
