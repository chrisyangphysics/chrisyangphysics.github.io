(()=>{
 const api=window.utopiaLibrary;
 if(!api?.enabled)return;
 const gate=$('gate'),input=$('gateInput'),form=$('unlock'),btn=$('gateButton'),msg=$('gateMessage');
 const files=new Map();
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const tr=(en,zh)=>root.classList.contains('en')?en:zh;
 let selected;
 api.call('list').then(items=>{
  for(const item of items){
   const {id,subject,stage,title,chapter,kind,ext,access}=item;
   if(!/^[a-f0-9-]{36}$/.test(id)||!courseNav.hasStage(stage)||!/^[0-4]$/.test(subject))continue;
   const r={i:+subject,type:'files',stage,en:escape(title),zh:escape(chapter),path:'file:'+id,fileId:id,
    tag:escape(ext.toUpperCase())+(access==='locked'?' · Code '+cn('口令'):''),keywords:kind+' '+stage+' '+title+' '+chapter};
   files.set(id,item);records.push(r);indexItems.push(indexResource(r));
  }
  if(items.length&&!library.hidden)renderDirectory(current,currentType,currentStage);
  if(finder.open)displayResults();
  if(! $('matches').hidden)suggest();
 }).catch(()=>{
  $('libraryStatus').hidden=false;
  $('libraryStatus').textContent=tr('Additional resources unavailable. Reload to retry.','新增资料暂时无法加载，请刷新重试。');
 });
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
  }catch(err){
   if(selected===file){msg.textContent=tr('Download unavailable. Check the code or retry later.',err.message);input.select()}
  }finally{if(selected===file)btn.disabled=false}
 };
})();
