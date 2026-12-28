'use strict';
// Shared by the IG demonstrations and the two original Paper 3 practice tasks.
const experimentUI=(()=>{
 const $=id=>document.getElementById(id), root=document.documentElement;
 const pair=([en,zh])=>`${en} <span class="zh" lang="zh">${zh}</span>`;
 function preferences(){
  $('lang').setAttribute('aria-checked',!root.classList.contains('no-zh'));
  $('theme').innerHTML=themeIcon();
  $('theme').setAttribute('aria-label',root.classList.contains('dark')?'Light mode':'Dark mode');
 }
 function toggle(name,key,on,off){
  const active=root.classList.toggle(name);
  try {localStorage.setItem('caie.9702.22.'+key,active?on:off)}catch{}
  preferences()
 }
 $('theme').onclick=()=>toggle('dark','theme','dark','light');
 $('lang').onclick=()=>toggle('no-zh','zh','0','1');
 preferences();
 // Move the live SVG, keeping one set of gradients, labels and timer elements.
 const drawing=$('diagram'),home=drawing.parentElement,viewer=document.createElement('dialog');
 viewer.className='magnifier';
 viewer.setAttribute('aria-labelledby','zoomTitle');
 viewer.innerHTML='<div class="inline"><b id="zoomTitle"></b><button autofocus>'+pair(['Close','关闭'])+' ×</button></div>'+
  '<div class="zoomScene" tabindex="0"></div>';
 document.body.append(viewer);
 const zoom=document.createElement('button');
 zoom.setAttribute('aria-label','Enlarge apparatus · 放大装置');
 zoom.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M7 10h6m-3-3v6m5 2 6 6"/></svg>';
 home.querySelector('.tools').prepend(zoom);
 labBackground.mount(home.querySelector('.tools'),color=>drawing.dataset.background=color);
 zoom.className='magnify';
 zoom.onclick=()=>{
  $('zoomTitle').innerHTML=$('sceneTitle').innerHTML;
  viewer.lastElementChild.append(drawing);
  if($('take'))viewer.querySelector('.inline').insertBefore($('take'),viewer.querySelector('button'));
  viewer.showModal();
  viewer.lastElementChild.scrollTo(0,0)
 };
 viewer.querySelector('button').onclick=()=>viewer.close();
 viewer.onclose=()=>{
  if($('take'))home.insertBefore($('take'),$('meters'));
  home.insertBefore(drawing,$('take')||$('meters'))
 };
 addEventListener('hashchange',()=>{if(viewer.open)viewer.close()});
 // The skip link and the notebook must not change the current experiment hash.
 document.querySelectorAll('.skip-link,#jump').forEach(link=>link.onclick=e=>{
  e.preventDefault();
  const el=$(link.hash.slice(1));
  el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView()
 });
 function fill(el){
  el.style.setProperty('--fill',100*(+el.value-el.min)/(el.max-el.min)+'%')
 }
 function download(file,content,type){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',content],{type:type+';charset=utf-8'}));
  a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 // Only fixed captions and instrument / numeric values enter the spreadsheet.
 function csv(name,rows){
  const cell=x=>'"'+String(x).replaceAll('"','""')+'"';
  download(name+'.csv',rows.map(row=>row.map(cell).join(',')).join('\r\n'),'text/csv')
 }
 function table(el,columns,rows){
  el.hidden=!rows.length;
  el.innerHTML='<thead><tr>'+columns.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody>'
 }
 return {$,pair,fill,csv,download,table}
})();
