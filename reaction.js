// Schematic nuclear reactions. The timeline is a pure function of progress,
// so scrubbing backwards restores each particle, including its identity.
function reactionGeometry(){
 const ease=(t,a,b)=>{
   const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
   return u*u*(3-2*u);
 };
 const mix=(a,b,u)=>a+(b-a)*u;
 const blend=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
 const plus=(a,b)=>a.map((v,i)=>v+b[i]);
 const rotate=(p,yaw,pitch)=>{
   const [x,y,z]=p,c=Math.cos(yaw),s=Math.sin(yaw),h=Math.cos(pitch),k=Math.sin(pitch);
   const depth=z*c-x*s;
   return [x*c+z*s,y*h-depth*k,y*k+depth*h];
 };
 function fusion(t){
   const u=ease(t,0,.46),v=ease(t,.53,1),w=ease(t,.38,.63);
   const ions=[],r=.56;
   // Four bound nucleons form a tetrahedron. The other neutron separates.
   const tetra=[[-.39,-.55,0],[-.39,.55,0],[.39,0,.55],[.39,0,-.55]];
   const initial=[[-3.37,-.48,-.30],[-3.02,.48,.13],[2.83,-.56,.28],[2.70,.44,-.22],[3.68,.18,.18]];
   const alpha=[-.98*v,.25*v,-.20*v];
   for(let i=0;i<5;i++){
     const target=i===4?[1.31,-.23,.04]:rotate(tetra[i],.35,.42);
     const start=blend(initial[i],target,u);
     const finish=i===4?blend(target,[4.05,-1,.80],v):plus(alpha,rotate(tetra[i],.35*(1-v),.42+v*(Math.PI/4-.42)));
     ions.push([...blend(start,finish,w),i===0||i===2?1:0]);
   }
   const groups=t<.30?[[[-3.2*(1-u)-.39*u,0,0],'²H',1.04],[[3.05*(1-u)+.72*u,0,0],'³H',1.14]]:
    t>.75?[[alpha,'⁴He',1.21],[ions[4].slice(0,3),'n',r]]:[];
   return {ions,r,groups};
 }
 // Select a rounded volume from a close-packed lattice. These are illustrative
 // fragments, not a specification of a particular isotope or reaction channel.
 function pack(n){
   const all=cluster(n);
   const centre=[0,1,2].map(j=>all.reduce((s,p)=>s+p[j],0)/n);
   return all.map(p=>centre.map((c,j)=>(p[j]-c)*.342));
 }
 const byPlane=(a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2];
 const start=pack(200).sort(byPlane);
 const free=[-1,1].map(sign=>{
   const score=p=>Math.abs(p[0])+Math.abs(p[1]-.6*sign)+Math.abs(p[2]+.35*sign);
   const p=start.reduce((a,b)=>score(a)<score(b)?a:b);
   start.splice(start.indexOf(p),1);return p;
 });
 const pieces=[pack(104).sort(byPlane),pack(94).sort(byPlane)];
 function fission(t){
   const stretch=ease(t,0,.36),split=ease(t,.25,.64),out=ease(t,.52,1);
   const ions=[],r=.24;
   let index=0;
   const centres=[];
   pieces.forEach((piece,k)=>{
     const s=k?1:-1;
     const centre=[s*(1.31+1.77*out),s*.36*out,s*.55*out];
     centres.push(centre);
     for(const p of piece){
       const [x,y,z]=start[index];
       const elongated=[x*(1+.55*stretch),y*(1-.20*stretch),z*(1-.20*stretch)];
       const dest=plus(centre,rotate(p,s*.49*out,s*.42*out));
       const pos=blend(elongated,dest,split);
       ions.push([...pos,(index*73%198)<80?1:0]);
       index++;
     }
   });
   for(let k=0;k<2;k++){
     const s=k?1:-1;
     ions.push([...blend(free[k],[s*.95,s*1.96,-s*1.24],ease(t,.42,.98)),0]);
   }
   const groups=t<.22?[[[0,0,0],'Parent',1.65]]:t>.73?[[centres[0],'A = 104',1.38],[centres[1],'A = 94',1.38]]:[];
   return {ions,r,groups};
 }
 return {sample:(mode,t)=>mode?fission(t):fusion(t),rotate};
}

// Unit sphere mesh. Positions are in view space, positive y down, z towards us.
function reactionRenderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false});
 if(!gl){
   // Keep depth ordering and perspective available on machines without WebGL.
   const ctx=canvas.getContext('2d');
   return {
     draw(data,r,scale){
       ctx.clearRect(0,0,canvas.width,canvas.height);
       for(const [x,y,z,kind,shade] of [...data].sort((a,b)=>a[2]-b[2])){
         const factor=scale*18/(18-z),d=factor*r;
         ctx.drawImage(sprites[kind],canvas.width/2+x*factor-d,canvas.height/2+y*factor-d,d*2,d*2);
         ctx.fillStyle='rgba(5,18,19,'+(1-shade)+')';ctx.beginPath();
         ctx.arc(canvas.width/2+x*factor,canvas.height/2+y*factor,d,0,Math.PI*2);ctx.fill();
       }
     },close(){}
   };
 }
 const program=gl.createProgram();
 function shader(type,src){
   const sh=gl.createShader(type);
   gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 normal;
 layout(location=1) in vec4 atom;
 layout(location=2) in float light;
 uniform float radius;
 uniform vec2 fit;
 out vec3 n;
 out float proton;
 out float ambient;
 void main(){
   vec3 p=atom.xyz+radius*normal;
   float d=18.0-p.z;
   gl_Position=vec4(p.xy*fit*18.0,-p.z,d);
   n=normal;
   proton=atom.w;
   ambient=light;
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 n;
 in float proton;
 in float ambient;
 out vec4 pixel;
 void main(){
   vec3 N=normalize(n);
   vec3 light=normalize(vec3(-.55,-.78,.55));
   float lit=clamp(.53+.5*dot(light,N),0.,1.);
   vec3 base=mix(vec3(.055,.51,.53),vec3(.96,.35,.105),proton);
   vec3 shade=mix(vec3(.012,.11,.13),vec3(.29,.057,.025),proton);
   float spec=pow(max(0.,dot(N,normalize(light+vec3(0.,0.,1.)))),14.);
   float rim=pow(1.-max(0.,N.z),3.);
   vec3 rgb=mix(shade,base,lit*lit);
   rgb=mix(rgb,vec3(1.,.965,.82),.65*spec+.14*rim);
   float hatch=sin(dot(gl_FragCoord.xy,vec2(1.5,.56)))*cos(dot(gl_FragCoord.xy,vec2(-.56,1.5)));
   pixel=vec4(rgb*ambient+.06*hatch,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const vertices=[],indices=[],lat=24,lon=36;
 for(let i=0;i<=lat;i++){
   const a=Math.PI*i/lat;
   for(let j=0;j<=lon;j++){
     const b=Math.PI*2*j/lon;
     vertices.push(Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b));
     const m=i*(lon+1)+j;
     if(i<lat&&j<lon)indices.push(m,m+1,m+lon+1,m+1,m+lon+2,m+lon+1);
   }
 }
 const buffers=[];
 function buffer(target){
   const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b);return b;
 }
 buffer(gl.ARRAY_BUFFER);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 buffer(gl.ELEMENT_ARRAY_BUFFER);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 buffer(gl.ARRAY_BUFFER);
 for(const i of [1,2]){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===1?4:1,gl.FLOAT,false,20,i===1?0:16);
   gl.vertexAttribDivisor(i,1);
 }
 const fit=gl.getUniformLocation(program,'fit'),radius=gl.getUniformLocation(program,'radius');
 return {
   draw(data,r,scale){
     gl.viewport(0,0,canvas.width,canvas.height);
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.uniform2f(fit,2*scale/canvas.width,-2*scale/canvas.height);
     gl.uniform1f(radius,r);
     gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data.flat()),gl.DYNAMIC_DRAW);
     gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,data.length);
   },
   close(){buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program)}
 };
}

function mountReaction(){
 const script=[
  [
   ['Two light nuclei','两个轻核','Deuterium has one proton and one neutron. Tritium has one proton and two neutrons. Count the five nucleons.','氘核有一个质子和一个中子，氚核有一个质子和两个中子。数一数，一共五个核子。'],
   ['Approach','相互靠近','The positive charges repel. In this fusion event the nuclei get close enough for the attractive nuclear interaction to matter.','两个带正电的核相互排斥。在这次聚变中，它们靠得足够近，核力的吸引作用变得显著。'],
   ['Rearrangement','核子重组','The five nucleons briefly form an excited system. Four of them bind tightly into a helium nucleus.','五个核子短暂形成激发态体系，其中四个核子紧密结合为氦核。'],
   ['Products separate','产物分离','The helium nucleus and a free neutron move apart. The increase in total binding energy releases about 17.6 MeV as kinetic energy.','氦核和一个自由中子分开。总结合能增大，约 17.6 MeV 的能量转化为产物的动能。']
  ],[
   ['Heavy nucleus','重核','We start with an excited heavy nucleus. The colours track protons and neutrons throughout the event.','从一个处于激发态的重核开始。两种颜色分别代表质子和中子。'],
   ['Elongation','核形变','The nucleus stretches. Two lobes begin to form, connected by a narrowing neck.','原子核逐渐拉长，两端开始鼓起，中间连接的部分变窄。'],
   ['Separation','分裂','The neck breaks. Two positively charged fragments form and repel each other.','中间的连接断开，形成两个带正电的碎片，它们相互排斥。'],
   ['Fragments move apart','碎片飞离','Two fragments and two free neutrons appear in this example. Nucleon number is conserved, 104 + 94 + 2 = 200.','这个示例中产生了两个碎片和两个自由中子。核子数守恒，104 + 94 + 2 = 200。']
  ]
 ];
 const stops=[0,.30,.57,1], scene=$('reaction');
 scene.innerHTML=`
 <div class="rx-main">
  <div class="rx-top"><div id="rxModes" class="controls"></div>
   <div class="rx-key"><span><i class="dot"></i>Proton ${z('质子')}</span><span><i class="dot blue"></i>Neutron ${z('中子')}</span></div>
  </div>
  <div id="rxView">
   <svg class="rx-grid" width="100%" height="100%" aria-hidden="true"><path id="rxAxis" stroke="currentColor" stroke-dasharray="5 6"/><circle cx="50%" cy="50%" r="26%" fill="none" stroke="currentColor" stroke-dasharray="1 5"/></svg>
   <canvas id="rxCanvas" tabindex="0" aria-label="3D nuclear reaction. Scroll to scrub. Drag to rotate. Left and right arrows step through time." aria-describedby="rxHint"></canvas>
   <div class="rx-labels" aria-hidden="true"><span></span><span></span></div>
   <div class="rx-camera">
    <button aria-label="Rotate left" title="Rotate left · 向左旋转" id="rxLeft">↶</button>
    <button aria-label="Reset view" title="Reset view · 复位视角" id="rxFront"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg></button>
    <button aria-label="Rotate right" title="Rotate right · 向右旋转" id="rxRight">↷</button>
   </div>
  </div>
  <div class="rx-timeline">
   <button id="rxPlay" class="pill primary"></button>
   <input id="rxTime" type="range" min="0" max="1000" step="1" value="0" aria-label="Reaction progress">
   <output id="rxPercent" for="rxTime">0%</output>
  </div>
  <div class="note" id="rxHint">${bi('Scroll over the model to move forward or back. Drag to rotate.','在模型上向下滚动推进，向上滚动回放。拖动旋转视角，也可滑动进度条。')}</div>
 </div>
 <div class="rx-notes">
  <div class="eyebrow">3D　/　<output id="rxNumber"></output></div>
  <div id="rxInfo" aria-live="polite" aria-atomic="true"></div>
  <div class="rx-stages"></div>
  <div id="rxDisclaimer" class="note"></div>
 </div>`;
 const canvas=$('rxCanvas'),timeline=$('rxTime'),view=$('rxView');
 const model=reactionGeometry(),renderer=reactionRenderer(canvas);
 let mode=0,time=0,goal=0,stage=-1,playing=false,raf=0,last=0,drag=null,pan=0,tilt=0,closed=false;
 const labels=[...scene.querySelectorAll('.rx-labels span')];
 function draw(){
   if(closed||!canvas.width||!canvas.height)return;
   const {ions,r,groups}=model.sample(mode,time);
   const points=ions.map(p=>[...model.rotate(p,pan,tilt),p[3]]);
   const w=canvas.width,h=canvas.height;
   let extent=mode===1?2.77:2.06;
   // Fit rotations without changing the scale as the reaction progresses.
   const vertical=Math.abs(Math.sin(pan)*Math.sin(tilt));
   extent+=vertical*3.45;
   const scale=Math.min(w/10.9,h/(2*extent));
   const data=points.map(([x,y,z,k])=>[x,y,z,k,Math.min(1,.97+.09*z)]);
   renderer.draw(data,r,scale);
   labels.forEach((label,i)=>{
     const g=groups[i];
     label.hidden=!g;
     if(!g)return;
     const [x,y,z]=model.rotate(g[0],pan,tilt);
     const px=50+100*x*scale/w*18/(18-z);
     const py=50+100*(y-g[2]-.14)*scale/h*18/(18-z);
     label.style.left=Math.min(90,Math.max(10,px))+'%';
     label.style.top=Math.max(12,py)+'%';
     label.textContent=g[1]==='Parent'?'A = 200':g[1];
   });
   if(groups.length===2){
     const overlap=Math.abs(parseFloat(labels[0].style.left)-parseFloat(labels[1].style.left))<13&&Math.abs(parseFloat(labels[0].style.top)-parseFloat(labels[1].style.top))<13;
     if(overlap)labels.forEach(el=>el.hidden=true);
   }
 }
 function resize(){
   const dpr=Math.min(2,devicePixelRatio);
   canvas.width=Math.round(view.clientWidth*dpr);
   canvas.height=Math.round(view.clientHeight*dpr);
   $('rxAxis').setAttribute('d','M0 '+view.clientHeight/2+'h'+view.clientWidth);
   draw();
 }
 function display(){
   timeline.value=Math.round(time*1000);
   $('rxPercent').textContent=Math.round(time*100)+'%';
   const now=time<.16?0:time<.43?1:time<.70?2:3;
   if(now!==stage){
     stage=now;
     const [title,cn,info,translation]=script[mode][stage];
     $('rxInfo').innerHTML=`<h3>${title} ${z(cn)}</h3><p>${bi(info,translation)}</p>`;
     $('rxNumber').textContent='0'+(stage+1)+' — 04';
     scene.querySelectorAll('.rx-stages button').forEach((b,i)=>b.setAttribute('aria-current',i===stage?'step':'false'));
   }
   draw();
 }
 function setPlay(on){
   playing=on;
   const state=playing?'pause':time>=1?'replay':'play';
   if($('rxPlay').dataset.state===state)return;
   $('rxPlay').dataset.state=state;
   $('rxPlay').innerHTML=playing?'Ⅱ '+z('暂停'):(time>=1?'↺ '+z('重播'):'▶ '+z('播放'));
   $('rxPlay').setAttribute('aria-label',playing?'Pause':time>=1?'Replay':'Play');
 }
 function frame(ms){
   raf=0;if(closed)return;
   const dt=Math.min(60,ms-last||16);last=ms;
   if(playing){
     time=goal=Math.min(1,time+dt/10000);
     if(time>=1)setPlay(false);
   }else{
     time+=(goal-time)*(1-Math.exp(-dt/64));
     if(Math.abs(time-goal)<.00045)time=goal;
   }
   display();
   if(playing||time!==goal)raf=requestAnimationFrame(frame);
   else setPlay(false);
 }
 function schedule(){
   if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}
 }
 function seek(t,smooth=false){
   setPlay(false);
   goal=Math.max(0,Math.min(1,t));
   if(smooth&&!quietMotion.matches)schedule();
   else{time=goal;display();setPlay(false)}
 }
 function toggle(){
   if(playing){seek(time);return}
   if(time>=1)seek(0);
   setPlay(true);schedule();
 }
 function select(i){
   mode=i;stage=-1;
   scene.querySelector('.rx-stages').innerHTML=script[mode].map(([en,cn],j)=>`<button><span>0${j+1}</span> ${en} ${z(cn)}</button>`).join('');
   scene.querySelectorAll('.rx-stages button').forEach((b,j)=>b.onclick=()=>seek(stops[j],true));
   $('rxDisclaimer').innerHTML=mode?bi('Schematic split. Fragment sizes and paths are illustrative.','示意模型，碎片大小和轨迹用于说明分裂过程。'):bi('Schematic motion. The timeline shows progress, not physical time.','进度只表示反应过程，时间和距离均为示意。');
   resetView();seek(0);
 }
 const modes=['Fusion '+z('聚变'),'Fission '+z('裂变')];
 $('rxModes').innerHTML=modes.map((s,i)=>`<button class="chip" data-mode="${i}">${s}</button>`).join('');
 [...$('rxModes').children].forEach((b,i)=>b.onclick=()=>$('process').children[i].click());
 function activate(i){
   [...$('rxModes').children].forEach((b,j)=>{
     b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',i===j);
   });
   select(i);
 }
 timeline.oninput=()=>seek(Number(timeline.value)/1000);
 $('rxPlay').onclick=toggle;
 // Normalize wheel detents and trackpad deltas. Never capture browser zoom.
 let boundary=0;
 view.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
   const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?320:1);
   const atEnd=delta>0?goal>=1:goal<=0;
   if(atEnd&&performance.now()>boundary)return;
   e.preventDefault();
   if(atEnd)return;
   seek(goal+Math.max(-.12,Math.min(.12,delta/1250)),true);
   boundary=performance.now()+300;
 },{passive:false});
 function resetView(){pan=0;tilt=0;draw()}
 function spin(dx,dy){pan+=dx;tilt=Math.max(-1.42,Math.min(1.42,tilt+dy));draw()}
 $('rxLeft').onclick=()=>spin(-.32,0);
 $('rxRight').onclick=()=>spin(.32,0);
 $('rxFront').onclick=resetView;canvas.ondblclick=resetView;
 canvas.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(goal+(e.key==='ArrowLeft'?-.05:.05),true);
   else if(e.key==='Home'||e.key==='End')seek(e.key==='Home'?0:1);
   else if(e.key==='ArrowUp'||e.key==='ArrowDown')spin(0,e.key==='ArrowUp'?-.19:.19);
   else if(e.key===' ')toggle();
   else return;
   e.preventDefault();
 };
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];
 };
 canvas.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   spin((e.clientX-drag[0])*.012,(drag[1]-e.clientY)*.012);
   drag=[e.clientX,e.clientY];
 };
 canvas.onlostpointercapture=()=>drag=null;
 // When the viewer leaves the screen stop advancing the lesson.
 const visible=new IntersectionObserver(entries=>{if(!closed&&!entries[0].isIntersecting&&playing)seek(time)});
 visible.observe(view);
 const ro=new ResizeObserver(resize);ro.observe(view);
 resize();
 return {activate,close(){closed=true;cancelAnimationFrame(raf);ro.disconnect();visible.disconnect();renderer.close()}};
}
