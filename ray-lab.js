'use strict';
(()=>{
 const $=id=>document.getElementById(id), html=document.documentElement;
 const pair=([en,zh])=>`${en} <span class="zh" lang="zh">${zh}</span>`;
 function preferences(){
  $('lang').setAttribute('aria-checked',!html.classList.contains('no-zh'));
  $('theme').innerHTML=themeIcon();
  $('theme').setAttribute('aria-label',html.classList.contains('dark')?'Light mode':'Dark mode')
 }
 function toggle(name,key,on,off){
  const active=html.classList.toggle(name);
  try{localStorage.setItem('caie.9702.22.'+key,active?on:off)}catch{}
  preferences()
 }
 $('theme').onclick=()=>toggle('dark','theme','dark','light');
 $('lang').onclick=()=>{toggle('no-zh','zh','0','1');show()};
 preferences();
 document.querySelector('.skip-link').onclick=e=>{e.preventDefault();$('editor').focus();$('editor').scrollIntoView()};
 const root='https://phydemo.app/ray-optics/';
 const scenes={
  blank:['Draw a ray, then place a mirror across it. Rotate the mirror by dragging an endpoint.',
   '从「光源」画一条光线，在光路上放一面平面镜。拖动镜面端点，观察反射方向。'],
  periscope:['Tilt one of the two mirrors. Can you get the light back through the eyepiece?',
   '转动其中一面平面镜，再尝试让光线重新穿过目镜。','Stas Fainer'],
  reflect:['Move the point source. Compare the incident and refracted angles from the normal.',
   '移动点光源，用量角器从法线开始量入射角和折射角。','Paul Falstad'],
  'internal-reflection':['Set the lower medium to n = 1.50. What happens beyond an incidence angle of 42°?',
   '把下方介质的折射率调到 1.50，观察入射角超过 42° 的光线。','Paul Falstad'],
  'lens-images':['Move a lower point source towards the lens. Where do the emerging rays meet?',
   '把下半幅的一颗点光源移向透镜，观察出射光线的交点如何移动。','Paul Falstad']
 };
 const links=[...document.querySelectorAll('.stations a')];
 // Keep each opened canvas alive so switching examples never discards an edit.
 // The editor and its files remain on PhyDemo's origin.
 const frames=new Map();
 function show(){
  const key=location.hash.slice(1);
  const id=Object.hasOwn(scenes,key)?key:'blank';
  let active;
  for(const link of links){
   if(link.hash==='#'+id){
    active=link;link.setAttribute('aria-current','page')
   }else link.removeAttribute('aria-current')
  }
  const [en,zh,author]=scenes[id];
  $('guide').innerHTML=pair([en,zh]);
  const chinese=!document.documentElement.classList.contains('no-zh');
  const local=root+(chinese?'cn/':'');
  $('credit').href=local+'about';
  $('source').href=local+'gallery/'+(author?id:'');
  $('source').innerHTML=author?pair(['Scene','示例来源'])+' · '+author+' ↗':pair(['Gallery','作品集'])+' ↗';
  for(const [name,frame] of frames)frame.hidden=name!==id;
  if(!frames.has(id)){
   const frame=document.createElement('iframe');
   frame.title='Ray Optics · '+active.textContent;
   frame.referrerPolicy='no-referrer';
   frame.sandbox='allow-scripts allow-same-origin allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox';
   frame.src=root+'simulator/?'+(chinese?'zh-CN':'en')+(author?'#'+(chinese?'../cn/gallery/':'')+id:'');
   frame.onload=()=>{
    frame.dataset.loaded='true';
    if(!frame.hidden)$('loading').hidden=true
   };
   frames.set(id,frame);
   $('canvas').append(frame)
  }
  const current=frames.get(id);
  $('loading').hidden=!!current.dataset.loaded;
  $('external').href=current.src
 }
 function expand(on){
  document.body.classList.toggle('expanded',on);
  $('expand').setAttribute('aria-pressed',on);
  $('expand').innerHTML=pair(on?['Restore','还原']:['Expand','放大'])
 }
 $('expand').onclick=()=>expand(!document.body.classList.contains('expanded'));
 addEventListener('keydown',event=>{if(event.key==='Escape')expand(false)});
 addEventListener('hashchange',show);
 show()
})();
