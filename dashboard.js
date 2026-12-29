'use strict';
const client=window.utopiaLibrary;
const cloudSubjects=['数学','物理','化学','生物','经济学','心理学'];
let libraryRows=[],filtered=[],scope=-1,lastFetch=0,loading=false;
const sumCount=rows=>rows.reduce((total,r)=>total+Number(r.count),0);
const permission=r=>!r.published?'草稿':r.access==='locked'?'口令保护':'公开';
let previewCounts=null;
const previewCount=r=>previewCounts&&r.ext==='pdf'?(previewCounts.get(r.id)??0):null;
function previewUnavailable(){
 previewCounts=null;
 write('previewStatus','暂时无法读取预览明细，请稍后刷新。');
 drawLibrary();
}
async function loadPreviews(request,first,today){
 try{
  const items=await request;
  if(!client.hasSession||dateAt()!==today)return;
  const counts=new Map();
  let sum=0;
  if(!Array.isArray(items))throw Error('Missing previews');
  for(const {value,total} of items){
   if(!Number.isSafeInteger(total)||total<0)throw Error('Invalid count');
   if(typeof value==='string')counts.set(value,(counts.get(value)||0)+total);
   sum+=total;
  }
  if(items[0]?.grandTotal!=null&&Number(items[0].grandTotal)!==sum)throw Error('Incomplete counts');
  previewCounts=counts;
  write('previewStatus',first+' 至 '+today+' · 学生端成功加载公开 PDF 计一次。仅统计功能上线后的记录，关闭统计的访问不计入。');
  drawLibrary();
 }catch{if(client.hasSession)previewUnavailable()}
}
const fields=r=>[r.title,r.chapter,cloudSubjects[r.subject],r.stage.toUpperCase(),permission(r),r.count,previewCount(r)??''];
function lockDashboard(text){
 window.utopiaPreview.close();previewCounts=null;
 libraryRows=[];filtered=[];byId('ranking').replaceChildren();
 clearHours('登录后查看分时数据');updated=0;byId('report').hidden=byId('export').hidden=true;
 byId('dashboard').hidden=byId('signOut').hidden=true;
 byId('check').hidden=false;write('checkMsg',text);
}
function drawLibrary(){
 const live=libraryRows.filter(r=>r.published),locked=live.filter(r=>r.access==='locked');
 write('liveCount',live.length);write('draftCount','草稿 '+(libraryRows.length-live.length));
 write('lockCount',locked.length);write('openCount','公开 '+(live.length-locked.length)+' 份');
 const total=sumCount(libraryRows);write('authCount',fmt(total));
 const bars=byId('subjectBars');
 bars.replaceChildren();
 ['全部学科',...cloudSubjects].forEach((label,n)=>{
  const i=n-1,amount=i<0?total:sumCount(libraryRows.filter(r=>+r.subject===i));
  const b=document.createElement('button'),number=document.createElement('b'),bar=document.createElement('i');
  b.setAttribute('aria-pressed',String(scope===i));number.textContent=fmt(amount);
  bar.style.width=(total?100*amount/total:0)+'%';
  b.append(label,number,bar);bars.append(b);
  b.onclick=()=>{scope=i;drawLibrary();bars.children[n].focus({preventScroll:true})};
 });
 filtered=libraryRows.filter(r=>scope<0||+r.subject===scope).sort((a,b)=>b.count-a.count);
 const table=byId('ranking');table.replaceChildren();
 byId('emptyRank').hidden=filtered.length>0;
 byId('exportCloud').disabled=!filtered.length;
 for(const r of filtered){
  const row=table.insertRow(),name=row.insertCell(),sub=document.createElement('small');
  name.textContent=r.title;sub.textContent=r.chapter;name.append(sub);
  row.insertCell().textContent=cloudSubjects[r.subject]+' · '+r.stage.toUpperCase();
  row.insertCell().textContent=permission(r);
  row.insertCell().textContent=fmt(r.count);
  const n=previewCount(r);
  row.insertCell().textContent=n==null?'—':fmt(n);
  if(r.ext==='pdf'){
   const button=document.createElement('button');
   button.type='button';button.textContent='预览 PDF';
   button.setAttribute('aria-label','预览 PDF · '+r.title);
   button.onclick=()=>window.utopiaPreview.open(r,true);
   name.insertBefore(button,sub);
  }
 }
}
byId('exportCloud').onclick=()=>{
 const quote=v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"';
 saveCSV(['资料名称,章节,学科,阶段,下载权限,授权次数,学生预览次数',...filtered.map(r=>fields(r).map(quote).join(','))].join('\r\n'),'资料授权-'+dateAt());
};
async function loadDashboard(){
 if(!client?.hasSession){lockDashboard('数据看板仅限管理员查看，请登录后从管理台进入。');return}
 if(loading)return;
 loading=true;
 try{
  const result=await client.call('manage');
  if(!client.hasSession)return;
  libraryRows=result;drawLibrary();
  byId('dashboard').hidden=byId('signOut').hidden=false;byId('check').hidden=true;
  lastFetch=Date.now();
  await refresh();
 }catch{
  lockDashboard(client.hasSession?'暂时无法读取资料，请刷新页面重试。':'登录已过期，请重新登录。');
 }finally{loading=false}
}
byId('signOut').onclick=async()=>{
 const pending=client.call('logout');
 client.clear();lockDashboard('已退出登录。');
 try{await pending}catch{write('checkMsg','已退出本机，服务器会话可能仍有效。')}
};
window.addEventListener('library-expired',()=>lockDashboard('登录已过期，请重新登录。'));
function tick(){if(!document.hidden&&client?.hasSession&&(dateAt()!==dateAt(0,lastFetch)||Date.now()-lastFetch>=300000))loadDashboard()}
document.addEventListener('visibilitychange',tick);
setInterval(tick,30000);
loadDashboard();
