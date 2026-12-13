// Circuit in the x,z plane, y upwards. The path ordering is conventional
// charging current. No segment crosses a dielectric or the inside of a cell.
const circuit3D=(()=>{
 function paths(kind,charging){
   const parallel=kind==='parallel',series=kind==='series';
   // plate pair: centre x,z, half-gap, width, height
   const caps=parallel?[[0,-130,53,88,91],[0,8,53,88,91]]:
              series?[[-112,-75,36,106,112],[112,-75,36,106,112]]:[[0,-72,70,142,138]];
   const z=parallel?8:caps[0][1],front=135,edge=246,end=charging?64:0;
   const wires=[[-1,[[-end,front],[-edge,front],[-edge,z]]],[-1,[[edge,z],[edge,front],[end,front]]]];
   if(series){
     wires.push([0,[[-edge,z],[-148,z]]],[0,[[-76,z],[76,z]]],[1,[[148,z],[edge,z]]]);
   }else caps.forEach(([x,h,d],i)=>{
     wires.push([i,[[-edge,z],...(h===z?[]:[[-edge,h]]),[x-d,h]]],
                [i,[[x+d,h],...(h===z?[]:[[edge,h]]),[edge,z]]]);
   });
   return {caps,wires,front,edge,z};
 }
 // u = t/τ, units kΩ, μF, V, mA, μC, s.
 function state(kind,charging,u,U,R,C1,C2){
   const C=kind==='series'?C1*C2/(C1+C2):kind==='parallel'?C1+C2:C1;
   const f=Math.exp(-u),level=charging?-Math.expm1(-u):f;
   const Q=C*U*level,I=U/R*f,T=R*C/1000;
   const parts=(kind==='single'?[C1]:[C1,C2]).map(c=>{
     const share=kind==='parallel'?c/C:1;
     return {c,share,q:Q*share,i:I*share,v:Q*share/c};
   });
   return {kind,charging,u,U,R,C,T,Q,I,level,t:u*T,parts};
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function renderer(canvas){
   const ctx=canvas.getContext('2d');
   let yaw=.48,tilt=.79,zoom=1,drag,frame,mode,raf;
   const steel=['#354c5d','#7e9ca9','#eaf5f6','#77929c','#294250'];
   const gold=['#764226','#eca15b','#ffe7ae','#ca7038','#783618'];
   const wire=['#1c3d51','#456878','#99aeb4','#547380','#23465b'];
   function line(points,stroke,width=1,fill=null){
     ctx.beginPath();
     points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
     if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
     if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
   }
   function dot(x,y,r,c){
     ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
   }
   function gradient(a,b,colors){
     const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
     colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
     return g;
   }
   function symbol([x,y],r,positive,bg,fg){
     dot(x,y,r,bg);ctx.lineCap='round';
     const a=r*.5,width=Math.max(1.35,r*.22);
     line([[x-a,y],[x+a,y]],fg,width);
     if(positive)line([[x,y-a],[x,y+a]],fg,width);
   }
   function render(){
     raf=null;
     if(!frame||!canvas.isConnected)return;
     const w=canvas.clientWidth,h=canvas.clientHeight;
     if(!w||!h)return;
     const dpr=Math.min(2.5,devicePixelRatio||1);
     if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
       canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
     }
     ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
     ctx.lineJoin='round';
     const {kind,parts,charging,level,U,u}=frame;
     const {caps,wires,front,edge,z}=paths(kind,charging);
     const cs=Math.cos(yaw),sn=Math.sin(yaw),ce=Math.cos(tilt),se=Math.sin(tilt);
     const project=([x,z,y=0])=>[x*cs-z*sn,(x*sn+z*cs)*se-y*ce,(x*sn+z*cs)*ce+y*se];
     // Frame all components in the orthographic camera at any rotation.
     const corners=wires.flatMap(([,p])=>p.map(project));
     for(const [x,z,d,b,a] of caps)for(const i of [-1,1])for(const j of [-1,1])
       for(const k of [-1,1])corners.push(project([x+i*d,z+j*b/2,k*a/2]));
     const bounds=i=>[Math.min(...corners.map(p=>p[i])),Math.max(...corners.map(p=>p[i]))];
     const [left,right]=bounds(0),[top,bottom]=bounds(1);
     const s=Math.min((w-34)/(right-left+25),(h-62)/(bottom-top+37))*zoom;
     const P=p=>{
       const [x,y,depth]=project(p);
       return [w/2+(x-(left+right)/2)*s,h/2+10+(y-(top+bottom)/2)*s,depth];
     };
     const queue=[];
     const item=(p,paint,offset=0)=>queue.push([project(p)[2]+offset,paint]);
     function rod(a,b,width,colors,round=true){
       const A=P(a),B=P(b),dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1;
       const rad=width*s/2,x=-dy/len*rad,y=dx/len*rad;
       ctx.lineCap=round?'round':'butt';
       line([A,B],gradient([A[0]+x,A[1]+y],[A[0]-x,A[1]-y],colors),2*rad);
     }
     for(let j=-16;j<=16;j++){
       const a=j*35;
       line([P([a,-560,-78]),P([a,560,-78])],'#91ced514');
       line([P([-560,a,-78]),P([560,a,-78])],'#91ced514');
     }
     const maxShare=Math.max(...parts.map(o=>o.share));
     const order=[0,8,2,6,1,7,3,5];
     function plate(x,z,b,a,plus,q){
       const colors=plus?['#8d3f29','#df7140','#ffd69b','#ed8954','#9b402b']:['#0a576f','#099cba','#b1f7ff','#42bfd5','#08627c'];
       const edge=plus?'#ffe0b3':'#aaf3ff';
       const vertices=side=>[[x+side*5,z-b/2,a/2],[x+side*5,z+b/2,a/2],
           [x+side*5,z+b/2,-a/2],[x+side*5,z-b/2,-a/2]].map(P);
       const face=vertices(sn>=0?1:-1),far=vertices(sn>=0?-1:1);
       item([x,z],()=>{
         line(far,edge,1,colors[0]);
         for(let i=0;i<4;i++){
           const j=(i+1)%4;
           line([face[i],far[i],far[j],face[j]],edge,.75,i===0?edge:colors[0]);
         }
         line(face,edge,1.2,gradient(face[0],face[2],colors));
         if(Math.abs(sn)>.18&&ce>.18){
           const r=Math.min(10,Math.abs(sn)*s*b/7,ce*s*a/8);
           for(let i=0;i<order.length;i++){
             const j=order[i];
             const pos=P([x+(sn>=0?5:-5),z+(j%3-1)*b*.32,(1-Math.floor(j/3))*a*.32]);
             ctx.globalAlpha=clamp(q*order.length-i,0,1);
             symbol(pos,r,plus,plus?'#662912':'#003245','#fff');
           }
           ctx.globalAlpha=1;
         }else if(q>.001){
           // Edge-on: the face is hidden, so keep a polarity marker on the rim.
           const pos=P([x,z-b*.30,a/2]);
           symbol(pos,clamp(9*s,5,10),plus,plus?'#9c3511':'#075675','#fff');
         }
       });
     }
     for(const [j,[x,z,d,b,a]] of caps.entries()){
       const [X,Y]=P([x,z,-78]);
       ctx.save();ctx.translate(X,Y);ctx.scale(1,.35);
       const shadow=ctx.createRadialGradient(0,0,0,0,0,(d+b*.8)*s);
       shadow.addColorStop(0,'#000b');shadow.addColorStop(1,'#0000');
       dot(0,0,(d+b*.8)*s,shadow);ctx.restore();
       for(const side of [-1,1])plate(x+d*side,z,b,a,side<0,level*parts[j].share/maxShare);
     }
     const color=['#71ddff','#ffe181','#ffad78'][mode],dir=(charging?1:-1)*(mode===0?-1:1);
     const rad=clamp(s*(mode===1?11:8.5),4.8,11);
     function particle(p,angle){
       const [x,y]=P(p);
       ctx.save();ctx.translate(x,y);ctx.rotate(angle);
       ctx.shadowColor=color;ctx.shadowBlur=9;
       ctx.lineCap='round';
       if(mode===1){
         const a=rad*.7;
         line([[-a,-a],[a*.3,0],[-a,a]],'#492904',6);
         line([[-a,-a],[a*.3,0],[-a,a]],color,3);
       }else{
         const tail=gradient([-rad*2.3,0],[0,0],[color+'00',color]);
         line([[-rad*2.3,0],[0,0]],tail,rad*.7);
         // A small pointer keeps the direction visible on a paused frame.
         line([[rad*.8,-rad*.62],[rad*1.62,0],[rad*.8,rad*.62]],null,0,color);
         ctx.rotate(-angle);
         symbol([0,0],rad,mode===2,color,mode===0?'#07334b':'#612600');
       }
       ctx.restore();
     }
     // Integrate the instantaneous current analytically. This preserves direction,
     // relative branch speed and charge accumulation while scrubbing.
     for(const [idx,path] of wires){
       let length=0;
       const segs=[];
       for(let i=1;i<path.length;i++){
         const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
         const pos=f=>[a[0]+dx*f,a[1]+dz*f];
         const A=P(a),B=P(b),angle=Math.atan2((B[1]-A[1])*dir,(B[0]-A[0])*dir);
         segs.push({pos,len,start:length,angle});length+=len;
         const n=Math.ceil(len/24);
         for(let j=0;j<n;j++)item(pos((j+.5)/n),()=>rod(pos(j/n),pos((j+1)/n),10,wire),-1);
       }
       const share=idx<0?1:parts[idx].share;
       const pitch=48,offset=dir*share*640*(-Math.expm1(-u));
       for(let dist=((offset+pitch*.35)%pitch+pitch)%pitch;dist<length;dist+=pitch){
         const seg=segs.find(o=>dist<o.start+o.len);
         if(!seg)continue;
         const p=seg.pos((dist-seg.start)/seg.len);
         // Keep particle symbols and their tails clear of dielectric gaps and junctions.
         if(caps.some(([x,z,d])=>Math.abs(p[1]-z)<.01&&Math.abs(p[0]-x)<d+13))continue;
         if(kind==='parallel'&&Math.hypot(Math.abs(p[0])-edge,p[1]-z)<13)continue;
         if(p[1]===front&&((charging&&Math.abs(p[0])<73)||(p[0]>-197&&p[0]<-113)))continue;
         item(p,()=>particle(p,seg.angle),15);
       }
     }
     if(kind==='parallel')for(const side of [-1,1]){
       const p=[side*edge,z];
       item(p,()=>{const [x,y]=P(p);dot(x,y,8*s,'#cbe4dd');dot(x,y,4*s,'#203d47')},8);
     }
     const band=(a,b,w,c)=>rod([a,front],[b,front],w,c,false);
     item([-155,front],()=>{
       band(-191,-119,22,steel);band(-188,-122,27,['#745034','#e9bc7e','#ffecbe','#d6a266','#684032']);
       // Neutral ribs avoid a fixed colour code on an adjustable resistor.
       for(let x=-180;x<=-130;x+=7)band(x,x+2,27,['#63452f','#d49652','#895329']);
     },45);
     if(charging)item([0,front],()=>{
       band(-70,70,22,steel);band(-62,62,42,steel);
       band(-59,59,44,['#061821','#1e3d4c','#567380','#172f40','#07161c']);
       band(-60,-32,45,gold);band(48,60,44,steel);
       for(const side of [-1,1])symbol(P([side*43,front]),Math.max(6,s*8),side<0,side<0?'#803719':'#133042','#ffffff');
     },44);
     queue.sort((a,b)=>a[0]-b[0]);for(const [,paint] of queue)paint();
     function tag(p,label,ink,dy){
       const point=P(p),size=clamp(s*14,11,16);
       ctx.font='600 '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
       const width=ctx.measureText(label).width+14;
       const x=clamp(point[0],width/2+3,w-width/2-3),y=clamp(point[1]+dy,13,h-14);
       ctx.fillStyle='#091b27ef';ctx.beginPath();ctx.roundRect(x-width/2,y-size*.8,width,size*1.6,5);ctx.fill();
       ctx.fillStyle=ink;ctx.fillText(label,x,y);
     }
     for(const [j,[x,z,d,b,a]] of caps.entries()){
       const lift=kind==='series'&&ce>.25?((Math.abs(sn)*d+Math.abs(cs)*b/2)*se+a/2*ce)*s+14:0;
       tag([x,z,0],caps.length===1?'C':j?'C₂':'C₁','#e7f6f4',-lift);
     }
     tag([-155,front],'R','#ffdcac',Math.max(20,s*25));
     if(charging)tag([0,front],U+' V','#fff1d7',Math.max(24,s*35));
   }
   function redraw(){if(!raf)raf=requestAnimationFrame(render)}
   function rotate(dx,dy){
     yaw+=dx;tilt=clamp(tilt+dy,.15,Math.PI/2);redraw();
   }
   canvas.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return;
     canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];
   };
   canvas.onpointermove=e=>{
     if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
     rotate((drag[0]-e.clientX)*.009,(e.clientY-drag[1])*.007);drag=[e.clientX,e.clientY];
   };
   canvas.onlostpointercapture=()=>drag=null;
   canvas.onkeydown=e=>{
     const delta={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]}[e.key];
     if(delta){e.preventDefault();rotate(...delta)}
   };
   const resize=new ResizeObserver(redraw);resize.observe(canvas);
   return {
     update(s,m){frame=s;mode=m;redraw()},
     camera(view){
       if(view==='home'){yaw=.48;tilt=.79;zoom=1}
       if(view==='top'){yaw=0;tilt=Math.PI/2;zoom=1}
       if(view==='in'||view==='out')zoom=clamp(zoom+(view==='in'?.15:-.15),.7,1.6);
       redraw();
     },
     dispose(){resize.disconnect();cancelAnimationFrame(raf)}
   };
 }
 return {state,renderer,paths};
})();
