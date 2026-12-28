'use strict';
// The display has ten horizontal and eight vertical divisions. Samples are
// evaluated in seconds from the left edge, independent of the display size.
const boardScope=(()=>{
 const $=id=>document.getElementById(id),fmt=boardDrawing.format;
 const panel=$('scopePanel'),pop=$('scopeDialog'),slot=$('scopeSlot');
 const lang=(en,zh)=>document.documentElement.classList.contains('no-zh')?en:zh;
 const scales=(min,max)=>Array.from({length:max-min+1},(_,j)=>[1,2,5].map(n=>n*10**(min+j))).flat();
 const volts=scales(-4,3).concat(10000),seconds=scales(-7,0);
 const nearest=(list,target)=>list.find(v=>v>=target-1e-14)||list.at(-1);
 const base=()=>({id:null,scale:5,shift:0,ac:false});
 let channels=[base(),base()],time=.005,signals,parts,reveal,start,end,white=false,angle=90;
 const channelTrace=c=>signals.traces[c.id]?.v;
 function auto(){
  time=signals.frequency?nearest(seconds,.16/signals.frequency):.005;
  let peak=0;
  for(const c of channels){
   const s=channelTrace(c),offset=c.ac?s?.mean:0;
   if(s)peak=Math.max(peak,Math.abs(s.max-offset),Math.abs(s.min-offset))
  }
  // Use the same gain initially so amplitudes are directly comparable.
  for(const c of channels){c.scale=peak?nearest(volts,peak/3.5):1;c.shift=0}
  controls()
 }
 function reset(){
  channels=[base(),base()];time=.005;start=end=null
 }
 function options(list,value,unit){
  return list.map(n=>`<option value="${n}" ${n===value?'selected':''}>${fmt(n,unit)}/div</option>`).join('')
 }
 function controls(){
  start=end=null;
  const available=parts.filter(p=>p.type!=='junction');
  const rows=channels.map((c,k)=>{
   const channel='CH'+(k+1);
   return `<div class="scopeChannel ch${k+1}">
    <b>${channel}</b><select id="trace${k+1}" aria-label="${channel} ${lang('input','测量两端电压')}">
    <option value="">${lang('Off','关')}</option>
    ${available.map(p=>`<option value="${p.id}" ${p.id===c.id?'selected':''}>${p.id} · ${lang(...boardParts.spec[p.type])}</option>`).join('')}</select>
    <select id="gain${k+1}" aria-label="${channel} V/div">${options(volts,c.scale,'V')}</select>
    <button id="couple${k+1}" title="${lang('AC removes the DC component','AC 耦合去除直流分量')}" aria-label="${channel} ${lang('coupling','耦合')}" aria-pressed="${c.ac}">${c.ac?'AC':'DC'}</button>
    <label class="shift">${lang('Position','垂直位置')}<input id="shift${k+1}" type="range" min="-4" max="4" step="0.1" value="${c.shift}"></label>
   </div>`
  }).join('');
  $('scopeControls').innerHTML=`<div class="scopeBase"><label for="timebase">${lang('Time base','时基')}</label>
   <select id="timebase" aria-label="Time/div · 时基">${options(seconds,time,'s')}</select>
   <button id="scopeAuto">${lang('Auto','自动')}</button></div>${rows}`;
  $('scopeAuto').onclick=auto;
  $('timebase').onchange=e=>{time=+e.target.value;start=end=null;paint()};
  channels.forEach((c,k)=>{
   $('trace'+(k+1)).onchange=e=>{c.id=e.target.value;start=end=null;paint()};
   $('gain'+(k+1)).onchange=e=>{c.scale=+e.target.value;start=end=null;paint()};
   $('shift'+(k+1)).oninput=e=>{c.shift=+e.target.value;start=end=null;paint()};
   $('couple'+(k+1)).onclick=e=>{
    c.ac=!c.ac;e.target.textContent=c.ac?'AC':'DC';e.target.setAttribute('aria-pressed',c.ac);paint()
   }
  });
  $('scopeSize').textContent=pop.open?lang('Close','关闭'):lang('Enlarge','放大');
  $('scopeReveal').textContent=reveal?lang('Hide readings','隐藏读数'):lang('Readings','显示读数');
  $('scopeHelp').textContent=lang('Select a probe or a component. Drag across the grid to measure. AC coupling removes the mean.','可选探头或元件两端。拖动方格测量间隔，AC 耦合去除平均值。');
  paint()
 }
 function graticule(){
  const line=(x,y,dx,dy)=>'M'+x+' '+y+'l'+dx+' '+dy;
  let major='',minor='';
  for(let x=10;x<500;x+=10){
   if(x%50===0)major+=line(x,0,0,400);
   else minor+=line(x,196,0,8)
  }
  for(let y=10;y<400;y+=10){
   if(y%50===0)major+=line(0,y,500,0);
   else minor+=line(246,y,8,0)
  }
  return `<path d="${major}" opacity=".32"/><path d="M0 200H500M250 0V400${minor}" opacity=".86" stroke-width="1.5"/>`
 }
 const grid=graticule();
 function paint(){
  const colors=white?['#00685c','#ac4705']:['#76ffdb','#ffcb74'];
  const times=10*time*signals.frequency,lines=[],labels=[],warnings=[];
  let clip=false;
  const dense=times>40;
  channels.forEach((c,k)=>{
   if(!c.id)return;
   const s=channelTrace(c),ch='CH'+(k+1);
   if(!s){warnings.push(ch+lang(' · check both leads',' · 请检查两端接线'));return}
   const offset=c.ac?s.mean:0;
   const centre=200-50*c.shift;
   const y=v=>centre-50*(v-offset)/c.scale;
   if(y(s.max)<0||y(s.min)>400)clip=true;
   const color=colors[k];
   lines.push(`<path d="M0 ${centre-7}l11 7 -11 7Z" fill="${color}"/>`);
   if(!(dense&&s.min!==s.max)){
    const steps=Math.max(500,Math.ceil(times*80));
    const n=s.min===s.max?1:steps;
    const points=[];
    for(let i=0;i<=n;i++)points.push((500*i/n).toFixed(2)+' '+y(s.at(i*times/n)).toFixed(3));
    lines.push(`<path d="M${points.join('L')}" fill="none" stroke="${color}" stroke-width="3.3" stroke-linejoin="round"/>`)
   }
   const rms=c.ac?s.min===s.max?0:Math.sqrt(Math.max(0,s.rms**2-s.mean**2)):s.rms;
   const rate=s.repeats?' · '+fmt(signals.frequency*s.repeats,'Hz'):'';
   labels.push(`<div class="ch${k+1}"><b>${ch}</b> ${fmt(s.max-s.min,'V')} pp · ${fmt(rms,'V')} rms${rate}</div>`)
  });
  if(dense&&channels.some(c=>{const s=channelTrace(c);return s&&s.min!==s.max}))warnings.push(lang('Decrease time/div','请减小每格时间'));
  if(clip)warnings.push(lang('Clipped · increase V/div','波形超出屏幕，请调大每格电压'));
  if(!channels.some(c=>c.id))warnings.push(lang('Choose a channel input','请选择通道输入'));
  if(signals.frequency&&channels.some(c=>channelTrace(c)?.peak>0)){
   const [a,b]=channels.map(channelTrace);
   const diff=a?.phase!=null&&b?.phase!=null?(b.phase-a.phase+540)%360-180:null;
   const phase=diff==null?'':' · Δφ₂₋₁ '+(+diff.toFixed(1))+'°';
   labels.unshift(`<div>${lang('Source','电源')} ${fmt(signals.frequency,'Hz')} · T = ${fmt(1/signals.frequency,'s')}${phase}</div>`)
  }
  $('scopeGrid').innerHTML=`<g stroke="currentColor">${grid}</g>${lines.join('')}<path id="moment" fill="none" stroke="currentColor" stroke-dasharray="5 6" stroke-width="2"/><g id="cursors"></g>`;
  mark(angle);
  $('scopeValues').innerHTML=reveal?labels.join(''):'';
  $('scopeWarn').textContent=warnings.join(' · ');
  cursors()
 }
 function mark(value){
  angle=value;
  if(!signals)return;
  const x=500*angle/360/(10*time*signals.frequency);
  if($('moment'))$('moment').setAttribute('d',x<=500&&reveal&&signals.frequency?'M'+x+' 0V400':'')
 }
 function cursors(){
  const active=start&&end;
  $('cursors').innerHTML=active?[start,end].map(({x,y})=>`<path d="M${x} 0V400M0 ${y}H500" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>`).join(''):'';
  if(!active){$('scopeDelta').textContent='';return}
  const dx=Math.abs(start.x-end.x)/50,dy=Math.abs(start.y-end.y)/50;
  const results=['Δt '+fmt(dx*time,'s'),...channels.map((c,i)=>c.id?'ΔV'+(i+1)+' '+fmt(dy*c.scale,'V'):'').filter(Boolean)];
  $('scopeDelta').textContent=`${+dx.toFixed(2)} × ${+dy.toFixed(2)} div`+(reveal?' · '+results.join(' · '):'')
 }
 const svg=$('scopeGrid');
 function cursor(e){
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return {x:Math.max(0,Math.min(500,pt.x)),y:Math.max(0,Math.min(400,pt.y))}
 }
 svg.onpointerdown=e=>{
  if(!e.isPrimary)return;
  svg.setPointerCapture(e.pointerId);start=end=cursor(e);cursors()
 };
 svg.onpointermove=e=>{if(start&&svg.hasPointerCapture(e.pointerId)){end=cursor(e);cursors()}};
 svg.onpointerup=e=>{if(start&&end&&Math.hypot(start.x-end.x,start.y-end.y)<4){start=end=null;cursors()}};
 $('scopeSize').onclick=()=>{
  if(pop.open){pop.close();return}
  pop.append(panel);pop.showModal();boardScope.onExpand(true);controls();
  pop.scrollTop=0;pop.querySelector('.scopeSide').scrollTop=0
 };
 pop.onclose=()=>{boardScope.onExpand(false);slot.append(panel);controls();$('scopeSize').focus({preventScroll:true})};
 function update(circuit,model,show,light){
  parts=circuit.parts;signals=model;reveal=show;white=light;
  const probes=parts.filter(p=>p.type==='cro');
  const present=!!signals.frequency||probes.length>0;
  slot.hidden=!present;
  if(!present){reset();return}
  panel.classList.toggle('lightScreen',white);
  let fresh=false;
  channels.forEach((c,k)=>{
   if(c.id===null||c.id&&!parts.some(p=>p.id===c.id)){
    c.id=probes[k]?.id||(!k?parts.find(p=>p.type==='ac')?.id:'')||'';fresh=true
   }
  });
  if(fresh)auto();else controls()
 }
 function input(id,which){
  channels[which].id=id;auto()
 }
 return {update,reset,input,mark,onExpand:()=>{}}
})();
