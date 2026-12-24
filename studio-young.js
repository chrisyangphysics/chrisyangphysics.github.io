// The paths and the two electric-field phasors are schematic. The right-hand
// screen and the intensity plot both use the calibrated small-angle model.
function drawYoung(c,w,h,s,t,zh){
 'use strict';
 const {min,max,cos,sin,PI}=Math,tau=2*PI,fs=min(16,max(11,.021*w));
 const white='#ecfbff',ice='#77f3de',gold='#ffcd7f',blue='#8dcaff';
 const Y=h*.425,span=h*.296,mask=w*.235,xs=w*.785,edge=w*.876;
 const gap=h*(.058+.102*s.a),a=Y-gap,b=Y+gap;
 const py=Y-s.y*span/6,offset=w*.046;
 const n=s.nm;
 // Screen hue for a monochromatic source. Colour is illustrative.
 const hue=n<440?278-(n-400)*.8:n<490?246-(n-440)*1.28:n<520?182-(n-490)*2:n<580?122-(n-520):max(0,62-(n-580)*.86);
 const light='hsl('+hue+' 100% 68%)';
 const metal=c.createLinearGradient(mask-6,0,mask+6,0);
 ['#122737','#79929c','#eefbff','#1f3f49','#081822'].forEach((col,i)=>metal.addColorStop(i/4,col));
 const label=(en,cn)=>en+(zh?' '+cn:'');
 function text(str,x,y,color=white,align='center',width=w){
  c.fillStyle=color;c.textAlign=align;c.fillText(str,x,y,width);
 }
 function line(x,y,z,k,col,size=1,dash=[]){
  c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(z,k);c.lineWidth=size;c.strokeStyle=col;c.stroke();c.setLineDash([]);
 }
 function disc(x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();
 }
 c.save();c.textBaseline='middle';c.font='600 '+fs+'px Arial,"PingFang SC",sans-serif';
 c.lineCap='round';c.lineJoin='round';
 const top=Y-span,btm=Y+span;
 text(label('Slits','狭缝'),mask,h*.058,white);
 text(label('Screen','光屏'),(xs+edge)*.5,h*.058,white);
 const bands=11*550/n;
 c.save();c.beginPath();c.rect(offset,top,mask-offset,span*2);c.clip();
 c.fillStyle=light;c.globalAlpha=.08;c.fillRect(offset,top,mask-offset,span*2);
 const pitch=(xs-mask)/bands,phase=(t*.85)%1;
 for(let j=0;j<10;j++){
  const x=mask-(j-phase)*pitch;
  c.globalAlpha=.5;line(x,top,x,btm,light,2);
 }
 c.restore();
 c.save();c.beginPath();c.rect(mask,top,xs-mask,span*2);c.clip();
 for(const y of s.open===1?[a]:[a,b]){
  const g=c.createRadialGradient(mask,y,0,mask,y,xs-mask);
  g.addColorStop(0,light);g.addColorStop(1,'transparent');c.fillStyle=g;c.globalAlpha=.37;
  c.fillRect(mask,top,xs-mask,span*2);
  for(let j=0;j+phase<.83*bands;j++){
   c.beginPath();c.arc(mask,y,(j+phase)*pitch,-PI/2,PI/2);
   c.globalAlpha=.58*(1-(j+phase)/(.83*bands));c.lineWidth=1.5;c.strokeStyle=light;c.stroke();
  }
 }
 c.restore();
 line(mask,top,mask,a-4,metal,10);line(mask,a+4,mask,b-4,metal,10);line(mask,b+4,mask,btm,metal,10);
 if(s.open===1)line(mask,b-8,mask,b+8,'#ea8763',11);
 c.save();c.shadowColor=light;c.shadowBlur=16;
 for(const y of s.open===1?[a]:[a,b])disc(mask,y,4,white);
 c.restore();
 c.fillStyle='#04111b';c.fillRect(xs-4,top-4,edge-xs+8,span*2+8);
 for(let i=0;i<Math.ceil(span*2);i++){
  const v=6*(1-(i+.5)/span);
  c.globalAlpha=s.open===1?.25:cos(PI*v/s.spacing)**2;
  c.fillStyle=light;c.fillRect(xs,top+i,edge-xs,1.1);
 }
 c.globalAlpha=1;
 if(s.guides){
  line(mask+6,Y,xs,Y,'#d6f8ff91',1,[4,6]);
  line(mask,a,xs,py,ice,1.7);
  if(s.open===2)line(mask,b,xs,py,blue,1.7);
  text('S₁',mask-13,a,ice,'right');text('S₂',mask-13,b,s.open===2?blue:'#ffb39c','right');
  text('D = '+s.D+' m',(mask+xs)/2,h*.058,'#c3dfeb');
  for(const y of [-6,-3,0,3,6]){
   const yp=Y-y*span/6;
   line(edge+4,yp,edge+10,yp,white);text(y,edge+13,yp,white,'left');
  }
  text('mm',edge+7,btm+fs*1.5,white,'left');
 }
 line(xs-6,py,edge+3,py,'#0a1a27',5);line(xs-6,py,edge+3,py,gold,2);
 disc(xs-7,py,5,gold);
 // Independent of the exaggerated path drawing, vectors differ in phase by 2πδ/λ.
 const R=min(h*.093,w*.083),cx=w*.16,cy=.862*h,p=tau*.85*t,q=p-tau*s.orders;
 const vec=(x,y,col,width)=>{
  line(cx,cy,cx+x,cy+y,col,width);
  disc(cx+x,cy+y,2.75,col);
 };
 const dx=cos(p)*R*.46,dy=-sin(p)*R*.46,ex=s.open===1?0:cos(q)*R*.46,ey=s.open===1?0:-sin(q)*R*.46;
 disc(cx,cy,R,'#041722');c.strokeStyle='#81b5be';c.lineWidth=1;c.stroke();
 line(cx-R,cy,cx+R,cy,'#64838e66');line(cx,cy-R,cx,cy+R,'#64838e66');
 if(s.open===2){
  line(cx+dx,cy+dy,cx+dx+ex,cy+dy+ey,'#9acbe366',1,[2,2]);
  line(cx+ex,cy+ey,cx+dx+ex,cy+dy+ey,'#9acbe366',1,[2,2]);
  vec(dx+ex,dy+ey,gold,3.7);
  vec(ex,ey,blue,2);
 }
 vec(dx,dy,ice,2);
 const tx=cx+R+fs;
 text('y = '+Number(s.y.toFixed(2))+' mm',tx,cy-fs*.85,gold,'left');
 text(s.open===2?'Δφ = '+Number((s.orders*2).toFixed(2))+'π':label('S₂ blocked','遮住 S₂'),tx,cy+fs*.85,white,'left');
 text(n+' nm',w*.93,cy,light,'right');
 c.restore();
 return (x,y)=>({y:(Y-y)*6/span});
}
