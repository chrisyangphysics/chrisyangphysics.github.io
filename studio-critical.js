// Geometrical optics. The interface is horizontal and i and r are measured
// from its normal. Moving highlights indicate propagation, not power.
function drawCritical(c,w,h,s,t,zh){
 'use strict';
 const {PI,min,max,sin,cos,hypot,atan2}=Math,rad=PI/180;
 const x=w/2,y=h/2,pad=w*.026,half=h*.381;
 const R=min(half*.94,x-pad-8),unit=R/135;
 if(R<=0)return;
 const fs=max(11,min(17,w*.022)),ink='#e6f5ff',amber='#ffc367',mint='#71ffdd',blue='#8ebcff';
 const i=s.angle*rad,other=s.n1!==s.n2,dx=-sin(i),dy=cos(i);
 const cn=(en,ch)=>en+(zh?'  '+ch:'');
 const compact=w<450;
 const ramp=(a,b,d,e,colors)=>{
  const g=c.createLinearGradient(a,b,d,e);
  colors.forEach((col,j)=>g.addColorStop(j/(colors.length-1),col));
  return g;
 };
 function text(str,a,b,size,col,align='center',width=w){
  c.font='600 '+size+'px Arial,"PingFang SC","Microsoft YaHei",sans-serif';
  c.textAlign=align;c.fillStyle=col;c.fillText(str,a,b,width);
 }
 function line(a,b,d,e,col,l=1){
  c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=col;c.lineWidth=l;c.stroke();
 }
 function dot(a,b,r,col){
  c.beginPath();c.arc(a,b,r,0,PI*2);c.fillStyle=col;c.fill();
 }
 function glow(a,b,r,col){
  const g=c.createRadialGradient(a,b,0,a,b,r);
  g.addColorStop(0,col+'b0');g.addColorStop(.34,col+'47');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(a-r,b-r,2*r,2*r);
 }
 function arc(r,a,b,col,weight){
  c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=col;c.lineWidth=weight;c.stroke();
 }
 function pane(){
  const side=x-pad;
  c.beginPath();c.roundRect(-side,-half,side*2,half*2,12);
  c.save();c.clip();
  // The tint follows the relative indices even after reversing the media.
  for(const [index,sign] of [[s.n1,1],[s.n2,-1]]){
   const rich=index===max(s.n1,s.n2)&&other;
   const cols=rich?['#205675','#144263','#0f304e']:['#133847','#0e2c3a','#0b2030'];
   c.fillStyle=ramp(0,0,0,sign*half,cols);c.fillRect(-side,0,2*side,sign*half);
   const name=(sign===1?'n₁ = ':'n₂ = ')+index.toFixed(2);
   text(name,-side+fs,sign*(half-fs*1.3),fs,ink,'left',side*.46);
  }
  for(let j=-10;j<11;j++){
   const d=j*R*.26;
   line(-side,d,side,d,'#cfffff09');line(d,-half,d,half,'#cfffff09');
  }
  line(-side,0,side,0,other?'#b7e7ed':'#b7e7ed7a',1.25);
  c.restore();
  c.beginPath();c.roundRect(-side,-half,side*2,half*2,12);
  c.strokeStyle='#88c9d850';c.lineWidth=1.25;c.stroke();
 }
 function ruler(){
  const scale=R*.78;
  arc(scale,0,2*PI,'#a5eafa5e',1);
  for(let j=0;j<360;j+=scale<95?2:1){
   const a=j*rad,major=j%10===0,mid=j%5===0;
   const end=scale*(major?.912:mid?.94:.968);
   line(scale*cos(a),scale*sin(a),end*cos(a),end*sin(a),major?'#d6f5ffd4':'#a6defb73',major?1.2:.8);
  }
  for(const d of [30,60]){
   const a=d*rad;
   text(d+'°',-scale*.77*sin(a),-scale*.77*cos(a),fs*.92,'#afd2e4');
  }
  c.setLineDash([4,5]);line(0,-half+2,0,half-2,'#d4eaf7bd',1.2);c.setLineDash([]);
  text(cn('Normal','法线'),-fs*.6,-half+fs,fs*.92,'#c7e0e9','right',x*.4);
  // Mark the critical direction. Hide its letter near the laser.
  if(s.critical!==null){
   const a=PI/2+s.critical*rad;
   line(scale*.86*cos(a),scale*.86*sin(a),scale*1.02*cos(a),scale*1.02*sin(a),mint,2.5);
   if(Math.abs(s.angle-s.critical)>10)text('c',R*.9*cos(a),R*.9*sin(a),fs,mint);
  }
  function measure(a,base,col,name){
   if(!a)return;
   const r=R*.32,mid=base+a/2;
   arc(r,base,base+a,col,1.6);
   if(a*R*.46>1.58*fs)text(name,R*.46*cos(mid),R*.46*sin(mid),fs,col);
  }
  measure(i,PI/2,amber,'i');
  if(s.r!==null)measure(s.r*rad,-PI/2,mint,'r');
 }
 function beam(a,b,L,col,incoming,strong,index,arrow){
  c.save();c.rotate(atan2(b,a));
  const k=max(.78,min(1.55,unit));
  const width=k*(strong?3.25:1.9);
  line(0,0,L,0,col+'14',width*5);line(0,0,L,0,col+'39',width*2.4);line(0,0,L,0,col,width);
  // Pulse crests cross the interface together. Their speed scales as 1/n.
  const pitch=.86*R/index,phase=t%1;
  for(let d=(incoming?1-phase:phase)*pitch;d<L;d+=pitch){
   const f=min(1,d/9,(L-d)/9);
   glow(d,0,k*9*f,col);
   dot(d,0,k*(strong?2.4:1.7)*f,'#ffffff');
  }
  const q=arrow*R,head=(incoming?-1:1)*k*6.8;
  c.beginPath();c.moveTo(q+head*.4,0);c.lineTo(q-head,-k*5);c.lineTo(q-head,k*5);
  c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#081c29';c.lineWidth=.8;c.stroke();
  c.restore();
 }
 function laser(){
  c.save();c.rotate(atan2(dy,dx));c.scale(unit,unit);
  const barrel=ramp(0,-10,0,10,['#47637c','#d4e7f1','#8caac4','#294560','#14253b']);
  function box(a,b,d,e,r,col){
   c.beginPath();c.roundRect(a,b,d,e,r);c.fillStyle=col;c.fill();
  }
  glow(99,0,23,amber);
  c.beginPath();c.roundRect(94,-14,45,28,10);c.strokeStyle='#ffca7399';c.lineWidth=1.3;c.stroke();
  box(98,-6,12,12,2,'#142631');
  box(100,-5,7,10,1,barrel);
  box(105,-10,29,20,4,'#081520');
  box(106,-9,27,18,3,barrel);
  box(109,-9,5,18,1,amber);
  for(const d of [119,123,127])line(d,-6,d,6,'#162d40a1',1.6);
  dot(98,0,4,amber);dot(98,0,2.1,'#fff6d8');
  c.restore();
 }
 function captions(){
  const status=s.tir?cn('Total internal reflection','全反射'):
   s.atCritical?cn('Critical angle','临界角'):!other?cn('Equal indices','折射率相同'):
   cn('Refraction','折射');
  const relation=s.tir?'i > c':s.atCritical?'i = c':!other?'i = r':s.critical===null?'n₁ < n₂':'i < c';
  const top=-h*.44;
  text(status+'   ·   '+(s.angle===0?'i = 0°':relation),0,top,fs*1.1,s.tir?blue:s.atCritical?mint:ink,'center',w*.92);
  const keys=[[cn('Incident','入射'),amber]];
  if(other)keys.push([cn('Reflected','反射'),blue]);
  if(!s.tir)keys.push([other?cn('Refracted','折射'):cn('Transmitted','透射'),mint]);
  const width=min(w/keys.length,w*.3+10),size=compact?fs*.97:fs;
  keys.forEach(([str,col],j)=>{
   const a=(j-(keys.length-1)*.5)*width;
   text(str,a,h*.442,size,col,'center',width-6);
  });
 }
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';
 pane();if(s.guides)ruler();
 const extent=(a,b)=>min((x-pad-2)/Math.abs(a),(half-2)/Math.abs(b));
 if(s.r!==null){
  const a=sin(s.r*rad),b=s.atCritical?0:-cos(s.r*rad);
  beam(a,b,extent(a,b),mint,false,true,s.n2,.58);
 }
 beam(dx,dy,.75*R,amber,true,true,s.n1,.56);
 if(other)beam(-dx,dy,s.angle<5?.72*R:extent(dx,dy),blue,false,s.tir||s.atCritical,s.n1,s.angle<12?.34:.56);
 laser();glow(0,0,13*unit,'#eeffff');dot(0,0,max(2,2.5*unit),'white');
 captions();c.restore();
 return (a,b)=>{
  const u=x-a,v=b-y;
  if(u< -14||v< -14||hypot(u,v)<R*.20||hypot(u,v)>R*1.4+12)return {};
  return {angle:min(89.9,max(0,atan2(u,v)/rad))};
 };
}
