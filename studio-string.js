// x is always the undisturbed material coordinate in metres. The vertical
// scale and the small longitudinal excursions are magnified for visibility.
function drawStrings(c,w,h,s,t,zh){
  'use strict';
  const {min,max,round,PI,sin,cos}=Math, tau=2*PI;
  const fixed=s.mode==='standing', axial=!fixed&&s.long, guides=s.guides!==false;
  const L=s.L, lambda=fixed?2*L/s.n:s.v/s.f, k=tau/lambda, phase=tau*s.f*t;
  const left=max(.086*w,29), right=w-left, span=right-left;
  const mid=h*.456, limit=h*.222, rail=h*.75, dx=span/L, dy=limit/3;
  const X=x=>left+dx*x, probe=X(s.x);
  const em=min(16,max(11,w*.021)), sm=max(10.5,em*.86), scale=min(1.5,max(.7,w/690));
  const warm='#ffbf61', mint='#73ffdf', white='#f5fcff', pale='#bddee6';
  const blue='#7fbeff', violet='#d7aaff';
  const name=(en,cn)=>en+(zh?' '+cn:'');
  const fmt=x=>String(+x.toFixed(2));
  c.save();
  c.lineCap='round'; c.lineJoin='round';
  function text(str,x,y,col=pale,size=em,align='center',weight=600){
    c.font=weight+' '+size+'px Arial,"PingFang SC","Microsoft YaHei",sans-serif';
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
  }
  function ramp(x,y,a,b,colors){
    const g=c.createLinearGradient(x,y,a,b);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function stroke(color,width=1){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function line(x,y,a,b,col,size){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);stroke(col,size);
  }
  function bar(x,y,b,d,color){c.fillStyle=color;c.fillRect(x,y,b,d)}
  function dot(x,y,r,fill,edge,width){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge)stroke(edge,width);
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    bar(x-r,y-r,2*r,2*r,g);
  }
  function arrow(x,y,len,col){
    const u=Math.sign(len)*em*.34;
    line(x,y,x+len,y,col,1.6);
    line(x+len-u,y+u*.7,x+len,y,col,1.6);
    line(x+len-u,y-u*.7,x+len,y,col,1.6);
  }
  function bead(x,y,r){
    glow(x,y,r*3.2,'#ffbd479c');
    dot(x,y,r*1.48,'#08192188','#ffcb72ad',1);
    dot(x,y,r,ramp(x,y-r,x,y+r,['#fff4bf','#ffc15f','#e98621']),'#fff8d5',1.2);
    dot(x-r*.28,y-r*.31,r*.25,'#fff8da');
  }
  const steel=['#537280','#9ab8bf','#476475','#132b3d','#0b1d2a','#5f8791'];
  function ruler(){
    const edge=13*scale, lo=left-edge, hi=right+edge, depth=h*.123;
    bar(lo,rail,hi-lo,depth,ramp(0,rail,0,rail+depth,['#31566a','#183848','#0b2232','#142f41']));
    line(lo,rail,hi,rail,'#9fbec3',1.35*scale);
    line(lo,rail+depth,hi,rail+depth,'#496b7b',1.2);
    line(lo,rail+depth+2,hi,rail+depth+2,'#03132095',2);
    const div=w<500?4:10;
    for(let j=0;j<=L*div;j++){
      const x=X(j/div), major=j%div===0, d=major?.33:j%(div/2)===0?.21:.13;
      line(x,rail+1,x,rail+d*depth,major?'#e7f5f8':'#86a6b5',major?1.35:1);
      if(major) text(j/div,x,rail+depth*.675,white,sm);
    }
    text('m',hi+(w<450?7:12),rail+depth*.675,pale,sm);
    // The amber cursor marks the equilibrium position, including in axial mode.
    c.beginPath();c.moveTo(probe,rail+1);c.lineTo(probe-6*scale,rail-9*scale);
    c.lineTo(probe+6*scale,rail-9*scale);c.closePath();c.fillStyle=warm;c.fill();
  }
  function spanGuide(){
    const single=fixed?lambda/2:lambda;
    const x=fixed?Math.floor((s.n-1)/2)*single:max(0,(L-single)/2);
    const lo=X(x), hi=X(x+min(L,single)), y=h*.178;
    let label=fixed?'λ/2 = '+fmt(single)+' m':'λ = '+fmt(lambda)+' m';
    if(single>L)label=L+' m < λ';
    const pad=em*label.length*.30+6;
    const fit=hi-lo>2*pad+9;
    const center=(hi+lo)/2;
    for(const a of [lo,hi]){
      line(a,y-4,a,y+5,'#90fbdf',1.4);
      line(a,y,fit?center+Math.sign(a-center)*pad:center,y,'#7bdfd6',1.1);
    }
    text(label,center,fit?y:y-em*.95,mint,sm);
  }
  function captions(){
    const y=h*.057, foot=h*.944;
    if(!fixed){
      const len=min(52,span*.11);
      arrow(left,y,len,mint);
      text(name('Travel','传播'),left+len+7,y,mint,sm,'left');
    }else{
      text(name('Harmonic','谐波')+'  n = '+s.n,left,y,mint,sm,'left');
    }
    text('x = '+fmt(s.x)+' m',right,y,warm,em,'right');
    if(guides)spanGuide();
    if(fixed&&s.parts){
      const len=min(48,span*.105);
      arrow(left,foot,len,blue);
      text(name('Right','向右'),left+len+6,foot,blue,sm,'left');
      arrow(right,foot,-len,violet);
      text(name('Left','向左'),right-len-6,foot,violet,sm,'right');
      text(name('Sum','合成'),w*.5,foot,mint,sm);
    }else if(fixed&&guides){
      dot(left,foot,4,'#123549',white,1.6);
      text(name('Node','波节'),left+10,foot,white,sm,'left');
      dot(right,foot,3.5,mint);
      text(name('Antinode','波腹'),right-10,foot,mint,sm,'right');
    }else if(axial&&guides){
      text(name('Compression','密部'),left-6,foot,mint,sm,'left');
      text(name('Rarefaction','疏部'),right+6,foot,pale,sm,'right');
    }else{
      text(name('Position','位置')+'  x / m',w*.5,foot,pale,sm,'center',500);
    }
  }
  function cursor(){
    const b=scale*9;
    bar(probe-b,mid-limit-3,2*b,rail-mid+limit+3,
      ramp(probe-b,0,probe+b,0,['#ffb65600','#ffb6561f','#ffb65600']));
    c.setLineDash([4,4]);line(probe,mid-limit-3,probe,rail-10*scale,'#ffd288ba',1.15);c.setLineDash([]);
  }
  function string(){
    const A=s.A*dy, wt=cos(phase);
    const displacement=x=>fixed?A*sin(k*x)*wt:A*sin(phase-k*x);
    const steps=Math.ceil(span/1.35);
    function curve(fn){
      c.beginPath();
      for(let i=0;i<=steps;i++){
        const x=L*i/steps;c.lineTo(X(x),mid-fn(x));
      }
    }
    const margin=11*scale;
    for(let a=-3;a<=3;a++){
      const y=mid-dy*a;
      if(guides){
        line(left,y,right,y,'#a2d7e32a');
        text((a>0?'+':'')+a,left-margin-5,y,pale,sm,'right',500);
      }
    }
    if(guides)text('cm',left-margin-4,mid-limit-em*1.3,pale,sm,'right',500);
    for(let j=0;j<=L;j++)line(X(j),mid-limit,X(j),rail,'#9bd2eb19');
    line(left,mid,right,mid,'#b0d4df8f',1.1);
    if(guides){
      c.setLineDash([4*scale,5*scale]);
      for(const side of [1,-1]){
        curve(x=>side*A*(fixed?sin(k*x):1));stroke('#79f4d498',1.1);
      }
      c.setLineDash([]);
    }
    // Clamps share a rail. On a travelling wave the left shuttle moves
    // with the imposed displacement, and the right end has no fixed pin.
    for(const x of fixed?[left,right]:[left]){
      const above=fixed?mid-margin*1.7:mid-limit-margin;
      const a=x+(x===left?-1:1)*margin*.42;
      bar(a-margin*.4,above,margin*.8,rail-above,ramp(a-margin*.4,0,a+margin*.4,0,steel));
      bar(a-margin*.11,above+2,margin*.27,rail-above-4,'#071925');
      bar(a-margin*.76,rail-margin*.61,margin*1.52,margin*.61,ramp(0,rail-margin*.61,0,rail,steel));
      const y=mid-displacement(x===left?0:L);
      bar(a-margin*.6,y-margin*.54,margin*1.2,margin*1.08,ramp(0,y-margin*.54,0,y+margin*.54,steel));
      dot(x,y,margin*.55,'#142d3a','#96b4be',1);
    }
    if(fixed&&s.parts){
      // A sin(kx) cos(wt) = (A/2) [sin(kx - wt) + sin(kx + wt)].
      curve(x=>A*.5*sin(k*x-phase));stroke(blue,2*scale);
      c.setLineDash([6,4]);curve(x=>A*.5*sin(k*x+phase));stroke(violet,2*scale);c.setLineDash([]);
    }
    curve(displacement);
    c.lineTo(right,mid);c.lineTo(left,mid);c.closePath();
    c.fillStyle=ramp(0,mid-limit,0,mid+limit,['#39fabb56','#12cadc08','#68d4ff55']);c.fill();
    curve(displacement);
    stroke('#00edcd13',19*scale);stroke('#09ebc832',9*scale);
    stroke(ramp(0,mid-limit,0,mid+limit,['#8fffc5','#2ce6d1','#5ecbff']),4.4*scale);
    stroke('#f3ffff',1.35*scale);
    for(let i=0;i<=32;i++){
      const x=i*L/32;
      dot(X(x),mid-displacement(x),2.45*scale,'#a2fbee','#165866',scale*.85);
    }
    if(fixed&&guides){
      for(let i=0;i<=s.n;i++){
        const x=X(i*L/s.n);
        dot(x,mid,4.25*scale,'#113749',white,1.8);
        if(i!==s.n)for(const side of [-1,1])dot(X((i+.5)*L/s.n),mid+side*A,3*scale,mint);
      }
    }
    cursor();
    const py=mid-displacement(s.x);
    line(probe,mid,probe,py,warm,1.85*scale);
    line(probe-5*scale,mid,probe+5*scale,mid,warm,1.8);
    bead(probe,py,6.4*scale);
  }
  function particles(){
    const radius=limit*.87,lo=w*.025,hi=w-lo;
    // Limit k times the drawn amplitude so neighbouring material
    // coordinates never cross. Positive cos(wt-kx) means compression.
    const A=(s.A/3)*min(.58/k,.052*L);
    const position=x=>X(x+A*sin(phase-k*x));
    bar(lo,mid-radius,hi-lo,2*radius,ramp(0,mid-radius,0,mid+radius,
      ['#709baa88','#2142567a','#041827ad','#072033bb','#142f3bdd','#62849266']));
    for(const side of [1,-1]){
      const y=mid+side*radius;
      line(lo,y,hi,y,'#9bd3e57a',1);
      line(lo,y-side*3,hi,y-side*3,'#deffff33',1);
    }
    const cols=max(48,round(span/11)), pitch=span/cols;
    const rows=max(3,min(7,Math.floor(radius*.86/pitch))), r=pitch*.19;
    c.save();c.beginPath();c.rect(lo,mid-radius,hi-lo,2*radius);c.clip();
    for(let i=-cols*.12|0;i<cols*1.13;i++){
      const x=i*L/cols, px=position(x), d=cos(phase-k*x)*k*A;
      const value=(d+.58)/1.16;
      if(d>0){
        c.globalAlpha=d*.23;
        bar(px-pitch*.5,mid-radius,pitch,2*radius,mint);
      }
      c.globalAlpha=.47+.53*value;
      c.fillStyle=value>.65?mint:value>.37?'#86e1f4':'#9bbfda';
      c.beginPath();
      for(let j=-rows;j<=rows;j++){
        const y=mid+j*radius*.81/rows;
        c.moveTo(px+r,y);c.arc(px,y,r,0,tau);
      }
      c.fill();
    }
    c.restore();
    cursor();
    const px=position(s.x);
    line(probe,mid-6*scale,probe,mid+6*scale,warm,1.7);
    line(probe,mid,px,mid,warm,2.3*scale);
    bead(px,mid,6.4*scale);
  }
  if(axial)particles();else string();
  ruler();captions();
  c.restore();
  return px=>({x:min(L,max(0,(px-left)/dx))});
}
