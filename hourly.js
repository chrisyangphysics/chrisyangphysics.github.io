'use strict';
// Umami returns local wall-clock buckets for the requested timezone, including a Z suffix.
function hourBuckets(points,day,hour){
 if(!Array.isArray(points))throw Error('Missing hourly data');
 const hours=Array.from({length:24},(_,i)=>i>hour?null:0);
 for(const {x,y} of points){
  const match=typeof x==='string'&&x.match(/^(\d{4}-\d\d-\d\d)[T ](\d\d):00/);
  if(!match||match[1]!==day||Number(match[2])>hour||!Number.isSafeInteger(y)||y<0)throw Error('Invalid hourly data');
  hours[Number(match[2])]+=y;
 }
 return hours;
}
const hourLabel=i=>String(i).padStart(2,'0')+':00';
function showHours(points,now){
 const day=dateAt(0,now),current=Math.floor((now-ms(day))/3600000);
 const hours=hourBuckets(points,day,current);
 const total=hours.reduce((a,b)=>a+(b??0),0),peak=Math.max(...hours);
 const container=byId('hourChart');
 container.replaceChildren();
 const stamp=clock.format(now);
 write('hourTime',day+' · 北京时间 '+stamp+' 更新');
 write('viewsNow',fmt(total));
 write('hourPeak',peak?hourLabel(hours.indexOf(peak))+' · '+fmt(peak)+' 次':'今日暂无访问');
 const select=i=>{
  write('hourValue',hourLabel(i)+' – '+(i===current?stamp:hourLabel(i+1))+'　'+fmt(hours[i])+' 次'+(i===current?' · 进行中':''));
  for(const b of container.children)b.classList.toggle('picked',+b.dataset.hour===i);
 };
 hours.forEach((v,i)=>{
  const b=document.createElement('button'),bar=document.createElement('i'),tick=document.createElement('span'),count=document.createElement('b');
  b.dataset.hour=i;
  b.disabled=v===null;
  b.className=i===current?'now':'';
  bar.style.height=v?'calc((100% - 24px) * '+v/peak+')':'0%';
  count.textContent=v===null?'':fmt(v);
  bar.append(count);
  tick.textContent=String(i).padStart(2,'0');
  const label=hourLabel(i)+'　'+(v===null?'未到':fmt(v)+' 次');
  b.setAttribute('aria-label',label);b.title=label;
  b.append(bar,tick);
  if(v!==null)b.onfocus=b.onclick=b.onmouseenter=()=>select(i);
  container.append(b);
 });
 select(current);
 byId('hourStatus').hidden=true;
 byId('hourResult').hidden=false;
 byId('exportHours').disabled=false;
 byId('exportHours').onclick=()=>saveCSV(['日期,小时（北京时间）,页面浏览量,状态',
  ...hours.slice(0,current+1).map((n,i)=>[day,hourLabel(i),n,i===current?'截至 '+stamp:'已结束'].join(','))].join('\r\n'),'每小时访问量-'+day);
}
function clearHours(message){
 byId('hourResult').hidden=true;
 byId('hourStatus').hidden=false;
 byId('exportHours').disabled=true;
 byId('exportHours').onclick=null;
 write('hourTime','北京时间 · 00:00 至 24:00');
 write('hourStatus',message);
}
async function loadHours(load,today,now){
 try{
  const data=await load('pageviews',ms(today),'hour');
  if(!client.hasSession||dateAt()!==today)return;
  showHours(data.pageviews,now);
 }catch{
  clearHours('暂时无法获取分时访问量，请刷新重试。');
 }
}
