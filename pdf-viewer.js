'use strict';
window.utopiaPreview=(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='pdfViewer';
 dialog.setAttribute('aria-labelledby','pdfName');
 dialog.innerHTML='<div class="pdfHead"><strong id="pdfName"></strong><a id="pdfTab" target="_blank" rel="noopener noreferrer" hidden></a><button type="button" aria-label="Close · 关闭">×</button></div><p role="status"></p><iframe title="PDF preview · 资料预览" hidden></iframe>';
 document.body.append(dialog);
 const frame=dialog.querySelector('iframe'),tab=dialog.querySelector('a'),status=dialog.querySelector('p');
 const tr=(zh,en)=>document.documentElement.classList.contains('en')?en:zh;
 let serial=0,url;
 function clear(){
  serial++;
  frame.hidden=tab.hidden=true;
  frame.removeAttribute('src');tab.removeAttribute('href');
  if(url)URL.revokeObjectURL(url);
  url=null;
 }
 const previews=new Set();
 function release(entry){
  clearInterval(entry.timer);
  if(entry.url)URL.revokeObjectURL(entry.url);
  previews.delete(entry);
 }
 function close(){
  dialog.close();clear();
  for(const entry of previews){
   if(entry.admin&&!entry.win.closed)entry.win.close();
   release(entry);
  }
 }
 dialog.querySelector('button').onclick=close;
 dialog.addEventListener('close',()=>{if(!dialog.open)clear()});
 window.addEventListener('library-expired',close);
 window.addEventListener('pagehide',()=>{dialog.close();clear()});
 async function open(file,admin=false){
  if(!file||file.ext!=='pdf'||dialog.open)return;
  // Open during the click, before the asynchronous, permission-checked request.
  const win=window.open('about:blank','_blank');
  const loading=tr('正在加载 PDF…','Loading PDF…');
  let entry,run,output;
  if(win&&!win.closed){
   win.opener=null;
   try{
    for(const key of Object.keys(win.sessionStorage))
     if(key.startsWith('utopia.library.session.'))win.sessionStorage.removeItem(key);
   }catch{}
   entry={win,admin:admin||window.utopiaLibrary.hasSession};
   previews.add(entry);
   entry.timer=setInterval(()=>{if(win.closed)release(entry)},2000);
   const doc=win.document;
   doc.title=file.title;
   doc.documentElement.lang=tr('zh-CN','en');
   doc.body.style.cssText='margin:12vh auto;padding:24px;max-width:640px;background:#faf9f4;color:#143436;font:18px/1.6 system-ui';
   const heading=doc.createElement('strong');
   heading.textContent=file.title;
   output=doc.createElement('p');
   output.setAttribute('role','status');
   doc.body.append(heading,output);
  }else{
   // A browser that blocks popups still gets the inline viewer.
   clear();run=serial;
   dialog.querySelector('strong').textContent=file.title;
   tab.textContent=tr('新窗口打开 ↗','Open in new tab ↗');
   output=status;status.hidden=false;
   dialog.showModal();
  }
  output.textContent=loading;
  const active=()=>entry?previews.has(entry)&&!win.closed:dialog.open&&serial===run;
  try{
   const blob=await window.utopiaLibrary.call('preview',{id:file.id});
   if(!active())return;
   if(blob.type!=='application/pdf'||await blob.slice(0,5).text()!=='%PDF-')throw Error(tr('文件格式不支持预览。','Cannot preview this file.'));
   if(!active())return;
   if(entry){
    entry.url=URL.createObjectURL(blob);
    win.location.replace(entry.url);
   }else{
    url=URL.createObjectURL(blob);
    frame.src=tab.href=url;
    status.hidden=true;frame.hidden=tab.hidden=false;
   }
   if(!admin&&!window.utopiaLibrary.hasSession)window.trackPublicPreview?.(file.id);
  }catch(err){
   if(active())output.textContent=tr(err.message+' 请返回资料页重试。','Preview unavailable. Return to the list and try again.');
   if(entry)release(entry);
  }
 }
 return {open,close};
})();
