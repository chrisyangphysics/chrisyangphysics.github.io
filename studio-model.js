// Dimensions are explicit per experiment. Model time is in seconds.
const StudioModel=(()=>{
 'use strict';
 const pi=Math.PI, rad=pi/180;
 const base={
  progressive:{L:8,v:6,f:1.5,A:2,x:3,long:0},
  standing:{L:8,v:6,n:3,A:2,x:4,parts:1},
  ripple:{v:12,f:1.5,slow:.65,angle:40},
  critical:{n1:1.5,n2:1,angle:30},
  diffraction:{v:12,f:1.5,gap:8},
  interference:{nm:550,a:.5,D:2,y:0,open:2},
  doppler:{v:340,f:440,u:60}
 };
 const setup=mode=>({mode,...base[mode]});
 const refraction=(angle,ratio)=>Math.asin(ratio*Math.sin(angle*rad))/rad;
 const tone=(s,u)=>s.f*s.v/(s.v-u);
 // The tangential ray is the limiting case. Only larger angles yield TIR.
 function boundary(s){
  const {n1,n2,angle}=s;
  const critical=n1>n2?Math.asin(n2/n1)/rad:null;
  const atCritical=critical!==null&&Math.abs(angle-critical)<1e-10;
  const tir=critical!==null&&!atCritical&&angle>critical;
  const r=tir?null:atCritical?90:n1===n2?angle:refraction(angle,n1/n2);
  return {...s,critical,atCritical,tir,r};
 }
 function measure(s){
  switch(s.mode){
   case 'progressive':return {...s,lambda:s.v/s.f,T:1/s.f};
   case 'standing':{
    const lambda=2*s.L/s.n,f=s.v/lambda;
    return {...s,f,lambda,T:1/f,spacing:lambda/2};
   }
   case 'ripple':return {...s,lambda:s.v/s.f,lambda2:s.v*s.slow/s.f,r:refraction(s.angle,s.slow)};
   case 'critical':return boundary(s);
   case 'diffraction':return {...s,lambda:s.v/s.f,ratio:s.gap*s.f/s.v};
   case 'interference':{
    // Fraunhofer limit: D in m, a and y in mm. Uniform, identical narrow slits.
    const spacing=.001*s.nm*s.D/s.a,orders=s.y/spacing;
    const fraction=s.open===1?.25:Math.cos(pi*orders)**2;
    return {...s,spacing,orders,intensity:fraction<1e-14?0:fraction};
   }
   case 'doppler':return {...s,ahead:tone(s,s.u),behind:tone(s,-s.u)};
   default:throw Error('Unknown experiment');
  }
 }
 const displacement=(s,t)=>s.mode==='standing'?s.A*Math.sin(pi*s.n*s.x/s.L)*Math.cos(2*pi*s.f*t):s.A*Math.sin(2*pi*(s.f*t-s.x*s.f/s.v));
 return {setup,measure,refraction,tone,displacement};
})();
if(typeof module!=='undefined')module.exports=StudioModel;
