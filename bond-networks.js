/* Ball-and-stick fragments. The drawing boundary cuts the extended structures.
   Distances, radii, colours and the motion of carriers are illustrative. */
(() => {
  'use strict';
  const {sin,cos,PI,sqrt,hypot} = Math;
  const add = (a,b) => a.map((x,i)=>x+b[i]);
  const sub = (a,b) => a.map((x,i)=>x-b[i]);
  const mul = (v,s) => v.map(x=>x*s);
  const unit = v => mul(v,1/hypot(...v));
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const ring = (r,t) => [r*cos(t),0,r*sin(t)];
  const directions = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(unit);
  const palette = {
    C:['#efffff','#85cfed','#245083'],
    Si:['#fff7c8','#ffcb63','#a4521e'],
    O:['#ffe1ce','#ff7d6e','#a52d4e'],
    H:['#ffffff','#f2f6ff','#7b8fae']
  };

  function structure(key){
    const atoms=[],links=[],traces=[];
    function atom(element,p,mobile=false){
      const i=atoms.length;
      atoms.push({element,p,mobile});
      return i;
    }
    function link(i,j,weak=false){links.push({i,j,weak})}
    function near(element,p,mobile){
      const i=atoms.findIndex(a=>hypot(...sub(p,a.p))<1e-5);
      return i<0 ? atom(element,p,mobile) : i;
    }
    function joinNeighbours(d){
      atoms.forEach(({p},i)=>{
        for(let j=0;j<i;j++){
          if(Math.abs(hypot(...sub(p,atoms[j].p))-d)<1e-5)link(i,j);
        }
      });
    }
    let centre=0;
    if(key==='diamond'){
      // The two diamond sublattices alternate opposite tetrahedral directions.
      atom('C',[0,0,0]);
      let start=0;
      for(const sign of [1,-1,1]){
        const end=atoms.length;
        for(let i=start;i<end;i++){
          for(const d of directions)near('C',add(atoms[i].p,mul(d,sign)));
        }
        start=end;
      }
      joinNeighbours(1);
    }else if(key==='silica'){
      // Corner-sharing tetrahedra with bent Si–O–Si bridges. The cluster
      // truncates at the twelve oxygens on the outer tetrahedra.
      atom('Si',[0,0,0]);
      directions.forEach(d=>{
        const o=atom('O',d);
        link(0,o);
        const side=unit(cross(d,[0,1,0]));
        const offset=35*PI/180;
        const axis=add(mul(d,cos(offset)),mul(side,sin(offset)));
        const silicon=add(d,axis);
        const j=atom('Si',silicon);
        link(o,j);
        const u=unit(cross(axis,[0,1,0])),v=cross(axis,u);
        for(let n=0;n<3;n++){
          const t=2*PI*n/3+.35;
          const radial=add(mul(u,cos(t)),mul(v,sin(t)));
          link(j,atom('O',add(silicon,add(mul(axis,1/3),mul(radial,sqrt(8)/3)))));
        }
      });
    }else if(key==='graphite'){
      // AB stacking. Each sheet has seven fused six-membered rings.
      for(const s of [1,-1]){
        const centers=[[0,0,0]];
        for(let i=0;i<6;i++)centers.push(ring(sqrt(3),PI*(2*i+1)/6));
        const base=[-s*.5,s*1.16,0];
        for(const p of centers){
          for(let i=0;i<6;i++)near('C',add(add(base,p),ring(1,i*PI/3)),s===1);
        }
        for(let i=-1;i<=1;i++){
          // Representative electrons on either side of the carbon planes.
          const offset=i===0?-.31:.31;
          traces.push({p:add(base,[0,s*offset,i*1.04]),mobile:s===1,phase:(i+2)*.19+s*.28});
        }
      }
      joinNeighbours(1);
    }else if(key==='fullerene'){
      // Truncating the 30 edges of an icosahedron gives 60 carbon sites.
      const phi=(1+sqrt(5))/2,vertices=[];
      for(const x of [-1,1])for(const y of [-phi,phi])vertices.push([0,x,y],[x,y,0],[y,0,x]);
      for(const a of vertices)for(const b of vertices){
        if(Math.abs(hypot(...sub(b,a))-2)<1e-5)atom('C',add(a,mul(b,.5)));
      }
      joinNeighbours(1);
      centre=atoms.findIndex(a=>a.p[2]===Math.max(...atoms.map(v=>v.p[2])));
    }else{
      const a=104.5*PI/180;
      atom('O',[-1.45,0,0]);
      link(0,atom('H',[-.45,0,0]));
      link(0,atom('H',[-1.45+cos(a),sin(a),0]));
      const o=atom('O',[1.45,0,0],true);
      for(const s of [-1,1])link(o,atom('H',[1.45+cos(a/2),s*sin(a/2),0],true));
      link(1,o,true);
    }
    const neighbours=new Set([centre]);
    for(const b of links){
      if(b.weak)continue;
      if(b.i===centre||b.j===centre){b.local=true;neighbours.add(b.i);neighbours.add(b.j)}
    }
    return {atoms,links,traces,centre,neighbours};
  }

  const material={
    diamond:{
      name:['Diamond','金刚石'],kind:['Giant covalent network','巨型共价结构'],
      conduction:['Insulator · all four valence electrons are used in bonds.','不导电，四个价电子都参与成键。'],
      local:['4 neighbours · tetrahedral','四配位 · 四面体'],
      fact:['Why so hard?','为什么坚硬？'],
      info:['Each carbon forms four strong covalent bonds in a rigid 3D network. Cutting the crystal requires breaking bonds. There are no mobile electrons to carry current.',
        '每个碳与四个碳成键，形成刚性的三维网络。切割晶体要破坏共价键。没有可自由移动的电子，通常不导电。'],
      angle:[.32,.24]
    },
    graphite:{
      name:['Graphite','石墨'],kind:['Layered covalent network','层状共价结构'],
      conduction:['Conducts along sheets · each carbon supplies one delocalised electron.','沿片层导电，每个碳提供一个离域电子。'],
      local:['3 neighbours · trigonal planar','三配位 · 平面三角形'],
      fact:['Why can the sheets slide?','为什么层间能滑动？'],
      info:['Strong covalent bonds hold each sheet together. Weaker London forces allow sheets to slide. Electrons drift along the sheets towards the positive terminal, opposite to conventional current.',
        '层内共价键强，层间伦敦力弱，片层可相对滑动。通电时，电子沿片层向正极漂移，与约定电流方向相反。'],
      angle:[-.19,.30]
    },
    silica:{
      name:['SiO₂','二氧化硅'],kind:['Giant covalent network','巨型共价结构'],
      conduction:['Insulator · no mobile ions or electrons in the network.','不导电，网络中缺少自由移动的离子或电子。'],
      local:['Si bonds to 4 O · each O bridges 2 Si','每个硅连接四个氧，氧桥连两个硅'],
      fact:['Why SiO₂, not SiO₄?','为什么化学式中只有两个氧？'],
      info:['Each silicon has four tetrahedrally arranged oxygen neighbours. In the full network each oxygen is shared by two silicon atoms. This hard, high-melting structure lacks mobile charges.',
        '硅周围的四个氧呈四面体排列。完整晶体中每个氧由两个硅共用，硅氧比为 1∶2。晶体坚硬、熔点高，缺少可移动的带电粒子。'],
      angle:[.3,.34]
    },
    fullerene:{
      name:['C₆₀','富勒烯'],kind:['Simple molecular solid','分子晶体'],
      conduction:['Poor conductor · electrons are delocalised within individual cages.','纯固体导电性很弱，电子主要在各自的笼内离域。'],
      local:['60 atoms · 12 pentagons · 20 hexagons','60 个碳 · 12 个五边形 · 20 个六边形'],
      fact:['Where does the network end?','共价键延伸到哪里？'],
      info:['Each carbon bonds to three others in one closed cage. London forces attract separate cages. Electrons can delocalise within a cage, but pure solid C₆₀ conducts poorly.',
        '每个碳与三个碳相连，组成封闭的笼。笼间有伦敦力。电子可在笼内离域，纯 C₆₀ 固体的导电性很弱。'],
      angle:[-.15,.18]
    },
    water:{
      name:['H₂O','水'],kind:['Simple molecules','简单分子'],
      conduction:['Very weak conductor · pure water has very few mobile ions.','纯水中可移动的离子很少，导电性极弱。'],
      local:['2 O–H bonds per molecule · 104.5°','每个分子有两根 O–H 键 · 104.5°'],
      fact:['Which attraction weakens?','哪种作用力减弱？'],
      info:['Pull the molecules apart. The dotted hydrogen bond between them weakens. The strong covalent O–H bonds within each molecule stay intact during boiling.',
        '拉开两个水分子，虚线表示的分子间氢键减弱。沸腾时，分子内的 O–H 共价键仍然保留。'],
      angle:[0,0]
    }
  };

  window.Bond.register('networks',({stage,controls,note,bi,choose,caption,onFrame})=>{
    let key='diamond',model,focus=false,voltage=true,spin=false,shift=0;
    let yaw,pitch,clock=0,drag=null,polarity=1,travel=0;
    stage.innerHTML='<div style="width:100%;position:relative"><div data-legend style="display:flex;justify-content:center;flex-wrap:wrap;gap:12px;padding:12px 4px 0;color:#eef8ff;font-size:13px"></div><canvas tabindex="0" style="display:block;width:100%;height:auto;aspect-ratio:1.59;cursor:grab;touch-action:none;outline-offset:-4px"></canvas></div>';
    const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d');
    const legend=stage.querySelector('[data-legend]');
    const tools=document.createElement('div'),samples=document.createElement('div');
    const families={giant:['diamond','graphite','silica'],simple:['fullerene','water']};
    const last={giant:'diamond',simple:'fullerene'};
    let family='giant';
    choose(controls,'Structure type','结构类别',[
      ['giant','Giant covalent lattice','巨型共价晶格'],
      ['simple','Simple molecules','简单分子']
    ],family,id=>{if(id!==family)switchFamily(id)});
    const groups=controls.lastElementChild.querySelector('.bond-opts');
    groups.style.display='grid';
    groups.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
    for(const b of groups.children)b.style.cssText='min-width:0;flex-direction:column;padding-inline:5px';
    controls.append(samples,tools);
    function switchFamily(id){
      family=id;
      samples.replaceChildren();
      const options=families[id].map(name=>[name,...material[name].name]);
      choose(samples,'Material','材料',options,last[id],v=>{if(v!==key)select(v)});
      select(last[id]);
    }
    function button(parent,en,zh,fn){
      const b=document.createElement('button');
      b.type='button';b.innerHTML=bi(en,zh);b.onclick=fn;
      parent.append(b);return b;
    }
    function describe(){
      const local=focus && key!=='water';
      const labels=Array.from(new Set(model.atoms.map(a=>a.element))).map(el=>
        '<span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;background:'+palette[el][1]+'"></i>'+el+'</span>');
      if(key==='graphite'&&!local)labels.push('<span style="color:#ffda7e">● '+bi('Delocalised e⁻','离域电子')+'</span>');
      if(local)labels.push('<span>◎ '+bi('Centre','中心原子')+'</span>');
      if(key==='water')labels.push('<span>┄ '+bi('Hydrogen bond','氢键')+'</span>');
      legend.innerHTML=labels.join('');
      const m=material[key];
      canvas.setAttribute('aria-label',m.name[0]+' · '+m.kind[0]+' · '+m.local[0]+'. Drag or use arrow keys to rotate.');
      if(key==='graphite'&&!local){
        if(voltage)caption('Voltage on · e⁻ drift from − to + along each sheet.','已通电 · 电子从负极向正极沿片层漂移。');
        else caption('Voltage off · random motion, no net flow.','已断电 · 电子仍在运动，无定向漂移。');
      }else caption('Drag to rotate · '+(local?'Local bonds':family==='simple'?'Molecular model':'Network fragment'),
        '拖动旋转 · '+(local?'局部成键':family==='simple'?'分子模型':'晶体局部'));
    }
    function select(id){
      key=last[family]=id;model=structure(key);shift=0;focus=false;voltage=true;spin=false;clock=0;polarity=1;travel=0;
      const m=material[key];
      [yaw,pitch]=m.angle;
      tools.innerHTML='<div class="meter"><strong>'+bi(...m.local)+'</strong><div style="margin-top:6px">'+bi(...m.conduction)+'</div></div>';
      let power,reverse,prior=m.angle;
      if(key==='graphite'){
        const row=document.createElement('div');
        row.className='actions';row.style.marginTop='12px';tools.append(row);
        power=button(row,'Voltage','电压',()=>{
          if(focus){[yaw,pitch]=prior;focus=false}
          voltage=!voltage;sync();draw();
        });
        reverse=button(row,'Reverse','反接电源',()=>{
          if(focus){[yaw,pitch]=prior;focus=false}
          polarity*=-1;sync();draw();
        });
      }
      const special=key==='graphite'||key==='water';
      if(special){
        const label=document.createElement('label');
        label.style.cssText='display:block;margin:12px 0 4px;font-size:14px';
        label.innerHTML=(key==='water'?bi('Separation','分子间距'):bi('Slide top sheet','滑动上层'))+
          '<input type="range" min="0" max="100" value="0" style="display:block;width:100%;margin:7px 0 0">';
        tools.append(label);
        label.querySelector('input').oninput=e=>{
          shift=+e.target.value/100;
          if(focus){[yaw,pitch]=prior;focus=false;sync()}
          draw();
        };
      }
      const actions=document.createElement('div');
      actions.className='actions';actions.style.cssText='margin-top:12px;flex-wrap:wrap';
      tools.append(actions);
      const localAngle=key==='graphite' ? [0,PI/2] : key==='fullerene' ? m.angle : [.16,.08];
      const focusBtn=key!=='water'&&button(actions,'Local bonds','局部成键',()=>{
        if(!focus)prior=[yaw,pitch];
        focus=!focus;
        [yaw,pitch]=focus?localAngle:prior;
        sync();draw();
      });
      const spinBtn=button(actions,'Rotate','旋转',()=>{spin=!spin;sync()});
      button(actions,'Home view','初始视角',()=>{[yaw,pitch]=focus?localAngle:m.angle;spin=false;sync();draw()});
      function sync(){
        if(focusBtn)focusBtn.setAttribute('aria-pressed',String(focus));
        if(power){
          power.innerHTML=voltage?bi('Voltage on','已通电'):bi('Voltage off','已断电');
          power.setAttribute('aria-pressed',String(voltage));
          reverse.disabled=!voltage;
        }
        spinBtn.setAttribute('aria-pressed',String(spin));
        describe();
        onFrame(spin||(key==='graphite'&&!focus)?animate:null);
      }
      sync();
      note(...m.fact,...m.info);draw();
    }

    function draw(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h||!model)return;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      const W=Math.round(w*dpr),H=Math.round(h*dpr);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      ctx.setTransform(W/w,0,0,H/h,0,0);
      ctx.clearRect(0,0,w,h);
      const {atoms,links,centre,neighbours,traces}=model;
      const span=key==='water'?2.55:key==='graphite'?1.6:0;
      const shifted=({p,mobile},amount=shift)=>add(p,[(mobile ? .5 : -.5)*span*amount,0,0]);
      const offset=focus?shifted(atoms[centre]):[0,0,0];
      const ay=cos(yaw),by=sin(yaw),ax=cos(pitch),bx=sin(pitch);
      function rotate(p){
        const [a,b,c]=sub(p,offset);
        const z=c*ay-a*by;
        return [a*ay+c*by,b*ax-z*bx,z*ax+b*bx];
      }
      const points=atoms.map(a=>rotate(shifted(a)));
      const active=i=>!focus||neighbours.has(i);
      const radius=key==='water' ? .36 : focus ? .235 : key==='silica' ? .238 : .182;
      let xmax=0,ymax=0,zmax=0;
      points.forEach(([x,y,z],i)=>{
        if(!active(i))return;
        xmax=Math.max(xmax,Math.abs(x));ymax=Math.max(ymax,Math.abs(y));zmax=Math.max(zmax,Math.abs(z));
        // Fix the magnification across the whole travel of the slider.
        if(span&&!focus)for(const t of [0,1]){
          const [a,b]=rotate(shifted(atoms[i],t));
          xmax=Math.max(xmax,Math.abs(a));ymax=Math.max(ymax,Math.abs(b));
        }
      });
      // Keep the terminal signs on the crystal as it turns. Fit both slider
      // extremes, even with no voltage, so the switch never changes zoom.
      const terminals=[],electrons=key==='graphite'&&!focus;
      if(electrons)for(const s of [1,-1])for(const side of [1,-1]){
        const tip={p:[-.5*s+3.44*side,s*1.16,0],mobile:s===1};
        for(const t of [0,1]){
          const [x,y]=rotate(shifted(tip,t));
          xmax=Math.max(xmax,Math.abs(x));ymax=Math.max(ymax,Math.abs(y));
        }
        if(voltage)terminals.push({p:rotate(shifted(tip)),sign:side*polarity,
          end:rotate(shifted({...tip,p:add(tip.p,[-1.31*side,0,0])}))});
      }
      const unitSize=focus?1.55:key==='water'?2.25:key==='graphite'?3.1:2.89;
      const scale=Math.min(w*.46/(xmax+radius),h*.45/(Math.max(unitSize*.81,ymax)+radius));
      function project([x,y,z]){return {x:w*.5+scale*x,y:h*.5-scale*y,z}}
      const screen=points.map(project),items=[];
      const atomRadius=i=>radius*scale*(atoms[i].element==='O'&&key==='silica' ? .74 : atoms[i].element==='H' ? .64 : 1);
      for(const b of links){
        if(focus&&!b.local)continue;
        const u=screen[b.i],v=screen[b.j];
        const length=hypot(v.x-u.x,v.y-u.y),ra=atomRadius(b.i),rb=atomRadius(b.j);
        if(length<=ra+rb)continue;
        const pos=t=>({x:u.x+(v.x-u.x)*t,y:u.y+(v.y-u.y)*t,z:u.z+(v.z-u.z)*t});
        const a=pos(ra/length),d=pos(1-rb/length);
        items.push({a,d,z:(a.z+d.z)/2,weak:b.weak,rod:true});
      }
      screen.forEach((p,i)=>{
        if(active(i))items.push({...p,index:i,element:atoms[i].element});
      });
      if(electrons){
        for(const row of traces){
          const p=shifted(row);
          for(let n=0;n<3;n++){
            const seed=row.phase*38+n*7;
            const thermal=.031*sin(clock*4+seed)+.011*sin(clock*7-2*seed);
            const t=((travel+row.phase+n/3+thermal)%1+1)%1;
            const x=4.85*(t-.5),z=.1*cos(5*clock+seed);
            const pos=project(rotate(add(p,[x,0,z])));
            const tail=project(rotate(add(p,[x-.48*polarity,0,z])));
            items.push({...pos,carrier:true,tail,fade:Math.min(1,t*12,(1-t)*12)});
          }
        }
      }
      function segment(a,d,width,col){
        ctx.lineWidth=width;ctx.strokeStyle=col;
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(d.x,d.y);ctx.stroke();
      }
      function disc(p,r,col){
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,PI*2);ctx.fillStyle=col;ctx.fill();
      }
      ctx.lineCap='round';
      const thickness=Math.max(2,scale*(key==='water'?.115:.088));
      for(const p of items.sort((a,b)=>a.z-b.z)){
        const light=(p.z/(zmax||1)+1)*.5;
        if(p.rod){
          if(p.weak){
            ctx.globalAlpha=(1-shift)**3;
            ctx.setLineDash([2,6]);
            segment(p.a,p.d,2.6,'#83f6ec');
            ctx.setLineDash([]);
          }else{
            ctx.globalAlpha=.6+.39*light;
            segment(p.a,p.d,thickness*1.4,focus?'#377b76':'#355a79');
            segment(p.a,p.d,thickness,focus?'#70ffde':'#9bc7df');
            segment(p.a,p.d,thickness*.32,'#ecfcff');
          }
        }else if(p.carrier){
          ctx.globalAlpha=p.fade;
          const r=Math.max(3.8,scale*.092);
          if(voltage){
            const trail=ctx.createLinearGradient(p.tail.x,p.tail.y,p.x,p.y);
            trail.addColorStop(0,'#ffcd4900');trail.addColorStop(1,'#ffe990');
            segment(p.tail,p,1.36*r,trail);
          }
          disc(p,r*1.88,'#ffc34d36');disc(p,r,'#ffda7e');
          segment({x:p.x-.52*r,y:p.y},{x:p.x+.52*r,y:p.y},Math.max(1,r*.3),'#65380d');
        }else{
          const r=atomRadius(p.index);
          const grad=ctx.createRadialGradient(p.x-r*.3,p.y-r*.4,r*.02,p.x,p.y,r);
          const colors=palette[p.element];
          grad.addColorStop(0,colors[0]);grad.addColorStop(.44,colors[1]);grad.addColorStop(1,colors[2]);
          disc(p,r,grad);
          disc(p,r,'rgba(3,20,47,'+(.32*(1-light))+')');
          if(focus&&p.index===centre){
            ctx.beginPath();ctx.arc(p.x,p.y,r+3,0,2*PI);ctx.strokeStyle='#aeffed';ctx.lineWidth=1.8;ctx.stroke();
          }
        }
        ctx.globalAlpha=1;
      }
      // At a near end-on angle the two contacts coincide in projection.
      // Suppress their labels rather than placing two signs on one atom.
      const contactRadius=Math.max(8,Math.min(13,w*.025));
      if(hypot(ay,by*bx)>.55){
        for(const terminal of terminals){
          const p=project(terminal.p),lead=project(terminal.end);
          const colour=terminal.sign>0?'#ffbcab':'#9df4f4';
          segment(lead,p,2,colour);
          disc(p,contactRadius+2,'#122f44');disc(p,contactRadius,colour);
          const d=contactRadius*.52;
          segment({x:p.x-d,y:p.y},{x:p.x+d,y:p.y},2,'#102636');
          if(terminal.sign>0)segment({x:p.x,y:p.y-d},{x:p.x,y:p.y+d},2,'#102636');
        }
      }
    }
    canvas.onpointerdown=e=>{
      if(drag||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,id:e.pointerId};
      canvas.style.cursor='grabbing';
    };
    canvas.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      yaw+=(e.clientX-drag.x)*.012;pitch+=(e.clientY-drag.y)*.012;
      drag.x=e.clientX;drag.y=e.clientY;draw();
    };
    canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'};
    canvas.onkeydown=e=>{
      const change={ArrowLeft:[-.13,0],ArrowRight:[.13,0],ArrowUp:[0,-.13],ArrowDown:[0,.13]}[e.key];
      if(!change)return;
      e.preventDefault();yaw+=change[0];pitch+=change[1];draw();
    };
    switchFamily(family);
    const resize=new ResizeObserver(draw);
    resize.observe(canvas);
    function animate(dt){
      if(drag)return;
      if(spin)yaw+=dt*.45;
      const moving=key==='graphite'&&!focus;
      if(moving){
        clock+=dt;
        if(voltage)travel=(travel+polarity*dt*.32)%1;
      }
      if(spin||moving)draw();
    }
    return ()=>resize.disconnect();
  });
})();
