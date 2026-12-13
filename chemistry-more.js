'use strict';
/* Chemistry part 2: trends down a group, ice and water, properties from hydrogen bonding.
   Uses the renderer, molecules and particle model defined in chemistry.js. */
Object.assign(EL,{
 Si:{z:14,en:1.90,r:.50,vdw:2.10,c:'#d8b48a'},Ge:{z:32,en:2.01,r:.54,vdw:2.11,c:'#7fa0a0'},Sn:{z:50,en:1.96,r:.6,vdw:2.17,c:'#9aa0ac'},
 P:{z:15,en:2.19,r:.50,vdw:1.80,c:'#f08a30'},As:{z:33,en:2.18,r:.54,vdw:1.85,c:'#b57fd8'},Sb:{z:51,en:2.05,r:.6,vdw:2.06,c:'#9e63b5'},
 Se:{z:34,en:2.55,r:.54,vdw:1.90,c:'#f0a000'},Te:{z:52,en:2.10,r:.6,vdw:2.06,c:'#c87a10'},
 I:{z:53,en:2.66,r:.62,vdw:1.98,c:'#8044a8'},At:{z:85,en:2.20,r:.66,vdw:2.02,c:'#6b5a48'}
});
const cssVar=n=>getComputedStyle(root).getPropertyValue(n).trim();

/* ---------- builders for the trend substances ---------- */
function hxRows(el,l,type){
 const mols=[],gap=EL[el].vdw+.9,dy=EL[el].vdw*1.9;
 for(let r=0;r<2;r++)for(let c=0;c<2;c++){const flip=r?(p=>[-p[0],p[1],p[2]]):(p=>p);mols.push(diatomic('H',el,l).map(flip,[(c-.5)*(l+gap),(r-.5)*dy,0]))}
 return {mols,links:type?autoLinks(mols,type,EL[el].vdw+2):[]}
}
function cluster(make,dist){
 const c=make(),mols=[c];
 TET.forEach((d,i)=>{const n=make();mols.push(n.map(p=>rotAxis(p,[0,1,0],.6+i),vmul(d,dist)))});
 return {mols,links:[]}
}
function hydNet(make,dist,type){const s=network(make,dist,type||'pdpd');if(!type)s.links=[];return s}
const xh4=(el,l)=>()=>central(el,TETUP.map(d=>['H',d,l]));
const xh3=(el,l,a)=>()=>central(el,pyramid(a).map(d=>['H',d,l]),1);
const h2x=(el,l,a)=>()=>central(el,bent(a,l).map(d=>['H',d,l]),2);

const SERIES={
 hal:[{name:'Group 17',zh:'第 17 族',col:'#8a4fb0',dk:'#a678d8',items:[
  {f:'F₂',name:['Fluorine','氟气'],mp:-219.7,bp:-188.1,imf:['idid'],build:()=>halogenRows('F',1.42)},
  {f:'Cl₂',name:['Chlorine','氯气'],mp:-101.5,bp:-34.0,imf:['idid'],build:()=>halogenRows('Cl',1.99)},
  {f:'Br₂',name:['Bromine','溴'],mp:-7.2,bp:58.8,imf:['idid'],build:()=>halogenRows('Br',2.28)},
  {f:'I₂',name:['Iodine','碘'],mp:113.7,bp:184.3,imf:['idid'],build:()=>halogenRows('I',2.67)},
  {f:'At*',name:['Astatine','砹'],mp:300,bp:350,imf:[],predicted:true}]}],
 hyd:[
  {name:'Group 14',zh:'第 14 族',col:'#4a6fd1',dk:'#5f86e8',shape:'circle',items:[
   {f:'CH₄',name:['Methane','甲烷'],mp:-182.5,bp:-161.5,imf:['idid'],build:()=>cluster(xh4('C',1.09),4.9)},
   {f:'SiH₄',name:['Silane','硅烷'],mp:-185,bp:-111.9,imf:['idid'],build:()=>cluster(xh4('Si',1.48),5.6)},
   {f:'GeH₄',name:['Germane','锗烷'],mp:-165,bp:-88.5,imf:['idid'],build:()=>cluster(xh4('Ge',1.53),5.7)},
   {f:'SnH₄',name:['Stannane','锡烷'],mp:-146,bp:-51.8,imf:['idid'],build:()=>cluster(xh4('Sn',1.70),6.0)}]},
  {name:'Group 15',zh:'第 15 族',col:'#2a9a6a',dk:'#22a874',shape:'square',items:[
   {f:'NH₃',name:['Ammonia','氨'],mp:-77.7,bp:-33.3,imf:['idid','pdpd','hb'],build:()=>hydNet(xh3('N',1.01,107),3.0,'hb')},
   {f:'PH₃',name:['Phosphine','磷化氢'],mp:-132.8,bp:-87.7,imf:['idid','pdpd'],build:()=>hydNet(xh3('P',1.42,93.5),4.2)},
   {f:'AsH₃',name:['Arsine','砷化氢'],mp:-111.2,bp:-62.5,imf:['idid','pdpd'],build:()=>hydNet(xh3('As',1.52,92),4.4)},
   {f:'SbH₃',name:['Stibine','锑化氢'],mp:-88,bp:-17,imf:['idid','pdpd'],build:()=>hydNet(xh3('Sb',1.71,91.7),4.7)}]},
  {name:'Group 16',zh:'第 16 族',col:'#d0542a',dk:'#e8642f',shape:'triangle',items:[
   {f:'H₂O',name:['Water','水'],mp:0,bp:100,imf:['idid','pdpd','hb'],build:()=>hydNet(water,2.8,'hb')},
   {f:'H₂S',name:['Hydrogen sulfide','硫化氢'],mp:-85.5,bp:-60.3,imf:['idid','pdpd'],build:()=>hydNet(sulfane,4.0,'pdpd')},
   {f:'H₂Se',name:['Hydrogen selenide','硒化氢'],mp:-65.7,bp:-41.3,imf:['idid','pdpd'],build:()=>hydNet(h2x('Se',1.46,91),4.2,'pdpd')},
   {f:'H₂Te',name:['Hydrogen telluride','碲化氢'],mp:-49,bp:-2.2,imf:['idid','pdpd'],build:()=>hydNet(h2x('Te',1.66,90),4.5)}]},
  {name:'Group 17',zh:'第 17 族',col:'#8a4fb0',dk:'#a678d8',shape:'diamond',items:[
   {f:'HF',name:['Hydrogen fluoride','氟化氢'],mp:-83.6,bp:19.5,imf:['idid','pdpd','hb'],build:()=>hxRows('F',.92,'hb')},
   {f:'HCl',name:['Hydrogen chloride','氯化氢'],mp:-114.2,bp:-85.1,imf:['idid','pdpd'],build:()=>hxRows('Cl',1.27,'pdpd')},
   {f:'HBr',name:['Hydrogen bromide','溴化氢'],mp:-86.9,bp:-66.8,imf:['idid','pdpd'],build:()=>hxRows('Br',1.41,'pdpd')},
   {f:'HI',name:['Hydrogen iodide','碘化氢'],mp:-50.8,bp:-35.4,imf:['idid','pdpd'],build:()=>hxRows('I',1.61,'pdpd')}]}]
};
for(const set of Object.values(SERIES))for(const s of set)for(const it of s.items)Object.defineProperty(it,'col',{get:()=>dark()?s.dk:s.col});

function iceCluster(R=6.3){
 const d=2.76,a=4*d/sqrt(3),fcc=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]],mols=[];
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)for(const f of fcc){
  const A=[(i+f[0])*a,(j+f[1])*a,(k+f[2])*a],Bp=vadd(A,vmul(TET[0],d));
  if(vlen(A)<R)mols.push({o:A,h:[vadd(A,vmul(TET[0],.96)),vadd(A,vmul(TET[1],.96))]});
  if(vlen(Bp)<R)mols.push({o:Bp,h:[vsub(Bp,vmul(TET[2],.96)),vsub(Bp,vmul(TET[3],.96))]});
 }
 return mols
}
function hbonds(mols){
 const out=[];
 mols.forEach((m,mi)=>m.h.forEach(h=>{
  const dir=vnorm(vsub(h,m.o));let best=-1,bd=2.35;
  mols.forEach((n,ni)=>{if(ni===mi)return;const v=vsub(n.o,h),L=vlen(v);if(L<bd&&vdot(dir,vmul(v,1/L))>.74){bd=L;best=ni}});
  if(best>=0)out.push([mi,h,best])
 }));
 return out
}
function interiorCount(mols,bonds,R){
 const inner=new Set(mols.map((m,i)=>vlen(m.o)<R?i:-1).filter(i=>i>=0));let c=0;
 for(const [a,,b] of bonds){if(inner.has(a))c++;if(inner.has(b))c++}
 return inner.size?c/inner.size:0
}
function waterScene(get){
 return v=>{
  const mols=get(),hb=v.hb||[];
  for(const m of mols){
   v.ball(m.o,.36,EL.O.c);
   for(const h of m.h){v.bondRod(m.o,h,EL.O.c,EL.H.c,.08);v.ball(h,.2,EL.H.c)}
  }
  for(const [,h,b] of hb)v.line(h,vadd(mols[b].o,vmul(vnorm(vsub(h,mols[b].o)),.36)),IMFCOL.hb(),2,[4,4],.95)
 }
}
const ICE=iceCluster(),liquid={base:ICE.map(m=>{
 const [x,y,z]=m.o;
 const offset=[sin(.6*y+.45*z),sin(.66*z+.5*x),sin(.55*x+.55*y)];
 return {o:vadd(vmul(m.o,.972),vmul(offset,.32)),h:m.h.map(h=>vsub(h,m.o))}
}),state:ICE.map(()=>({axis:perp([random(),random(),random()]),ang:0,disp:[0,0,0]}))};
liquid.now=liquid.base.map(b=>({o:b.o,h:b.h.map(h=>vadd(b.o,h))}));
function stepLiquid(dt){
 liquid.state.forEach((s,i)=>{
  s.axis=vnorm(vadd(s.axis,vmul([random()-.5,random()-.5,random()-.5],.6)));
  s.ang=max(-.85,min(.85,s.ang+(random()-.5)*4*dt));
  s.disp=s.disp.map(x=>max(-.45,min(.45,x*.98+(random()-.5)*1.6*dt)));
  const b=liquid.base[i],o=vadd(b.o,s.disp);
  liquid.now[i]={o,h:b.h.map(h=>vadd(o,rotAxis(h,s.axis,s.ang)))}
 })
}
for(let k=0;k<200;k++)stepLiquid(.033);

function floatScene(v,t){
 const w=1.35,bot=-1.15,top=.95,lev=.35,s=.95,sub=.917,bob=sin(t*1.3)*.025,glass=v.night?'#9fc5c0':'#7d9a96';
 const box=(x0,x1,y0,y1,z0,z1)=>[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
 const faces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]];
 const G=box(-w,w,bot,top,-w,w);
 for(const [a,b] of [[0,1],[1,5],[5,4],[4,0],[0,3],[1,2],[5,6],[4,7],[3,2],[2,6],[6,7],[7,3]])v.line(G[a],G[b],glass,1.4,null,.9);
 const W=box(-w,w,bot,lev,-w,w),water=v.night?'#3d8fd8':'#4f8fd8';
 faces.forEach((f,i)=>{if(i!==2)v.poly(f.map(k=>W[k]),water,i===3?.28:.16)});
 const y0=lev-s*sub+bob,ang=.35+(t*.05),R=p=>rotAxis(p,[0,1,0],ang);
 const C=box(-s/2,s/2,y0,y0+s,-s/2,s/2).map(R),ice=v.night?'#d8f0ff':'#e6f4fb';
 faces.forEach(f=>v.poly(f.map(k=>C[k]),ice,.9,v.night?'#9cc6dd':'#8cb4c8'));
 v.text(vadd(R([s/2,lev+.13+bob,s/2]),[0,.05,0]),'≈ 8% above',v.night?'#cfe6f5':'#2c5a74',0,-26,'600 13px Segoe UI,Arial,sans-serif');
 v.text([w,lev,w],'water level',dimCol(),-46,12,'12px Segoe UI,Arial,sans-serif');
}
