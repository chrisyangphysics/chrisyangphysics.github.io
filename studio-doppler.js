// Stationary receivers, moving point source. Distances on the sound field
// and the rulers share the same scale. The vehicle and microphones are icons.
function drawDoppler(c,w,h,s,t,zh){
 'use strict';
 const {min,max,cos,sin,PI,hypot,floor}=Math, tau=2*PI;
 const {f,u,v}=s, metre=w/10, k=min(w/870,h/410), px=max(.65,k);
 if(!(v>u && u>=0 && f>0 && k>0))return;
 const left=.108*w, right=.892*w, y=.438*h, ground=y+86*k;
 const warm='#ffcb87', cool='#7cf0e1', ice='#e7f5ff';
 const behind=(v+u)/f, ahead=(v-u)/f;
 const frac=x=>x-floor(x);
 // Repeat a steady-state pass while both receivers are on opposite sides.
 // Every crest has travelled at v since emission from an earlier position.
 const travel=frac(.45+u*t/3.6);
 const source=(3.38+3.6*travel)*metre, phase=frac(f*t);
 const ramp=(g,stops)=>{
  for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);
  return g;
 };
 const band=(x1,y1,x2,y2,colors)=>ramp(c.createLinearGradient(x1,y1,x2,y2),colors);
 function stroke(points,color,weight=1){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.strokeStyle=color;c.lineWidth=weight;c.stroke();
 }
 function fill(color){c.fillStyle=color;c.fill()}
 function poly(points,color){
  c.beginPath();
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();fill(color);
 }
 function box(x,b,width,height,color,r=0){
  if(!r){c.fillStyle=color;c.fillRect(x,b,width,height);return}
  c.beginPath();c.roundRect(x,b,width,height,r);fill(color);
 }
 function dot(x,b,r,color){c.beginPath();c.arc(x,b,r,0,tau);fill(color)}
 function glow(x,b,r,color){
  const gradient=ramp(c.createRadialGradient(x,b,0,x,b,r),[color+'98',color+'30',color+'00']);
  box(x-r,b-r,r*2,r*2,gradient);
 }
 function text(value,x,b,size,color,bold=600){
  const fonts=bold===400?'"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif':'"Helvetica Neue",Arial,sans-serif';
  c.fillStyle=color;c.font=bold+' '+size+'px '+fonts;
  c.fillText(value,x,b);
 }
 function city(){
  const horizon=ground-16*k;
  box(0,y*.5,w,horizon-y*.5,band(0,y*.5,0,horizon,['#18557b00','#22597750','#4c8ca87c']));
  // Two layers of skyline with low-contrast windows.
  for(let j=0;j<2;j++){
   for(let i=0;i<24;i++){
    const x=(i-j*.5)*w/22, d=19+23*(1-j)+19*(sin(i*36+j*4)+1);
    const roof=horizon-d*k;
    box(x,roof,w/22+.5,d*k,j?'#0c2436':'#173f50');
    if(!j&&i%3===0){
     box(x+4*k,roof-7*k,18*k,8*k,'#173f50');
     stroke([x+12*k,roof,x+12*k,roof-19*k],'#295065',px);
     dot(x+12*k,roof-19*k,1.2*px,'#ffc78b8e');
    }
    if(w>420)for(let a=0;a<3;a++)for(let b=1;b<d/9;b++){
     const light=sin(i*22+12*a+35*b+j);
     if(light>.27)box(x+(6+11*a)*k,roof+9*b*k,5*k,2.6*k,light>.94?'#f2c48944':'#68c0d338');
    }
   }
  }
  const edge=ground+44*k;
  box(0,horizon,w,edge-horizon,band(0,horizon,0,edge,['#0c1e2e','#203e50','#142f43','#102838']));
  stroke([0,horizon,w,horizon],'#52758d',1.2*px);
  stroke([0,ground-10*k,w,ground-10*k],'#88b4c657',2.2*px);
  stroke([0,edge,w,edge],'#54788972',1.6*px);
  for(let i=-6;i<=6;i++){
   const x=i*.092*w+w*.5;
   poly([x-14*k,ground+21*k,x+14*k,ground+21*k,x+15*k,ground+24*k,x-15*k,ground+24*k],'#aac2c67a');
  }
 }
 function wavefronts(){
  const radius=metre*v/f, shift=metre*u/f;
  // Each circle intersects the road axis at x_s ± (n+phase) λ_side.
  const reach=hypot(max(source,w-source),max(y,h-y));
  const color=band(source-.17*w,0,source+.17*w,0,[warm,'#d4eafa',cool]);
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  c.beginPath();
  for(let age=phase;age*(radius-shift)<reach;age++){
   const x=source-age*shift,r=age*radius;
   c.moveTo(x+r,y);c.arc(x,y,r,0,tau);
  }
  c.strokeStyle=color;
  c.globalAlpha=.085;c.lineWidth=8*px;c.stroke();
  c.globalAlpha=.19;c.lineWidth=3.4*px;c.stroke();
  c.globalAlpha=.77;c.lineWidth=1.22*px;c.stroke();
  c.restore();
  // Feather the wavefronts into the instrument at the labels and below the road.
  box(0,0,w,y*.62,band(0,0,0,y*.62,['#0b2332','#0b2332f9','#0b23329d','#0b233200']));
  box(0,ground+2*k,w,h-ground,band(0,ground,0,h,['#0b233200','#0b233230','#0b2332ea','#0b2332','#0b2332']));
 }
 function receiver(x,lambda,tint){
  // A pulse arrives whenever a crest crosses the microphone.
  const phi=phase-Math.abs(x-source)/(lambda*metre);
  const pulse=((1+cos(phi*tau))*.5)**5;
  c.save();c.translate(x,y);c.scale(k,k);
  const steel=band(-4,0,4,0,['#577789','#d6e8e9','#7b99ab','#263a4e']);
  stroke([-18,85,0,50,18,85],'#061723',6);
  stroke([-18,85,0,50,18,85],'#92b2bd',3);
  box(-4,15,8,70,steel);
  box(-6,43,12,11,'#09202e',3);
  box(-5,45,10,3,tint);
  stroke([-23,85,23,85],'#000e18',5);
  glow(0,0,37+9*pulse,tint);
  dot(0,0,21,'#132738');
  dot(0,0,20,tint);
  dot(0,0,18,'#0d2533');
  const cap=band(-6,0,6,0,['#749fbb','#ffffff','#bad5e6']);
  box(-5.8,-12,11.6,17,cap,6);
  for(let i=-7;i<2;i+=3)stroke([-4,i,4,i],'#2d4658',1.5);
  c.beginPath();c.arc(0,0,9.5,0,PI);c.strokeStyle=tint;c.lineWidth=2.6;c.stroke();
  stroke([0,10,0,13],tint,2.6);
  c.globalAlpha=.15+.8*pulse;
  c.beginPath();c.arc(0,0,24,0,tau);c.lineWidth=2;c.stroke();
  c.restore();
 }
 function ambulance(){
  c.save();c.translate(source,y);c.scale(k,k);
  const black='#091724',steel='#527990',orange='#ef643c';
  const soft=band(0,8,0,70,['#fcffff','#d2e7f1','#aecfdf','#618aa5']);
  const panel=band(0,10,0,73,['#fbfcff','#f8faff','#bed7df']);
  const glass=band(0,18,17,46,['#416d86','#193346','#0b2330']);
  // Road reflection, headlamp cone and undercarriage.
  c.beginPath();c.ellipse(-12,85,96,6,0,0,tau);fill('#061724be');
  poly([75,51,167,62,167,80,75,60],band(75,50,167,60,['#fff0ae72','#fff0ae00']));
  box(-94,53,164,22,black,5);
  // Patient compartment with an inset door, reflective stripe and pulse motif.
  box(-97,6,116,64,soft,5);
  box(-95,9,111,56,panel,4);
  box(-96,49,113,10,orange);
  box(-96,59,113,3,'#ffbe54');
  box(-96,66,112,4,'#536b7a');
  box(-95,10,108,2,'#fcffff');
  box(-93,17,17,26,glass,3);
  box(-15,17,25,23,glass,3);
  stroke([-91,30,-82,19,-78,19],'#7699b2',2);
  stroke([-13,32,-1,19,4,19],'#7699b2',2);
  stroke([-73,65,-73,14,-19,14,-19,65],'#7097a7',1);
  box(-25,43,5,2.5,steel,1);
  dot(-46,31,14,'#137a88');
  stroke([-58,31,-51,31,-48,25,-44,38,-40,29,-38,31,-34,31],'#fffefa',2.2);
  for(let a=0;a<3;a++)poly([-90+a*7,57,-86+a*7,51,-82+a*7,51,-86+a*7,57],'#ffd16c');
  // Cab with sloped glass, mirror, grille, bumper and lights.
  poly([17,16,40,16,45,18,61,43,74,46,78,52,78,69,17,69],soft);
  poly([21,20,41,20,55,42,21,42],glass);
  poly([23,31,33,20,40,20,23,39],'#9dccd755');
  stroke([45,20,59,42],'#0b2e41',3);
  stroke([18,17,18,67,39,67,57,46],'#658394',1);
  poly([17,49,75,49,76,58,17,58],orange);
  box(22,44,9,2.5,steel,1);
  box(49,33,6,10,black,2);
  box(69,50,10,6,'#fff9d2',2);
  box(-98,49,5,11,'#ff5248',2);
  box(-100,66,14,6,black,2);
  box(67,65,14,7,black,2);
  glow(79,53,14,'#ffec9c');
  glow(-97,55,11,'#ff6147');
  for(const ax of [-62,47]){
   dot(ax,70,18,black);dot(ax,70,15,'#223443');dot(ax,70,11,black);
   dot(ax,70,9,band(ax-5,62,ax+6,79,['#e5f0f2','#536f7f','#c4d7dc']));
   dot(ax,70,5,'#263e50');
   c.save();c.translate(ax,70);c.rotate(u*t*metre/(16*k));
   for(let i=0;i<5;i++){dot(7,0,1.2,'#2d4959');c.rotate(tau/5)}
   c.restore();
  }
  // The centre of the roof beacon is the acoustic point source.
  box(-14,3,28,4,black,1.2);box(-12,-4,24,8,'#5bc8ff',3);
  box(-12,-4,13,8,'#ff6340',3);box(-9,-3,18,2,'#fff8d7',1);
  glow(0,0,21+4*cos(tau*phase),'#ffdea5');dot(0,0,3,'#fff8e1');
  c.restore();
 }
 function labels(){
  const font=min(18,max(11,w*.022)), cn=max(10,font*.83);
  const ly=max(.087*h,font*1.3), by=min(.891*h,h-font*1.65);
  function caption(x,en,cnName,color){
   text(en,x,ly-(zh?font*.48:0),font,color);
   if(zh)text(cnName,x,ly+font*.73,cn,'#c4d9e3',400);
  }
  caption(left,'Behind','后方',warm);
  caption(source,'Source','声源',ice);
  caption(right,'Ahead','前方',cool);
  if(s.guides){
   const m=max(11,font*.92);
   for(const [x,lambda,color] of [[.158*w,behind,warm],[.842*w,ahead,cool]]){
    const a=lambda*metre*.5,z=by+font*1.05;
    text('λ = '+lambda.toFixed(2)+' m',x,by-font*.36,m,color);
    stroke([x-a,z,x+a,z],color,1.6*px);
    for(const p of [x-a,x+a])stroke([p,z-4*px,p,z+4*px],color,1.6*px);
   }
   text('u = '+u+' m/s',w*.5,by-font*.36,m,ice);
   if(u>0){
    const b=w*.5,d=min(.096*w,25*k+u*.5*k),z=by+font*1.05;
    stroke([b-d,z,b+d,z,b+d-7*px,z-4*px],ice,2*px);
    stroke([b+d,z,b+d-7*px,z+4*px],ice,2*px);
   }
   const lim=ly+font*(zh?1.6:1.1);
   c.setLineDash([2,5]);
   for(const x of [left,source,right])stroke([x,lim,x,y-(x===source?12:27)*k],'#adced895',px);
   c.setLineDash([]);
  }
 }
 c.save();
 c.lineJoin='round';c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
 city();wavefronts();receiver(left,behind,warm);receiver(right,ahead,cool);ambulance();labels();
 c.restore();
}
