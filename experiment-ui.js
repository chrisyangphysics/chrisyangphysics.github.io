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
 // Use the same live controls in both views, including manual entries and
 // any running timer. Placeholders restore the original order on close.
 const drawing=$('diagram'),home=drawing.parentElement,viewer=document.createElement('dialog');
 const panel=home.parentElement.querySelector('.panel'),moves=[];
 viewer.className='magnifier';
 viewer.setAttribute('aria-labelledby','zoomTitle');
 viewer.innerHTML=`<div class="zoomHead">
    <b id="zoomTitle"></b>
    <div id="zoomActions">
     <button id="zoomFit" aria-pressed="false">${pair(['Fit','适应'])}</button>
     <button id="zoomToggle" aria-controls="zoomPanel" aria-expanded="true">${pair(['Controls','参数'])}</button>
     <button id="zoomClose" autofocus>${pair(['Close','关闭'])} ×</button>
    </div>
   </div>
   <div class="zoomBody">
    <div class="zoomStage"><div class="zoomScene" tabindex="0"></div><div id="zoomMeasure"></div></div>
    <div id="zoomPanel"><div class="zoomTools"><strong>${pair(['Controls','实验参数'])}</strong></div></div>
   </div>`;
 document.body.append(viewer);
 const scene=viewer.querySelector('.zoomScene'),side=$('zoomPanel');
 function lift(el,target){
  const mark=document.createComment('Expanded experiment');
  el.before(mark);moves.push([mark,el]);target.append(el)
 }
 function expandControls(on){
  side.hidden=!on;
  $('zoomToggle').setAttribute('aria-expanded',on)
 }
 $('zoomToggle').onclick=()=>expandControls(side.hidden);
 $('zoomFit').onclick=()=>{
  const fit=scene.classList.toggle('fitScene');
  $('zoomFit').setAttribute('aria-pressed',fit);
  $('zoomFit').innerHTML=pair(fit?['Zoom','放大']:['Fit','适应'])
 };
 const zoom=document.createElement('button');
 zoom.setAttribute('aria-label','Enlarge apparatus · 放大装置');
 zoom.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M7 10h6m-3-3v6m5 2 6 6"/></svg>';
 home.querySelector('.tools').prepend(zoom);
 labBackground.mount(home.querySelector('.tools'),color=>drawing.dataset.background=color);
 zoom.className='magnify';
 zoom.onclick=()=>{
  $('zoomTitle').innerHTML=$('sceneTitle').innerHTML;
  if(viewer.open||moves.length)return;
  lift(drawing,scene);
  lift($('meters'),$('zoomMeasure'));
  lift(panel,side);
  lift(home.querySelector('.labBackground'),$('zoomActions'));
  lift($('reset'),viewer.querySelector('.zoomTools'));
  if($('take'))lift($('take'),$('zoomMeasure'));
  expandControls(true);viewer.showModal();
  scene.scrollTo(0,0);side.scrollTo(0,0)
 };
 $('zoomClose').onclick=()=>viewer.close();
 let jumpTo=null;
 viewer.onclose=()=>{
  for(const [mark,el] of moves.splice(0))mark.replaceWith(el);
  if(jumpTo){goTo(jumpTo);jumpTo=null}
 };
 addEventListener('hashchange',()=>{if(viewer.open)viewer.close()});
 // The skip link and the notebook must not change the current experiment hash.
 function goTo(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView()}
 document.querySelectorAll('.skip-link,#jump').forEach(link=>link.onclick=e=>{
  e.preventDefault();
  const el=$(link.hash.slice(1));
  if(viewer.open){jumpTo=el;viewer.close()}else goTo(el)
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
