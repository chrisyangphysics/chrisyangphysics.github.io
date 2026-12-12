// Orthographic model. Positions use a close-packed lattice inside a spherical cut.
function nucleon(warm){
 const tile=document.createElement('canvas');
 tile.width=tile.height=192;
 const c=tile.getContext('2d');
 const pixels=c.createImageData(192,192);
 const fill=warm?[225,81,34]:[20,115,123],paper=[255,247,211],ink=warm?[80,27,20]:[3,38,43];
 for(let j=0;j<192;j++)for(let i=0;i<192;i++){
   const x=(i-95.5)/95,y=(j-95.5)/95,r=Math.hypot(x,y);
   if(r>1)continue;
   const z=Math.sqrt(1-r*r),light=Math.max(0,-.55*x-.68*y+.47*z);
   const offset=(j*192+i)*4;
   const grain=(Math.random()-.5)*25;
   const dot=Math.sin(.96*i+.36*j)+Math.cos(.96*j-.36*i);
   const shade=Math.max(.04,Math.min(1,light*.91+.16-.13*y));
   const highlights=light**5*.94;
   for(let k=0;k<3;k++){
     const base=ink[k]*(1-shade)+fill[k]*shade;
     pixels.data[offset+k]=base*(1-highlights)+paper[k]*highlights+grain+dot*19+Math.pow(1-z,4)*43;
   }
   pixels.data[offset+3]=Math.min(1,(1-r)*120)*255;
 }
 c.putImageData(pixels,0,0);
 return tile;
}
const sprites=[nucleon(false),nucleon(true)];
function cluster(count){
 let pts=[];
 for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++){
   if((x+y+z)%2)continue;
   pts.push([x+.21,y-.24,z+.19]);
 }
 pts.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
 return pts.slice(0,count).map((p,i)=>[...p,i%2]);
}
function project(pts,yaw,pitch){
 const C=Math.cos(yaw),S=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch);
 return pts.map(([x,y,z,k],index)=>{
   const d=z*C-x*S;
   return [x*C+z*S,y*c-d*s,y*s+d*c,k,index];
 }).sort((a,b)=>a[2]-b[2]);
}
function paintNucleus(c,pts,scale){
 for(const [x,y,z,k] of pts){
   const r=.719*scale, px=x*scale,py=y*scale;
   c.save();c.translate(px,py);
   c.drawImage(sprites[k],-r,-r,2*r,2*r);
   c.strokeStyle="rgba(41,36,22,.55)";c.lineWidth=1;c.beginPath();c.arc(0,0,r-.5,0,Math.PI*2);c.stroke();
   c.beginPath();c.arc(0,0,r*.996,0,Math.PI*2);c.clip();
   c.fillStyle='rgba(1,6,24,'+Math.max(0,.14-z*.095)+')';c.fillRect(-r,-r,2*r,2*r);
   for(const [u,v,w] of pts){
     if(w<=z||Math.hypot(u-x,v-y)>2.2)continue;
     let sx=(u-x)*scale+.15*r,sy=(v-y)*scale+.22*r;
     const g=c.createRadialGradient(sx,sy,r*.65,sx,sy,1.54*r);
     g.addColorStop(0,'rgba(0,3,14,.85)');g.addColorStop(1,'rgba(0,4,18,0)');
     c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
   }
   c.restore();
 }
}
function sculpture(canvas,button){
 const c=canvas.getContext('2d'),pts=cluster(30);
 let w,h,size,cx,cy,frame,drag,angle=.63,tilt=.43,then=0,visible=true;
 let playing=!quietMotion.matches;
 const previous=[];
 // Follow a visible nucleon of the requested type. Keep it until a nearer
 // sphere occludes it or the chosen label would cross the whole nucleus.
 function pointLabels(positions){
   for(const k of [0,1]){
     const sign=k?-1:1,ax=sign*w*.466,ay=sign*h*.228;
     let best=Infinity,point=null;
     positions.forEach(([x,y,z,type],i)=>{
       if(type!==k)return;
       const px=x*size*.37,py=y*size*.37;
       if(positions.slice(i+1).some(([a,b])=>Math.hypot(a-x,b-y)<.86))return;
       const score=Math.hypot(px-ax,py-ay)-(positions[i][4]===previous[k]?size*.25:0);
       if(score<best){point=[px,py,positions[i][4]];best=score}
     });
     if(!point)continue;
     previous[k]=point[2];
     const scale=w/600;
     c.save();
     c.lineWidth=1.25*scale;
     c.strokeStyle=document.documentElement.dataset.theme==='dark'?'#c3ddd5':'#3e5351';
     c.beginPath();c.moveTo(ax,ay);c.lineTo(sign*w*.267,ay);c.lineTo(point[0],point[1]);
     c.shadowColor='#ffffeb';c.shadowBlur=2*scale;c.stroke();
     c.shadowBlur=0;
     c.fillStyle=k?'#c84b1c':'#0b7176';c.strokeStyle='#fff9ed';c.lineWidth=2*scale;
     c.beginPath();c.arc(point[0],point[1],4.5*scale,0,Math.PI*2);c.fill();c.stroke();c.restore();
   }
 }
 function draw(){
   c.clearRect(0,0,w,h);
   c.save();c.translate(cx,cy);
   const positions=project(pts,angle,tilt);paintNucleus(c,positions,size*.37);pointLabels(positions);
   c.restore();
 }
 function resize(){
   const dpr=Math.min(2,devicePixelRatio);
   w=canvas.width=Math.round(canvas.clientWidth*dpr);
   h=canvas.height=Math.round(canvas.clientHeight*dpr);
   cx=w/2;cy=h/2;size=Math.min(w*.273,h*.348);
   draw();
 }
 function tick(time){
   if(!drag && time-then>=32){
     angle+=Math.min(time-then,80)*.000068;then=time;draw();
   }
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(frame);
   button.innerHTML=playing?'<svg viewBox="0 0 24 24"><path stroke-width="3.5" d="M9 6v12m6-12v12"/></svg>':'▶';
   button.setAttribute('aria-label',playing?'Pause rotation':'Rotate nucleus');
   if(visible&&playing)frame=requestAnimationFrame(tick);
 }
 const themeWatch=new MutationObserver(draw);themeWatch.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
 const ro=new ResizeObserver(resize),io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
 ro.observe(canvas);io.observe(canvas);
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
   if(!drag)return;
   angle+=(e.clientX-drag[0])*.012;tilt-=(e.clientY-drag[1])*.012;
   drag=[e.clientX,e.clientY];draw();
 };
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return;
   e.preventDefault();angle+=e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0;
   tilt+=e.key==='ArrowUp'?.2:e.key==='ArrowDown'?-.2:0;draw();
 };
 button.onclick=()=>{playing=!playing;sync()};
 const reduce=()=>{playing=!quietMotion.matches;sync()};
 quietMotion.addEventListener("change",reduce);
 resize();sync();
 return ()=>{quietMotion.removeEventListener("change",reduce);visible=false;playing=false;cancelAnimationFrame(frame);themeWatch.disconnect();ro.disconnect();io.disconnect()};
}
