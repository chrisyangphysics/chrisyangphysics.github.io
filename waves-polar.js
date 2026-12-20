// Orthographic-style view of a light beam. All distances below are CSS pixels.
// A filter at angle a from vertical has an axis (rx sin a, -ry cos a + skew rx sin a).
// For dragging invert that same projection: atan2(dx/rx, (skew*dx - dy)/ry) modulo π.
function drawPolar(ctx,w,h,s,t,zh){
 'use strict';
 const {sin,cos,PI,sqrt,min,max}=Math;
 const rad=PI/180, c=ctx, N=s.filters.length;
 const k=min(h/360,w/530), sm=max(.65,k);
 const start=.118*w,end=.902*w,gap=(end-start)/(N+1);
 const R=min(h*.215,w*.124),rx=.56*R,skew=.69, slope=-min(.091,.16*h/w);
 const beamY=x=>h*.473+slope*(x-w*.5),railY=x=>beamY(x)+h*.36;
 const plates=s.filters.map((a,i)=>{
   const x=start+gap*(i+1);
   return {x,y:beamY(x),rx,ry:R,skew};
 });
 const amber='#ffc577',mint='#79f9e1',ice='#7fd5ff';
 const light=n=>n===0?amber:n===1?mint:ice;
 const shadow=['#446177','#233948','#07141e','#020c17'];
 const steel=['#3b6377','#accbd3','#517a89','#123040','#223d4e','#081823','#040e14'];
 const chrome=['#a9c6ca','#e2f0ed','#78a2ab','#294e60','#173045','#588091','#193345','#06131d'];
 const grad=(obj,cols)=>{cols.forEach((col,i)=>obj.addColorStop(i/(cols.length-1),col));return obj};
 const band=(x1,y1,x2,y2,cols)=>grad(c.createLinearGradient(x1,y1,x2,y2),cols);
 function paint(fill,stroke,thick){
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=thick;c.stroke()}
 }
 function line(points,color,thick,fill){
   c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
   if(fill)c.closePath();paint(fill,color,thick);
 }
 function disc(x,y,r,fill,stroke,thick){
   c.beginPath();c.arc(x,y,r,0,2*PI);paint(fill,stroke,thick);
 }
 function glow(x,y,r,color){
   const g=grad(c.createRadialGradient(x,y,0,x,y,r),[color+'94',color+'33',color+'09',color+'00']);
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function label(str,x,y,size,col,weight=600){
   c.fillStyle=col;c.font=weight+' '+size+'px "Segoe UI",Arial,"PingFang SC","Heiti TC",sans-serif';c.fillText(str,x,y);
 }
 // The optical rail, bases, metallic stems and set screws.
 function bracket(x,top){
   const y=railY(x),b=min(36*k,gap*.29),r=b*.167;
   c.save();c.translate(x,y);c.transform(1,slope,0,1,0,0);
   c.fillStyle=band(-r,0,r,0,chrome);
   c.fillRect(-r,top-y,2*r,y-top);
   c.fillStyle=band(-2*r,0,2*r,0,steel);
   c.fillRect(-2*r,-b*.98,4*r,b*.7);
   line([-2*r,-b*.9,2*r,-b*.9],'#a9c8d6',k);
   line([-2*r,-b*.42,2*r,-b*.42],'#091e2b',2*k);
   line([-b*1.1,-b*.08,-b*.78,-b*.43,b*.78,-b*.43,b*1.1,-b*.08],null,0,band(0,-b*.44,0,0,steel));
   c.fillStyle=band(0,-b*.08,0,b*.52,shadow);c.fillRect(-b*1.1,-b*.08,b*2.2,b*.6);
   line([-b*1.1,-b*.08,b*1.1,-b*.08],'#6997a6',k);
   disc(.54*b,.2*b,.28*b,band(0,-.1*b,0,.46*b,chrome),'#091820',1);
   disc(.54*b,.2*b,.2*b,'#132b39');
   line([.46*b,.27*b,.62*b,.13*b],'#869fab',max(.75,k));
   c.restore();
 }
 function bench(){
   const a=.035*w,b=.965*w;
   c.save();c.translate(a,railY(a));c.transform(1,slope,0,1,0,0);
   const d=21*k;
   line([0,0,d*.72,-d*.6,b-a,-d*.6,b-a-d*.72,0],null,0,band(0,-d*.6,0,0,steel));
   c.fillStyle=band(0,0,0,d,['#acc8cc','#457286','#1a3447','#243c4c','#040e18']);
   c.fillRect(0,0,b-a-d*.72,d);
   line([b-a-d*.72,0,b-a,-d*.6,b-a,d*.4,b-a-d*.72,d],null,0,'#112533');
   line([0,d*.6,b-a-d*.72,d*.6],'#06121a',3*k);
   for(let x=3*k,i=0;x<b-a-d;x+=5*k,i++){
     line([x,k,x,i%5?4*k:8*k],'#153344',max(.65,k));
   }
   c.restore();
   bracket(start-12*k,beamY(start)+10*k);
   bracket(end+4*k,beamY(end)+R*.54);
   plates.forEach(({x,y})=>bracket(x,y+.85*R));
 }
 // Cross-section perpendicular to the direction of travel, viewed obliquely.
 function face(x,y,r){
   c.translate(x,y);c.transform(.56*r,.56*skew*r,0,r,0,0);
 }
 function filter({x,y},i){
   const color=light(i+1),angle=s.filters[i]*rad;
   c.save();face(x+R*.092,beamY(x+R*.092),R);
   disc(0,0,.987,null,band(0,-1,0,1,chrome),.117);
   c.restore();
   c.save();face(x,y,R);
   disc(0,0,1.021,null,band(-.65,-.91,.65,.91,chrome),.055);
   disc(0,0,.926,null,band(-.3,-1,.3,1,['#254151','#122837','#041120','#1f3a4b']),.166);
   disc(0,0,.831,null,band(.5,-1,-.5,1,['#071724','#355264','#9fbfc5','#698894']),.045);
   disc(0,0,.812,band(-.8,-.52,.8,.52,['#7ef4fd7a','#3cb3e951','#1d6ea139','#126ca837','#89eaff59']),'#071823',.026);
   c.save();c.beginPath();c.arc(0,0,.791,0,2*PI);c.clip();
   line([-.9,-1,.3,-1,-.17,1,-1,1],null,0,band(-.65,0,.11,0,['#a8f9ff00','#a8f9ff21']));
   c.rotate(angle);
   for(let j=-10;j<=10;j++)if(j)line([j*.073,-1,j*.073,1],'#a6f3ff2a',.01);
   c.restore();
   for(let j=0;j<72;j++){
     const a=j*PI/36,d=j%3===0?.87:.927;
     line([d*sin(a),-d*cos(a),.989*sin(a),-.989*cos(a)],j%3===0?'#cae8ec':'#6c92a7',j%3===0?.022:.012);
   }
   c.rotate(angle);
   const width=max(.029,1.3/R);
   line([0,-.82,0,.82],'#001d2bb3',width*2.2);
   c.setLineDash([.084,.055]);line([0,-.815,0,.815],color,width);c.setLineDash([]);
   for(const j of [-1,1]){
     line([-.1,j*1.04,.1,j*1.04,0,j*.835],'#10313e',.014,color);
     disc(0,j*.986,.04,'#f7ffff');
   }
   c.restore();
   if(s.levels[i+1]>0){
     c.save();c.globalAlpha=min(1,sqrt(s.levels[i+1]/100));glow(x,y,.20*R,color);c.restore();
   }
 }
 function source(){
   const y=beamY(start),r=24*k;
   c.save();c.translate(start,y);c.transform(1,slope,0,1,0,0);
   c.fillStyle=band(0,-r,0,r,steel);c.fillRect(-r*1.65,-r,r*1.65,2*r);
   for(let i=0;i<8;i++){
     c.fillStyle=band(0,-r,0,r,shadow);c.fillRect(-r*(1.64-i*.119),-r,r*.068,r*2);
   }
   c.fillStyle=band(0,-r,0,r,['#ffd599','#f59d4a','#bd6624','#59331f']);
   c.fillRect(-.68*r,-r,.17*r,r*2);c.restore();
   c.save();face(start,y,r);
   disc(0,0,1,band(-.6,-1,.6,1,chrome));
   disc(0,0,.86,'#142c37');
   disc(0,0,.68,'#05111d','#c98a56',.05);
   if(s.intensity>0)disc(0,0,.46,'#ffefd4',amber,.13);
   c.restore();
   if(s.intensity>0){
     glow(start,y,r*2.3,amber);
     const a=rad*s.source,v=-.69*R*sqrt(s.intensity/100)*sin(2*PI*t*.57),dx=.56*sin(a)*v;
     line([start,y,start+dx,y+skew*dx-cos(a)*v],amber,1.5*sm);
   }
 }
 function screen(){
   const r=R*.77,x=end,y=beamY(end);
   c.save();face(x+4*k,beamY(x+4*k),r);
   c.fillStyle=band(0,-1,0,1,chrome);c.fillRect(-.66,-1,1.32,2);
   c.restore();
   c.save();face(x,y,r);
   c.fillStyle=band(-.4,-1,.4,1,steel);c.fillRect(-.68,-1.02,1.36,2.04);
   const value=s.levels[N]/100,color=light(N);
   c.fillStyle=band(-.6,-1,.6,1,['#1d3a46','#112838','#0e2430']);c.fillRect(-.59,-.92,1.18,1.84);
   for(let j=-3;j<=3;j++){
     line([-.58,.25*j,.58,.25*j],'#8abfd422',.01);
     if(Math.abs(j)<3)line([.24*j,-.92,.24*j,.92],'#8abfd422',.01);
   }
   disc(0,0,.37,null,'#b3daec55',.017);
   if(value>0){
     c.globalAlpha=min(1,value);
     c.fillStyle=color;c.fillRect(-.59,-.92,1.18,1.84);
     glow(0,0,.68,'#ffffff');
     disc(0,0,.3,'#e7ffff');
   }
   c.restore();
   if(value>0){c.save();c.globalAlpha=min(1,sqrt(value));glow(x,y,.73*r,color);c.restore()}
 }
 // Use the dot product's sign as well as its magnitude. A change of axis
 // convention by 180° must leave the projected electric field unchanged.
 function wave(i){
   const a=i?plates[i-1].x:start,b=i<N?plates[i].x:end;
   const axis=(i?s.filters[i-1]:s.source)*rad;
   let amp=.69*R*sqrt(max(0,s.levels[i])/100);
   for(let j=0;j<i;j++)if(cos(rad*(s.filters[j]-(j?s.filters[j-1]:s.source)))<0)amp=-amp;
   if(Math.abs(amp)<.0001)return;
   const dx=.56*sin(axis)*amp,dy=skew*dx-cos(axis)*amp;
   const col=light(i),period=w*.236;
   const path=[],m=Math.ceil((b-a)/1.5);
   c.save();c.globalAlpha=min(1,Math.pow(s.levels[i]/100,.22));
   for(let j=0;j<=m;j++){
     const x=a+(b-a)*j/m, y=beamY(x), v=sin(PI*2*((x-start)/period-t*.57));
     path.push(x+v*dx,y+v*dy);
     if(j%5===0||j===m)line([x,y,x+v*dx,y+v*dy],col+'72',sm);
   }
   c.save();c.globalAlpha*=.76;
   line([a,beamY(a),...path,b,beamY(b)],null,0,col+'4d');
   c.restore();
   line([a,beamY(a),b,beamY(b)],col+'25',11*sm);
   line([a,beamY(a),b,beamY(b)],col+'ad',1.15*sm);
   line(path,col+'1b',10*sm);
   line(path,col+'55',5*sm);
   line(path,col,2.7*sm);
   line(path,'#fffef2ba',.86*sm);
   c.restore();
 }
 function captions(){
   const size=max(11,min(17,w*.022,h*.043)),top=.093*h;
   function tag(x,en,cn,col){
     label(en,x,top,size,col);
     if(zh)label(cn,x,top+size*1.31,max(10,size*.84),'#b5ced5',400);
   }
   tag(start,'Source','光源',amber);
   tag(end,'Output','出射',s.levels[N]>0?light(N):'#c1cdd4');
   plates.forEach(({x,y},i)=>{
     const color=light(i+1);
     const a=s.filters[i];
     const glyph=size*.79;
     if(gap>size*4.2){
       c.save();c.translate(x-glyph*.95,top);c.rotate(a*rad);
       disc(0,0,glyph*.73,null,color+'ba',1.1*sm);
       line([0,-glyph*.56,0,glyph*.56],color,max(1.6,sm*2));c.restore();
     }
     label('P'+(i+1),x+(gap>size*4.2?glyph*.93:0),top,size,'#f1fcff');
     label(a+'°',x,top+size*1.35,size,color);
     const startY=top+size*2.1;
     if(y-1.2*R>startY)line([x,startY,x,y-R*1.2],'#a3d8eb55',1);
   });
   // Arrow shows propagation, not the direction of the electric field.
   const x=w*.5,y=h*.939,len=min(90,w*.18);
   c.save();c.translate(x,y);c.rotate(Math.atan(slope));c.translate(-x,-y);
   line([x-len*.5,y,x+len*.5,y], '#9fbdc9',1.3*sm);
   line([x+len*.5-6*sm,y-3*sm,x+len*.5,y,x+len*.5-6*sm,y+3*sm],'#9fbdc9',1.3*sm);
   c.restore();
 }
 c.save();
 c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round';
 bench();screen();
 for(let i=N;i>=0;i--){
   wave(i);
   if(i)filter(plates[i-1],i-1);
 }
 source();captions();
 c.restore();
 return plates;
}
