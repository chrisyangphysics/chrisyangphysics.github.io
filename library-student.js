(()=>{
 const api=window.utopiaLibrary;
 if(!api?.enabled)return;
 const gate=$('gate'),input=$('gateInput'),form=$('unlock'),btn=$('gateButton'),msg=$('gateMessage');
 const files=new Map();
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const tr=(en,zh)=>root.classList.contains('en')?en:zh;
 let selected;
 const limit=$('accessLimit');
 const panel=$('accessPanel'),settings=$('accessForm'),pass=$('accessPass'),save=$('accessSave');
 let editing=null,revision=0;
 function notice(message=''){
  $('libraryStatus').hidden=!message;
  $('libraryStatus').textContent=message;
 }
 function display(items,admin){
  api.manager=admin;
  const door=$('staffDoor');
  door.href=admin?'stats.html':'admin/';
  door.title=admin?'数据看板 · Dashboard':'管理员登录 · Admin login';
  door.setAttribute('aria-label',door.title);
  door.querySelector('span').innerHTML=admin?'Dashboard '+cn('数据看板'):'Admin '+cn('管理员登录');
  door.querySelector('svg').innerHTML=admin?'<path d="M3 3v18h18M8 16v-5m5 5V5m5 11V8"/>':'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>';
  $('staffFooter').innerHTML=admin?'Manage '+cn('资料管理'):'Admin '+cn('管理员登录');
  files.clear();
  for(let i=records.length-1;i>=0;i--)if(records[i].fileId)records.splice(i,1);
  for(let i=indexItems.length-1;i>=0;i--)if(indexItems[i].r.fileId)indexItems.splice(i,1);
  for(const item of items){
   if(admin&&!item.published)continue;
   const {id,subject,stage,title,chapter,kind,ext,access}=item;
   if(!/^[a-f0-9-]{36}$/.test(id)||!courseNav.hasStage(stage)||!/^[0-4]$/.test(subject))continue;
   const r={i:+subject,type:'files',stage,en:escape(title),zh:escape(chapter),path:'file:'+id,fileId:id,previewable:ext==='pdf'&&access==='open',
    tag:escape(ext.toUpperCase())+(access==='locked'?' · Code '+cn('口令'):admin?' · Public '+cn('公开'):''),keywords:kind+' '+stage+' '+title+' '+chapter};
   files.set(id,item);records.push(r);indexItems.push(indexResource(r));
  }
  if(!library.hidden&&['','files'].includes(currentType))renderDirectory(current,currentType,currentStage);
  if(finder.open)displayResults();
  if(! $('matches').hidden)suggest();
 }
 async function loadFiles(){
  const seq=++revision,admin=api.hasSession;
  try{
   const items=await api.call(admin?'manage':'list');
   if(seq===revision)display(items,admin);
  }catch{
   if(seq===revision)notice(tr('Additional resources unavailable. Reload to retry.','新增资料暂时无法加载，请刷新重试。'));
  }
 }
 document.addEventListener('click',e=>{
  const id=e.target.closest('[data-pdf-view]')?.dataset.pdfView;
  if(id&&files.has(id))window.utopiaPreview.open(files.get(id),api.manager);
 });
 function leave(){
  window.utopiaPreview.close();
  api.clear();panel.close();display([],false);loadFiles();
 }
 window.addEventListener('library-expired',()=>{
  leave();notice(tr('Session expired. Sign in again.','管理员登录已过期，请重新登录。'));
 });
 $('accessLogout').onclick=async()=>{
  const pending=api.call('logout');leave();notice();
  try{await pending}catch{notice(tr('Local sign-out only.','仅已退出本机，服务器会话可能仍有效。'))}
 };
 function mode(){
  const lock=settings.elements.mode.value==='locked',wasLocked=editing.access==='locked';
  $('accessSecret').hidden=pass.disabled=!lock;
  $('accessQuota').hidden=limit.disabled=!lock;
  limit.placeholder=tr('Blank for unlimited, e.g. 5','留空不限次，例如填 5');
  const cap=editing.download_limit,used=editing.code_used||0;
  $('accessUsage').textContent=cap?tr('Currently used '+used+' of '+cap+' · '+Math.max(0,cap-used)+' left','当前已用 '+used+' / '+cap+' 次，剩余 '+Math.max(0,cap-used)+' 次。'):tr('Currently unlimited','当前不限次');
  $('accessNote').textContent=tr('Shared by everyone for this file. Each file issued counts once. Changing the limit keeps usage. A new code or removing the limit resets it.','所有人共用本资料的次数。服务器发放文件时扣 1 次，输错不扣。改上限保留已用次数，换新口令或取消限次会清零。');
  pass.required=lock&&!wasLocked;
  if(!lock)pass.value='';
  $('accessHint').textContent=lock?(wasLocked?
    tr('Leave blank to keep the code. A new code replaces it.','留空保留原口令。输入至少 8 位新口令，保存后原口令失效。'):
    tr('Enter at least 8 characters.','请设置至少 8 位口令。已下载的副本无法收回。')):
    tr('Anyone can download. Saving removes the previous code.','任何人都可以下载。保存后将清除原口令。');
 }
 settings.onchange=e=>{if(e.target.name==='mode')mode()};
 document.addEventListener('click',e=>{
  const id=e.target.closest('[data-settings]')?.dataset.settings;
  if(!api.manager||!files.has(id))return;
  editing=files.get(id);settings.reset();
  limit.value=editing.download_limit??'';
  $('accessFile').textContent=editing.title;
  $('accessError').textContent='';
  settings.elements.mode.value=editing.access;mode();panel.showModal();
 });
 panel.onclose=()=>{pass.value='';editing=null};
 panel.oncancel=e=>{if(save.disabled)e.preventDefault()};
 settings.onsubmit=async e=>{
  e.preventDefault();
  if(!editing||save.disabled||!api.manager)return;
  const item=editing,access=settings.elements.mode.value;
  if(access==='open'&&item.access==='locked'&&!confirm(tr('Allow everyone to download this file?','确定清除口令，允许所有人下载这份资料？')))return;
  const {id,title,version,subject,stage,chapter,kind}=item;
  save.disabled=true;panel.querySelector('[data-dismiss]').disabled=true;
  try{
   await api.call('save',{id,title,version,subject,stage,chapter,kind,published:true,access,pass:pass.value,download_limit:access==='locked'?limit.value:''});
   panel.close();
   notice(title+tr(' · Download requirements updated',' · 下载要求已更新'));
   await loadFiles();
   document.querySelector('[data-settings="'+id+'"]')?.focus({preventScroll:true});
  }catch(err){
   $('accessError').textContent=err.message;
   if(err.status===409||err.status===404)await loadFiles();
  }
  finally{save.disabled=false;panel.querySelector('[data-dismiss]').disabled=false}
 };
 loadFiles();
 document.addEventListener('click',e=>{
  const key=e.target.closest('[data-action^="file:"]')?.dataset.action.slice(5);
  if(!files.has(key)||gate.open)return;
  selected=files.get(key);
  $('gateTitle').textContent=selected.title;
  input.disabled=$('gateCode').hidden=selected.access!=='locked';
  btn.disabled=false;form.reset();msg.textContent='';
  gate.showModal();
  if(input.disabled)form.requestSubmit();else input.focus();
 });
 gate.onclose=()=>{input.value='';selected=null};
 form.onsubmit=async e=>{
  e.preventDefault();if(!selected||btn.disabled)return;
  const file=selected;
  btn.disabled=true;msg.textContent=tr('Preparing file…','正在准备文件…');
  try{
   const blob=await api.call('download',{id:file.id,pass:input.value});
   if(!gate.open||selected!==file)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);
   a.download=file.title.replace(/[\\/:*?"<>|\u202a-\u202e]/g,'_')+'.'+file.ext;
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   gate.close();
   if(api.manager)loadFiles();
  }catch(err){
   if(selected===file){
    if(err.status===410){
     msg.textContent=tr('This code has reached its download limit. Please contact your teacher.',err.message);
     if(api.manager)loadFiles();
    }else if(err.status===403&&input.disabled){
     input.disabled=$('gateCode').hidden=false;
     msg.textContent=tr('A code is now required.','下载要求已更新，请输入口令。');
     input.focus();loadFiles();
    }else{
     msg.textContent=tr('Download unavailable. Check the code or retry later.',err.message);
     input.select();
    }
   }
  }finally{if(selected===file)btn.disabled=false}
 };
})();
