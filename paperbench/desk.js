'use strict';
const $=id=>document.getElementById(id);
function el(tag,text,cls){
 const node=document.createElement(tag);
 if(text!=null)node.textContent=text;
 if(cls)node.className=cls;
 return node;
}
function button(text,action,alt){
 const b=el('button',text);b.type='button';b.onclick=action;
 if(alt){b.title=alt;b.setAttribute('aria-label',alt)}
 return b;
}
function options(id,title,pairs){
 const sel=$(id);sel.replaceChildren(new Option(title,''));
 for(const [v,label] of pairs)sel.add(new Option(label,v));
}
const pairs=values=>values.map(v=>[v,v]);
const setTotal=rows=>rows.reduce((n,q)=>n+q.marks,0);
const pageSize=8;
let bank,code,course,local=false,pool=[],chosen=[],tags=new Set(),page=0,manual=false,busy=false;
const levelName={Common:'旧制通用',Core:'Core',Extended:'Extended',AS:'仅 AS · P1 / P2',A2:'仅 A2 · P4'};
const labels=q=>q.tags.map(t=>course.topics.get(t)).join(' · ');
const source=q=>q.year+' '+terms[q.season]+' · '+course.papers[q.paper]+(q.source?' · '+q.source:'');
const details=q=>kindNames[q.kind]+' · 归属第 '+q.high+' 章 · '+q.difficulty+' · '+q.marks+' 分';
function enable(bankData,imported){
 bank=bankData;code=bank.code;course=courses[code];local=imported;chosen=[];manual=false;
 $('pTitle').textContent='题目预览';$('pMeta').textContent='';
 $('loadStatus').textContent='';$('feedback').textContent='';
 document.querySelectorAll('[data-code]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.code===code)));
 $('mode').textContent=local?(bank.example?'本地示例 · 非真题':'本地题库 · 仅本机'):'原创演示 · 非真题';
 $('info').textContent=bank.rows.length+' 题'+(bank.example?' · 年份与考季为模拟值':' · 内容由导入者核验');
 const ig=code==='0625';
 options('level',ig?'全部级别':'AS + A2',course.levels.map(v=>[v,levelName[v]]));
 const ch=course.names.map((s,i)=>[i+1,(i+1)+' '+s]);
 options('limit','不限进度',ch);options('chapter','全部章节',ch);
 options('paper','全部卷型',Object.entries(course.papers).concat(ig?[]:[['written','P2 + P4 解答题']]));
 $('bandLabel').textContent=ig?'难度 · 教学估计':'选择题难度';
 const values=k=>pairs([...new Set(bank.rows.map(q=>q[k]))].sort((a,b)=>a-b));
 for(const k of ['from','to'])options(k,'不限年份',values('year'));
 for(const k of ['start','end','season'])options(k,'不限考季',Object.entries(terms));
 $('codes').replaceChildren(...[...course.topics].map(([t,s])=>el('div',t+' '+s)));
 $('quick').reset();$('quotas').replaceChildren();
 for(const [k,name] of Object.entries(course.papers)){
  const label=el('label',name),input=el('input');
  input.type='number';input.min='0';input.step='1';input.id='n'+k;input.placeholder='0';
  input.value=k==='4'&&!ig?1:2;
  const available=el('small');available.id='available'+k;
  label.append(input,available);$('quotas').append(label);
 }
 $('ratioText').textContent=ig?'全卷 · D1 至 D5':'选择题 · D1 至 D5';$('wlabel').hidden=ig;
 $('countHelp').textContent=ig?'按题型给出题数，可填 0。旧制卷号保留在出处。':'按卷型填写题数，可填 0。选择题和解答题分别设置难度。';
 $('more').open=false;$('ratios').open=false;
 reset();showStorage();
}
const slots=new Map(),saved=new Set();
let storing=false;
function showStorage(){
 const current=slots.get(code);
 $('unload').hidden=!current||current.saved;
 $('save').hidden=!current||current.saved;
 $('forget').hidden=!saved.has(code);
 $('open').textContent=current?'重新导入':'导入本地题库';
 $('device').textContent=(current?.saved?'本课程已保存。重开此浏览器可恢复。':current?'本课程临时使用，刷新后清除。'+(saved.has(code)?'已保存的旧版本仍在。':''):'可分别保存两门课程。')+'仅限本设备的当前浏览器，不跨设备同步。请保留原文件。';
 for(const b of document.querySelectorAll('[data-code]')){
  const item=slots.get(b.dataset.code);
  b.querySelector('small')?.remove();
  if(item)b.append(el('small',item.data.rows.length+' 题 · '+(item.saved?'已保存':'临时')));
 }
}
function lockStorage(on){
 storing=on;
 document.querySelector('main').inert=on;
 $('loadStatus').setAttribute('aria-busy',String(on));
}
function switchCourse(c){
 const entry=slots.get(c);
 enable(entry?entry.data:validate(demo(c)),!!entry);
}
async function restore(preferred){
 lockStorage(true);
 $('loadStatus').textContent='正在检查此浏览器已保存的题库…';
 let message='';
 try{
  const list=await deviceBanks.load();
  saved.clear();
  for(const record of list){
   saved.add(record.code);
   if(slots.has(record.code))continue;
   try{
    const file=deviceBanks.fileOf(record),data=await readBank(file);
    check(data.code===record.code);
    slots.set(record.code,{data,file,saved:true});
   }catch{message+=record.code+' 副本无法读取，请清除后重新导入。'}
  }
  switchCourse(preferred||slots.keys().next().value||'0625');
 }catch{message='无法读取设备存储。仍可临时导入，关闭页面后需要重新选择文件。';switchCourse(preferred||'0625')}
 finally{lockStorage(false);$('loadStatus').textContent=message}
}
async function keep(entry){
 const c=entry.data.code;
 if(saved.has(c)&&!confirm('替换此浏览器已保存的 '+c+' 题库？原文件不受影响。'))return;
 lockStorage(true);
 $('loadStatus').textContent='正在本机保存 '+c+'，约 '+Math.ceil(entry.file.size/1048576)+' MiB。完成前请勿关闭页面。';
 try{
  await deviceBanks.save(c,entry.file);
  entry.saved=true;saved.add(c);
  $('loadStatus').textContent=c+' 已保存到此浏览器，共 '+entry.data.rows.length+' 题。';
 }catch(e){
  $('loadStatus').textContent='未保存。'+e.message+'。本次仍可临时组卷，重新打开后请再次导入。';
 }finally{lockStorage(false);showStorage()}
}
function canSwitch(){return !busy&&!storing&&(!chosen.length||confirm('切换会清空当前试卷中的已选题。继续吗？'))}
for(const b of document.querySelectorAll('[data-code]'))b.onclick=()=>{
 if(b.dataset.code!==code&&canSwitch())switchCourse(b.dataset.code);
};
$('help').onclick=()=>$('guide').showModal();
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
$('sample').onclick=()=>{
 const a=el('a');a.download='paperbench-demo-'+code+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(demo(code),null,2)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
$('save').onclick=()=>keep(slots.get(code));
$('forget').onclick=async()=>{
 if(busy||storing||!confirm('清除此浏览器中 '+code+' 的本机副本和当前选题？原文件及另一门课程不受影响。'))return;
 lockStorage(true);
 try{
  await deviceBanks.remove(code);saved.delete(code);
  if(slots.get(code)?.saved)slots.delete(code);
  switchCourse(code);$('loadStatus').textContent=code+' 已清除本机副本。';
 }catch{$('loadStatus').textContent='清除失败，请检查浏览器存储设置。'}
 finally{lockStorage(false)}
};
$('unload').onclick=()=>{
 if(!canSwitch())return;
 slots.delete(code);
 if(saved.has(code))restore(code);else switchCourse(code);
};
$('open').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const file=$('file').files[0];$('file').value='';
 if(!file||busy||storing||!canSwitch())return;
 lockStorage(true);$('loadStatus').textContent='正在本机检查题库…';
 try{
  const next=await readBank(file);
  const entry={data:next,file,saved:false};
  slots.set(next.code,entry);
  switchCourse(next.code);
  if($('remember').checked)await keep(entry);
 }catch(e){$('loadStatus').textContent='未更换题库。'+e.message}
 finally{lockStorage(false)}
};
function topics(){
 options('topic','添加专题…',[...course.topics].filter(([t])=>!tags.has(t)&&(!$('chapter').value||chapterOf(t)===+$('chapter').value)).map(([t,s])=>[t,t+' '+s]));
 $('tags').replaceChildren(...[...tags].map(t=>button(course.topics.get(t)+' ×',()=>{tags.delete(t);topics();filter()})));
}
function reset(){
 for(const s of document.querySelectorAll('#filters select,#advanced select'))s.selectedIndex=0;
 tags.clear();topics();filter();
}
$('clear').onclick=reset;
for(const s of document.querySelectorAll('#filters select,#advanced select'))s.onchange=()=>{
 if(s.id==='topic'&&s.value){tags.add(s.value);$('chapter').value='';topics()}
 if(s.id==='chapter')topics();
 filter();
};
function inScope(q){
 const lim=+$('limit').value,l=$('level').value;
 return (!lim||($('pace').value==='only'?q.high===lim:q.high<=lim))&&(!l||q.level===l);
}
function showField(id,visible){
 const field=$(id);
 field.parentElement.hidden=field.disabled=!visible;
 if(!visible)field.value='';
}
function syncRatios(){
 const ig=code==='0625';
 const active=k=>!$('n'+k).disabled&&+$('n'+k).value>0;
 showField('ratio',ig?active(2)||active(4):active(1));
 showField('wr',!ig&&(active(2)||active(4)));
 $('ratios').hidden=$('ratio').disabled&&$('wr').disabled;
}
function syncPapers(){
 const ig=code==='0625',level=$('level').value;
 const possible=k=>ig?level!=='Common'||k==='2':!level||(level==='A2')===(k==='4');
 for(const opt of $('paper').options)opt.disabled=!!opt.value&&(opt.value==='written'?!!level:!possible(opt.value));
 if($('paper').selectedOptions[0]?.disabled)$('paper').value='';
 const paper=$('paper').value,allowed=new Set();
 for(const k of Object.keys(course.papers)){
  const active=possible(k)&&(!paper||paper===k||paper==='written'&&k!=='1');
  const input=$('n'+k);
  if(active)allowed.add(+k);
  if(!active&&!input.disabled){input.dataset.previous=input.value;input.value='0'}
  if(active&&input.disabled)input.value=input.dataset.previous??'0';
  input.parentElement.hidden=input.disabled=!active;
 }
 for(const [id,list,visible] of [['difficulty',bands,ig||allowed.has(1)],['theoryDifficulty',tiers,!ig&&(allowed.has(2)||allowed.has(4))]]){
  const prev=$(id).value;
  options(id,'全部难度',visible?pairs(list):[]);
  if(visible&&list.includes(prev))$(id).value=prev;
  showField(id,visible);
 }
 const prev=$('mark').value;
 const marks=[...new Set(bank.rows.filter(q=>allowed.has(q.paper)&&(!level||level===q.level)).map(q=>q.marks))].sort((a,b)=>a-b);
 options('mark','全部分值',pairs(marks));
 if(marks.includes(+prev))$('mark').value=prev;
 syncRatios();
 return allowed;
}
$('quotas').oninput=syncRatios;
let filterHint='';
function filter(){
 const allowed=syncPapers();
 const val=k=>$(k).value;
 const start=stamp(+val('from')||1900,val('start')||'m'),end=stamp(+val('to')||2100,val('end')||'w');
 const invalid=val('start')&&!val('from')||val('end')&&!val('to');
 filterHint=invalid?'请同时填写对应的起止年份。':start>end?'起始考季不能晚于截止考季。':'';
 const mix=val('mix');
 const difficulty=q=>val(code==='9702'&&q.paper!==1?'theoryDifficulty':'difficulty');
 pool=filterHint?[]:bank.rows.filter(q=>allowed.has(q.paper)&&inScope(q)&&
  (!val('chapter')||q.tags.some(t=>chapterOf(t)===+val('chapter')))&&
  (!tags.size||q.tags.some(t=>tags.has(t)))&&
  (!mix||(mix==='multi'?q.kind!=='single':mix===q.kind))&&
  (!difficulty(q)||q.difficulty===difficulty(q))&&
  (!val('mark')||q.marks===+val('mark'))&&(!val('season')||q.season===val('season'))&&
  q.when>=start&&q.when<=end);
 for(const k of allowed)$('available'+k).textContent='可选 '+pool.filter(q=>q.paper===k).length+' 题';
 const n=[...document.querySelectorAll('#advanced select')].filter(x=>x.value).length;
 $('extra').textContent=n?'· 已启用 '+n+' 项':'';
 page=0;$('feedback').textContent='';render();
}
function toggle(q){
 if(chosen.includes(q))chosen=chosen.filter(x=>x!==q);
 else{chosen.push(q);if(!manual)chosen.sort(bySyllabus)}
 if(!chosen.length)manual=false;
 $('feedback').textContent='';render();
}
function render(){
 $('hits').textContent=pool.length+' / '+bank.rows.length;
 $('rows').replaceChildren();
 if(!pool.length)$('rows').append(el('p',filterHint||'没有符合条件的题目，请放宽筛选或重置。','empty'));
 for(const q of pool.slice(page*pageSize,(page+1)*pageSize)){
  const row=el('article'),label=el('label'),box=el('input'),info=el('div');
  box.type='checkbox';box.checked=chosen.includes(q);box.onchange=()=>toggle(q);
  info.append(el('strong',labels(q)),el('small',details(q)),el('small',source(q)+(code==='0625'?' · '+levelName[q.level]:'')));
  if(q.question)info.append(el('p',q.question.split('\n')[0],'excerpt'));
  label.append(box,info);row.append(label,button('预览',()=>preview(q)));$('rows').append(row);
 }
 $('pager').hidden=pool.length<=pageSize;
 $('prev').disabled=page===0;$('next').disabled=(page+1)*pageSize>=pool.length;
 $('page').textContent=(page+1)+' / '+Math.ceil(pool.length/pageSize);
 $('selected').replaceChildren();
 for(const [i,q] of chosen.entries()){
  const li=el('li'),name=button((i+1)+'. '+labels(q)+' · '+q.marks+' 分',()=>preview(q));
  name.className='name';const controls=el('div',null,'actions');
  const up=button('↑',()=>move(i,-1),'上移第 '+(i+1)+' 题'),down=button('↓',()=>move(i,1),'下移第 '+(i+1)+' 题');
  up.disabled=i===0;down.disabled=i===chosen.length-1;
  controls.append(up,down,button('移除',()=>toggle(q)));
  li.append(name,el('small',source(q)+' · '+q.difficulty),controls);
  $('selected').append(li);
 }
 const total=chosen.length+' 题 · '+setTotal(chosen)+' 分';
 $('total').textContent=total;$('shortcut').textContent='试卷 '+total;
 $('order').textContent=manual?'手动排序':'按大纲排序';
 const outside=chosen.filter(q=>!inScope(q)).length;
 $('warning').textContent=outside?outside+' 道已选题超出当前课程或进度，请移除或调整范围后导出。':'';
 for(const id of ['qp','ms'])$(id).disabled=!chosen.length||!!outside||busy;
 $('empty').disabled=!chosen.length;$('resort').disabled=!manual;
}
function move(i,d){
 const q=chosen.splice(i,1)[0];chosen.splice(i+d,0,q);manual=true;render();
}
$('resort').onclick=()=>{chosen.sort(bySyllabus);manual=false;render()};
$('empty').onclick=()=>{chosen=[];manual=false;$('feedback').textContent='';render()};
for(const [id,step] of [['next',1],['prev',-1]])$(id).onclick=()=>{page+=step;render();$('results').scrollIntoView()};
function assemble(){
 const caps=Object.fromEntries(Object.keys(course.papers).map(k=>[k,Number($('n'+k).value)]));
 const target=Number($('target').value),ratio=$('ratio').value.trim(),wr=$('wr').value.trim();
 if(!pool.length)return {error:filterHint||'没有符合条件的题目'};
 if(!Object.values(caps).some(Boolean))return {error:'配额至少为 1 题'};
 if(code==='0625'){
  const result=assembleComponents(pool,caps,target,ratio);
  if(result.error)result.error=result.error.replace(/P2 /g,'选择题 ').replace(/P4 /g,'结构题 ');
  return result;
 }
 const a=caps[1],b=caps[2]+caps[4];
 const mc=a?assembleComponents(pool,{1:a},0,ratio):{paper:[]};
 if(mc.error)return mc;
 if(!b)return target&&target!==a?{error:'P1 共 '+a+' 分，差 '+Math.abs(target-a)+' 分'}:mc;
 if(target&&target<=a)return {error:'P1 已占 '+a+' 分，余分不足以加入解答题'};
 if(wr&&!/^\d+(?:[ :：,，]+\d+){2}$/.test(wr))return {error:'请填写解答题三档比例'};
 const written=pool.filter(q=>q.paper!==1).map(q=>({...q,original:q,difficulty:'D'+(tiers.indexOf(q.difficulty)+1)}));
 const result=assembleComponents(written,{2:caps[2],4:caps[4]},target?target-a:0,wr?wr+':0:0':'');
 if(result.error)return {error:'解答题（另加 P1 的 '+a+' 分）'+result.error.replace(/D([123])/g,(_,i)=>tiers[i-1])};
 return {paper:mc.paper.concat(result.paper.map(q=>q.original))};
}
$('quick').onsubmit=e=>{
 e.preventDefault();const result=assemble();
 if(result.error){$('feedback').textContent=result.error+'。已保留原卷。';return}
 chosen=result.paper.sort(bySyllabus);manual=false;render();
 $('feedback').textContent='已按大纲排序，共 '+chosen.length+' 题，'+setTotal(chosen)+' 分。';
};
$('quick').oninput=()=>{$('feedback').textContent=''};
restore();

const blobs=new Set();
let generation=0;
function release(){
 generation++;
 for(const url of blobs)URL.revokeObjectURL(url);
 blobs.clear();
}
async function tileImage(t,label,gen){
 const part=await png(bank.bin,t);
 check(generation===gen);
 const img=el('img');img.alt=label;img.src=URL.createObjectURL(part);blobs.add(img.src);
 if(t.navBox){
  const [l,y,r,b]=t.navBox.map(v=>v+'%');
  img.style.clipPath='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+l+' '+y+','+l+' '+b+','+r+' '+b+','+r+' '+y+','+l+' '+y+')';
 }
 await img.decode();
 check(generation===gen&&img.naturalWidth===t.width&&img.naturalHeight===t.height,'图像未完整加载');
 return img;
}
async function view(q,side){
 const area=side==='qp'?$('qView'):$('aView'),gen=generation;
 area.replaceChildren();
 if(!bank.bin){area.textContent=side==='qp'?q.question:q.solution;return}
 try{
  for(const t of q[side]){
   const img=await tileImage(t,side+' p.'+t.page,gen);
   area.append(el('small','p. '+t.page),img);
  }
 }catch{if(gen===generation)area.textContent='本地图片损坏或不可读，请重新核验题库。'}
}
function preview(q){
 if(busy)return;
 const p=$('preview');release();
 $('pTitle').textContent=labels(q);$('pMeta').textContent=source(q)+' · '+details(q);
 $('aView').hidden=true;$('aView').replaceChildren();$('reveal').textContent='查看答案';
 $('reveal').onclick=()=>{
  const on=$('aView').hidden;
  $('aView').hidden=!on;$('reveal').textContent=on?'收起答案':'查看答案';
  if(on&&!$('aView').hasChildNodes())view(q,'ms');
 };
 p.showModal();p.scrollTop=0;view(q,'qp');
}
$('preview').onclose=()=>{
 release();$('qView').replaceChildren();$('aView').replaceChildren();$('reveal').onclick=null;
};
function referencePages(){
 if(!bank.bin||code!=='9702')return [];
 const ps=new Set(chosen.map(q=>q.paper)),r=bank.refs;
 if(ps.size===1&&ps.has(4))return r[4];
 return r[ps.has(2)?2:1].concat(ps.has(4)?r[4].slice(1):[]);
}
const title=document.title;
let scroll=0;
function closePrint(){
 release();$('sheets').replaceChildren();$('printing').hidden=true;$('workspace').hidden=false;
 document.title=title;busy=false;render();window.scrollTo(0,scroll);
}
$('back').onclick=closePrint;
$('print').onclick=()=>window.print();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('printing').hidden)closePrint()});
function scale(){
 if(!$('printing').hidden)$('sheets').style.zoom=Math.min(1,(document.documentElement.clientWidth-18)/795);
}
window.addEventListener('resize',scale);
async function compose(side){
 if(busy||!chosen.length||!chosen.every(inScope))return;
 busy=true;scroll=window.scrollY;
 const gen=++generation,student=side==='qp',sheets=$('sheets');
 const heading=student?'Question Paper':'Solution',total=setTotal(chosen);
 $('print').disabled=true;$('printHelp').textContent='正在核对页面并排版…';
 $('workspace').hidden=true;$('printing').hidden=false;window.scrollTo(0,0);
 sheets.replaceChildren();sheets.style.zoom=1;document.title=code+' Physics - '+heading;
 let area,footers=[];
 function sheet(){
  const pg=el('section',null,'sheet'),hd=el('div',null,'running');
  hd.append(el('b',code+' Physics · '+heading),el('span',chosen.length+' questions  /  '+total+' marks'));
  area=el('div',null,'body');
  const foot=el('div',null,'running foot'),num=el('span');
  foot.append(el('span',bank.example?'Original practice · Demo only · 非真题':bank.bin?'Local copy · © UCLES / Cambridge University Press & Assessment':'Local practice · Private copy'),num);
  pg.append(hd,area,foot);footers.push(num);sheets.append(pg);
 }
 function add(block,fresh=false){
  check(generation===gen);
  if(!area||fresh)sheet();
  area.append(block);
  if(area.scrollHeight>area.clientHeight+1){
   block.remove();sheet();area.append(block);
   check(area.scrollHeight<=area.clientHeight+1,'单段太长，请分行或改用分页图文包');
  }
 }
 function part(name,origin){
  const node=el('section',null,'part'),h=el('div',null,'parthead');
  h.append(el('b',name),el('span',origin));node.append(h);return node;
 }
 async function picture(t,name,origin,fresh){
  const block=part(name,origin+' · p. '+t.page);
  const img=await tileImage(t,name,gen);
  img.style.width=Math.min(t.width<600?55:179,225*t.width/t.height)+'mm';
  block.append(img);add(block,fresh);
 }
 try{
  const refs=student?referencePages():[];
  for(const t of refs)await picture(t,'Data & formulae','Reference',true);
  for(const [i,q] of chosen.entries()){
   const name='Q'+(i+1)+'  ['+q.marks+']';
   const origin=bank.example?'Original exercise · '+course.papers[q.paper]:source(q);
   if(bank.bin){
    for(const [j,t] of q[side].entries())await picture(t,j?'Q'+(i+1)+' (cont.)':name,origin,!!refs.length&&!i&&!j);
   }else{
    const body=student?q.question:q.solution;
    const paras=body.split('\n');
    let block=part(name,origin);
    for(const line of paras){
     const p=el('div',line,'para');block.append(p);
     // Only break long text between paragraphs. Never silently crop.
     if(!area)sheet();
     const scratch=block.cloneNode(true);
     area.append(scratch);
     const overflow=scratch.offsetHeight>area.clientHeight;scratch.remove();
     if(overflow){
      p.remove();check(block.childElementCount>1,'单段过长，请给对应文本分行');add(block);
      block=part('Q'+(i+1)+' (cont.)',origin);block.append(p);
     }
    }
    if(student){
     const space=el('div',null,'space');
     for(let j=0;j<Math.min(10,q.marks);j++)space.append(el('div'));
     block.append(space);
     const scratch=block.cloneNode(true);area.append(scratch);
     const overflow=scratch.offsetHeight>area.clientHeight;scratch.remove();
     if(overflow){space.remove();add(block);block=part('Q'+(i+1)+' (cont.)',origin);block.append(space)}
    }
    add(block);
   }
  }
  check(gen===generation);
  footers.forEach((n,i)=>n.textContent=(i+1)+' / '+footers.length);
  scale();$('print').disabled=false;
  $('printHelp').textContent=heading+' · '+footers.length+' 页 · 选择 A4 并关闭页眉页脚';
 }catch(e){
  if(generation!==gen)return;
  closePrint();$('warning').textContent='导出已停止，请核对本地图片与题面。'+e.message;
 }
}
$('qp').onclick=()=>compose('qp');$('ms').onclick=()=>compose('ms');
window.addEventListener('pagehide',()=>{
 if(!slots.size)return;
 if(!$('printing').hidden)closePrint();
 if($('preview').open)$('preview').close();
 release();$('qView').replaceChildren();$('aView').replaceChildren();$('reveal').onclick=null;
 slots.clear();saved.clear();enable(validate(demo(code)),false);
});
window.addEventListener('pageshow',e=>{if(e.persisted)restore(code)});
