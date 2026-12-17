// VSEPR models. Coordinates are unit directions from the central atom.
window.Bond.register('shapes', ({stage, controls, note, bi, choose, caption, onFrame}) => {
  const rad = Math.PI / 180, {cos, sin, sqrt} = Math;
  const tetra = Math.acos(-1/3) / rad;
  const names = {
    2: ['Linear','直线形'], 3: ['Trigonal planar','平面三角形'],
    4: ['Tetrahedral','四面体形'], 5: ['Trigonal bipyramidal','三角双锥形'],
    bent: ['Bent','折线形'], pyramid: ['Trigonal pyramidal','三角锥形']
  };
  // A single, double or triple bond counts as one VSEPR domain.
  const species = [
    ['CH₄','C','H',4,0,tetra,'109.5°',
      'Four equivalent C–H bonds point to the corners of a tetrahedron. Compare NH₃ and H₂O with the lone pairs visible.',
      '四条等价的 C–H 键指向正四面体的四个顶点。打开孤对电子，对比 NH₃ 和 H₂O。'],
    ['NH₃','N','H',3,1,107,'≈107°',
      'The lone pair occupies one of four domains and repels bonding pairs more strongly. The three H atoms form the base of a pyramid.',
      '四个电子域中有一对孤对电子。它对成键电子对的排斥更强，键角缩小。三个氢原子构成三角锥的底面。'],
    ['H₂O','O','H',2,2,104.5,'104.5°',
      'Two lone pairs compress the H–O–H angle further. Count all four domains for the electron geometry, then only the atoms for the bent shape.',
      '两对孤对电子使键角进一步缩小。四个电子域近似四面体排列，只看原子则呈折线形。'],
    ['CH₃⁻','C','H',3,1,107,'',
      'The extra electron gives a lone pair on carbon. Like NH₃, the methyl anion has three bonds and one lone pair. The angle here is schematic.',
      '多出的一个电子使碳上形成一对孤对电子。甲基负离子与 NH₃ 一样具有三个成键域和一个孤对电子域。此处键角仅作示意。'],
    ['CO₂','C','O',2,0,180,'180°',
      'Each C=O double bond occupies one domain. Two domains point in opposite directions. A triple bond also counts as one domain.',
      '每条 C=O 双键各占一个电子域，两个电子域方向相反。三键也只占一个电子域。'],
    ['BeCl₂','Be','Cl',2,0,180,'180°',
      'In an isolated BeCl₂ molecule in the gas phase, Be has two bonding regions and no lone pairs. The two chlorines lie on opposite sides.',
      '在孤立的气态 BeCl₂ 单分子中，铍有两个成键域，没有孤对电子。两个氯原子位于相反方向。'],
    ['BF₃','B','F',3,0,120,'120°',
      'All four atoms lie in a plane. Three B–F bonds give boron six electrons in its valence shell, with no lone pair.',
      '四个原子在同一平面内。三个 B–F 键使硼的价层有六个电子，没有孤对电子。'],
    ['SO₂','S','O',2,1,119.5,'≈119.5°',
      'Two equivalent S–O bonding regions and one lone pair give a bent molecule. The measured gas-phase angle is slightly below 120°.',
      '硫周围有两个等价的 S–O 成键域和一对孤对电子，分子呈折线形。气相实测键角略小于 120°。'],
    ['PCl₅','P','Cl',5,0,90,'90° · 120°',
      'In the gas-phase molecule the three equatorial bonds are 120° apart. Each axial bond is perpendicular to them. The two axial bonds are 180° apart.',
      '气态分子中，三个赤道键两两夹角为 120°。每个轴向键与赤道键均成 90°，两个轴向键之间为 180°。']
  ];
  const colors = {
    H:['#ffffff','#c3e0f0','#638798'], C:['#c9dbed','#4b6484','#1c2a48'],
    O:['#ffddd0','#fc775a','#a22940'], N:['#ddf4ff','#5883fc','#243891'],
    F:['#edffe4','#96e2c0','#218173'], Cl:['#e4ffc4','#90d552','#2e733e'],
    B:['#ffddec','#f5a5cc','#913969'], Be:['#bafff9','#5fdddb','#206871'],
    S:['#fefbba','#ffcf4c','#c36513'], P:['#ffe0bb','#ff9e50','#a33913']
  };
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;aspect-ratio:1.5;min-height:272px;touch-action:none;cursor:grab;outline-offset:-4px';
  canvas.tabIndex = 0;
  canvas.setAttribute('role','img');
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let index=1, yaw=0, pitch=0, phase=0, drag=null, pairs=true, cage=true;
  let directions=[], width=0, height=0;
  const readout=document.createElement('div');
  readout.className='meter';
  readout.setAttribute('aria-live','polite');
  const actions=document.createElement('div');
  actions.className='actions';
  function button(en,zh,fn) {
    const btn=document.createElement('button');
    btn.type='button';
    btn.innerHTML=bi(en,zh);
    btn.onclick=fn;
    actions.appendChild(btn);
    return btn;
  }
  choose(controls,'Species','分子与离子',species.map(([f])=>[f,f,'']),species[index][0],f=>{
    index=species.findIndex(row=>row[0]===f);
    pairs=true;
    reset();
  });
  controls.append(readout,actions);
  const lpButton=button('Lone pairs','孤对电子',()=>{ pairs=!pairs; describe(); draw(); });
  const cageButton=button('Domain frame','电子域框架',()=>{ cage=!cage; describe(); draw(); });
  button('Reset view','复位',()=>{ cage=pairs=true; reset(); });
  function describe(){
    const [formula,, ,b,l,,angle,en,zh]=species[index],n=b+l;
    const shape=names[l?(b===3?'pyramid':'bent'):n];
    lpButton.disabled=!l;
    lpButton.setAttribute('aria-pressed',String(pairs&&!!l));
    cageButton.disabled=n===2;
    cageButton.setAttribute('aria-pressed',String(cage&&n>2));
    readout.innerHTML='<div><strong>'+bi(b+' bonding + '+l+' lone = '+n+' domains',b+' 个成键域 + '+l+' 个孤对电子域')+'</strong></div>'+
      '<div>'+bi('Arrangement','电子域排列')+' · '+bi(...names[n])+'</div>';
    note(shape[0],shape[1],en,zh);
    const lp=pairs&&l;
    caption('Drag or use arrow keys to rotate. Electron domains repel one another.'+(lp?' Purple lobes show central lone pairs.':''),
      '拖动或用方向键旋转。电子域相互排斥。'+(lp?'紫色电子云表示中心原子上的孤对电子。':''));
    canvas.setAttribute('aria-label',formula+' · '+shape[0]+' '+angle+'. Rotate with arrow keys, reset with 0.');
  }
  function reset(){
    const [, , ,b,l,angle]=species[index],n=b+l;
    // Both lower atoms form the displayed angle. The third NH₃ bond must
    // form the same angle with each of the other two (dot product cos θ).
    const u=cos(angle*rad/2), v=sin(angle*rad/2);
    directions=[[-v,-u,0],[v,-u,0]];
    if(n===3) directions.push([0,1,0]);
    if(n===4){
      const y=b===2?sqrt(1/3):-cos(angle*rad)/u;
      directions.push([0,y,sqrt(1-y*y)],[0,sqrt(1/3),-sqrt(2/3)]);
    }
    if(n===5) directions=[[0,1,0],[-sqrt(3)/2,0,-.5],[sqrt(3)/2,0,-.5],[0,0,1],[0,-1,0]];
    yaw=n===4?-.56:n===5?-.405:0;
    pitch=n===5?.49:n===4?-.205:0;
    phase=0;
    describe();draw();
  }
  function draw(){
    if(!width||!height)return;
    const [formula,center,end,b,l,,angle]=species[index],n=b+l;
    const a=yaw+(n===5?.06:.135)*sin(phase),t=pitch+(n===5?.05:.09)*sin(phase*.7);
    const project=([x,y,z])=>{
      const d=z*cos(a)-x*sin(a);
      return [x*cos(a)+z*sin(a),d*sin(t)-y*cos(t),y*sin(t)+d*cos(t)];
    };
    const pts=directions.map(project), k=Math.min(width/2.8,height/2.76);
    const c=ctx;
    c.clearRect(0,0,width,height);
    c.save();
    c.textBaseline='middle';
    c.fillStyle='#effaff';
    const size=Math.min(22,Math.max(17,width/26));
    const font=n=>'600 '+n+'px system-ui,sans-serif';
    // Typeset indices independently for devices without subscript glyphs.
    let left=16;
    c.textAlign='left';
    for(const char of formula){
      const sub='₀₁₂₃₄₅'.indexOf(char),raised=char==='⁻';
      if(raised){c.fillRect(left+1,22-size*.28,size*.55,2);continue}
      const glyph=sub>=0?String(sub):char;
      c.font=font(sub>=0?size*.74:size);
      c.fillText(glyph,left,23+(sub>=0?size*.26:0));
      left+=c.measureText(glyph).width;
    }
    c.font=font(size);
    c.fillStyle='#ffd58f'; c.textAlign='right'; c.fillText(angle,width-16,23);
    c.translate(width/2,height/2+5);
    c.scale(k,k);
    c.lineCap='round';
    const segment=(p,q)=>{
      c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(q[0],q[1]); c.stroke();
    };
    if(cage&&n>2){
      c.lineWidth=1.25/k;
      c.strokeStyle='rgba(154,231,222,.65)';
      c.setLineDash([4/k,5/k]);
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
        if(n===5&&i===0&&j===4)continue;
        segment(pts[i],pts[j]);
      }
      c.setLineDash([]);
    }
    // Arc is sampled in the plane of the selected bonds, then rotated in 3D.
    function arc(i,j,degrees){
      const r=.46,theta=degrees*rad;
      c.beginPath();
      for(let step=0;step<=45;step++){
        const q=theta*step/45;
        const p=n===2?[-r*cos(q),r*sin(q),0]:
          directions[i].map((d,h)=>r*(d*sin(theta-q)+directions[j][h]*sin(q))/sin(theta));
        const [x,y]=project(p);
        if(!step)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.strokeStyle='#ffd58f';c.lineWidth=2.3/k;c.stroke();
    }
    if(angle)arc(0,1,species[index][5]);
    if(n===5)arc(2,3,120);
    const nodes=[{p:[0,0,0],atom:center}];
    pts.forEach((p,i)=>{
      const [x,y]=p, span=Math.hypot(x,y);
      if(i<b){
        const multiple=formula==='CO₂'||formula==='SO₂';
        c.save();c.rotate(Math.atan2(y,x));
        for(const off of multiple?[-.047,.047]:[0]){
          const r=multiple?.029:.046;
          const g=c.createLinearGradient(0,off-r,0,off+r);
          g.addColorStop(0,'#6d9ebf');g.addColorStop(.4,'#e1f5ff');g.addColorStop(1,'#6085aa');
          c.strokeStyle=g;c.lineWidth=2*r;
          segment([0,off],[span,off]);
        }
        c.restore();
        nodes.push({p,atom:end});
      }else if(pairs)nodes.push({p});
    });
    nodes.sort((a,b)=>a.p[2]-b.p[2]);
    for(const {p:[x,y,z],atom} of nodes){
      c.save();
      if(!atom){
        // Foreshorten the electron cloud with its projected direction.
        const h=Math.hypot(x,y);
        c.rotate(Math.atan2(y,x));
        c.translate(.76*h,0);
        const rx=.205+.24*h;
        const glow=c.createRadialGradient(0,0,0,0,0,rx);
        glow.addColorStop(0,'rgba(221,192,255,.74)');
        glow.addColorStop(1,'rgba(175,130,248,.22)');
        c.fillStyle=glow;c.strokeStyle='#c5a5fa';c.lineWidth=1.4/k;
        c.beginPath();c.ellipse(0,0,rx,.215,0,0,Math.PI*2);c.fill();c.stroke();
        for(const m of [-1,1]){
          c.beginPath();c.arc(.055*h,.087*m,.052,0,2*Math.PI);
          c.fillStyle='#fbf3ff';c.fill();c.strokeStyle='#683eb8';c.stroke();
        }
      }else{
        const r=(atom===center?.274:atom==='H'?.191:.226)*(1+z*.075);
        c.translate(x,y);
        const g=c.createRadialGradient(-r*.38,-r*.46,r*.04,0,0,r);
        colors[atom].forEach((col,h)=>g.addColorStop(h/2,col));
        c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fillStyle=g;c.fill();
        c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1/k;c.stroke();
        c.fillStyle=atom==='C'||atom==='N'?'#fff':'#0b2438';
        c.font='700 '+Math.max(13/k,r*.88)+'px system-ui,sans-serif';
        c.textAlign='center';c.fillText(atom,0,.008);
      }
      c.restore();
    }
    c.restore();
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2.5);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    yaw+=(e.clientX-drag.x)*.012;pitch+=(e.clientY-drag.y)*.012;
    drag.x=e.clientX;drag.y=e.clientY;draw();
  };
  canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'};
  canvas.onkeydown=e=>{
    if(e.key==='0'||e.key==='Home'){e.preventDefault();reset();return}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    yaw+=delta[0]*.18; pitch+=delta[1]*.18;draw();
  };
  reset();resize();
  onFrame(dt=>{if(!drag){phase+=dt*.7;draw()}});
  return ()=>observer.disconnect();
});
