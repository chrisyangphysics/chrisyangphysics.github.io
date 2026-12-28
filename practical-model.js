'use strict';
// Lengths in metres, times in seconds. Round instruments before any analysis.
const practicalModel=(()=>{
 const period=L=>2*Math.PI*Math.sqrt(L/9.81);
 function timeTen(L,random=Math.random){
  // Net start/stop reaction error has a triangular distribution within ±0.20 s.
  return +(10*period(L)+.20*(random()-random())).toFixed(2)
 }
 function timing(L,t1,t2){
  const T=(t1+t2)/20;
  return {L,t1,t2,T,square:T*T,halfRange:Math.abs(t1-t2)/2}
 }
 function fit(rows){
  if(rows.length<2)return null;
  const mean=key=>rows.reduce((sum,r)=>sum+r[key],0)/rows.length;
  const x=mean('L'),y=mean('square');
  const xx=rows.reduce((sum,r)=>sum+(r.L-x)**2,0);
  if(xx<1e-12)return null;
  const m=rows.reduce((sum,r)=>sum+(r.L-x)*(r.square-y),0)/xx;
  return {m,c:y-m*x}
 }
 function wire(L,random=Math.random){
  // 9.8 Ω/m wire, 5 Ω ballast. Both clips lie inside the voltage leads.
  const R=9.8*L+.40+.06*(random()-.5);
  const I=1.5/(5+R);
  return {L,i:+I.toFixed(3),v:+(I*R).toFixed(2)}
 }
 function compare(a,b){
  const k1=a.v/(a.i*a.L),k2=b.v/(b.i*b.L);
  const diff=200*Math.abs(k1-k2)/(k1+k2);
  return {k1,k2,uncertainty:.1/a.i,diff,supports:diff<=5}
 }
 return {period,timeTen,timing,fit,wire,compare}
})();
if(typeof module!=='undefined')module.exports=practicalModel;
