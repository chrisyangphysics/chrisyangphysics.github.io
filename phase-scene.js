// A cross-section of the sample and a rotatable molecular illustration.
// Positions illustrate a local environment. Heat, temperature and mass fractions
// come exclusively from the equilibrium model, never from the rendered dots.
window.PhaseScene=function(canvas,still){
 'use strict';
 const g=canvas.getContext('2d'),tau=2*Math.PI,{sin,cos,sqrt,hypot}=Math;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const mix=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
 const unit=v=>v.map(x=>x/(hypot(...v)||1));
 const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
 const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]);
 const rotate=([x,y,z],a,b)=>{
  const Z=z*cos(a)-x*sin(a);
  return [x*cos(a)+z*sin(a),y*cos(b)-Z*sin(b),y*sin(b)+Z*cos(b)]
 };
 let seed=96231;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const vec=()=>unit([random()-.5,random()-.5,random()-.5]);
 let w,h,night,time=0,yaw=.24,pitch=-.16,drag,last,history=[],zoom=false;
 const scene={draw,resize,links:true,trace:false,moving:!still&&!matchMedia('(prefers-reduced-motion:reduce)').matches};
 function resize(){
  const d=Math.min(2,devicePixelRatio||1);
  w=canvas.clientWidth;h=canvas.clientHeight;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  g.setTransform(d,0,0,d,0,0);last=null
 }
 function move(x,y){yaw+=x;pitch=clamp(pitch+y,-Math.PI,Math.PI)}
 scene.home=()=>{yaw=.24;pitch=-.16};
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
 };
 canvas.onpointermove=e=>{
  if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
  move((e.clientX-drag[0])*.011,(drag[1]-e.clientY)*.011);drag=[e.clientX,e.clientY]
 };
 canvas.onlostpointercapture=()=>{drag=null};
 canvas.onkeydown=e=>{
  const v={ArrowLeft:[-.13,0],ArrowRight:[.13,0],ArrowUp:[0,.13],ArrowDown:[0,-.13],Home:[.24-yaw,-.16-pitch]}[e.key];
  if(v){move(...v);e.preventDefault()}
 };
 function paint(fill,stroke,width=1){
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
 }
 function oval(x,y,rx,ry,...args){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);paint(...args)
 }
 function rect(x,y,W,H,r,...args){
  g.beginPath();g.roundRect(x,y,W,H,r);paint(...args)
 }
 function path(pts,...args){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));paint(...args)
 }
 function grad(x,y,X,Y,...colors){
  const f=g.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>f.addColorStop(i/(colors.length-1),s));return f
 }
 function ice(x,y,s,a){
  g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.lineJoin='round';
  const edge='#f4ffff';
  rect(-21,-19,42,40,6,grad(-18,-19,15,20,'#ffffff','#afecff','#62b6e8','#bcf3ff'),edge,1.5);
  path([[-20,-14],[-8,-22],[19,-22],[24,-17],[15,-11],[-14,-11],[-20,-14]],'#defaff',edge,1.4);
  path([[16,-11],[24,-17],[24,12],[16,20],[16,-11]],'#499bd0ad','#c7f3ff',1.3);
  path([[-16,12],[-4,-8],[8,-8],[-11,17]],'#ffffff77');
  path([[-16,0],[-16,-7],[-9,-7]],null,'#ffffff',2.5);
  path([[0,17],[9,16],[13,12]],null,'#b4f8ff',1.5);
  oval(-3,5,2.4,2.4,'#ffffff95');oval(2,9,1.4,1.4,'#fff9');g.restore()
 }
 // The visible piston displacement is compressed so ice and vapour fit in one frame.
 function apparatus(s,dir,active){
  const heat=dir>0,orange=heat?'#f66b35':'#1688c9';
  const steel=grad(-81,0,81,0,'#27474e','#567e81','#2a505b','#152f3b');
  const top=25-85*(1-s.steam)*(1+.09*s.ice);
  const piston=top-158*s.steam-.38*Math.max(0,s.temp-100);
  const level=25-85*(1-s.steam);
  const bottom=27;
  oval(0,71,102,12,'#2e697922');oval(0,69,84,7,'#18424e24');
  rect(-82,39,164,31,10,steel,'#173a43',1.5);
  rect(-73,33,146,12,5,'#163844');
  rect(-74,31,148,9,5,grad(-76,0,76,0,'#56828c','#a5c4bf','#547783'));
  rect(-68,49,68,12,5,'#142e39');
  for(let i=0;i<7;i++)rect(-63+9*i,52,6,6,1,active?orange:'#59828c');
  oval(55,55,11,11,'#152e36','#749393',1);
  oval(55,55,8,8,'#dbece8');
  path([[55,55],[55+5*dir,50]],null,'#173942',2);
  oval(30,55,3,3,active?orange:'#9bb5b6');
  g.save();g.shadowColor=orange;g.shadowBlur=active?12:0;
  rect(-60,30,120,4,2,active?orange:'#ebd4af');g.restore();
  const glass=grad(-67,0,67,0,'#56879b7a','#d5fbff6e','#ffffff40','#b9e9eb6e','#6692a986');
  rect(-68,-164,136,194,[1,1,10,10],glass,'#497a88',2);
  g.save();rect(-64,-163,128,190,6);g.clip();
  if(s.steam>0){
   rect(-66,piston,132,level-piston,1,grad(0,piston,0,level,'#ffecc459','#ffffff66'));
   for(let j=0;j<16;j++){
    const v=(j*.618+time*.22)%1;
    const x=-52+104*((j*17%23)/23)+sin(time*2+j)*5;
    const y=lerp(level,piston,v);
    if(y<piston+7||y>level-4)continue;
    path([[x,y],[x+1.8*sin(j),y+5]],null,'#40758470',1.6)
   }
  }
  if(s.water>0){
   const y=level;
   g.save();g.globalAlpha=s.ice>0?.28+.72*sqrt(s.water):1;
   rect(-65,y,130,bottom-y+1,0,grad(0,y,0,30,'#87dfeba1','#40adcec9','#0e70abda'));
   oval(0,y,65,5,'#adeff9aa','#ebffff',1.5);
   g.restore();
   if(s.index===3){
    for(let j=0;j<26;j++){
     const t=(j*.754+time*(.58+.2*cos(j)))%1;
     const r=(1.5+4*t)*(1+.4*cos(5*j)),x=52*sin(j*56)+3*sin(j+6*t);
     if(25-y<r*2)continue;
     oval(x,lerp(25-r,y+r,t),r,r,'#eaffff66','#ecffff',1.2)
    }
   }
  }
  if(s.ice>0){
   const u=s.ice**.52;
   const base=piston+(63+10*s.ice)*u;
   for(let j=0;j<6;j++){
    const x=(j%3-1)*40*u+(j<3?0:3),y=base-(4+Math.floor(j/3)*(38+6*s.ice))*u;
    ice(x,y,1.02*u,[-.09,.03,-.08,.14,-.15,.08][j]+(1-u)*.24*sin(time+j))
   }
   if(s.water>0)rect(-64,level,128,85,1,'#4acaf224')
  }
  g.restore();
  const metal=grad(-62,0,62,0,'#688894','#e2f3ea','#c0dbd9','#789499','#415e68');
  rect(-8,piston-47,16,43,1,grad(-8,0,8,0,'#61848b','#e8f5ed','#537681'),'#456d74',1.2);
  rect(-22,piston-51,44,6,3,metal,'#456d74',1);
  rect(-64,piston-13,128,13,3,steel);
  rect(-64,piston-13,128,8,2,metal,'#426674',1.3);
  for(let i=0;i<16;i++)path([[-65,-145+i*10],[-65+(i%5===0?15:8),-145+i*10]],null,'#275765ad',1.3);
  rect(-73,-168,146,7,3,metal,'#517b86',1.5);
  rect(48,-157,7,175,3,'#ffffff7a');rect(-49,-155,3,168,2,'#ffffff85');
  if(active){
   for(let j=-1;j<2;j++){
    const x=j*28,dy=(time*27)%21;
    const y=heat?26-dy:5+dy;
    g.save();g.globalAlpha=.5+.5*sin(Math.PI*dy/21);
    path([[x,y+6*dir],[x,y-5*dir],[x-4,y-dir],[x,y-5*dir],[x+4,y-dir]],null,orange,2.6);g.restore()
   }
  }
  return [56,(piston+25)/2]
 }

 // Two puckered layers of six-membered rings. Each site has tetrahedral
 // neighbour directions. A molecule donates to two of those directions.
 const sites=[];
 for(let j=0;j<7;j++){
  const a=(j-.5)*tau/6,d=j===0?0:sqrt(3);
  for(let k=0;k<6;k++){
   const x=cos(a)*d+cos(k*tau/6),y=sin(a)*d+sin(k*tau/6);
   if(sites.some(p=>hypot(x-p[0],y-p[1])<.01))continue;
   sites.push([x,y,k%2])
  }
 }
 const all=[];
 for(let layer=0;layer<2;layer++)for(const [x,y,odd] of sites){
  if(layer&&hypot(x,y)>2.1)continue;
  const sign=odd?-1:1,up=sign*(layer?-1:1);
  const lateral=k=>[sign*sqrt(8/9)*cos(tau*k/3),sign*sqrt(8/9)*sin(tau*k/3),-up/3];
  const [a,b]=(odd!==layer)?[lateral(2),[0,0,up]]:[lateral(0),lateral(1)];
  const bisector=unit(add(a,b)),crossbar=unit(add(a,b,-1));
  const half=104.5*Math.PI/360;
  const arms=[1,-1].map(f=>bisector.map((v,i)=>v*cos(half)+f*crossbar[i]*sin(half)));
  const position=[x*sqrt(8/9),y*sqrt(8/9),up/6+layer*4/3-.53];
  const gas=vec().map(v=>v*4);
  all.push({position,arms,liquid:position.slice(),v:vec(),gas,u:vec(),seed:random()*tau})
 }
 // Phase fronts move upward during melting. A representative subset of the
 // local sample remains in view when the vapour expands beyond the lens.
 all.sort((a,b)=>b.position[1]-a.position[1]||a.seed-b.seed);
 all.forEach((p,i)=>{p.id=i;p.rank=(i*13+7)%all.length;p.visibleGas=p.rank%4===0});
 const tracked=all.find(p=>p.rank===0);
 // Initialise a disordered liquid even when the user has reduced motion on.
 for(const p of all)p.liquid=vec().map(c=>c*(1+random()));
 for(let i=0;i<40;i++)advance(.03,{water:1,steam:0,temp:25});
 // Separate initial vapour samples for the fixed comparison frames.
 for(const p of all)if(p.visibleGas){
  const n=p.rank/4,a=n*2.4,rad=1.35+2.3*sqrt(n/9);
  p.gas=[rad*cos(a),rad*sin(a),1.15*cos(2*a)]
 }
 function advance(dt,s){
  // Short-range repulsion, stochastic liquid rearrangement and ballistic
  // gas flights. The velocity scale depends on kelvin temperature.
  const speed=sqrt((273.15+s.temp)/273.15);
  const step=Math.min(.035,dt)*speed;
  time+=step;
  const active=all.filter(p=>p.id<s.water*all.length+1||s.steam>0);
  for(const p of active){
   const j=p.seed;
   p.v=unit(add(p.v,vec(),sqrt(step)*1.9));
   p.liquid=add(p.liquid,p.v,step*.76);
   if(hypot(...p.liquid)>2.11){
    const n=unit(p.liquid);
    p.liquid=n.map(x=>2.11*x);p.v=add(p.v,n,-2*Math.max(0,dot(p.v,n)))
   }
   if(p.visibleGas&&s.steam>0){
    p.gas=add(p.gas,p.u,step*(2.7+.65*sin(j)));
    const R=4.34;
    if(hypot(...p.gas)>R){
     const n=unit(p.gas);
     p.u=add(p.u,n,-2*dot(p.u,n));p.gas=n.map(x=>R*x)
    }
   }
  }
  for(let pass=0;pass<2;pass++)for(let i=0;i<active.length;i++){
   const p=active[i];
   for(let k=i+1;k<active.length;k++){
    const q=active[k];
    for(const group of ['liquid','gas']){
     if(group==='gas'&&(!s.steam||!p.visibleGas||!q.visibleGas))continue;
     const r=add(q[group],p[group],-1),len=hypot(...r);
     const min=group==='gas'?1.05:.96;
     if(len>=min||!len)continue;
     const n=r.map(t=>t/len);
     const key=group==='gas'?'u':'v';
     const hit=dot(add(p[key],q[key],-1),n);
     if(hit>0){p[key]=add(p[key],n,-hit);q[key]=add(q[key],n,hit)}
     p[group]=add(p[group],n,-(min-len)*.5);q[group]=add(q[group],n,(min-len)*.5)
    }
   }
  }
 }
 function ball(x,y,r,type,alpha){
  const light=g.createRadialGradient(x-.38*r,y-.5*r,.02*r,x,y,r);
  const color=type?['#ffffff','#fffef6','#d6e2e8','#819bb3','#668295']:['#ffe8cc','#ff9676','#ec4d39','#ad3029','#782828'];
  [0,.23,.52,.86,1].forEach((v,i)=>light.addColorStop(v,color[i]));
  g.globalAlpha=alpha;oval(x,y,r,r,light,type?'#78929f88':'#7d302b70',.6);
  oval(x-r*.34,y-r*.47,r*.17,r*.12,'#fff9')
 }
 function molecules(s,cx,cy,R){
  g.save();g.translate(cx,cy);
  const field=g.createRadialGradient(-R*.25,-R*.3,0,0,0,R);
  field.addColorStop(0,night?'#2d565e':'#fffef5');
  field.addColorStop(.83,night?'#183b43':'#f0faf7');
  field.addColorStop(1,night?'#10282e':'#c9e1e4');
  oval(0,0,R,R,field,night?'#a4e7e5':'#539297',1.6);
  for(let i=0;i<72;i++){
   const a=tau*i/72,r=R+(i%6?4:7);
   path([[cos(a)*(R+2),sin(a)*(R+2)],[cos(a)*r,sin(a)*r]],null,night?'#bbf7ff60':'#144b5255',i%6?.7:1.4)
  }
  oval(0,0,R-1,R-1);g.clip();
  const cloud=[],balls=[],links=[],n=all.length;
  const scale=(zoom?1.44:1)*R/(3.24-.42*s.water+1.46*s.steam);
  function project(p){
   const [x,y,z]=rotate(p,yaw,pitch),m=scale*18/(18-z);
   return [x*m,y*m,z,m]
  }
  for(const p of all){
   const melt=clamp((1-s.ice)*n-p.id);
   const escape=clamp(s.steam*n-p.rank);
   const gas=p.visibleGas;
   const alpha=gas?1:1-escape;
   if(!alpha)continue;
   const phase=p.seed;
   const base=p.position.map((x,i)=>x+.037*sin(time*(10+i*3)+phase*5+i));
   const liquid=p.liquid.slice(),vapour=p.gas.slice();
   if(s.ice>0)liquid[1]=liquid[1]*s.water+2.14*s.ice;
   if(s.steam>0){
    liquid[1]=liquid[1]*s.water+2.24*s.steam;
    vapour[1]=(vapour[1]+4.34)*(.42+.58*s.steam)-4.34
   }
   const center=mix(mix(base,liquid,melt),vapour,gas?escape:0);
   const turn=(phase+time*(.82+escape*1.72))*melt+.045*sin(time*6+phase);
   const arms=p.arms.map(a=>add(center,rotate(a,turn,turn*.8),.285));
   const oxy=project(center),hyd=arms.map(project);
   cloud.push({p,center,arms,oxy,hyd,alpha,escape});
   const rad=.20+.08*escape;
   balls.push([oxy,rad,0,alpha,p===tracked]);
   for(const arm of hyd)balls.push([arm,rad*.61,1,alpha,false])
  }
  // A dashed line joins a donor H to a nearby acceptor O. Limit bond count
  // and require alignment so random neighbours do not all become bonded.
  if(scene.links)for(const p of cloud){
   if(p.escape>.5)continue;
   for(let j=0;j<2;j++){
    const vecH=unit(add(p.arms[j],p.center,-1));
    let best=null,weight=0;
    for(const q of cloud){
     if(q===p||q.escape>.5)continue;
     const delta=add(q.center,p.center,-1),d=hypot(...delta);
     if(d>1.33||d<.78)continue;
     const cosA=dot(delta,vecH)/d;
     if(cosA<.76)continue;
     const fit=cosA/d;
     if(fit>weight){best=q;weight=fit}
    }
    if(best)links.push([p.hyd[j],best.oxy,Math.min(p.alpha,best.alpha)])
   }
  }
  g.setLineDash([3.5,3]);g.lineCap='round';
  for(const [a,b,alpha] of links){
   g.globalAlpha=.82*alpha;path([a,b],null,night?'#72efe4':'#147e81',clamp(R/80,1.4,2.5))
  }
  g.setLineDash([]);
  for(const p of cloud){
   g.globalAlpha=p.alpha;
   for(const H of p.hyd)path([p.oxy,H],null,'#b4a699',.105*H[3])
  }
  const tag=cloud.find(p=>p.p===tracked);
  if(scene.trace&&tag){
   if(scene.moving){history.push(tag.center);if(history.length>50)history.shift()}
   g.globalAlpha=.85;path(history.map(project),null,'#ed9816',2.8)
  }else history=[];
  balls.sort((a,b)=>a[0][2]-b[0][2]);
  for(const [[x,y,z,m],rad,type,alpha] of balls)ball(x,y,rad*m,type,alpha*clamp(.9+.07*z,.6,1));
  g.globalAlpha=1;
  if(scene.trace&&tag){
   const [x,y,,m]=tag.oxy;
   oval(x,y,.48*m,.48*m,null,'#d18a13',2.5)
  }
  oval(0,0,R-2,R-2,null,'#ffffff86',2);
  g.restore()
 }
 function draw(s,dir,playing,expanded,dt){
  if(!w||!h)return;
  zoom=expanded;night=document.documentElement.classList.contains('dark');
  if(still){
   g.clearRect(0,0,w,h);
   molecules(s,w/2,h/2,Math.min(w,h)*.44);
   return
  }
  if(last===null||Math.abs(s.q-last)>8)history=[];
  last=s.q;
  if(scene.moving)advance(dt,s);
  g.lineJoin='round';g.lineCap='round';
  g.fillStyle=grad(0,0,w,h,...(night?['#16333d','#1f4650','#15363a']:['#deedf4','#e4f4f1','#d5ece8']));
  g.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=23)for(let j=0;j<h;j+=23){
   g.fillStyle=night?'#d6f5ff1b':'#355a7824';g.fillRect(i,j,1.2,1.2)
  }
  const R=zoom?Math.min(w*.445,h*.47):Math.min(w*.273,h*.445);
  const cx=w*(zoom?.5:.661),cy=h*.502;
  if(!zoom){
   const x=w*.207,y=h*.70,scale=Math.min(w/550,h/392);
   g.save();g.translate(x,y);g.scale(scale,scale);
   const [u,v]=apparatus(s,dir,playing);g.restore();
   const source=[x+u*scale,y+v*scale];
   const color=night?'#a7dadb':'#417f89';
   g.setLineDash([4,5]);
   for(let k of [-1,1])path([source,[cx-R*.32,cy+k*R*.942]],null,color,1);
   g.setLineDash([]);oval(...source,5,5,'#fff9',color,1.6)
  }
  molecules(s,cx,cy,R)
 }
 resize();return scene
};
