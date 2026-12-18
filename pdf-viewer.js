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
 function close(){dialog.close();clear()}
 dialog.querySelector('button').onclick=close;
 dialog.addEventListener('close',()=>{if(!dialog.open)clear()});
 window.addEventListener('library-expired',close);
 window.addEventListener('pagehide',close);
 async function open(file,admin=false){
  if(!file||file.ext!=='pdf'||dialog.open)return;
  clear();
  const run=serial;
  dialog.querySelector('strong').textContent=file.title;
  tab.textContent=tr('新窗口打开 ↗','Open in new tab ↗');
  status.textContent=tr('正在加载 PDF…','Loading PDF…');
  status.hidden=false;
  dialog.showModal();
  try{
   const blob=await window.utopiaLibrary.call('preview',{id:file.id});
   if(!dialog.open||serial!==run)return;
   if(blob.type!=='application/pdf'||await blob.slice(0,5).text()!=='%PDF-')throw Error(tr('文件格式不支持预览。','Cannot preview this file.'));
   if(!dialog.open||serial!==run)return;
   url=URL.createObjectURL(blob);
   frame.src=tab.href=url;
   status.hidden=true;frame.hidden=tab.hidden=false;
   if(!admin&&!window.utopiaLibrary.hasSession)window.trackPublicPreview?.(file.id);
  }catch(err){
   if(serial===run)status.textContent=tr(err.message,'Preview unavailable. Refresh and try again.');
  }
 }
 return {open,close};
})();
