'use strict';
(()=>{
 const {$,pair,fill,csv,table}=experimentUI;
 const ids=['spring','moments','heat','lens','wire','induction'];
 const follow={
  spring:['practical.html#pendulum','Pendulum timing · P3 Q1','单摆计时与作图'],
  moments:['bench.html#spring','Spring extension','弹簧伸长'],
  heat:['phase.html','Phase changes','物态变化'],
  lens:['studio.html#critical','Critical angle & total internal reflection','临界角与全反射'],
  wire:['practical.html#resistance','Testing resistance · P3 Q2','电阻丝的测量与评价'],
  induction:['bench.html#wire','Resistance of a wire','金属丝长度与电阻']
 };
 const nav=document.querySelector('.stations');
 nav.innerHTML=ids.map(id=>`<a href="#${id}">${pair(benches[id].short)}</a>`).join('');
 const states={},notes={};
 let key,lab,state,rows;
 function control(c){
  if(c.options)return `<div class="field"><div id="${c.key}Label" class="choiceLabel">${pair(c.label)}</div>
   <div class="seg" role="group" aria-labelledby="${c.key}Label">${c.options.map((name,i)=>
    `<button type="button" data-key="${c.key}" data-value="${i}">${pair(name)}</button>`).join('')}</div></div>`;
  return `<div class="field"><div class="inline"><label for="set-${c.key}">${pair(c.label)}</label>
   <output for="set-${c.key}" id="out-${c.key}"></output></div>
   <input id="set-${c.key}" data-key="${c.key}" type="range" min="${c.min}" max="${c.max}" step="${c.step}"></div>`
 }
 function render(){
  for(const c of lab.controls){
   if(c.options)continue;
   const el=$('set-'+c.key);
   el.value=state[c.key];fill(el);
   $('out-'+c.key).textContent=el.value+' '+(c.unit||'')
  }
  for(const btn of $('controls').querySelectorAll('button')){
   btn.setAttribute('aria-pressed',state[btn.dataset.key]===+btn.dataset.value)
  }
  $('diagram').innerHTML=lab.draw(state);
  $('meters').innerHTML=lab.read(state).map(({label,value,unit},i)=>
   `<div><span>${pair(label)}</span><div${i===0?' id="reading"':''}>${value} <small>${unit||''}</small></div></div>`).join('')
 }
 function sheet(html){
  const labels=lab.controls.concat(lab.read(state)).map(({label,unit})=>
   (html?pair(label):label[0])+(unit?' / '+unit:''));
  const values=rows.map(s=>lab.controls.map(c=>c.options?
    (html?pair(c.options[s[c.key]]):c.options[s[c.key]][0]):s[c.key]).concat(lab.read(s).map(x=>x.value)));
  return [labels,...values]
 }
 function notebook(){
  const [head,...values]=sheet(true);
  $('counter').textContent=rows.length;
  $('empty').hidden=!!rows.length;
  $('csv').disabled=$('undo').disabled=!rows.length;
  table($('data'),head,values)
 }
 function defaults(){
  return Object.fromEntries(lab.controls.map(c=>[c.key,c.value]))
 }
 function open(){
  const hash=location.hash.slice(1);
  key=ids.includes(hash)?hash:ids[0];
  lab=benches[key];state=states[key]??=defaults();rows=notes[key]??=[];
  $('diagram').style.cursor=['wire','induction'].includes(key)?'crosshair':'';
  for(const a of nav.children){
   if(a.hash==='#'+key)a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current')
  }
  document.title=lab.title.join(' · ')+' · Chris’s Utopia';
  $('sceneTitle').innerHTML=pair(lab.title);
  $('section').textContent='IGCSE 0625   /   '+lab.section;
  $('task').innerHTML=pair(lab.task);
  $('controls').innerHTML=lab.controls.map(control).join('');
  $('law').innerHTML=`<b>${lab.formula}</b><p>${pair(lab.note)}</p>`;
  const [url,...text]=follow[key];
  $('related').href=url;$('related').innerHTML=pair(text)+' ↗';
  const editor={wire:['circuits.html','Circuit Lab','自由搭建电路'],lens:['ray-lab.html','Ray Optics','自由光路 · 联网']}[key];
  $('builder').hidden=!editor;
  if(editor){$('builder').href=editor[0];$('builder').innerHTML=pair(editor.slice(1))+' ↗'}
  render();notebook()
 }
 $('controls').oninput=e=>{
  const input=e.target;
  if(input.type!=='range')return;
  state[input.dataset.key]=+input.value;render()
 };
 $('controls').onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  state[btn.dataset.key]=+btn.dataset.value;render()
 };
 // The clip and bar magnet also respond to taps. Range inputs remain available
 // for exact values and keyboard operation.
 $('diagram').onclick=e=>{
  const svg=$('diagram'),screen=svg.getScreenCTM();
  if(!screen)return;
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(screen.inverse());
  if(key==='wire'&&y>=118&&y<=235){
   state.length=Math.min(100,Math.max(10,Math.round((x-70)/5.2)))
  }else if(key==='induction'&&y<=205){
   state.position=Math.min(15,Math.max(-15,Math.round((x-330)/13)))
  }else return;
  render()
 };
 $('reset').onclick=()=>{state=states[key]=defaults();render()};
 $('record').onclick=()=>{rows.push({...state});notebook()};
 $('undo').onclick=()=>{rows.pop();notebook()};
 $('csv').onclick=()=>csv('0625-'+key,sheet(false));
 addEventListener('hashchange',()=>{open();scrollTo({top:0,behavior:'instant'})});
 open()
})();
