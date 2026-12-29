// The browser stores a small record per subject. No student ID, image data or server requests.
(()=>{
 const box=$('mailbox'), tabs=$('mailSubjects'), draw=$('drawPost'), notice=$('mailNotice');
 const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+d+'</svg>';
 const envelope=icon('<rect x="2" y="5" width="20" height="15" rx="2" fill="#ffe7bb"/><path d="M3 7l9 7 9-7M3 19l6-6m12 6-6-6"/><circle cx="12" cy="14" r="2.7" stroke="#b24427" fill="#ec6847"/>');
 const down=icon('<path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/>');
 const tick=icon('<path d="m4 12 5 5L20 6"/>');
 const prefix='utopia.postcards.v1.';
 const slots=[0,1,2,3], shortNames=['Maths','Physics','Chem','Bio','Econ','Psych'];
 const collectionSize=models.length*slots.length;
 const dateKey=()=>{
  const now=new Date();
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
 };
 const key=i=>prefix+keys[i];
 let selected=0, viewing=null, busy=false, day=dateKey(), records=[];
 const cache=new Map();
 let temporary=false;
 // In a storage-restricted browser the open page still works, without a permission prompt.
 function valueFor(id){
  if(!temporary){
   try{cache.set(id,localStorage.getItem(id))}catch{temporary=true}
  }
  return cache.get(id)||null
 }
 function save(id,value){
  if(!temporary){
   try{if(value===null)localStorage.removeItem(id);else localStorage.setItem(id,value)}
   catch{temporary=true}
  }
  cache.set(id,value)
 }
 document.querySelectorAll('.mail-icon').forEach(el=>el.innerHTML=envelope);
 tabs.innerHTML=models.map(([en,zh],i)=>'<button data-box="'+i+'"><span>'+en+'</span><span class="short-name">'+shortNames[i]+'</span>'+cn(zh)+'<small></small></button>').join('');
 function read(i){
  let data;
  try{data=JSON.parse(valueFor(key(i)))||{}}catch{data={}}
  const counts=slots.map(v=>{
   const n=data.counts?.[v];
   return Number.isSafeInteger(n)&&n>=0?n:Number(Array.isArray(data.owned)&&data.owned.includes(v))
  });
  const owned=slots.filter(v=>counts[v]>0);
  return {owned,counts,last:owned.includes(data.last)?data.last:null,day:data.day||''}
 }
 function refresh(){
  records=keys.map((_,i)=>read(i));
  if(temporary)box.querySelector('.mail-local').innerHTML='Storage is off. Saved until you leave this page. '+cn('本地存储已关闭，记录仅在当前页面有效。');
  const total=records.reduce((n,r)=>n+r.owned.length,0);
  $('postCount').textContent=$('totalCards').textContent=total+' / '+collectionSize;
  $('postBtn').classList.toggle('complete',total===collectionSize);
  for(const button of tabs.children){
   const i=Number(button.dataset.box), count=records[i].owned.length;
   button.querySelector('small').textContent=(records[i].day===dateKey()?'✓ ':'')+count+' / 4';
   button.setAttribute('aria-label',models[i][0]+' · '+models[i][1]+' · '+count+' / 4'+(records[i].day===dateKey()?' · Collected today':''));
   button.setAttribute('aria-pressed',i===selected)
  }
 }
 const asImage=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 function showPrint(v,arriving=false){
  viewing=v;
  const scene=$('mailScene'),img=new Image();
  img.draggable=false;
  img.src=asImage(v===null?mailArt.envelope(selected):mailArt.print(selected,v));
  img.alt=v===null?models[selected][0]+' · A letter from the little cat':mailArt.editions[selected][v].join(' · ');
  if(arriving)img.className='arriving';
  scene.replaceChildren(img);
  for(const el of $('prints').querySelectorAll('button'))el.setAttribute('aria-pressed',v===Number(el.dataset.print));
  notice.innerHTML=v===null?'':mailArt.editions[selected][v][0]+' '+cn(mailArt.editions[selected][v][1])+' <small>0'+(v+1)+' / 04</small><span class="post-reading">'+mailArt.editions[selected][v][2]+' '+cn(mailArt.editions[selected][v][3])+'</span>'
 }
 function render(useLast=true,arriving=false){
  refresh();
  const {day:claimed,owned,last,counts}=records[selected], done=claimed===dateKey();
  $('prints').innerHTML=slots.map(v=>{
   const num='0'+(v+1);
   if(!owned.includes(v))return '<span class="unseen" aria-label="Uncollected · '+num+'">'+envelope+num+'</span>';
   const copies=counts[v]>1?'×'+counts[v]:'';
   const title=mailArt.editions[selected][v].slice(0,2).join(' · ')+(copies?' '+copies:'');
   return '<button data-print="'+v+'" title="'+title+'" aria-label="View '+title+'"><img draggable="false" alt="" src="'+asImage(mailArt.print(selected,v))+'">'+(copies?'<b>'+copies+'</b>':'')+'</button>'
  }).join('');
  showPrint(useLast||!owned.includes(viewing)?last:viewing,arriving);
  draw.disabled=busy||done;
  draw.classList.toggle('claimed',done);
  draw.innerHTML=done?tick+'Collected today '+cn('今日已领取，明天再来'):down+'Download a surprise '+cn('随机下载一张');
  if(done&&counts[last]>1){
   draw.innerHTML=tick+'Repeat ×'+counts[last]+' '+cn('今日抽到重复款，明天再来');
   if(arriving)notice.innerHTML+=' · Repeat '+cn('重复款');
  }else if(owned.length===4&&arriving&&done)notice.innerHTML+=totalMessage();
  function totalMessage(){
   return records.every(r=>r.owned.length===4)?' · All '+collectionSize+'! '+cn('全套集齐！'):' · Set complete! '+cn('本套集齐！')
  }
 }
 function open(i){
  closeNote();
  selected=i;day=dateKey();render();
  box.showModal();box.scrollTop=0
 }
 $('postBtn').onclick=()=>open(selected);
 $('shelfMail').onclick=()=>open(current<0?selected:current);
 tabs.onclick=e=>{
  const btn=e.target.closest('[data-box]');
  if(!btn||busy)return;
  selected=Number(btn.dataset.box);render()
 };
 $('prints').onclick=e=>{
  const btn=e.target.closest('[data-print]');
  if(btn&&!busy)showPrint(Number(btn.dataset.print))
 };
 async function png(i,v){
  const img=new Image();
  img.src=asImage(mailArt.print(i,v));
  await img.decode();
  const canvas=document.createElement('canvas');
  canvas.width=1800;canvas.height=900;
  const context=canvas.getContext('2d');
  context.drawImage(img,0,0);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw Error('PNG export unavailable');
  return blob
 }
 // Recheck inside the lock so simultaneous clicks in two tabs consume just one draw.
 async function claim(i){
  const {counts,day:claimed}=read(i);
  if(claimed===dateKey())return false;
  // Independent draws with replacement. All four remain eligible every day.
  const v=slots[Math.floor(Math.random()*slots.length)];
  const blob=await png(i,v);
  const today=dateKey();
  if(read(i).day===today||!box.open)return false;
  const link=document.createElement('a');
  link.download='Utopia-'+models[i][0]+'-0'+(v+1)+'-'+mailArt.editions[i][v][0].replaceAll(' ','-')+'.png';
  link.href=URL.createObjectURL(blob);
  const previous=valueFor(key(i));
  counts[v]++;
  const value=JSON.stringify({day:today,last:v,counts});
  try{
   save(key(i),value);
   try{link.click()}catch(error){
    save(key(i),previous);
    throw error
   }
  }finally{setTimeout(()=>URL.revokeObjectURL(link.href),60000)}
  return true
 }
 draw.onclick=async()=>{
  if(busy||draw.disabled)return;
  const i=selected;
  busy=true;draw.disabled=true;
  draw.innerHTML='Preparing… '+cn('正在装进信封…');
  let success=false,failed=false;
  try{
   success=await (navigator.locks?navigator.locks.request(key(i),()=>claim(i)):claim(i))
  }catch{failed=true}
  busy=false;render(true,success&&selected===i);
  if(failed)notice.innerHTML='Could not save. Please retry. '+cn('保存失败，请重试。');
  if(success&&box.open&&i===selected)tabs.children[i].focus({preventScroll:true})
 };
 function sync(reset=false){
  if(busy)return;
  const now=dateKey();
  if(!reset&&day===now)return;
  day=now;
  if(box.open)render(reset);else refresh()
 }
 addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))sync(true)});
 addEventListener('pageshow',()=>sync(true));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
 function midnight(){
  const then=new Date();then.setHours(24,0,0,50);
  setTimeout(()=>{sync();midnight()},Math.max(50,then-Date.now()))
 }
 midnight();refresh()
})();
