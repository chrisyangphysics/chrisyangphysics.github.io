// A small stage for Lychee. Every layer is drawn locally except for the optional storybook print.
(()=>{
 const $=id=>document.getElementById(id),stage=$('stage');
 const english=document.documentElement.lang==='en';
 if(english){
  document.title='Meet Lychee · Chris’s Utopia';
  document.querySelector('nav').setAttribute('aria-label','Meet Lychee');
  document.querySelector('.brand').title='Back to Chris’s Utopia';
  $('home').textContent='Lychee';$('book').textContent='Artwork';
  document.querySelector('h2').textContent='Hello, I’m Lychee.';
  document.querySelector('.copy p').innerHTML='I like sitting on books and watching paper planes.<br>Pet my forehead and I’ll lean in.';
  $('pet').lastChild.textContent='Pet Lychee';$('fly').lastChild.textContent='Fly a plane';
  $('save').textContent='↓ Save artwork';$('zoom').title='Full size';
  $('illustration').alt='Lychee following a paper plane, reading and snoozing.';
  stage.setAttribute('aria-label','Pet Lychee')
 }
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const group=(xy,html)=>'<g transform="'+xy+'">'+html+'</g>';
 const pos=(x,y,s,html,angle=0)=>group('translate('+x+' '+y+') rotate('+angle+') scale('+s+')',html);
 const path=(d,c)=>'<path fill="'+c+'" d="'+d+'"/>';
 const line=(d,c,w)=>'<path fill="none" d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const ellipse=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>';
 const diamond=path('M0-16Q2-2 11 0Q2 2 0 16Q-2 2-11 0Q-2-2 0-16','#f6ae34');
 const glints=[[127,152,.88],[98,168,.48],[97,341,1.15],[601,212,1.22],[622,191,.6],[612,474,.78],[428,77,.64],[156,62,.5]];
 const flower=seq(8,i=>group('rotate('+45*i+')',ellipse(0,-10,4.3,10,'#fffdee')))+ellipse(0,0,6.3,6.3,'#ffb42b');
 const plant=(x,y,s,f)=>pos(x,y,s,line('M0 0Q-7-76 1-118','#447867',4)+seq(4,i=>pos(-2,-i*23-5,1-i*.12,path('M0 0Q-26 2-44-34Q-11-34 0 0Z M0-8Q4-39 33-45Q33-17 0-8',i%2?'#77af74':'#429877')))+flowerAt(0,-116,.85),f);
 function flowerAt(x,y,s){return pos(x,y,s,flower)}
 const sky='<defs><linearGradient id="clouds" x2="0" y2="1"><stop stop-color="#95d6d8"/><stop offset="1" stop-color="#fdf3c7"/></linearGradient><clipPath id="arch"><path d="M132 427C53 394 36 230 177 199C201 39 403 8 474 124C584 99 655 192 629 261C719 340 630 493 519 489L195 511Z"/></clipPath></defs>'+
 '<g clip-path="url(#arch)"><rect width="720" height="570" fill="url(#clouds)"/>'+ellipse(515,198,61,61,'#ffe292')+
 path('M370 218Q386 208 424 207Q433 189 454 193Q493 164 515 198L559 204Q588 196 626 211Q492 217 370 218 M47 299Q81 290 107 290Q121 270 146 276Q171 242 209 275L256 298Z','#fffef0')+
 line('M492 227h103m-33 9h72M90 306h57','#fffbee',4)+
 path('M0 353Q156 286 285 374T720 247V520H0','#88bca0')+
 path('M0 334Q98 307 231 430Q408 546 720 307V550H0','#51947d')+'</g>'+
 line('M440 123q9-4 16 4q4-8 12-9m-5 25q10-4 14 3q5-6 10-6','#2b6769',2.3);
 const plane='<g id="plane">'+path('M-40-11 39-20-9 22-14 4-26 12-23 0Z','#fffdf2')+path('M-23 0 39-20-14 4-26 12Z','#fbcb82')+line('M-40-11 39-20-9 22-14 4-26 12-23 0Z M-23 0 39-20-14 4','#364d58',2.3)+'</g>';
 const breeze='<path d="M470 96C565 93 532 47 511 68S538 127 590 76" fill="none" stroke="#528784" stroke-dasharray="6 8" stroke-width="2.2"/>';
 const cover=(c,shade,detail)=>path('M-185-9Q-204 12-185 38H186L186-9Z',shade)+path('M-182-6H172V30H-182Q-198 9-182-6','#ffe5ad')+line('M-171 8H169M-165 17H167','#d7a367',1.8)+path('M-195-16H188Q201-13 188-6H-179Q-195 6-180 29H190Q198 35 187 38H-195Q-215 9-195-16',c)+path('M-195-16H-113Q-133 18-113 38H-195Q-215 9-195-16',c)+line('M-187-13Q-202 12-186 36M-131-12Q-148 13-131 36','#f6c66d',2)+pos(-163,10,.73,diamond)+detail;
 const books=ellipse(362,584,242,19,'#291d1a12')+
 pos(342,555,1.06,cover('#185c61','#124d4e',path('M14 8H36L31 59 22 51 9 61Z','#cf3f2a')),1.5)+
 pos(358,509,1.06,cover('#cf5a36','#9c462c',''),-2);
 const heart=path('M0 8C-22-6-6-19 0-8C6-19 22-6 0 8','#ed6249');
 const scene=sky+breeze+plant(165,526,1.1,-34)+plant(550,520,1,40)+books+
 window.makeLychee().replace('<svg ','<svg x="72" y="51" width="560" height="500" overflow="visible" ')+
 plant(124,558,.64,-35)+flowerAt(138,539,.89)+flowerAt(114,565,.57)+plant(574,567,.76,42)+flowerAt(583,548,1.04)+flowerAt(602,559,.61)+
 glints.map(([x,y,s])=>pos(x,y,s,diamond)).join('')+plane+seq(3,()=>'<g class="heart" opacity="0">'+heart+'</g>');
 stage.innerHTML='<svg id="scene" viewBox="0 0 720 630" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+scene+'</svg>';
 const pick=sel=>stage.querySelector(sel),head=pick('.ly-head'),eyes=pick('.ly-eyes'),pupils=stage.querySelectorAll('.ly-look'),hearts=stage.querySelectorAll('.heart'),tail=pick('.ly-tail');
 eyes.insertAdjacentHTML('afterend','<g class="closed">'+line('M-80-2q22 21 46 1M34-1q24 20 46-1','#edc599',11)+line('M-80-2q22 21 46 1M34-1q24 20 46-1','#2c1920',7)+'</g>');
 const lids=pick('.closed'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let active=!motion.matches,mode='',elapsed=0,started=0,last=0,frame=0,x=0,y=0,tx=0,ty=0,direction=-1,hold;
 const clamp=t=>Math.min(1,Math.max(-1,t)),sin=Math.sin,pi=Math.PI;
 function paint(){
  let a=elapsed-started,pet=mode==='pet',fly=mode==='fly';
  if(a>(pet?2.35:3.45)){mode='';pet=fly=false}
  const progress=fly?a/3.45:0,t=progress*progress*(3-2*progress);
  const px=600-501*Math.pow(sin(pi*t),2),py=70+30*sin(2*pi*t)+sin(elapsed*1.6)*6;
  $('plane').setAttribute('transform','translate('+px+' '+py+') rotate('+(-5+t*360+sin(elapsed)*4)+')');
  const lean=pet?Math.max(0,Math.min(1,a*3.2,(2.35-a)*2.6)):0;
  const dx=fly?clamp((px-310)/207):x,dy=fly?-.9:y;
  head.style.transform='translate('+(direction*18*lean)+'px,'+(sin(elapsed*2)*1.65+lean*(-6+3*sin(a*8))+dy*3)+'px) rotate('+(sin(elapsed*1.5)*2+dx*7+lean*(direction*17-6+sin(a*6)*2))+'deg)';
  tail.style.transform='rotate('+(sin(elapsed*1.8)*3.5+lean*5*sin(a*5)+ (fly?5*sin(a*6):0))+'deg)';
  for(const eye of pupils)eye.style.transform='translate('+dx*3+'px,'+dy*2+'px)';
  const blink=elapsed%4.3;
  const shut=lean>.49;
  eyes.style.transform='scaleY('+(shut?.01:Math.max(.05,Math.min(1,Math.abs(blink-2.5)*10)))+')';
  eyes.style.opacity=shut?'0':'1';lids.style.opacity=shut?'1':'0';
  hearts.forEach((h,i)=>{
   const f=(a-.14-i*.29)/1.26;
   h.setAttribute('opacity',pet&&f>0&&f<1?Math.min(1,5*f,3*(1-f)):0);
   h.setAttribute('transform','translate('+(310+(i-1)*39+sin(f*6)*9)+' '+(153-f*117)+') scale('+(1.2-.25*i)+')')
  })
 }
 function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;
  x+=(tx-x)*dt*6;y+=(ty-y)*dt*6;
  paint();frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame);
  const running=active&&!document.hidden&&!$('meet').hidden;
  if(running){last=performance.now();frame=requestAnimationFrame(tick)}else paint();
  $('toggle').setAttribute('aria-label',english?(active?'Pause animation':'Play animation'):(active?'暂停动画':'播放动画'));
  $('toggle').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(active?'M8 5v14M16 5v14':'M6 4v16l13-8z')+'"/></svg>'
 }
 function action(name){
  clearTimeout(hold);
  direction*=-1;mode=name;started=elapsed;
  $('say').textContent=name==='pet'?'荔枝眯起眼睛，蹭了蹭你的手。':'荔枝抬起头，追着纸飞机看。';
  if(english)$('say').textContent=name==='pet'?'Lychee closes his eyes and nuzzles your hand.':'Lychee watches the plane.';
  if(!active){
   started-=name==='pet'?.75:1.5;paint();
   hold=setTimeout(()=>{mode='';paint()},1750)
  }
 }
 $('toggle').onclick=()=>{active=!active;mode='';sync()};
 motion.onchange=()=>{active=!motion.matches;sync()};
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pointermove',e=>{
  if(!active||$('meet').hidden||e.pointerType!=='mouse')return;
  const r=stage.getBoundingClientRect();
  tx=clamp(((e.clientX-r.left)/r.width-.43)*2.2);ty=clamp(((e.clientY-r.top)/r.height-.35)*2.8)
 });
 document.addEventListener('pointerleave',()=>{tx=ty=0});
 $('pet').onclick=()=>action('pet');$('fly').onclick=()=>action('fly');
 stage.onclick=e=>action(e.target.closest('#plane')?'fly':'pet');
 stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action('pet')}};
 function page(){
  const art=location.hash==='#art';
  $('meet').hidden=art;$('toggle').hidden=art;$('art').hidden=!art;
  if(art&&!$('illustration').src)$('illustration').src=$('zoom').href=$('save').href='lychee-storybook.png';
  $('home').setAttribute('aria-pressed',!art);$('book').setAttribute('aria-pressed',art);
  sync()
 }
 $('book').onclick=()=>{location.hash='art'};
 $('home').onclick=()=>{location.hash='meet'};
 window.addEventListener('hashchange',page);
 const tile=document.createElement('canvas'),ctx=tile.getContext('2d');
 tile.width=tile.height=140;
 const grain=ctx.createImageData(140,140);
 for(let i=0;i<grain.data.length;i+=4){
  grain.data[i]=grain.data[i+1]=grain.data[i+2]=Math.random()*255;grain.data[i+3]=255
 }
 ctx.putImageData(grain,0,0);
 stage.style.setProperty('--paper','url("'+tile.toDataURL()+'")');
 page()
})();
