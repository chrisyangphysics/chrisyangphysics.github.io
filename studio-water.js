// Top view of a 36 cm high ripple tank. Coordinates are isotropic in the water.
// Cache the harmonic field so animation needs only one phase rotation per frame.
function drawWater(c,w,h,s,t,zh){
 'use strict';
 const {PI,sin,cos,asin,sqrt,hypot,min,max,round}=Math, tau=2*PI;
 const slit=s.mode==='diffraction', guides=s.guides!==false;
 const lambda=s.v/s.f, i=slit?0:s.angle*PI/180;
 const r=slit?0:asin(s.slow*sin(i)), em=max(11,min(16,w*.021));
 const edge=max(10,min(23,w*.032)), gutter=em*2.4;
 const W=w-edge*2,H=h-2*gutter, cm=H/36, half=H/2;
 const left=edge,x0=W*(slit ? .36 : .5),y0=h/2;
 const gold='#ffcf75',ice='#9ef8ee',pale='#c5e3ee';
 const store=drawWater.cache||(drawWater.cache={canvas:document.createElement('canvas')});
 const width=min(620,round(W*1.15)),height=round(width*H/W);
 const key=[width,height,s.mode,lambda,slit?s.gap:s.angle,slit?0:s.slow].join('/');
 function palette(){
   // Bright caustic ridges indicate crests. Colour contrast is enhanced
   // where waves are weak. This is not an intensity map.
   const rgba=new Uint8ClampedArray(512*4);
   for(let j=0;j<512;j++){
     const v=((j&255)-127)/110,light=max(0,v),shallow=j>=256;
     const crest=light**8, rim=Math.exp(-((v-.93)**2)*42);
     const base=shallow?[10,91,95]:[7,62,89];
     const k=(1+.62*v+.39*light);
     const offset=4*j;
     rgba[offset]=base[0]*k+38*light**2+57*crest+47*rim;
     rgba[offset+1]=base[1]*k+37*light+32*crest+29*rim;
     rgba[offset+2]=base[2]*k+14*light+23*crest+22*rim;
     rgba[offset+3]=255;
   }
   return new Uint32Array(rgba.buffer);
 }
 // Sum coherent secondary sources along the open slit. The 2-D outgoing
 // wave approximation uses 1/sqrt(distance) spreading and an obliquity
 // factor. An even kernel lets us integrate once per column for every gap.
 function makeSlit(re,im,boundary,dy,k){
   const cols=width-boundary, stride=height+2;
   const stamp=[width,height,k].join('/');
   if(store.stamp!==stamp){
     const a=new Float32Array(cols*stride),b=new Float32Array(cols*stride);
     for(let j=0;j<cols;j++){
       const x=(j+.5)*dy;
       let sumA=0,sumB=0;
       for(let m=1;m<stride;m++){
         const y=(m-.5)*dy,dist=sqrt(x*x+y*y);
         const step=dy*(.5+.5*x/dist)/sqrt(lambda*dist);
         const phase=k*dist-PI/4;
         sumA+=step*cos(phase);sumB+=step*sin(phase);
         a[j*stride+m]=sumA;b[j*stride+m]=sumB;
       }
     }
     store.stamp=stamp;store.a=a;store.b=b;
   }
   const {a,b}=store,d=s.gap/(2*dy);
   for(let m=0;m<height;m++){
     const y=m+.5-height*.5,lo=y-d,hi=y+d;
     const l=Math.abs(lo),u=Math.abs(hi);
     const p=Math.floor(l),q=Math.floor(u),lf=l-p,hf=u-q;
     const l0=Math.sign(lo)*(1-lf),l1=Math.sign(lo)*lf;
     const h0=Math.sign(hi)*(1-hf),h1=Math.sign(hi)*hf;
     for(let j=0,ix=m*width+boundary;j<cols;j++,ix++){
       const start=j*stride+p,end=j*stride+q;
       const x=a[end]*h0+a[end+1]*h1-a[start]*l0-a[start+1]*l1;
       const y=b[end]*h0+b[end+1]*h1-b[start]*l0-b[start+1]*l1;
       const boost=(.006+sqrt(x*x+y*y))**-.76;
       re[ix]=x*boost;im[ix]=y*boost;
     }
   }
 }
 if(store.key!==key){
   const surface=store.canvas;
   surface.width=width;surface.height=height;
   const ctx=surface.getContext('2d'),image=ctx.createImageData(width,height);
   const re=new Float32Array(width*height),im=new Float32Array(width*height);
   const boundary=round(width*x0/W),dy=36/height,k=tau/lambda;
   const normal1=slit?k:k*cos(i),normal2=slit?0:k*cos(r)/s.slow;
   const tangent=slit?0:k*sin(i);
   // Refraction conserves the frequency and tangential wave vector, so
   // every crest meets its transmitted part exactly at the interface.
   for(let m=0;m<height;m++){
     const atEdge=(m+.5-height*.5)*dy*tangent;
     for(let j=0;j<(slit?boundary:width);j++){
       const index=m*width+j;
       const phase=atEdge+(j+.5-boundary)*dy*(j<boundary?normal1:normal2);
       re[index]=cos(phase);im[index]=sin(phase);
     }
   }
   if(slit)makeSlit(re,im,boundary,dy,k);
   Object.assign(store,{ctx,image,re,im,boundary,key,pixels:new Uint32Array(image.data.buffer),colors:store.colors||palette()});
 }
 const {image,pixels,re,im,boundary,colors}=store;
 const a=110*cos(tau*s.f*t),b=110*sin(tau*s.f*t);
 for(let m=0,j=0;m<height;m++){
   for(let x=0;x<width;x++,j++){
     const value=max(0,min(255,127+a*re[j]+b*im[j]))|0;
     pixels[j]=colors[value+(!slit&&s.slow<1&&x>=boundary?256:0)];
   }
 }
 store.ctx.putImageData(image,0,0);
 const scale=max(.78,min(w/650,1.45)),border=6*scale;
 function line(x,y,u,v,color,d=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
   c.strokeStyle=color;c.lineWidth=d;c.stroke();
 }
 function rect(x,y,u,v,radius,fill,rim){
   c.beginPath();c.roundRect(x,y,u,v,radius);
   if(fill){c.fillStyle=fill;c.fill()}
   if(rim){c.strokeStyle=rim;c.lineWidth=1;c.stroke()}
 }
 function gradient(x,y,u,v,colors){
   const g=c.createLinearGradient(x,y,u,v);
   colors.forEach((col,j)=>g.addColorStop(j/(colors.length-1),col));return g;
 }
 function label(str,x,y,color,size=em,panel=false,maxWidth=W*.44){
   c.font='600 '+size+'px Arial, "PingFang SC", sans-serif';
   if(panel){
     const span=min(maxWidth,c.measureText(str).width)+size*1.1;
     rect(x-span/2,y-size*.83,span,size*1.66,5,'#041824da','#afebf34d');
   }
   c.fillStyle=color;c.fillText(str,x,y,maxWidth);
 }
 const pair=(en,cn)=>zh?en+'  '+cn:en;
 const fmt=v=>+v.toFixed(2);
 function arrow(x,y,u,v){
   c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
   const L=hypot(v-y,u-x),d=min(L*.25,em*.72);
   for(const [col,thickness] of [['#07182ed4',5*scale],[gold,2.4*scale]]){
     line(0,0,L,0,col,thickness);
     c.beginPath();c.moveTo(L-d,-d*.56);c.lineTo(L,0);c.lineTo(L-d,d*.56);
     c.strokeStyle=col;c.lineWidth=thickness;c.stroke();
   }
   c.restore();
 }
 function refraction(){
   line(0,-half,0,half,'#dbfffdba',2*scale);
   if(!guides)return;
   c.setLineDash([5,5]);
   line(-W*.49,0,W*.49,0,'#062337c0',3);
   line(-W*.49,0,W*.49,0,'#d9f5fc',1.3);c.setLineDash([]);
   const radius=min(W*.121,H*.214);
   for(const [sign,angle] of [[-1,i],[1,r]]){
     const dx=sign*cos(angle),dy=sign*sin(angle);
     const len=min(W*.422/cos(angle),H*.398/sin(angle));
     const ang=angle*180/PI, start=sign<0?PI:0;
     if(ang>0){
       c.beginPath();c.moveTo(0,0);c.arc(0,0,radius,start,start+angle);c.closePath();
       c.fillStyle='#ffbd414d';c.fill();
       c.beginPath();c.arc(0,0,radius,start,start+angle);c.strokeStyle=gold;c.lineWidth=1.7;c.stroke();
     }
     if(sign<0)arrow(dx*len,dy*len,0,0);else arrow(0,0,dx*len,dy*len);
     const y=ang<32?-sign*em*1.58:sign*min(W*.264*Math.tan(angle/2),H*.263);
     label((sign<0?'i  ':'r  ')+(+ang.toFixed(1))+'°',sign*W*.296,y,gold,em,true);
   }
   c.beginPath();c.arc(0,0,scale*4.25,0,tau);c.fillStyle='#fff8dd';c.fill();
   c.strokeStyle='#855a1f';c.lineWidth=1.3;c.stroke();
 }
 function gate(){
   const d=s.gap*cm*.5,side=7*scale;
   const metal=gradient(-side,0,side,0,['#567780','#c5dce0','#8ba8af','#526c78','#325166','#7a9eac']);
   for(const sign of [-1,1]){
     c.save();c.scale(1,sign);
     rect(-side-1,d,side*2+8,half-d+1,2,'#02131e70');
     rect(-side,d,side*2,half-d+1,2,metal,'#bdd7da');
     line(-side+1,d+1,side-1,d+1,'#f2ffff',2);
     line(-side,d+4*scale,side,d+4*scale,'#0b273c',1.8);
     for(let y=d+12*scale;y<half-4*scale;y+=12*scale)
       line(-side*.4,y,side*.4,y,'#163745b5',scale);
     if(half-d>21*scale){
       c.beginPath();c.arc(0,d+12*scale,side*.55,0,tau);
       c.fillStyle='#102e3d';c.fill();c.strokeStyle='#bcdce1';c.stroke();
       line(-side*.21,d+13.5*scale,side*.21,d+10.5*scale,'#92b3c1',1.5*scale);
     }
     c.restore();
   }
   if(!guides)return;
   const x=-W*.089;
   c.setLineDash([4,4]);
   for(const sign of [-1,1])line(x-5,d*sign,-side,d*sign,'#cdebf2',1.6);
   c.setLineDash([]);
   if(d>em*1.4){
     arrow(x,0,x,d);arrow(x,0,x,-d);
   }else{
     arrow(x,d+em*2,x,d);arrow(x,-d-em*2,x,-d);
   }
   arrow(-W*.32,0,-W*.145,0);
 }
 c.save();
 c.translate(left+x0,y0);c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round';
 const frame=gradient(0,-half-border,0,half+border,['#bfdde1','#587785','#163747','#789caa','#213846']);
 rect(-x0-border,-half-border,W+2*border,H+2*border,border*2,frame,'#9bc3ca86');
 rect(-x0-2,-half-2,W+4,H+4,border+2,'#061925');
 c.save();
 rect(-x0,-half,W,H,border);c.clip();
 c.drawImage(store.canvas,-x0,-half,W,H);
 // A light surface reflection and an inset shadow keep the rim legible.
 const gloss=c.createLinearGradient(0,-half,0,half);
 for(const [pos,col] of [[0,'#001320aa'],[.04,'#aafcee37'],[.22,'#66cef304'],[.62,'#01162208'],[.95,'#0116243d'],[1,'#001224b0']])gloss.addColorStop(pos,col);
 c.fillStyle=gloss;c.fillRect(-x0,-half,W,H);
 if(slit)gate();else refraction();
 c.restore();
 rect(-x0,-half,W,H,border,null,'#daf7ff91');
 if(guides){
   for(let j=0; j*cm<W-2*border; j++){
     const x=-x0+border+j*cm;
     line(x,-half+1,x,-half+(j%5===0?7:3)*scale,'#e6fafd9c',scale);
   }
 }
 const top=-half-gutter*.56,bottom=half+gutter*.62;
 const l=-.5*x0,u=.5*(W-x0);
 const name1=slit?pair('Incident','入射波'):pair('Deep','深水');
 const name2=slit?pair('Diffracted','衍射波'):s.slow===1?pair('Same speed','同速'):pair('Shallow','浅水');
 label(name1,l,top,pale,em,false,x0*.94);
 label(name2,u,top,pale);
 if(guides){
   label('λ = '+fmt(lambda)+' cm',l,bottom,ice,em,false,x0*.97);
   label(slit?pair('Gap','缝宽')+' = '+fmt(s.gap)+' cm':'λ = '+fmt(lambda*s.slow)+' cm',u,bottom,slit?gold:ice);
 }
 c.restore();
}
