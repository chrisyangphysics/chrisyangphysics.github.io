// A parallel beam viewed obliquely, a transverse trace and an isotropic emitter.
// All positions are in CSS pixels. The probe runs from x0 (1 m) to x1 (5 m).
function drawBeam(ctx,w,h,s,t,zh){
  'use strict';
  const g=ctx, {sin,cos,sqrt,PI,min,max}=Math, tau=PI*2;
  const amber='#ffcd74', ice='#8bf7f1', white='#f4fcff', soft='#bddee4';
  const em=min(16,max(11,w*.023)), unit=min(h,w*.61);
  const label=(en,cn)=>en+(zh?'  '+cn:'');
  function text(str,x,y,c=white,size=em,align='center',weight=600){
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';
    g.font=weight+' '+size+'px "Segoe UI",Arial,"PingFang SC","Hiragino Sans GB",sans-serif';
    // Draw the subscript explicitly even on platforms lacking subscript numerals.
    if(typeof str==='string'&&str.endsWith('A₀')){
      const zero=size*.46, end=align==='right'?x:x+g.measureText(str.slice(0,-1)).width;
      g.fillText(str.slice(0,-1),x-(align==='right'?zero:0),y);
      g.font='600 '+size*.72+'px Arial,sans-serif';
      g.fillText('0',end,y+size*.265)
    }else g.fillText(str,x,y);
  }
  function ramp(gr,stops){
    stops.forEach(([u,c])=>gr.addColorStop(u,c));return gr;
  }
  const linear=(x,y,a,b,stops)=>ramp(g.createLinearGradient(x,y,a,b),stops);
  function halo(x,y,r,col){
    g.fillStyle=ramp(g.createRadialGradient(x,y,0,x,y,r),[[0,col],[1,col.slice(0,7)+'00']]);
    g.fillRect(x-r,y-r,2*r,2*r);
  }
  function paint(fill,edge,size=1){
    if(fill){g.fillStyle=fill;g.fill()}
    if(edge){g.strokeStyle=edge;g.lineWidth=size;g.stroke()}
  }
  function oval(x,y,rx,ry,col,edge,size){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);paint(col,edge,size)
  }
  function line(x,y,a,b,col,size=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(a,b);paint(null,col,size)
  }
  function direction(x,y,end,col,size=1.5){
    line(x,y,end,y,col,size);
    const r=min(em*.4,(end-x)*.25);
    g.beginPath();g.moveTo(end-r,y-r*.65);g.lineTo(end,y);g.lineTo(end-r,y+r*.65);
    paint(null,col,size)
  }
  function beam(){
    // The radius changes along the entire beam, not just at the receiver.
    const X=.275*w,Y=.794*w,mid=h*.532,R=unit*.316,L=unit*.267;
    const r=L*sqrt(s.area/4),q=.425,B=Y-X;
    const glow=1-Math.exp(-sqrt(s.intensity/19));
    const scale=Math.max(.65,unit/350);
    const shade=(rad,stops)=>linear(0,-rad,0,rad,stops);
    const steel=rad=>shade(rad,[[0,'#698995'],[.035,'#d3e6e5'],[.125,'#7697a0'],[.28,'#365460'],[.53,'#203944'],[.74,'#0a1a26'],[.91,'#182f40'],[.97,'#446672'],[1,'#102737']]);
    const face=linear(-R*.3,-R,R*.26,R,[[0,'#e8f4f0'],[.33,'#709699'],[.63,'#2b4651'],[.84,'#466673'],[1,'#a3cccb']]);
    g.save();g.translate(X,mid);g.rotate(.055);
    function tube(from,to,a,fill,rim){
      g.beginPath();g.ellipse(from,0,q*a,a,0,PI*.5,PI*1.5);
      g.ellipse(to,0,q*a,a,0,PI*1.5,PI*2.5);g.closePath();
      paint(fill,rim,scale*.65);
    }
    const foot=R*1.21;
    // Matte rail, two optical mounts.
    oval(B*.41,foot,R*.98+B*.55,unit*.037,'#01101a54');
    const railStart=-unit*.273,railEnd=B+unit*.122;
    g.fillStyle='#071622';g.fillRect(railStart,foot-unit*.012,railEnd-railStart,unit*.024);
    line(railStart,foot-unit*.012,railEnd,foot-unit*.012,'#648c99',scale);
    line(railStart,foot+unit*.012,railEnd,foot+unit*.012,'#294754',scale);
    for(const u of [-R*.3,B]){
      g.fillStyle=linear(u-R*.075,0,u+R*.075,0,[[0,'#314d5c'],[.36,'#9ab6b9'],[.7,'#3b5e67'],[1,'#0a2433']]);
      g.fillRect(u-R*.075,.19*R,R*.15,foot-R*.25);
      g.fillStyle='#375460';g.fillRect(u-R*.19,foot-.115*R,R*.38,.08*R);
      line(u-R*.19,foot-.115*R,u+R*.19,foot-.115*R,'#8ba3a7',scale);
      line(u-R*.22,foot-.052*R,u+R*.22,foot-.052*R,'#0a1a23',scale*4)
    }
    // Cylinder with a bevel, grip grooves and an adjustable diaphragm.
    tube(-R*.79,-R*.51,.78*R,steel(.78*R),'#9ec0ca88');
    tube(-R*.64,-R*.18,.955*R,steel(.955*R),'#b9cccb88');
    for(let i=0;i<6;i++){
      const x=(-.56+i*.047)*R;
      g.beginPath();g.ellipse(x,0,.955*q*R,.955*R,0,PI*.5,PI*1.5);
      paint(null,'#05162080',scale*2);
    }
    tube(-R*.205,0,R,steel(R),'#d3e7eb88');
    oval(0,0,q*R,R,face,'#0a2129',scale);
    oval(.008*R,0,.938*q*R,.938*R,'#0b202b','#9ab9c0',scale);
    oval(0,0,.876*q*R,.876*R,shade(R,[[0,'#061620'],[1,'#284550']]),'#567680',scale);
    g.save();g.scale(q,1);
    for(let i=0;i<14;i++){
      const a=tau*i/14,k=a-.86;
      line(cos(a)*r,sin(a)*r,cos(k)*R*.87,sin(k)*R*.87,'#87abb546',scale);
    }
    g.restore();
    oval(0,0,q*r,r,'#f4ab42','#ffdc9e',1.2*scale);
    // The collimated bundle has constant width and mean brightness along its length.
    g.save();g.globalAlpha=.35+.65*glow;
    halo(0,0,1.65*r,'#ffb12d6a');halo(B,0,1.6*r,'#ffc4534d');
    oval(0,0,q*r,r,'#fffde3');g.restore();
    g.save();g.globalAlpha=.14+.84*glow;
    g.beginPath();g.moveTo(0,-r);g.ellipse(B,0,q*r,r,0,-PI/2,PI/2);
    g.ellipse(0,0,q*r,r,0,PI/2,-PI/2,true);g.closePath();
    paint(shade(r,[[0,'#ffda7d'],[.04,'#fca921'],[.23,'#ffcd4c'],[.5,'#ffe893'],[.77,'#ffca49'],[.97,'#ffab26'],[1,'#ffe39e']]));
    g.restore();
    for(let i=-2;i<=2;i++){
      const y=i*r*.5,x=q*sqrt(max(0,r*r-y*y));
      line(x,y,x+B,y,i%2?'#fffad84f':i?'#ffdb88':'#fff6be80',i%2 ? .7 : scale*1.1)
    }
    // Moving tracer strokes show direction, not individual photons.
    for(let i=0;i<22;i++){
      const a=(t*.32+i*.618)%1,y=sin(i*31.7)*r*.89;
      const x=a*B+q*sqrt(r*r-y*y);
      g.globalAlpha=.83*sin(a*PI);
      line(x-.058*B,y,x,y,linear(x-.058*B,0,x,0,[[0,'#fffde100'],[1,'#fffde1']]),scale*1.8);
    }
    g.globalAlpha=1;
    // Perpendicular gridded measurement surface, seen obliquely.
    oval(B,0,q*r,r,'#0f736b4a','#2e585d',3*scale);
    g.save();g.clip();
    g.globalAlpha=.12+.88*glow;
    g.fillStyle='#ffe798';g.fillRect(B-q*r,-r,2*q*r,2*r);g.restore();
    g.save();oval(B,0,q*r,r,null);g.clip();
    const grid=L*.22;
    for(let j=-4;j<=4;j++){
      line(B+j*grid*q,-r,B+j*grid*q,r,'#0b3f4b92',.95*scale);
      line(B-q*r,j*grid,B+q*r,j*grid,'#0b3f4b92',.95*scale)
    }
    g.restore();
    oval(B,0,q*r,r,null,ice,scale*2.05);
    // Extend the callout to the top of the moving disc.
    line(B,-r-4,B,-R-.04*unit,'#91e9eeca');
    oval(B,-r,2.7,2.7,ice);
    g.restore();
    const top=mid-R-.098*unit;
    text(label('Power','功率'),X-R*.3,top-em*1.12,soft,em*.94);
    text('P = '+Number(s.power.toFixed(2))+' W',X-R*.3,top+em*.25,amber,em*1.17);
    text(label('Beam area','光束截面'),Y,top-em*1.12,soft,em*.94);
    text('S = '+Number(s.area.toFixed(3))+' m²',Y,top+em*.25,ice,em*1.17);
    const center=(X+Y)*.5,y=mid-.33*unit;
    direction(center-unit*.1,y,center+unit*.1,amber,scale*1.65);
  }
  function trace(){
    const x0=max(.095*w,em*3.07),x1=.935*w,mid=.53*h,k=unit*.109;
    const A=s.amplitude,span=x1-x0,period=span/2.75,phase=(t*.52)%1;
    const y=x=>mid-A*k*cos(tau*((x-x0)/period-phase));
    // The amplitude arrow follows a crest; two other crests show the motion.
    const crest=x0+(phase<.48?phase+1:phase)*period,top=mid-k*A;
    const ref=k;
    text(label('Amplitude','振幅')+'     A = '+Number(A.toFixed(2))+'A₀',x0,h*.092,ice,em*1.05,'left');
    direction(x1-.19*w,h*.092,x1,amber,1.8);
    line(x0,mid-3.18*k,x0,mid+3.18*k,'#cedfee90');
    line(x0,mid,x1,mid,'#cedfee90');
    for(let i=-3;i<=3;i++){
      line(x0-4,mid-i*k,x0+4,mid-i*k,soft);
      if(i===1||i===-1){
        g.setLineDash([4,5]);line(x0,mid-i*ref,x1,mid-i*ref,'#9aebefa0');g.setLineDash([]);
      }
      if(i===1||!i||i===-1)text(i===1?'A₀':i===0?'0':'−A₀',x0-7,mid-i*k,soft,em*.93,'right')
    }
    if(A>0){
      const fill=linear(0,mid-k*A,0,mid+k*A,[[0,'#ffbc4b6b'],[.5,'#ffbc4b00'],[1,'#ffbc4b6b']]);
      g.beginPath();g.moveTo(x0,mid);
      for(let x=x0;x<=x1;x++)g.lineTo(x,y(x));
      g.lineTo(x1,mid);g.closePath();paint(fill);
    }
    g.beginPath();g.moveTo(x0,y(x0));for(let x=x0;x<=x1;x++)g.lineTo(x,y(x));
    g.save();g.shadowBlur=14;g.shadowColor='#ffc14e';paint(null,amber,em*.18);g.restore();
    line(crest,mid,crest,top,ice,2);
    if(A*k>17)for(const [y,sign] of [[mid,-1],[top,1]]){
      line(crest,y,crest-4,y+sign*6,ice,1.7);line(crest,y,crest+4,y+sign*6,ice,1.7)
    }
    oval(crest,top,4,4,ice,'#104256',1.5);
    text('A',crest+em,mid-max(em*.95,A*k/2),ice,em*1.12);
    text(label('Distance','传播距离'),x1,h*.933,soft,em,'right',500);
  }
  function shell(){
    const ox=.385*w,y=.555*h,D=min(w*.515,h*.684),R=D/5,r=R*s.distance;
    const x=ox+r,scale=unit/320;
    // A sphere projects to a circle. The ruled equator and meridians
    // distinguish a surface of revolution from a flat expanding disc.
    g.save();
    const gr=ramp(g.createRadialGradient(ox,y,0,ox,y,r),[[0,'#7eedeb05'],[.7,'#7eedeb0d'],[.95,'#7eedeb22'],[1,'#7eedeb46']]);
    oval(ox,y,r,r,gr,'#8dfaecab',1.4);
    // Tilt the polar axis by arcsin(.32) and project the front meridians.
    for(let i=-3;i<=3;i++){
      const a=i*PI/8;
      g.beginPath();
      for(let j=0;j<=64;j++){
        const l=PI*(j/64-.5);
        g.lineTo(ox+r*cos(l)*sin(a),y+r*(sin(l)*.947+.32*cos(l)*cos(a)));
      }
      paint(null,'#8cf2ec51')
    }
    for(let i=-2;i<=2;i++){
      const latitude=i*PI/7,rx=r*cos(latitude);
      oval(ox,y+sin(latitude)*r*.947,rx,rx*.32,null,i?'#8cf2ec3f':'#8cf2ec87')
    }
    for(let i=0;i<8;i++){
      const u=(i+t*.85)%8/8,a=1-u;
      g.globalAlpha=a*.49;oval(ox,y,D*u,D*u,null,'#ffc459',1.45);
    }
    g.restore();
    for(let i=0;i<18;i++){
      const a=i*tau/18,u=cos(a),v=sin(a),f=unit*.055,end=unit*.273;
      const c=linear(ox+u*f,y+v*f,ox+u*end,y+v*end,[[0,'#ffc06b99'],[1,'#ffc06b00']]);
      line(ox+u*f,y+v*f,ox+u*end,y+v*end,c);
    }
    halo(ox,y,.32*unit,'#ff95143a');
    halo(ox,y,.155*unit,'#ffb22ebd');
    halo(ox,y,.079*unit,'#ffd962f0');
    oval(ox,y,.026*unit,.026*unit,'#fffbd2');
    // A fixed scale beyond the sensor; the measured interval ends at r.
    line(ox+.026*unit,y,ox+D,y,'#d3ffff68',1.25);
    for(let i=1;i<=5;i++){
      const cx=ox+i*R;
      line(cx,y-4,cx,y+4,soft);
      text(i===5?'5 m':String(i),cx,y+em*1.88,white,em*.94)
    }
    line(ox+.026*unit,y,x,y,ice,2.2);
    const b=max(10,scale*13);
    halo(x,y,b*2.8,'#9efff783');
    oval(x,y,b,b,'#102f3f',ice,2);
    const l=1-Math.exp(-sqrt(s.intensity));
    oval(x,y,b*.6,b*.6,'#ffbb39'+Math.round(l*255).toString(16).padStart(2,'0'),'#ffe5ab');
    line(x,y-b-3,x,y-em*3.4,'#c4efef99');
    const read='r = '+Number(s.distance.toFixed(2))+' m';
    const left=min(x-em*2.94,w-em*6.3),top=y-em*5.2;
    g.fillStyle='#0a2b37';g.fillRect(left,top,em*5.88,em*1.8);
    text(read,left+em*2.94,top+em*.94,ice,em*1.06);
    text(label('Source','光源'),ox-em*.7,y-em*2.1,white,em,'right');
    line(ox-em*1.1,y-em*1.45,ox-em*.6,y-em*.85,amber);
    const panelY=h*.098;
    g.fillStyle=linear(0,0,0,panelY*2,[[0,'#081e2a'],[.56,'#081e2aee'],[1,'#081e2a00']]);g.fillRect(0,0,w,panelY*2);
    text('P = '+Number(s.power.toFixed(2))+' W',w*.06,panelY,amber,em*1.08,'left');
    text('4πr² = '+Number((4*PI*s.distance**2).toPrecision(3))+' m²',w*.94,panelY,ice,em*1.08,'right');
    return {x0:ox+R,x1:ox+D,y};
  }
  g.save();
  g.lineJoin='round';g.lineCap='round';
  const result=s.mode==='distance'?shell():s.mode==='amplitude'?trace():beam();
  g.restore();
  return result;
}
