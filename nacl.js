// The viewer's existing animation loop drives this demonstration. Progress is
// reversible: no ion is created, exchanged or removed when a plane slips.
const saltLab=(()=>{
 const dialog=$('model'),caption=dialog.querySelector('.caption'),controls=caption.querySelector('.controls');
 const seek=$('saltTime'),start=$('saltPlay'),camera=$('saltCamera'),steps=[...$('saltSteps').children];
 const notes=[
  ['Small Na⁺ and larger Cl⁻ ions alternate. Opposite charges attract, holding the lattice together.',
   '较小的钠离子与较大的氯离子交替排列，异号离子间的静电引力使晶格保持稳定。'],
  ['A sideways force shifts the layers. Ions slide past neighbours of opposite charge.',
   '受到横向的力，晶层相对滑动。原本相邻的异号离子逐渐错开。'],
  ['Na⁺ now faces Na⁺, and Cl⁻ faces Cl⁻. Like charges repel each other strongly.',
   '错位后，钠离子对着钠离子，氯离子对着氯离子。同号离子强烈相斥。'],
  ['Repulsion forces the layers apart. Ionic bonds break along the split and the crystal cracks.',
   '排斥力使晶层分离，裂面两侧的离子键断裂。晶体容易裂开，难以弯曲。']
 ];
 const home=[.29,-.38],clamp=v=>Math.max(0,Math.min(1,v));
 let progress=0,stage=-1,playing=false,manual=null;
 const ease=(lo,hi)=>{const v=clamp((progress-lo)/(hi-lo));return v*v*(3-2*v)};
 function view(){
  if(manual)return manual;
  const mix=reduce.matches?(progress>0?1:0):ease(0,145);
  return [home[0]*(1-mix),home[1]*(1-mix),mix]
 }
 function updateCamera(){
  const front=view()[2]===1;
  camera.innerHTML=front?'View in 3D '+cn('立体视图'):'Front layer '+cn('正面单层')
 }
 function playback(value){
  playing=value;
  const [icon,en,zh]=playing?['M8 5v14M16 5v14','Pause','暂停']:
   progress===1000?['M4 4v6h6M4 10a8.5 8.5 0 1 1 .7 6','Replay','重播']:
   progress>0?['M6 4l13 8-13 8z','Continue','继续']:['M6 4l13 8-13 8z','Play demo','演示脆裂'];
  start.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg>'+en+' '+cn(zh);
  if(value)checkView()
 }
 function move(t){
  const wasFront=view()[2]===1;
  progress=Math.min(1000,t);
  seek.value=Math.round(progress);
  const next=progress<155?0:progress<450?1:progress<720?2:3;
  if(next!==stage){
   stage=next;
   steps.forEach((btn,i)=>{if(i===stage)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current')});
   $('saltNote').innerHTML=notes[stage][0]+' '+cn(notes[stage][1])
  }
  seek.setAttribute('aria-valuetext',steps[stage].firstChild.textContent+Math.round(progress/10)+'%');
  if(wasFront!==(view()[2]===1))updateCamera();
  if(progress===1000&&playing)playback(false)
 }
 function set(t){
  manual=null;move(t);playback(false);updateCamera();draw()
 }
 function pause(){if(playing)playback(false)}
 function rotate(dx,dy){
  pause();
  const [x,y]=view();
  manual=[x+dy,y+dx,0];updateCamera()
 }
 function activate(enabled){
  const focus=document.activeElement;
  dialog.classList.toggle('salt',enabled);
  if(enabled){
   dialog.querySelector('.row').insertBefore(controls,dialog.querySelector('[data-dismiss]'));
   art.setAttribute('aria-describedby','saltNote');
   stage=-1;manual=null;move(0);playback(false);updateCamera()
  }else{
   playing=false;
   if(controls.parentNode!==caption)caption.insertBefore(controls,caption.querySelector('.salt-panel'));
   art.removeAttribute('aria-describedby')
  }
  if(controls.contains(focus))focus.focus({preventScroll:true});
  dialog.scrollTop=0
 }
 dialog.addEventListener('close',()=>{playing=false;drag=null});
 dialog.addEventListener('scroll',checkView,{passive:true});
 steps.forEach((btn,i)=>btn.onclick=()=>set([0,338,570,1000][i]));
 $('saltReset').onclick=()=>set(0);
 seek.oninput=()=>set(+seek.value);
 camera.onclick=()=>{
  pause();
  manual=view()[2]===1?[...home,0]:[0,0,1];
  updateCamera();draw()
 };
 start.onclick=()=>{
  if(playing){pause();return}
  if(progress===1000)set(0);
  if(manual&&manual[2]!==1)manual=null;
  updateCamera();playback(true)
 };

 // A 5 × 4 × 3 section of rock salt. Consecutive sites along each axis
 // have opposite charge. The front slice contains both sides of the slip.
 const sites=[],links=[];
 for(let k=0;k<3;k++)for(let j=0;j<4;j++)for(let i=0;i<5;i++){
  const n=sites.length;
  sites.push({i,j,k,chloride:(i+j+k)%2===1,side:j<2?1:-1});
  if(i)links.push([n-1,n,false]);
  if(j)links.push([n-5,n,j===2]);
  if(k)links.push([n-20,n,false])
 }
 function paint(g,w,h,night){
  const [rx,ry,front]=view(),turn=rotation(rx,ry,0);
  const slip=ease(205,450),gap=.72*ease(720,950);
  const force=ease(145,195)*(1-ease(410,450));
  const repel=ease(450,510)*(1-ease(865,965));
  const compact=h<280,margin=compact?31:38;
  const scale=Math.min((w-20)/6.15,(h-2*margin)/5.2);
  const points=sites.map(({i,j,k,side,chloride},n)=>{
   // Each half translates by half a spacing so the total offset is
   // exactly one neighbour. The separation begins only after alignment.
   const [x,y,z]=turn([i-2+side*.5*slip,1.5-j+side*gap,k-1]);
   const f=1/(1-z*(1-front)/19);
   return {x:x*f,y:-y*f,z,r:(chloride?.355:.222)*f,n,chloride,alpha:k===2?1:1-front}
  });
  const visible=points.filter(p=>p.alpha>0);
  const extent=axis=>Math.max(...visible.map(p=>Math.abs(p[axis])+p.r));
  const unit=Math.min(scale,(w/2-9)/extent('x'),(h/2-margin)/extent('y'));
  for(const p of points){p.x*=unit;p.y*=unit;p.r*=unit}
  g.save();
  g.lineCap='round';g.lineJoin='round';
  const coral=night?'#ffac81':'#c04420';
  function line(x,y,X,Y,color,width){
   g.strokeStyle=color;g.lineWidth=width;
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  }
  function circle(x,y,r){
   g.beginPath();g.arc(x,y,r,0,T)
  }
  function arrow(x,y,X,Y){
   const a=Math.atan2(Y-y,X-x),l=Math.max(5,Math.min(9,unit*.17));
   const stroke=Math.max(2,l/3);
   line(x,y,X,Y,coral,stroke);
   for(const d of [-.56,.56])line(X,Y,X-l*cos(a+d),Y-l*sin(a+d),coral,stroke)
  }
  // Depth-sort the bonds with the spheres. A bond only spans adjacent
  // lattice sites and fades at the slip plane as attraction is lost.
  const queue=visible.slice();
  for(const [i,j,crosses] of links){
   const a=points[i],b=points[j],alpha=Math.min(a.alpha,b.alpha)*(crosses?1-ease(205,375):1);
   if(alpha>0)queue.push({a,b,z:(a.z+b.z)/2,alpha})
  }
  for(const p of queue.sort((a,b)=>a.z-b.z)){
   const {x,y,z,r,chloride}=p;
   g.globalAlpha=p.alpha;
   if(p.a){
    const {a,b}=p;
    g.globalAlpha*=clamp(.65+z*.12);
    const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);
    if(d<=a.r+b.r)continue;
    const width=Math.max(1.4,unit*.056);
    g.lineCap='butt';
    line(a.x+dx*a.r/d,a.y+dy*a.r/d,b.x-dx*b.r/d,b.y-dy*b.r/d,night?'#9e9fb8':'#9287ac',width);
    g.lineCap='round';
    continue
   }
   const fill=g.createRadialGradient(x-.34*r,y-.42*r,.03*r,x,y,r);
   const palette=chloride?['#fff8ff','#d5baff','#a378d9','#7745ad','#543284']:
                           ['#eafffa','#82f2dd','#32c2ad','#098a83','#076466'];
   [0,.21,.53,.82,1].forEach((pos,i)=>fill.addColorStop(pos,palette[i]));
   circle(x,y,r);g.fillStyle=fill;g.fill();
   const haze=clamp((1.6-z)*.095)*(1-front);
   if(haze){g.globalAlpha*=haze;g.fillStyle=night?'#0b212b':'#fcfaff';g.fill()}
  }
  g.globalAlpha=1;
  if(front===1){
   if(force){
    g.globalAlpha=force;
    for(const s of [-1,1]){
     const y=-s*(h/2-margin/2-3);
     arrow(s*.44*unit,y,s*2.28*unit,y)
    }
   }
   if(repel){
    g.globalAlpha=repel;
    // Outline only the four facing pairs. Arrows point away from
    // the slip plane, never along the original shear direction.
    for(let i=0;i<4;i++){
     for(const n of [45+i,51+i]){
      const {x,y,r}=points[n];
      circle(x,y,r+unit*.055);g.strokeStyle=coral;g.lineWidth=Math.max(1.2,unit*.024);g.stroke()
     }
    }
    // Offset each arrow into the space between the unequal radii.
    for(const x of [-.934,-.066,1.066])for(const s of [-1,1])arrow(x*unit,s*.08*unit,x*unit,s*(.82+gap)*unit)
   }
   if(gap>.05){
    g.globalAlpha=clamp(gap*2)*.7;g.setLineDash([4,6]);
    line(-2.64*unit,0,2.64*unit,0,coral,1.5);g.setLineDash([])
   }
  }
  g.globalAlpha=1;
  // Keep the same front corner ions throughout the demonstration.
  // When the user turns them out of sight, label an exposed ion of
  // the same species instead of drawing a pointer through the crystal.
  function callout(chloride){
   const s=chloride?1:-1;
   let ion=points[chloride?59:40];
   if(manual&&front!==1){
    let best=-Infinity;
    for(const p of visible){
     if(p.chloride!==chloride)continue;
     const hidden=visible.some(q=>q.z>p.z&&hypot(q.x-p.x,q.y-p.y)<q.r+p.r*.55);
     const score=s*(p.x*.82+p.y)+p.z*unit*.85-(hidden?10*unit:0);
     if(score>best){ion=p;best=score}
    }
   }
   const color=chloride?(night?'#e2c7ff':'#68379b'):(night?'#8df6e4':'#006961');
   const paper=night?'#142e37':'#fffefa';
   const sign=chloride?'Cl⁻':'Na⁺';
   const text=root.classList.contains('en')?(chloride?'Chloride ion':'Sodium ion'):(chloride?'氯离子':'钠离子');
   const small=w<360||compact,fs=small?16:19,sub=small?12:14;
   g.font='bold '+fs+'px Arial';
   const first=g.measureText(sign).width;
   g.font='500 '+sub+'px "Segoe UI",sans-serif';
   const bw=first+g.measureText(text).width+25,bh=compact?23:30;
   const inset=compact?3:5;
   const left=s<0?10:w-bw-10,top=s<0?inset:h-bh-inset;
   const a=left+bw/2-w/2,b=top+bh/2-h/2;
   const dx=a-ion.x,dy=b-ion.y,r=ion.r+Math.max(2,unit*.053);
   const d=hypot(dx,dy)||1;
   const X=ion.x+r*dx/d,Y=ion.y+r*dy/d;
   line(a,b,X,Y,paper,4);line(a,b,X,Y,color,1.65);
   circle(ion.x,ion.y,r);g.lineWidth=3.8;g.strokeStyle=paper;g.stroke();
   g.lineWidth=1.5;g.strokeStyle=color;g.stroke();
   g.fillStyle=paper;g.beginPath();g.roundRect(a-bw/2,b-bh/2,bw,bh,bh/2);g.fill();
   g.lineWidth=1.25;g.stroke();
   g.textBaseline='middle';g.fillStyle=color;
   g.fillText(text,a-bw/2+first+15,b+1);
   g.font='bold '+fs+'px Arial';g.fillText(sign,a-bw/2+10,b+1)
  }
  callout(false);callout(true);g.restore()
 }
 return {activate,paint,rotate,pause,get playing(){return playing},advance:dt=>move(progress+dt/10)}
})();
