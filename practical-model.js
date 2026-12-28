'use strict';
// Lengths in metres, times in seconds. Round instruments before any analysis.
const practicalModel=(()=>{
 const period=L=>2*Math.PI*Math.sqrt(L/9.81);
 function time(L,n,random=Math.random){
  // Net start/stop reaction error has a triangular distribution within ±0.20 s.
  return +(n*period(L)+.20*(random()-random())).toFixed(2)
 }
 function timing(L,t,n){
  const T=t/n;
  return {L,t,n,T,square:T*T}
 }
 function fit(rows,key){
  if(rows.length<2)return null;
  const mean=key=>rows.reduce((sum,r)=>sum+r[key],0)/rows.length;
  const x=mean('L'),y=mean(key);
  const xx=rows.reduce((sum,r)=>sum+(r.L-x)**2,0);
  if(xx<1e-12)return null;
  const m=rows.reduce((sum,r)=>sum+(r.L-x)*(r[key]-y),0)/xx;
  return {m,c:y-m*x}
 }
 function wire(L,random=Math.random){
  // 9.8 Ω/m wire, 5 Ω ballast. Both clips lie inside the voltage leads.
  const R=9.8*L+.40+.06*(random()-.5);
  const I=1.5/(5+R),i=+I.toFixed(3),v=+(I*R).toFixed(2);
  return {L,i,v,resistance:v/i}
 }
 function repeats(rows,L,key){
  const values=rows.filter(r=>r.L===L).map(r=>r[key]);
  if(values.length<2)return null;
  return {mean:values.reduce((a,b)=>a+b,0)/values.length,halfRange:(Math.max(...values)-Math.min(...values))/2}
 }
 return {period,time,timing,fit,wire,repeats}
})();
if(typeof module!=='undefined')module.exports=practicalModel;
