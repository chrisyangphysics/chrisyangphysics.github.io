'use strict';
/* Chemistry: molecular shape, polarity and intermolecular forces.
   Self-contained canvas renderer (no libraries). Units for geometry are Å. */
const $=id=>document.getElementById(id),root=document.documentElement;
const {PI,sin,cos,hypot,sqrt,min,max,abs,acos,round,random}=Math,T=2*PI;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const cn=s=>'<span class="cn" lang="zh">'+s+'</span>';
const bi=([en,zh])=>en+' '+cn(zh);
const dark=()=>root.classList.contains('dark');

/* ---------- vectors ---------- */
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const vmul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vlen=a=>hypot(a[0],a[1],a[2]);
const vnorm=a=>vmul(a,1/(vlen(a)||1));
const perp=d=>vnorm(vcross(d,abs(d[0])<.9?[1,0,0]:[0,1,0]));
function rotAxis(p,k,a){const c=cos(a),s=sin(a);return vadd(vadd(vmul(p,c),vmul(vcross(k,p),s)),vmul(k,vdot(k,p)*(1-c)))}
function rotFromTo(a,b){
 a=vnorm(a);b=vnorm(b);const c=vdot(a,b);
 if(c>.99999)return p=>p;
 let k=vcross(a,b);if(vlen(k)<1e-6)k=perp(a);k=vnorm(k);
 const ang=acos(max(-1,min(1,c)));return p=>rotAxis(p,k,ang)
}

/* ---------- elements (Pauling electronegativity, radii in Å) ---------- */
const EL={
 H:{z:1,en:2.20,r:.28,vdw:1.10,c:'#f1f1ec'},
 B:{z:5,en:2.04,r:.40,vdw:1.92,c:'#f0a080'},
 C:{z:6,en:2.55,r:.40,vdw:1.70,c:'#55606b'},
 N:{z:7,en:3.04,r:.40,vdw:1.55,c:'#3d6fd6'},
 O:{z:8,en:3.44,r:.40,vdw:1.52,c:'#e2432c'},
 F:{z:9,en:3.98,r:.38,vdw:1.47,c:'#94d35e'},
 S:{z:16,en:2.58,r:.50,vdw:1.80,c:'#e6c235'},
 Cl:{z:17,en:3.16,r:.50,vdw:1.75,c:'#32b04a'},
 Br:{z:35,en:2.96,r:.56,vdw:1.85,c:'#a8382a'}
};

/* ---------- molecule model ---------- */
class Molecule{
 constructor(){this.atoms=[];this.bonds=[];this.lp=[]}
 atom(el,p){this.atoms.push({el,p});return this.atoms.length-1}
 bond(i,j,o=1){this.bonds.push([i,j,o]);return this}
 nb(i){return this.bonds.filter(b=>b[0]===i||b[1]===i).map(b=>b[0]===i?b[1]:b[0])}
 free(i,n){ // directions of the n free (tetrahedral / trigonal) positions on atom i
  const p=this.atoms[i].p,N=this.nb(i),D=N.map(j=>vnorm(vsub(this.atoms[j].p,p)));
  if(D.length===1){
   const d=D[0],j=N[0],far=this.nb(j).filter(x=>x!==i);let u=perp(d);
   if(far.length){const r=vsub(this.atoms[far[0]].p,this.atoms[j].p),q=vsub(r,vmul(d,vdot(r,d)));if(vlen(q)>1e-4)u=vnorm(vmul(q,-1))}
   const v=vcross(d,u);
   if(n===3)return [0,1,2].map(m=>vadd(vmul(d,-1/3),vmul(vadd(vmul(u,cos(m*T/3)),vmul(v,sin(m*T/3))),.9428)));
   if(n===2)return [1,-1].map(s=>vadd(vmul(d,-.5),vmul(u,.866*s)));
   return [vmul(d,-1)];
  }
  if(D.length===2){
   const b=vnorm(vmul(vadd(D[0],D[1]),-1)),k=vnorm(vcross(D[0],D[1]));
   return n===2?[1,-1].map(s=>vnorm(vadd(vmul(b,.577),vmul(k,.816*s)))):[b];
  }
  return [vnorm(vmul(D.reduce(vadd),-1))];
 }
 addH(i,n,l=1.09){for(const d of this.free(i,n))this.bond(i,this.atom('H',vadd(this.atoms[i].p,vmul(d,l))));return this}
 addLP(i,n){for(const d of this.free(i,n))this.lp.push([i,d]);return this}
 map(R,t=[0,0,0]){const m=new Molecule();m.atoms=this.atoms.map(a=>({el:a.el,p:vadd(R(a.p),t)}));m.bonds=this.bonds;m.lp=this.lp.map(([i,d])=>[i,R(d)]);m.tag=this.tag;return m}
 charges(){ // partial charge estimate: + for δ+, − for δ−
  const q=this.atoms.map(()=>0);
  for(const [i,j] of this.bonds){const d=EL[this.atoms[j].el].en-EL[this.atoms[i].el].en;q[i]+=d;q[j]-=d}
  return q
 }
 dipoles(){ // bond dipole vectors (pointing to δ−, chemistry convention)
  return this.bonds.map(([i,j])=>{
   const a=this.atoms[i],b=this.atoms[j],d=EL[b.el].en-EL[a.el].en;
   return {i,j,d:abs(d),v:vmul(vnorm(vsub(b.p,a.p)),d)}
  })
 }
 net(){return this.dipoles().reduce((s,b)=>vadd(s,b.v),[0,0,0])}
 electrons(){return this.atoms.reduce((s,a)=>s+EL[a.el].z,0)}
 centre(){return vmul(this.atoms.reduce((s,a)=>vadd(s,a.p),[0,0,0]),1/this.atoms.length)}
}
const TET=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(vnorm);
const TETUP=TET.map(rotFromTo(TET[0],[0,1,0])).map(d=>rotAxis(d,[0,1,0],.35));
function central(el,ligands,lone=0){
 const m=new Molecule();m.atom(el,[0,0,0]);
 for(const [e,d,l,o=1] of ligands)m.bond(0,m.atom(e,vmul(vnorm(d),l)),o);
 if(lone)m.addLP(0,lone);m.central=true;return m
}
function bent(angle,l){const h=angle*PI/360;return [[sin(h)*l,-cos(h)*l,0],[-sin(h)*l,-cos(h)*l,0]]}
function pyramid(angle){const s=sqrt((1-cos(angle*PI/180))/1.5),c=sqrt(1-s*s);return [0,1,2].map(k=>[s*cos(PI/2+k*T/3),-c,s*sin(PI/2+k*T/3)])}
function diatomic(a,b,l){const m=new Molecule();m.bond(m.atom(a,[-l/2,0,0]),m.atom(b,[l/2,0,0]));return m}
function water(){const m=central('O',bent(104.5,.96).map(d=>['H',d,.96]),2);return m}
function sulfane(){return central('S',bent(92,1.34).map(d=>['H',d,1.34]),2)}
function chain(n){
 const m=new Molecule();
 for(let i=0;i<n;i++){m.atom('C',[(i-(n-1)/2)*1.26,i%2?.44:-.44,0]);if(i)m.bond(i-1,i)}
 for(let i=0;i<n;i++)m.addH(i,i===0||i===n-1?3:2);
 return m
}
function neopentane(){const m=new Molecule();m.atom('C',[0,0,0]);for(const d of TET)m.bond(0,m.atom('C',vmul(d,1.54)));for(let i=1;i<5;i++)m.addH(i,3);return m}
function propanone(){
 const m=new Molecule();m.atom('C',[0,0,0]);const o=m.atom('O',[0,1.22,0]);m.bond(0,o,2);
 m.bond(0,m.atom('C',[-1.33,-.77,0]));m.bond(0,m.atom('C',[1.33,-.77,0]));m.addH(2,3);m.addH(3,3);m.addLP(o,2);return m
}
function ethanol(){
 const m=new Molecule(),a=m.atom('C',[-1.26,-.44,0]),b=m.atom('C',[0,.44,0]),o=m.atom('O',[1.17,-.38,0]);
 m.bond(a,b).bond(b,o).bond(o,m.atom('H',[1.96,.17,0]));m.addH(a,3);m.addH(b,2);m.addLP(o,2);return m
}
function methoxymethane(){
 const m=new Molecule(),o=m.atom('O',[0,0,0]),a=m.atom('C',[-1.18,-.81,0]),b=m.atom('C',[1.18,-.81,0]);
 m.bond(o,a).bond(o,b);m.addH(a,3);m.addH(b,3);m.addLP(o,2);return m
}

/* ---------- renderer ---------- */
const viewers=[];
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.viewer;if(v){v.visible=e.isIntersecting;if(v.visible)v.draw()}}),{rootMargin:'80px'});
class Viewer{
 constructor(canvas,scene,o={}){
  Object.assign(this,{c:canvas,g:canvas.getContext('2d'),scene,yaw:o.yaw??.55,pitch:o.pitch??.28,zoom:1,radius:o.radius||3,spin:o.spin??true,animated:!!o.animated,t:0,ptr:new Map(),visible:true,home:[o.yaw??.55,o.pitch??.28]});
  canvas.viewer=this;viewers.push(this);io.observe(canvas);
  canvas.tabIndex=0;
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);this.ptr.set(e.pointerId,[e.clientX,e.clientY]);this.spin=false});
  canvas.addEventListener('pointermove',e=>{
   const prev=this.ptr.get(e.pointerId);if(!prev)return;
   if(this.ptr.size===1){this.yaw+=(e.clientX-prev[0])*.011;this.pitch=max(-1.5,min(1.5,this.pitch+(e.clientY-prev[1])*.011))}
   else{const [a,b]=[...this.ptr.values()],d0=hypot(a[0]-b[0],a[1]-b[1]);this.ptr.set(e.pointerId,[e.clientX,e.clientY]);const [c,d]=[...this.ptr.values()];this.setZoom(this.zoom*hypot(c[0]-d[0],c[1]-d[1])/(d0||1))}
   this.ptr.set(e.pointerId,[e.clientX,e.clientY]);this.draw()
  });
  const up=e=>this.ptr.delete(e.pointerId);
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&document.activeElement!==canvas)return;e.preventDefault();this.setZoom(this.zoom*Math.exp(-e.deltaY*.0016))},{passive:false});
  canvas.addEventListener('keydown',e=>{
   const k=e.key,rot={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[k];
   if(rot){e.preventDefault();this.spin=false;this.yaw+=rot[0];this.pitch=max(-1.5,min(1.5,this.pitch+rot[1]));this.draw()}
   else if(k==='+'||k==='=')this.setZoom(this.zoom*1.2);else if(k==='-')this.setZoom(this.zoom/1.2);else if(k==='0')this.reset()
  });
 }
 setZoom(z){this.zoom=max(.45,min(3.2,z));this.draw()}
 reset(){[this.yaw,this.pitch]=this.home;this.zoom=1;this.spin=true;this.draw()}
 proj(p){
  const cy=cos(this.yaw),sy=sin(this.yaw),cx=cos(this.pitch),sx=sin(this.pitch);
  const x=cy*p[0]+sy*p[2],z=-sy*p[0]+cy*p[2],y=p[1],y2=cx*y-sx*z,z2=sx*y+cx*z,f=this.D/(this.D-z2);
  return [this.w/2+x*this.s*f,this.h/2-y2*this.s*f,z2,this.s*f]
 }
 draw(){
  const c=this.c,w=c.clientWidth,h=c.clientHeight;if(!w||!h||!this.visible)return;
  const d=min(devicePixelRatio||1,2);
  if(c.width!==round(w*d)||c.height!==round(h*d)){c.width=round(w*d);c.height=round(h*d)}
  const g=this.g;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  this.w=w;this.h=h;this.s=min(w,h)/(2*this.radius)*this.zoom;this.D=this.radius*6;
  this.items=[];this.labels=[];this.night=dark();
  this.scene(this,this.t);
  this.items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1](g));
  this.labels.forEach(f=>f(g));
 }
 /* primitives */
 ball(p,r,col,alpha=1,outline){
  const [x,y,z,k]=this.proj(p),R=r*k;
  this.items.push([z+r*.5,g=>{
   g.globalAlpha=alpha;
   const gr=g.createRadialGradient(x-R*.35,y-R*.4,R*.05,x,y,R);
   gr.addColorStop(0,'#ffffff');gr.addColorStop(.4,col);gr.addColorStop(1,shade(col,this.night?.35:.45));
   g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,T);g.fill();
   if(outline){g.lineWidth=2;g.strokeStyle=outline;g.stroke()}
   g.globalAlpha=1
  }])
 }
 cloud(p,r,col,alpha){
  const [x,y,z,k]=this.proj(p),R=r*k;
  this.items.push([z+r,g=>{const gr=g.createRadialGradient(x,y,R*.2,x,y,R);gr.addColorStop(0,rgba(col,alpha));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,T);g.fill()}])
 }
 rod(p,q,r,col){
  const a=this.proj(p),b=this.proj(q),wid=2*r*(a[3]+b[3])/2;
  this.items.push([(a[2]+b[2])/2,g=>{
   g.lineCap='round';g.strokeStyle=shade(col,this.night?.55:.62);g.lineWidth=wid+1.6;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
   g.strokeStyle=col;g.lineWidth=wid;g.stroke()
  }])
 }
 bondRod(p,q,cp,cq,r){const m=vmul(vadd(p,q),.5);this.rod(p,m,r,cp);this.rod(m,q,r,cq)}
 line(p,q,col,width,dash,alpha=1,front){
  const a=this.proj(p),b=this.proj(q);
  this.items.push([front?1e3:(a[2]+b[2])/2+.6,g=>{g.globalAlpha=alpha;g.setLineDash(dash||[]);g.lineCap='round';g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);g.globalAlpha=1}])
 }
 arrow(p,q,col,width,offset=0,cross=true,front=false){
  const a=this.proj(p),b=this.proj(q);let dx=b[0]-a[0],dy=b[1]-a[1];const L=hypot(dx,dy);if(L<4)return;
  dx/=L;dy/=L;const ox=-dy*offset,oy=dx*offset,hw=4+width*1.6;
  this.items.push([front?2e3:max(a[2],b[2])+.8,g=>{
   const x0=a[0]+ox,y0=a[1]+oy,x1=b[0]+ox,y1=b[1]+oy;
   g.strokeStyle=g.fillStyle=col;g.lineWidth=width;g.lineCap='round';
   g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-dx*hw,y1-dy*hw);g.stroke();
   if(cross){const cxp=x0+dx*hw*.9,cyp=y0+dy*hw*.9;g.beginPath();g.moveTo(cxp-dy*hw*.8,cyp+dx*hw*.8);g.lineTo(cxp+dy*hw*.8,cyp-dx*hw*.8);g.stroke()}
   g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-dx*hw*1.8-dy*hw,y1-dy*hw*1.8+dx*hw);g.lineTo(x1-dx*hw*1.8+dy*hw,y1-dy*hw*1.8-dx*hw);g.closePath();g.fill()
  }])
 }
 lobe(p,d,col){ // lone pair: translucent lobe with two electrons
  const tip=vadd(p,vmul(d,.78)),side=perp(d);
  const [x,y,z,k]=this.proj(tip),R=.3*k;
  const e1=this.proj(vadd(tip,vmul(side,.12))),e2=this.proj(vadd(tip,vmul(side,-.12)));
  this.items.push([z,g=>{g.fillStyle=rgba(col,.22);g.strokeStyle=rgba(col,.55);g.lineWidth=1;g.beginPath();g.ellipse(x,y,R,R*.82,0,0,T);g.fill();g.stroke();g.fillStyle=col;for(const e of [e1,e2]){g.beginPath();g.arc(e[0],e[1],max(1.6,.05*k),0,T);g.fill()}}])
 }
 poly(pts,fill,alpha=1,stroke,z){
  const P=pts.map(p=>this.proj(p));
  this.items.push([z??P.reduce((s,p)=>s+p[2],0)/P.length,g=>{g.globalAlpha=alpha;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.globalAlpha=1;g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}g.globalAlpha=1}])
 }
 text(p,s,col,dx=0,dy=0,font='600 15px Georgia,serif',bg){
  const [x,y]=this.proj(p);
  this.labels.push(g=>{g.font=font;g.textAlign='center';g.textBaseline='middle';
   if(bg){const w=g.measureText(s).width+8;g.fillStyle=bg;g.fillRect(x+dx-w/2,y+dy-10,w,20)}
   g.fillStyle=col;g.fillText(s,x+dx,y+dy)})
 }
}
function hex(c){c=c.replace('#','');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16))}
function rgba(c,a){const [r,g,b]=hex(c);return 'rgba('+r+','+g+','+b+','+a+')'}
function shade(c,k){const [r,g,b]=hex(c);return 'rgb('+round(r*k)+','+round(g*k)+','+round(b*k)+')'}
function mix(c,d,k){const a=hex(c),b=hex(d);return '#'+a.map((x,i)=>round(x+(b[i]-x)*k).toString(16).padStart(2,'0')).join('')}
const ink=()=>dark()?'#f9f6e9':'#122f32';
const dimCol=()=>dark()?'#b1c9c6':'#486362';
const ACC=()=>dark()?'#ff966e':'#bd4622';
const NEG='#d0402a',POS='#2f6fb5';
const IMFCOL={idid:()=>dark()?'#c9a3e0':'#83459c',pdpd:()=>dark()?'#8cc0f2':'#2f6fb5',hb:()=>'#d9622f',contact:()=>'#e0a020'};

let lastFrame=0;
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden||now-lastFrame<33)return;
 const dt=min(.1,(now-lastFrame)/1000);lastFrame=now;
 for(const v of viewers){
  if(!v.visible||!v.c.clientWidth)continue;
  const spin=v.spin&&!reduce.matches&&!v.ptr.size;
  if(spin)v.yaw+=dt*.32;
  if(v.animated&&!reduce.matches){v.t+=dt;v.step&&v.step(dt)}
  if(spin||(v.animated&&!reduce.matches))v.draw()
 }
}
function zoomButtons(el,v){
 el.innerHTML='<button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Reset view"><svg viewBox="0 0 24 24"><path d="M4 10a9 6 0 1 1 0 4m-1-9v6h6"/></svg></button>';
 const [a,b,c]=el.children;a.onclick=()=>v.setZoom(v.zoom*1.25);b.onclick=()=>v.setZoom(v.zoom/1.25);c.onclick=()=>v.reset()
}

/* ---------- module 1: shape and polarity ---------- */
const SHAPES=[
 {id:'Cl2',f:'Cl₂',name:['Chlorine','氯气'],mol:()=>diatomic('Cl','Cl',1.99),shape:['Linear (diatomic)','直线形（双原子）'],angle:'180°',pairs:null,
  note:['Both atoms are the same, so Δχ = 0. The bond is non-polar and so is the molecule.','两个原子相同，Δχ = 0，键无极性，分子也没有极性。']},
 {id:'HCl',f:'HCl',name:['Hydrogen chloride','氯化氢'],mol:()=>diatomic('H','Cl',1.27),shape:['Linear (diatomic)','直线形（双原子）'],angle:'180°',pairs:null,
  note:['Cl is more electronegative, so it pulls the bonding pair towards itself: Cl is δ−, H is δ+. A single polar bond always gives a polar molecule.','Cl 的电负性更大，把共用电子对拉向自己，Cl 带 δ−，H 带 δ+。只有一个极性键的分子一定有极性。']},
 {id:'CO2',f:'CO₂',name:['Carbon dioxide','二氧化碳'],mol:()=>central('C',[['O',[1,0,0],1.16,2],['O',[-1,0,0],1.16,2]]),shape:['Linear','直线形'],angle:'180°',pairs:[2,0],
  note:['Each C=O bond is polar, but the linear shape is symmetrical: the two bond dipoles are equal and opposite, so they cancel. CO₂ is non-polar.','C=O 键有极性，但直线形结构对称，两个键的偶极大小相等、方向相反，相互抵消，所以 CO₂ 是非极性分子。']},
 {id:'H2O',f:'H₂O',name:['Water','水'],mol:water,shape:['Bent (non-linear)','V 形（角形）'],angle:'104.5°',pairs:[2,2],
  note:['Two lone pairs repel more strongly than bonding pairs, squeezing the H–O–H angle to 104.5°. The bent shape means the two O–H dipoles do not cancel: H₂O is polar.','两对孤对电子的排斥比成键电子对更强，把 H–O–H 键角压到 104.5°。V 形结构使两个 O–H 偶极无法抵消，水是极性分子。']},
 {id:'NH3',f:'NH₃',name:['Ammonia','氨'],mol:()=>central('N',pyramid(107).map(d=>['H',d,1.01]),1),shape:['Trigonal pyramidal','三角锥形'],angle:'107°',pairs:[3,1],
  note:['One lone pair pushes the three N–H bonds down into a pyramid (107°). The three N–H dipoles add up towards N: NH₃ is polar.','一对孤对电子把三个 N–H 键压成三角锥形（107°）。三个 N–H 偶极合成后指向 N，NH₃ 是极性分子。']},
 {id:'BF3',f:'BF₃',name:['Boron trifluoride','三氟化硼'],mol:()=>central('B',[90,210,330].map(a=>['F',[cos(a*PI/180),sin(a*PI/180),0],1.31])),shape:['Trigonal planar','平面三角形'],angle:'120°',pairs:[3,0],
  note:['The B–F bonds are very polar, but the trigonal planar shape is symmetrical, so the three dipoles cancel: BF₃ is non-polar.','B–F 键极性很强，但平面三角形结构对称，三个偶极相互抵消，BF₃ 是非极性分子。']},
 {id:'CH4',f:'CH₄',name:['Methane','甲烷'],mol:()=>central('C',TETUP.map(d=>['H',d,1.09])),shape:['Tetrahedral','正四面体'],angle:'109.5°',pairs:[4,0],
  note:['C–H bonds are only slightly polar (Δχ = 0.35), and the tetrahedral shape is symmetrical, so the dipoles cancel: CH₄ is non-polar.','C–H 键极性很弱（Δχ = 0.35），而且正四面体结构对称，偶极相互抵消，CH₄ 是非极性分子。']},
 {id:'CCl4',f:'CCl₄',name:['Tetrachloromethane','四氯化碳'],mol:()=>central('C',TETUP.map(d=>['Cl',d,1.77])),shape:['Tetrahedral','正四面体'],angle:'109.5°',pairs:[4,0],
  note:['Four polar C–Cl bonds point to the corners of a regular tetrahedron, so the dipoles cancel: CCl₄ is non-polar even though its bonds are polar.','四个极性 C–Cl 键指向正四面体的四个顶点，偶极相互抵消。虽然键有极性，CCl₄ 仍是非极性分子。']},
 {id:'CHCl3',f:'CHCl₃',name:['Trichloromethane','三氯甲烷'],mol:()=>central('C',TETUP.map((d,i)=>[i?'Cl':'H',d,i?1.77:1.09])),shape:['Tetrahedral','四面体'],angle:'≈109.5°',pairs:[4,0],
  note:['Swap one Cl in CCl₄ for H and the symmetry is broken. The dipoles no longer cancel, so CHCl₃ is polar.','把 CCl₄ 中的一个 Cl 换成 H，对称性就被破坏，偶极不能抵消，CHCl₃ 是极性分子。']},
 {id:'SF6',f:'SF₆',name:['Sulfur hexafluoride','六氟化硫'],mol:()=>central('S',[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(d=>['F',d,1.56])),shape:['Octahedral','正八面体'],angle:'90°',pairs:[6,0],
  note:['Six polar S–F bonds point in opposite pairs, so every dipole is cancelled by the one opposite it: SF₆ is non-polar.','六个极性 S–F 键两两相对，每个偶极都被对面的偶极抵消，SF₆ 是非极性分子。']}
];
const molOpts={lp:true,bond:true,net:true,charge:true,en:false};
const TOGGLES=[['bond','Bond dipoles','键的偶极'],['net','Net dipole','分子偶极'],['charge','δ+ / δ−','部分电荷'],['lp','Lone pairs','孤对电子'],['en','χ values','电负性数值']];
let shapeIndex=3,shapeMol=SHAPES[3].mol();

function moleculeScene(v){
 const m=shapeMol,q=m.charges(),night=v.night,line=ink();
 const ctr=m.centre();
 for(const [i,j,o] of m.bonds){
  const a=m.atoms[i],b=m.atoms[j];
  if(o===2){const n=vmul(perp(vsub(b.p,a.p)),.11);v.bondRod(vadd(a.p,n),vadd(b.p,n),EL[a.el].c,EL[b.el].c,.065);v.bondRod(vsub(a.p,n),vsub(b.p,n),EL[a.el].c,EL[b.el].c,.065)}
  else v.bondRod(a.p,b.p,EL[a.el].c,EL[b.el].c,.1)
 }
 m.atoms.forEach((a,i)=>{
  let col=EL[a.el].c;
  if(molOpts.charge&&abs(q[i])>.05)col=mix(col,q[i]<0?NEG:POS,min(.55,abs(q[i])*.45));
  v.ball(a.p,EL[a.el].r,col);
  const out=vsub(a.p,ctr),dir=vlen(out)>.1?vnorm(out):[.8,.6,0],lab=vadd(a.p,vmul(dir,EL[a.el].r+.32));
  if(molOpts.charge&&abs(q[i])>.05)v.text(lab,q[i]<0?'δ−':'δ+',q[i]<0?(night?'#ff8e78':NEG):(night?'#8cc0f2':POS),0,0,'italic 700 17px Georgia,serif');
  if(molOpts.en)v.text(a.p,EL[a.el].en.toFixed(2),'#fff',0,0,'700 12px Consolas,monospace','rgba(0,0,0,.55)');
 });
 if(molOpts.lp)for(const [i,d] of m.lp)v.lobe(m.atoms[i].p,d,night?'#c9a3e0':'#83459c');
 if(molOpts.bond)for(const b of m.dipoles()){
  if(b.d<.01)continue;
  const A=m.atoms[b.i].p,B=m.atoms[b.j].p,[from,to]=b.v[0]*(B[0]-A[0])+b.v[1]*(B[1]-A[1])+b.v[2]*(B[2]-A[2])>0?[A,B]:[B,A];
  const mid=vmul(vadd(A,B),.5),dir=vnorm(vsub(to,from)),half=vlen(vsub(B,A))*(.14+.22*min(1,b.d/1.2));
  v.arrow(vsub(mid,vmul(dir,half)),vadd(mid,vmul(dir,half)),night?'#ffd36b':'#b07000',2.6,17,true)
 }
 if(molOpts.net){
  const n=m.net(),L=vlen(n);
  if(L>.05){const d=vnorm(n),len=.75+L*.55;v.arrow(vsub(ctr,vmul(d,len*.6)),vadd(ctr,vmul(d,len)),ACC(),4,0,true,true);v.text(vadd(ctr,vmul(d,len+.3)),'μ',ACC(),0,0,'italic 700 20px Georgia,serif')}
  else v.text(vadd(ctr,[0,-v.radius*.82,0]),'net dipole = 0',dimCol(),0,0,'600 14px Consolas,monospace')
 }
}
function radiusOf(m,extra=.9){return max(1.6,...m.atoms.map(a=>vlen(vsub(a.p,m.centre()))+EL[a.el].r))+extra}

function shapeInfo(){
 const s=SHAPES[shapeIndex],m=shapeMol,net=vlen(m.net()),polar=net>.05;
 const rows=[];const seen=new Set();
 for(const b of m.dipoles()){
  const A=m.atoms[b.i].el,B=m.atoms[b.j].el,key=A+B;if(seen.has(key))continue;seen.add(key);
  const kind=b.d<.01?['non-polar','无极性']:b.d<.5?['slightly polar','弱极性']:['polar','极性'];
  const neg=EL[A].en>EL[B].en?A:B;
  rows.push('<tr><td>'+A+'–'+B+'</td><td>'+EL[A].en.toFixed(2)+' / '+EL[B].en.toFixed(2)+'</td><td>'+b.d.toFixed(2)+'</td><td>'+bi(kind)+(b.d>.01?'<span class="cn">'+neg+' 带 δ−</span>':'')+'</td></tr>');
 }
 const pairs=s.pairs?'<dt>Electron pairs '+cn('电子对')+'</dt><dd>'+s.pairs[0]+' bonding · '+s.pairs[1]+' lone '+cn('（成键 '+s.pairs[0]+'，孤对 '+s.pairs[1]+'）')+'</dd>':'';
 $('molInfo').innerHTML='<div class="number">'+s.f+'</div><h3>'+s.name[0]+cn(s.name[1])+'</h3>'+
 '<dl class="facts"><dt>Shape '+cn('形状')+'</dt><dd>'+bi(s.shape)+'</dd><dt>Bond angle '+cn('键角')+'</dt><dd>'+s.angle+'</dd>'+pairs+'</dl>'+
 '<div class="verdict '+(polar?'polar':'nonpolar')+'">'+(polar?'Polar molecule '+cn('极性分子'):'Non-polar molecule '+cn('非极性分子'))+'</div>'+
 '<p class="note">'+s.note[0]+cn(s.note[1])+'</p>'+
 '<table class="bonds"><thead><tr><th>Bond</th><th>χ</th><th>Δχ</th><th>Bond type</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
 '<div class="tags"><span class="tag">Electronegativity'+cn('电负性')+'</span><span class="tag">Bond polarity'+cn('键的极性')+'</span><span class="tag">VSEPR shape'+cn('价层电子对互斥')+'</span><span class="tag">Net dipole'+cn('分子偶极')+'</span></div>'+
 '<div class="scale"><div class="scale-title">Pauling electronegativity χ <span class="cn">鲍林电负性</span></div><div class="scale-bar">'+
 ['H','B','C','S','N','Br','Cl','O','F'].map(e=>'<span class="'+(m.atoms.some(a=>a.el===e)?'on':'')+'" style="left:'+((EL[e].en-1.9)/2.2*100).toFixed(1)+'%;height:'+(e==='S'||e==='N'?84:44)+'px"><b>'+e+'</b>'+EL[e].en.toFixed(2)+'</span>').join('')+
 '</div><div class="scale-ends"><span>less electronegative '+cn('电负性小')+'</span><span>more '+cn('电负性大')+'</span></div></div>';
}
function pickShape(i){
 shapeIndex=i;shapeMol=SHAPES[i].mol();
 molView.radius=radiusOf(shapeMol,.75);molView.reset();
 document.querySelectorAll('#molPicker .chip').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 shapeInfo()
}
const molView=new Viewer($('molCanvas'),moleculeScene,{yaw:.5,pitch:.3});
$('molPicker').innerHTML=SHAPES.map((s,i)=>'<button class="chip" aria-pressed="false">'+s.f+'<small>'+s.shape[0]+cn(' '+s.shape[1])+'</small></button>').join('');
$('molPicker').querySelectorAll('.chip').forEach((b,i)=>b.onclick=()=>pickShape(i));
$('molToggles').innerHTML=TOGGLES.map(([k,en,zh])=>'<button class="toggle" data-k="'+k+'" aria-pressed="'+molOpts[k]+'">'+en+' '+cn(zh)+'</button>').join('');
$('molToggles').onclick=e=>{const b=e.target.closest('.toggle');if(!b)return;const k=b.dataset.k;molOpts[k]=!molOpts[k];b.setAttribute('aria-pressed',molOpts[k]);molView.draw()};
zoomButtons(document.querySelector('[data-for=molCanvas]'),molView);

/* ---------- module 2: intermolecular forces ---------- */
const SUB={
 F2:{f:'F₂',name:['Fluorine','氟气'],mp:-219.7,bp:-188.1,imf:['idid'],col:'#94d35e',build:()=>halogenRows('F',1.42)},
 Cl2:{f:'Cl₂',name:['Chlorine','氯气'],mp:-101.5,bp:-34.0,imf:['idid'],col:'#32b04a',build:()=>halogenRows('Cl',1.99)},
 Br2:{f:'Br₂',name:['Bromine','溴'],mp:-7.2,bp:58.8,imf:['idid'],col:'#a8382a',build:()=>halogenRows('Br',2.28)},
 HCl:{f:'HCl',name:['Hydrogen chloride','氯化氢'],mp:-114.2,bp:-85.1,imf:['idid','pdpd'],col:'#32b04a',build:hclRows},
 pentane:{short:'Pentane',f:'CH₃(CH₂)₃CH₃',name:['Pentane','正戊烷'],mp:-129.8,bp:36.1,imf:['idid'],col:'#7d8a96',build:()=>stack(chain(5),[0,0,4.0],false,'contact')},
 neopentane:{short:'2,2-dimethylpropane',f:'C(CH₃)₄',name:['2,2-dimethylpropane','新戊烷'],mp:-16.6,bp:9.5,imf:['idid'],col:'#a3a07a',build:neoPair},
 butane:{short:'Butane',f:'CH₃CH₂CH₂CH₃',name:['Butane','丁烷'],mp:-138.3,bp:-0.5,imf:['idid'],col:'#7d8a96',build:()=>stack(chain(4),[0,0,4.0],false,'contact')},
 propanone:{short:'Propanone',f:'CH₃COCH₃',name:['Propanone','丙酮'],mp:-94.9,bp:56.1,imf:['idid','pdpd'],col:'#d77a52',build:()=>stack(propanone(),[0,1.22,3.5],true,'pdpd')},
 water:{f:'H₂O',name:['Water','水'],mp:0,bp:100,imf:['idid','pdpd','hb'],col:'#4f8fd8',build:()=>network(water,2.8,'hb')},
 H2S:{f:'H₂S',name:['Hydrogen sulfide','硫化氢'],mp:-85.5,bp:-60.3,imf:['idid','pdpd'],col:'#e6c235',build:()=>network(sulfane,4.0,'pdpd')},
 ethanol:{short:'Ethanol',f:'CH₃CH₂OH',name:['Ethanol','乙醇'],mp:-114.1,bp:78.4,imf:['idid','pdpd','hb'],col:'#c9744a',build:ethanolChain},
 methoxy:{short:'Methoxymethane',f:'CH₃OCH₃',name:['Methoxymethane','甲醚'],mp:-141.5,bp:-24.0,imf:['idid','pdpd'],col:'#b59a6a',build:()=>stack(methoxymethane(),[0,-.81,3.6],true,'pdpd')}
};
const short=s=>s.short||s.f;
const IMF={idid:['id–id','瞬时偶极–诱导偶极'],pdpd:['pd–pd','永久偶极–永久偶极'],hb:['hydrogen bond','氢键']};

function halogenRows(el,l){
 const mols=[],gap=EL[el].vdw*2-.2,dy=EL[el].vdw*1.95;
 for(let r=0;r<2;r++)for(let c=0;c<2;c++){const m=diatomic(el,el,l).map(p=>p,[(c-.5)*(l+gap),(r-.5)*dy,0]);m.phase=r;m.order=c;mols.push(m)}
 return {mols,flicker:true,links:[]}
}
function hclRows(){
 const l=1.27,mols=[],gap=2.6,dy=3.3;
 for(let r=0;r<2;r++)for(let c=0;c<2;c++){const flip=r?(p=>[-p[0],p[1],p[2]]):(p=>p);mols.push(diatomic('H','Cl',l).map(flip,[(c-.5)*(l+gap),(r-.5)*dy,0]))}
 return {mols,links:autoLinks(mols,'pdpd',3.4)}
}
function stack(m,shift,antiparallel,type){
 const second=antiparallel?m.map(p=>[-p[0],-p[1],p[2]],shift):m.map(p=>p,shift);
 const both=[m,second],c=vmul(vadd(m.centre(),second.centre()),.5),mols=both.map(x=>x.map(p=>vsub(p,c)));
 return {mols,links:type==='contact'?contacts(mols):autoLinks(mols,'pdpd',4.4)}
}
function neoPair(){ // two near-spherical molecules meet at their outermost H atoms
 const n=neopentane(),far=n.atoms.map(a=>vlen(a.p)),tip=n.atoms[far.indexOf(max(...far))].p;
 const mols=[n.map(rotFromTo(tip,[1,0,0]),[-3.4,0,0]),n.map(rotFromTo(tip,[-1,0,0]),[3.4,0,0])];
 return {mols,links:contacts(mols)}
}
function contacts(mols,cut=2.75,type='contact'){
 const out=[];
 mols[0].atoms.forEach((a,i)=>{if(a.el!=='H')return;mols[1].atoms.forEach((b,j)=>{if(b.el==='H'&&vlen(vsub(a.p,b.p))<cut)out.push({a:[0,i],b:[1,j],type})})});
 return out
}
function polarSites(m){ // δ− heteroatoms and the less electronegative atoms bonded to them (δ+)
 if(m.sites)return m.sites;
 const q=m.charges(),neg=new Set(),pos=new Set();
 m.atoms.forEach((a,i)=>{if(a.el!=='C'&&a.el!=='H'&&q[i]<-.3){neg.add(i);for(const j of m.nb(i))if(EL[m.atoms[j].el].en<EL[a.el].en)pos.add(j)}});
 return m.sites={neg,pos}
}
function autoLinks(mols,type,cut){ // δ+ atom of one molecule to δ− atom of another
 const out=[];
 mols.forEach((m,mi)=>polarSites(m).neg.forEach(i=>{
  const a=m.atoms[i];
  mols.forEach((n,ni)=>{if(ni===mi)return;let best=null,bd=cut;polarSites(n).pos.forEach(j=>{const d=vlen(vsub(a.p,n.atoms[j].p));if(d<bd){bd=d;best=j}});if(best!=null)out.push({a:[ni,best],b:[mi,i],type})})
 }));
 return out
}
function attach(placed,mol,local,target,pos,anchorLocal){
 // rotate mol so vector `local` points along `target`, anchor atom at `pos`; spin to avoid clashes
 const R1=rotFromTo(local,target);let best=null,score=-1;
 for(let k=0;k<24;k++){
  const R=p=>rotAxis(R1(p),vnorm(target),k*T/24),t=vsub(pos,R(anchorLocal)),cand=mol.map(R,t);
  let md=1e9;for(const m of placed)for(const a of m.atoms)for(const b of cand.atoms)md=min(md,vlen(vsub(a.p,b.p)));
  if(md>score){score=md;best=cand}
 }
 return best
}
function network(make,dist,type){
 const c=make(),O=c.atoms[0].p,mols=[c],links=[];
 const H=c.nb(0);
 for(const h of H){ // central H donates to a neighbour lone pair
  const d=vnorm(vsub(c.atoms[h].p,O)),n=make();
  mols.push(attach(mols,n,n.lp[0][1],vmul(d,-1),vmul(d,dist),[0,0,0]));links.push({a:[0,h],b:[mols.length-1,0],type,lp:true})
 }
 for(const [,d] of c.lp){ // neighbour H donates to central lone pair
  const n=make(),h=n.nb(0)[0],dl=vnorm(n.atoms[h].p);
  mols.push(attach(mols,n,dl,vmul(d,-1),vmul(d,dist),[0,0,0]));links.push({a:[mols.length-1,h],b:[0,0],type,lp:true})
 }
 return {mols,links}
}
function ethanolChain(){
 const first=ethanol(),ctr=first.centre(),mols=[first.map(p=>vsub(p,ctr))],links=[];
 for(let k=0;k<2;k++){
  const m=mols[mols.length-1],o=m.atoms.findIndex(a=>a.el==='O'),h=m.nb(o).find(j=>m.atoms[j].el==='H');
  const d=vnorm(vsub(m.atoms[h].p,m.atoms[o].p)),n=ethanol(),no=n.atoms.findIndex(a=>a.el==='O');
  mols.push(attach(mols,n,n.lp[0][1],vmul(d,-1),vadd(m.atoms[o].p,vmul(d,2.8)),n.atoms[no].p));
  links.push({a:[mols.length-2,h],b:[mols.length-1,no],type:'hb',lp:true})
 }
 const c=vmul(mols.reduce((s,m)=>vadd(s,m.centre()),[0,0,0]),1/mols.length);
 return {mols:mols.map(m=>m.map(p=>vsub(p,c))),links}
}

const PAIRS=[
 {type:'idid',tab:['Number of electrons','电子数'],a:'Cl2',b:'Br2',legend:['idid'],
  tags:[['Number of electrons','电子数'],['Polarisability of the electron cloud','电子云可极化性'],['Non-polar molecules: id–id only','非极性分子只有 id–id']],
  why:[['Both molecules are non-polar, so the only IMF is id–id.','两者都是非极性分子，分子间只有 id–id 作用力。'],
   ['Electrons move constantly, so for an instant the cloud is uneven: a temporary dipole. It induces a dipole in the next molecule, and the two attract. Watch the δ+ / δ− flicker.','电子不停运动，某一瞬间电子云分布不均，形成瞬时偶极；它诱导相邻分子产生偶极，两者相互吸引。注意观察 δ+ / δ− 的闪动。'],
   ['Br₂ has more electrons (70 vs 34): a larger cloud that is more easily distorted, so bigger temporary and induced dipoles and stronger id–id forces.','Br₂ 的电子更多（70 对 34），电子云更大、更容易变形，瞬时偶极和诱导偶极更大，id–id 作用力更强。'],
   ['More energy is needed to overcome stronger id–id forces, so Br₂ has the higher boiling point. At 25 °C, Cl₂ is a gas but Br₂ is a liquid.','克服更强的 id–id 作用力需要更多能量，所以 Br₂ 沸点更高。25 °C 时 Cl₂ 是气体，Br₂ 是液体。']],
  template:['Br₂ has more electrons than Cl₂, so the instantaneous dipole–induced dipole forces between Br₂ molecules are stronger. More energy is needed to overcome these forces, so Br₂ has the higher boiling point.','Br₂ 的电子数比 Cl₂ 多 → Br₂ 分子间的 id–id 作用力更强 → 克服它需要更多能量 → 沸点更高。']},
 {type:'idid',tab:['Points of contact','接触点'],a:'pentane',b:'neopentane',legend:['contact'],
  tags:[['Points of contact','接触点'],['Surface area of contact','接触面积'],['Branched vs unbranched isomers','支链与直链异构体']],
  why:[['Both are C₅H₁₂ with 42 electrons each, so the difference is not the number of electrons.','两者都是 C₅H₁₂，各有 42 个电子，差别不在电子数。'],
   ['Pentane is unbranched: its molecules can lie side by side, touching along their whole length. The yellow dots mark the close H···H points of contact.','正戊烷是直链，分子可以并排靠在一起，整条链都能接触。黄色圆点标出相距很近的 H···H 接触点。'],
   ['2,2-dimethylpropane is branched and almost spherical, so neighbouring molecules touch at only a few points. Try space-filling view.','新戊烷有支链，接近球形，相邻分子只有少数几个接触点。切换到比例模型看得更清楚。'],
   ['Fewer points of contact means weaker id–id forces, so 2,2-dimethylpropane boils lower (9.5 °C vs 36.1 °C). Its melting point is higher only because the compact spheres pack neatly into a solid.','接触点越少，id–id 作用力越弱，所以新戊烷沸点更低（9.5 °C 对 36.1 °C）。它熔点反而更高，是因为球形分子在固体中堆积得更紧密。']],
  template:['Both have the same number of electrons. Pentane is unbranched, so its molecules have more points of contact (a larger surface area of contact) than 2,2-dimethylpropane. The id–id forces between pentane molecules are stronger and need more energy to overcome, so pentane has the higher boiling point.','电子数相同；正戊烷为直链，分子间接触点更多（接触面积更大）→ id–id 作用力更强 → 克服需要更多能量 → 沸点更高。']},
 {type:'pdpd',tab:['Same electrons, polar vs non-polar','电子数相同，极性对比'],a:'F2',b:'HCl',legend:['idid','pdpd'],
  tags:[['Permanent dipole','永久偶极'],['Electronegativity difference','电负性差'],['Compare molecules with equal electrons','控制电子数相同']],
  why:[['F₂ and HCl both have 18 electrons, so their id–id forces are similar.','F₂ 和 HCl 都有 18 个电子，id–id 作用力相近。'],
   ['Cl (3.16) is more electronegative than H (2.20), so HCl has a permanent dipole: Hδ+–Clδ−. F₂ has none.','Cl（3.16）的电负性大于 H（2.20），HCl 有永久偶极 Hδ+–Clδ−；F₂ 没有。'],
   ['The δ+ H of one HCl molecule attracts the δ− Cl of the next: permanent dipole–permanent dipole forces, on top of id–id.','一个 HCl 分子的 δ+ H 吸引相邻分子的 δ− Cl，在 id–id 之外又多了 pd–pd 作用力。'],
   ['Stronger total IMF, so HCl boils at −85 °C while F₂ boils at −188 °C.','分子间作用力总和更强，所以 HCl 沸点 −85 °C，远高于 F₂ 的 −188 °C。']],
  template:['F₂ and HCl have the same number of electrons, so similar id–id forces. HCl is polar because Cl is more electronegative than H, so there are also permanent dipole–permanent dipole forces between HCl molecules. More energy is needed to overcome the IMFs, so HCl has the higher boiling point.','电子数相同 → id–id 相近；HCl 为极性分子（Cl 电负性大于 H）→ 还存在 pd–pd 作用力 → 分子间作用力更强 → 沸点更高。']},
 {type:'pdpd',tab:['Polar C=O','极性 C=O 键'],a:'butane',b:'propanone',legend:['contact','pdpd'],
  tags:[['Permanent dipole','永久偶极'],['Polar functional group','极性官能团'],['Bigger dipole, stronger pd–pd','偶极越大 pd–pd 越强']],
  why:[['Butane (34 electrons) and propanone (32 electrons) have similar id–id forces.','丁烷（34 个电子）和丙酮（32 个电子）的 id–id 作用力相近。'],
   ['Butane is non-polar. Propanone has a strongly polar C=O bond (Δχ = 0.89) and an unsymmetrical shape, so it has a permanent dipole.','丁烷是非极性分子；丙酮有强极性的 C=O 键（Δχ = 0.89），结构不对称，因此有永久偶极。'],
   ['Neighbouring propanone molecules line up antiparallel: Cδ+ of one attracts Oδ− of the other (blue dashes).','相邻丙酮分子反向排列：一个分子的 Cδ+ 吸引另一个分子的 Oδ−（蓝色虚线）。'],
   ['The extra pd–pd forces make propanone a liquid at room temperature (b.p. 56 °C) while butane is a gas (b.p. −0.5 °C).','额外的 pd–pd 作用力使丙酮在室温下是液体（沸点 56 °C），而丁烷是气体（沸点 −0.5 °C）。']],
  template:['Propanone and butane have a similar number of electrons, so similar id–id forces. Propanone has a polar C=O bond and is a polar molecule, so there are also permanent dipole–permanent dipole forces between its molecules. More energy is needed to overcome them, so propanone has the higher boiling point.','电子数相近 → id–id 相近；丙酮含极性 C=O 键，是极性分子 → 另有 pd–pd 作用力 → 沸点更高。']},
 {type:'hb',tab:['Anomalous boiling point of water','水的沸点反常'],a:'water',b:'H2S',legend:['hb','pdpd'],
  tags:[['H bonded to N, O or F','H 与 N/O/F 相连'],['Lone pair on N, O or F','N/O/F 上的孤对电子'],['Anomalous b.p. of water','水的沸点反常']],
  why:[['H₂S has more electrons (18 vs 10), so it has stronger id–id forces. Yet water boils 160 °C higher.','H₂S 的电子更多（18 对 10），id–id 作用力更强，但水的沸点反而高 160 °C。'],
   ['O is very electronegative (3.44) and small, so the H in O–H is strongly δ+. It is attracted to a lone pair on the O of a neighbouring molecule: a hydrogen bond (orange dashes).','O 电负性很大（3.44）且原子小，O–H 中的 H 带较强的 δ+，被相邻分子 O 上的孤对电子吸引，形成氢键（橙色虚线）。'],
   ['Each water molecule has 2 δ+ H atoms and 2 lone pairs, so it can form up to 4 hydrogen bonds (rotate the model to count them).','每个水分子有 2 个 δ+ H 和 2 对孤对电子，最多可形成 4 个氢键（旋转模型数一数）。'],
   ['S (2.58) is barely more electronegative than H, so H₂S cannot form hydrogen bonds: only weak pd–pd and id–id.','S（2.58）的电负性与 H 相差很小，H₂S 不能形成氢键，只有较弱的 pd–pd 和 id–id。']],
  template:['Water molecules form hydrogen bonds: H is bonded to the highly electronegative O atom, and the δ+ H is attracted to a lone pair on the O of another water molecule. H₂S has only id–id and pd–pd forces, which are weaker. More energy is needed to overcome the hydrogen bonds, so H₂O has the higher boiling point even though it has fewer electrons.','水分子间有氢键（H 与电负性很大的 O 相连，δ+ 的 H 被另一水分子 O 上的孤对电子吸引）；H₂S 只有较弱的 id–id 和 pd–pd → 克服氢键需要更多能量 → 水的沸点更高（尽管电子更少）。']},
 {type:'hb',tab:['Isomers: with or without O–H','同分异构体：有无 O–H'],a:'ethanol',b:'methoxy',legend:['hb','pdpd'],
  tags:[['O–H group','O–H 基团'],['Isomers C₂H₆O','同分异构体 C₂H₆O'],['No H on O, no H-bond','O 上无 H 则无氢键']],
  why:[['Both are C₂H₆O with 26 electrons, so their id–id forces are similar.','两者都是 C₂H₆O，各有 26 个电子，id–id 作用力相近。'],
   ['Ethanol has an O–H group: its δ+ H forms a hydrogen bond with a lone pair on the O of the next molecule, making chains.','乙醇有 O–H 基团，其 δ+ H 与下一个分子 O 上的孤对电子形成氢键，连成链状。'],
   ['In methoxymethane every H is bonded to C, not O. It is polar (pd–pd) but cannot hydrogen bond with itself.','甲醚中所有 H 都连在 C 上而不是 O 上。它有极性（有 pd–pd），但分子之间不能形成氢键。'],
   ['Hydrogen bonds are stronger, so ethanol boils at 78 °C and methoxymethane at −24 °C.','氢键更强，所以乙醇沸点 78 °C，而甲醚只有 −24 °C。']],
  template:['Ethanol has an –OH group, so hydrogen bonds form between its molecules. In methoxymethane no H is bonded to O, so there are only pd–pd and id–id forces, which are weaker. More energy is needed to overcome the hydrogen bonds, so ethanol has the higher boiling point.','乙醇含 –OH，分子间形成氢键；甲醚中 H 都连在 C 上，只有 pd–pd 和 id–id → 乙醇分子间作用力更强 → 沸点更高。']}
];

const imfState={pair:0,view:'micro',style:'ball',temp:25};
const stateOf=(s,t)=>t<s.mp?'solid':t<s.bp?'liquid':'gas';
const STATE={solid:['solid','固体'],liquid:['liquid','液体'],gas:['gas','气体']};

function microScene(sub){
 return v=>{
  const sc=sub.scene,night=v.night,fill=imfState.style==='fill';
  const t=v.t;
  sc.mols.forEach((m,mi)=>{
   let inst=0;
   if(sc.flicker){inst=sin(t*2.2-m.order*.9)*(m.phase?-1:1);}
   if(!fill)for(const [i,j,o] of m.bonds){const a=m.atoms[i],b=m.atoms[j];v.bondRod(a.p,b.p,EL[a.el].c,EL[b.el].c,o===2?.13:.09)}
   m.atoms.forEach((a,i)=>{
    v.ball(a.p,fill?EL[a.el].vdw*.95:EL[a.el].r,EL[a.el].c);
    if(sc.flicker){
     const side=i===0?-1:1,k=inst*side; // k>0: electron-rich end
     v.cloud(a.p,EL[a.el].vdw*1.25,k>0?'#8a5ad0':'#5aa0e0',.12+.22*max(0,k));
     if(abs(inst)>.45)v.text(vadd(a.p,[0,EL[a.el].vdw*.95+.15,0]),k>0?'δ−':'δ+',k>0?(night?'#ff8e78':NEG):(night?'#8cc0f2':POS),0,0,'italic 700 15px Georgia,serif')
    }else{
     const ps=polarSites(m),neg=ps.neg.has(i);
     if(neg||ps.pos.has(i))v.text(vadd(a.p,[0,(fill?EL[a.el].vdw:EL[a.el].r)+.28,0]),neg?'δ−':'δ+',neg?(night?'#ff8e78':NEG):(night?'#8cc0f2':POS),0,0,'italic 700 14px Georgia,serif')
    }
   });
   if(!fill&&sc.lp)for(const [i,d] of m.lp)v.lobe(m.atoms[i].p,d,night?'#c9a3e0':'#83459c');
  });
  if(sc.flicker){ // temporary/induced dipole attractions between neighbours
   const a=abs(sin(t*2.2));
   for(const m of sc.mols)for(const n of sc.mols){
    if(m===n)continue;
    if(m.phase===n.phase&&n.order===m.order+1)v.line(m.atoms[1].p,n.atoms[0].p,IMFCOL.idid(),2.5,[3,5],.3+.6*a,true);
    if(m.order===n.order&&m.phase===0&&n.phase===1)for(const i of [0,1])v.line(m.atoms[i].p,n.atoms[i].p,IMFCOL.idid(),2,[3,5],.25+.5*a,true)
   }
  }
  for(const L of sc.links){
   const A=sc.mols[L.a[0]].atoms[L.a[1]].p,B=sc.mols[L.b[0]].atoms[L.b[1]].p;
   if(L.type==='contact'){const mid=vmul(vadd(A,B),.5);v.line(A,B,IMFCOL.contact(),1.5,[2,3],.9,true);v.ball(mid,.13,'#f0b020',1);v.items[v.items.length-1][0]=1e3}
   else{
    const col=IMFCOL[L.type](),w=L.type==='hb'?3.4:2.2;
    const end=L.lp?vadd(B,vmul(vnorm(vsub(A,B)),fill?EL[sc.mols[L.b[0]].atoms[L.b[1]].el].vdw*.9:.45)):B;
    v.line(A,end,col,w,L.type==='hb'?[7,5]:[4,5],1,true)
   }
  }
 }
}

function makeBulk(sub){
 const n=64,sites=[],p=[],vel=[];
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)sites.push([(i-1.5)*.21,-.9+.105+j*.21,(k-1.5)*.21]);
 for(let i=0;i<n;i++){p.push(sites[i].slice());vel.push([0,0,0])}
 return {sites,p,vel,n}
}
function stepBulk(b,sub,dt,temp=imfState.temp){
 const st=stateOf(sub,temp),K=(temp+273.15)/300,R=.088,lim=.92-R;
 for(let i=0;i<b.n;i++){
  const p=b.p[i],v=b.vel[i];
  if(st==='solid'){
   const amp=.012+.028*min(1,max(0,(temp-sub.mp+60)/60));
   for(let k=0;k<3;k++){p[k]+=(b.sites[i][k]+(random()-.5)*amp*2-p[k])*min(1,dt*10);v[k]=0}
   continue
  }
  const gas=st==='gas',vmax=(gas?1.5:.38)*sqrt(K);
  for(let k=0;k<3;k++)v[k]+=(random()-.5)*(gas?.6:2.2)*dt*6;
  if(!gas)v[1]-=2.4*dt;
  const sp=vlen(v);if(sp>vmax)for(let k=0;k<3;k++)v[k]*=vmax/sp;
  if(gas&&sp<vmax*.6)for(let k=0;k<3;k++)v[k]*=1.08;
  for(let k=0;k<3;k++){p[k]+=v[k]*dt;if(p[k]<-lim){p[k]=-lim;v[k]=abs(v[k])}if(p[k]>lim){p[k]=lim;v[k]=-abs(v[k])}}
 }
 if(st!=='solid')for(let i=0;i<b.n;i++)for(let j=i+1;j<b.n;j++){
  const d=vsub(b.p[j],b.p[i]),L=vlen(d);
  if(L<2*R&&L>1e-6){const push=vmul(d,(2*R-L)/L*.5);b.p[i]=vsub(b.p[i],push);b.p[j]=vadd(b.p[j],push)}
 }
}
function macroScene(sub){
 return v=>{
  const b=sub.bulk,c=v.night?'#8fb3b0':'#90a39e';
  const E=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  for(const [i,j] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]){
   const a=E[i].map(x=>x*.95),bb=E[j].map(x=>x*.95);v.line(a,bb,c,1.2,null,.8)
  }
  for(const p of b.p)v.ball(p,.088,sub.col);
 }
}

const pairViews=[];
function buildPairStages(){
 $('pairStages').innerHTML=[0,1].map(i=>'<figure class="stage"><div class="hint"><svg viewBox="0 0 24 24"><path d="M4 10a9 6 0 1 1 0 4m-1-9v6h6"/></svg>Drag to rotate<span class="cn"> · 拖动旋转</span></div><canvas id="pair'+i+'"></canvas><div class="zoom" id="pz'+i+'"></div><figcaption><div id="pc'+i+'"></div><span class="state" id="ps'+i+'"></span></figcaption></figure>').join('');
 for(const i of [0,1]){
  const v=new Viewer($('pair'+i),()=>{},{yaw:.35,pitch:.32,animated:true});
  v.step=dt=>{const s=v.sub;if(s&&imfState.view==='macro')stepBulk(s.bulk,s,dt)};
  zoomButtons($('pz'+i),v);pairViews.push(v)
 }
}
function setScenes(){
 const P=PAIRS[imfState.pair];
 [P.a,P.b].forEach((key,i)=>{
  const s=SUB[key],v=pairViews[i];
  if(!s.scene)s.scene=s.build();
  if(!s.bulk)s.bulk=makeBulk(s);
  if(imfState.view==='macro')for(let k=0;k<45;k++)stepBulk(s.bulk,s,.033);
  v.sub=s;
  if(imfState.view==='micro'){
   v.scene=microScene(s);
   v.radius=max(...s.scene.mols.flatMap(m=>m.atoms.map(a=>vlen(a.p)+EL[a.el].vdw)))*.95;
  }else{v.scene=macroScene(s);v.radius=1.75}
  v.c.setAttribute('aria-label',s.name[0]+' '+imfState.view+' view. Drag or use arrow keys to rotate.');
  v.reset()
 });
 // shared camera so the two models are compared at the same scale
 if(imfState.view==='micro'){const r=max(pairViews[0].radius,pairViews[1].radius);pairViews.forEach(v=>{v.radius=r;v.draw()})}
}
function renderPair(){
 const P=PAIRS[imfState.pair],A=SUB[P.a],B=SUB[P.b];
 document.querySelectorAll('#pairPicker .chip').forEach((b,k)=>b.setAttribute('aria-pressed',k===imfState.pair));
 [A,B].forEach((s,i)=>{
  const e=(s.scene||(s.scene=s.build())).mols[0].electrons();
  const extra=P.a==='pentane'?' · '+s.scene.links.length+' contact points '+cn(s.scene.links.length+' 个接触点'):'';
  $('pc'+i).innerHTML='<strong>'+s.name[0]+cn(s.name[1])+'</strong><small>'+s.f+' · '+e+' electrons'+cn(' · '+e+' 个电子')+extra+'</small>'
 });
  const LEG={idid:['l-idid','Temporary / induced dipole attraction','瞬时偶极–诱导偶极吸引'],contact:['l-contact','Close H···H point of contact','H···H 接触点'],pdpd:['l-pdpd','Permanent dipole attraction δ+···δ−','永久偶极吸引'],hb:['l-hb','Hydrogen bond: δ+ H···lone pair','氢键：δ+ H···孤对电子']};
 $('legend').innerHTML=(imfState.view==='micro'?P.legend.map(k=>LEG[k]):[['','Macro view: 64 particles in a closed box at the chosen temperature.','宏观：所选温度下，密闭容器中的 64 个粒子']]).map(([c,en,zh])=>'<span class="'+c+'">'+(c?'<i></i>':'')+en+' '+cn(zh)+'</span>').join('');
 $('pairTags').innerHTML='<span class="tag '+P.type+'">'+bi(IMF[P.type])+'</span>'+P.tags.map(t=>'<span class="tag">'+bi(t)+'</span>').join('');
 const row=(h,f)=>'<tr><th>'+h+'</th><td>'+f(A,0)+'</td><td>'+f(B,1)+'</td></tr>';
 const hi=(x,y)=>x>y?' class="win"':'';
 $('compare').innerHTML='<thead><tr><th></th><th>'+short(A)+'</th><th>'+short(B)+'</th></tr></thead><tbody>'+
  row('Electrons '+cn('电子数'),s=>s.scene.mols[0].electrons())+
  row('IMF present '+cn('分子间作用力'),s=>s.imf.map(k=>'<span class="tag '+k+'">'+IMF[k][0]+'</span>').join(' '))+
  row('Melting point '+cn('熔点'),(s,i)=>s.mp.toFixed(1)+' °C')+
  '<tr><th>Boiling point '+cn('沸点')+'</th><td'+hi(A.bp,B.bp)+'>'+A.bp.toFixed(1)+' °C</td><td'+hi(B.bp,A.bp)+'>'+B.bp.toFixed(1)+' °C</td></tr>'+
  '<tr><th>State at <span id="tState">'+imfState.temp+'</span> °C '+cn('该温度下状态')+'</th><td id="st0"></td><td id="st1"></td></tr></tbody>';
 $('why').innerHTML=P.why.map(w=>'<li>'+w[0]+cn(w[1])+'</li>').join('');
 $('template').innerHTML=P.template[0]+cn(P.template[1]);
 marks();updateStates();setScenes()
}
function pct(t){const i=$('temp');return (t-i.min)/(i.max-i.min)*100}
function marks(){
 const P=PAIRS[imfState.pair],box=$('marks'),W=box.clientWidth||600,rows=[];
 const list=[P.a,P.b].flatMap(k=>{const s=SUB[k];return [['m.p.',s.mp],['b.p.',s.bp]].map(([l,t])=>({s,l,t,x:pct(t)/100*W,txt:short(s)+' '+l}))}).sort((a,b)=>a.x-b.x);
 for(const m of list){const w=m.txt.length*5.6+8;let r=0;while(rows[r]!=null&&rows[r]>m.x-w/2)r++;rows[r]=m.x+w/2;m.r=r}
 box.style.height=(rows.length*17+6)+'px';
 box.innerHTML=list.map(m=>'<i style="left:'+pct(m.t)+'%;top:'+m.r*17+'px;color:'+m.s.col+'">'+m.txt+'</i>').join('')
}
function updateStates(){
 const P=PAIRS[imfState.pair],t=imfState.temp;
 $('tempOut').textContent=t+' °C';if($('tState'))$('tState').textContent=t;
 [P.a,P.b].forEach((k,i)=>{const st=stateOf(SUB[k],t),h='<span class="state '+st+'">'+bi(STATE[st])+'</span>';$('ps'+i).className='state '+st;$('ps'+i).innerHTML=bi(STATE[st]);const c=$('st'+i);if(c)c.innerHTML=h});
 if(reduce.matches&&imfState.view==='macro')pairViews.forEach(v=>{if(v.sub){for(let k=0;k<90;k++)stepBulk(v.sub.bulk,v.sub,.033);v.draw()}})
}
const groupNames={idid:['id–id','瞬时偶极–诱导偶极'],pdpd:['pd–pd','永久偶极'],hb:['Hydrogen bond','氢键']};
$('pairPicker').innerHTML=['idid','pdpd','hb'].map(t=>'<div class="group"><span class="group-label">'+bi(groupNames[t])+'</span>'+PAIRS.map((P,i)=>P.type!==t?'':'<button class="chip" data-i="'+i+'" aria-pressed="false">'+short(SUB[P.a])+' vs '+short(SUB[P.b])+'<small>'+P.tab[0]+cn(' '+P.tab[1])+'</small></button>').join('')+'</div>').join('');
$('pairPicker').onclick=e=>{const b=e.target.closest('.chip');if(b){imfState.pair=+b.dataset.i;renderPair()}};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{imfState.view=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('styleSeg').style.visibility=imfState.view==='micro'?'':'hidden';renderPair()});
document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{imfState.style=b.dataset.style;document.querySelectorAll('[data-style]').forEach(x=>x.setAttribute('aria-pressed',x===b));pairViews.forEach(v=>v.draw())});
$('temp').oninput=e=>{imfState.temp=+e.target.value;updateStates()};
$('room').onclick=()=>{$('temp').value=25;imfState.temp=25;updateStates()};
buildPairStages();

/* ---------- page chrome ---------- */
function pref(key,v){try{key='caie.9702.22.'+key;if(v!=null)localStorage.setItem(key,v);return localStorage.getItem(key)}catch{return null}}
function language(en){root.classList.toggle('en',en);$('lang').setAttribute('aria-pressed',!en);$('lang').textContent=en?'中文':'中 / EN'}
$('lang').onclick=()=>{const hide=!root.classList.contains('en');language(hide);pref('zh',hide?'0':'1')};
$('theme').onclick=()=>{root.classList.toggle('dark');pref('theme',dark()?'dark':'light');viewers.forEach(v=>v.draw())};
language(pref('zh')==='0');
addEventListener('resize',()=>{viewers.forEach(v=>v.draw());marks()});
pickShape(3);renderPair();
requestAnimationFrame(loop);
