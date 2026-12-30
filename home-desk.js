'use strict';
// A local view preference, shared by the home shortcuts and section order.
(()=>{
 const book='M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14M5 10l4 1m6 0 4-1';
 const trend=groups.grades[2];
 const screen='M3 4h18v12H3zM12 16v5m-4 0h8M10 8l4 2-4 2z';
 const time='M10 2h4m-2 0v3m6 2 2-2M12 9v5l3 1m5-2a8 8 0 1 1-16 0 8 8 0 1 1 16 0';
 const paper=groups.papers[2];
 const paths={
  student:[
   ['Past papers','历年真题','#papers',paper],
   ['Study files','学习资料','#downloads',book],
   ['Labs','互动实验','#labs',groups.labs[2]],
   ['Grade boundaries','分数线趋势','grade-boundaries.html',trend]
  ],
  teacher:[
   ['Classroom picks','课堂演示','#classroom',screen],
   ['Practicals','测量实验','practical.html#pendulum',time],
   ['Past papers','试卷与评分标准','#papers',paper],
   ['Handouts','备课资料','#downloads',book]
  ]
 };
 function choose(mode){
  for(const b of $('perspective').children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  $('quickLinks').innerHTML=paths[mode].map(([en,zh,url,d])=>
   '<a href="'+url+'"><span class="link-art">'+graphic(d)+'</span><span>'+en+cn(zh)+'</span>'+arrow+'</a>').join('');
  const teacher=mode==='teacher';
  // Preserve keyboard order along with the visual order.
  if(teacher)$('subjects').before($('classroom'));
  else $('subjects').after($('classroom'))
 }
 $('perspective').onclick=e=>{
  const button=e.target.closest('button');
  if(button&&button.getAttribute('aria-pressed')!=='true')choose(button.dataset.mode)
 };
 choose('student');

 // Three existing experiments, with a cover illustration and the same public URL
 // as the corresponding entry in Labs. No session data is included in share links.
 const optics=`
  <path fill="#68e7d0" fill-opacity=".13" stroke="none" d="M0 118h360v120H0z"/>
  <g stroke="#b4e7d8" stroke-width="1.4">
   <path d="M12 118h336"/><path d="M154 18v207" stroke-dasharray="4 7"/>
   <path d="M154 171a53 53 0 0 1-35.3-13.5M154 99h19v19"/>
  </g>
  <g stroke="#ffcf87" stroke-width="3" fill="none">
   <path d="M70 212 154 118h168"/>
   <path d="m102 164 9 2 2 10m127-65 8 7-8 7"/>
   <path d="M154 118 238 212M190 168l9 2-1-10" opacity=".55"/>
  </g>
  <circle cx="154" cy="118" r="5" fill="#fff7db" stroke="none"/>
  <g fill="#cdede4" stroke="none" font-size="15"><text x="27" y="100">Air</text>
   <text x="27" y="144">Glass</text><text x="258" y="102" fill="#ffe5b3">90°</text>
   <text x="122" y="196" fill="#ffe5b3" font-family="Georgia,serif" font-style="italic" font-size="21">c</text></g>`;
 const pendulum=`
  <path d="M102 29h152" stroke="#f0e3b7" stroke-width="4"/>
  <path d="M178 29v189M95 185a177 177 0 0 0 166 0" stroke="#95cac9" stroke-dasharray="4 5"/>
  <path d="m178 29 83 156m-83-156L95 185" stroke="#9ccdc5" opacity=".5"/>
  <g stroke="#9ccdc5" fill="#244942" opacity=".78"><circle cx="95" cy="185" r="14"/><circle cx="261" cy="185" r="14"/></g>
  <path d="m178 29 53 169M178 108a79 79 0 0 0 24-4" stroke="#ffe0a1" stroke-width="2"/>
  <circle cx="178" cy="29" r="6" fill="#fff0c6" stroke="none"/>
  <circle cx="231" cy="198" r="15" fill="#ffc37c" stroke="#fff1cc" stroke-width="2"/>
  <g fill="#ffedc5" stroke="none" font-size="21" font-family="Georgia,serif" font-style="italic">
   <text x="220" y="125">L</text><text x="186" y="133">θ</text></g>`;
 const ions=`
  <g stroke="#9dcac2" stroke-width="1.3">
   <circle cx="88" cy="125" r="57"/><circle cx="270" cy="125" r="57"/>
  </g>
  <g fill="#fff6e5" stroke="none" font-size="32" font-family="Georgia,serif" text-anchor="middle">
   <text x="88" y="136">Na</text><text x="270" y="136">Cl</text>
  </g>
  <g fill="#74e0c9" stroke="none">
   <circle cx="262" cy="69" r="5"/><circle cx="278" cy="69" r="5"/>
   <circle cx="326" cy="117" r="5"/><circle cx="326" cy="133" r="5"/>
   <circle cx="262" cy="181" r="5"/><circle cx="278" cy="181" r="5"/>
   <circle cx="214" cy="133" r="5"/>
  </g>
  <g stroke="#ffcf85" stroke-width="3">
   <path d="m139 120 12 12m-12 0 12-12"/>
   <path d="M148 109q31-53 63-1l-11-3m11 3 2-11" stroke-width="2"/>
  </g><text x="168" y="65" stroke="none" fill="#ffda96" font-family="Georgia,serif" font-style="italic" font-size="23">e⁻</text>`;
 const demos=[
  ['studio.html#critical','Critical angle','临界角与全反射','Physics','物理','Optics','光学',optics],
  ['bonding.html#ionic','Electron transfer','离子键与电子转移','Chemistry','化学','Bonding','化学键',ions],
  ['practical.html#pendulum','Pendulum timing','单摆计时与作图','Physics','物理','Practical','测量',pendulum]
 ];
 const list=$('demoList'),feature=$('featured');
 list.innerHTML=demos.map(([,title,zh,subject,subjectZh],i)=>
  '<button type="button" data-pick="'+i+'" aria-controls="featured"><span class="demo-no">0'+(i+1)+'</span>'+
  '<span><small>'+subject+' '+cn(subjectZh)+'</small><strong>'+title+' '+cn(zh)+'</strong></span>'+arrow+'</button>').join('');
 const copy='M9 8h11v13H9zM15 8V3H4v13h5';
 function featureDemo(index){
  const [url,title,zh,subject,subjectZh,topic,topicZh,svg]=demos[index];
  for(const [i,b] of Array.from(list.children).entries())b.setAttribute('aria-pressed',String(index===i));
  feature.innerHTML='<div class="demo-text"><p>'+subject+' · '+topic+' '+cn(subjectZh+' · '+topicZh)+'</p>'+
   '<h3>'+title+cn(zh)+'</h3><div class="demo-actions"><a href="'+url+'">Open lab '+cn('打开演示')+arrow+'</a>'+
   '<button id="shareDemo" type="button" title="Copy link · 复制演示链接" aria-label="Copy link · 复制演示链接">'+graphic(copy)+'</button></div>'+
   '<div id="shareStatus" role="status"></div></div>'+
   '<svg class="chalk" aria-hidden="true" viewBox="0 0 360 236">'+svg+'</svg>';
  const status=$('shareStatus');
  $('shareDemo').onclick=async()=>{
   const address=new URL(url,'https://chrisyangphysics.github.io/').href;
   try{
    await navigator.clipboard.writeText(address);
    status.innerHTML='Link copied '+cn('已复制演示链接')
   }catch{
    const field=document.createElement('input');
    field.readOnly=true;field.value=address;
    field.setAttribute('aria-label','Select to copy · 选择并复制演示链接');
    status.replaceChildren(field);field.focus();field.select()
   }
  }
 }
 list.onclick=e=>{
  const button=e.target.closest('button');
  if(button)featureDemo(+button.dataset.pick)
 };
 featureDemo(0)
})();
