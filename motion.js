// Common interactions for the two stand-alone chapters.
const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
function themeIcon(){
 return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(document.documentElement.dataset.theme==='light'?
 '<path d="M21 14a9.2 9.2 0 0 1-11-11A9.2 9.2 0 1 0 21 14Z"/>':
 '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>')+'</svg>';
}
function hoverMenu(box,button,toggle,isOpen){
 let delay,preview=false;
 function change(open){
   clearTimeout(delay);preview=false;toggle(open);
 }
 box.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse')return;
   clearTimeout(delay);
   if(!isOpen())delay=setTimeout(()=>{toggle(true);preview=true},145);
 });
 box.addEventListener('pointerleave',e=>{
   clearTimeout(delay);
   if(e.pointerType==='mouse' && !box.querySelector(':focus-visible'))
     delay=setTimeout(()=>change(false),240);
 });
 button.addEventListener('click',e=>{
   e.preventDefault();
   change((preview&&e.detail>0)||!isOpen());
 });
 button.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'){
     e.preventDefault();change(true);box.querySelector('a').focus();
   }
 });
 box.addEventListener('focusout',e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))change(false)});
 document.addEventListener('click',e=>{
   if(!box.contains(e.target)||e.target.closest('a'))change(false);
 });
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&isOpen()){
     if(box.contains(document.activeElement))button.focus();
     change(false);
   }
 });
}
const observePage=(()=>{
 const progress=document.createElement('div');
 progress.className='reader-progress';
 const bar=document.querySelector('header');
 bar.append(progress);
 let pending=0,story=null,stage=-1,targets=[];
 function move(){
   pending=0;
   const y=Math.max(0,window.scrollY);
   progress.style.transform='scaleX('+Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
   bar.classList.toggle('compact',y>64);
   if(story){
     const edge=innerHeight*(innerWidth<761?.73:.53);
     const index=targets.reduce((result,el,i)=>el.getBoundingClientRect().top<=edge?i:result,0);
     if(index!==stage){
       stage=index;
       story.dataset.stage=stage;
       targets.forEach((el,i)=>el.classList.toggle('current',i===stage));
       story.querySelector('output').textContent=400/(2**stage);
       story.querySelector('.elapsed').textContent=(stage*10)+' s';
       story.querySelectorAll('.sample i').forEach((dot,i)=>dot.classList.toggle('faded',(i*137)%400>=400/(2**stage)));
     }
   }

 }
 function schedule(){if(!pending)pending=requestAnimationFrame(move)}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 new ResizeObserver(schedule).observe(document.body);
 const reveal=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     entry.target.classList.add('entered');reveal.unobserve(entry.target);
   }
 },{rootMargin:'0px 0px -4% 0px'});
 return container=>{
   reveal.disconnect();
   story=container.querySelector('.sequence');stage=-1;
   targets=story?[...story.querySelectorAll('.phase')]:[];
   const items=container.querySelectorAll('.tile,.module,.try,.sequence,.strip,.feature-title,.heading');
   items.forEach((el,i)=>{
     el.classList.add('reveal');
     el.style.setProperty('--lag',el.matches('.tile,.module')?(i%4*55)+'ms':'0ms');
     reveal.observe(el);
   });
   schedule();
 };
})();
function decayStory(){
 const steps=[
  ['Start with 400 nuclei','从 400 个核开始','Each dot represents an undecayed nucleus. The half-life of this sample is 10 seconds.','每个点代表一个未衰变的核。这个样本的半衰期为 10 秒。'],
  ['One half-life','第一个半衰期','After 10 seconds we expect 200 nuclei to remain. In a single experiment the count can be higher or lower.','10 秒后预计剩下 200 个核。单次实验的结果可能比这个数多，也可能更少。'],
  ['Half of the remainder','再减去剩余量的一半','Another 10 seconds halves the remaining 200. We expect 100 nuclei, one quarter of the initial number.','再过 10 秒，剩余的 200 个核再减半，期望值为 100，正好是初始数量的四分之一。'],
  ['Three half-lives','三个半衰期','After 30 seconds the expected number is 400 × (½)³ = 50. Change the half-life in the lab to see how the curve responds.','30 秒后，未衰变核数的期望值为 50。试着改变半衰期，看看衰减曲线会怎样变化。']
 ];
 return `<section class="sequence wrap" aria-label="Half-life walkthrough">
 <div class="sample-view">
 <div class="row"><span class="eyebrow">23.2　/　Half-life ${z('半衰期')}</span><span class="elapsed">0 s</span></div>
 <div class="sample" aria-hidden="true">${'<i></i>'.repeat(400)}</div>
 <div class="row sample-caption"><span>Expected number ${z('未衰变核数期望值')}</span><output>400</output></div>
 </div><div class="phases">
 ${steps.map(([title,cn,line,zh],i)=>`<article class="phase"><span class="eyebrow">t = ${i*10} s</span>
 <h2>${title} ${z(cn)}</h2><p>${bi(line,zh)}</p>${i===3?'<a class="pill primary" href="#half">Half-life lab '+z('半衰期实验')+arrow+'</a>':''}</article>`).join('')}
 </div></section>`
}
