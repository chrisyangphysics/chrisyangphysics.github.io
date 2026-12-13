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
  {f:'At₂',name:['Astatine','砹'],mp:302,bp:337,imf:['idid'],predicted:true,build:()=>halogenRows('At',2.9)}]}],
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

const TREND_TEXT={
 hal:{why:[['Halogen molecules are non-polar, so the only IMF between them is id–id.','卤素分子是非极性分子，分子间只有 id–id 作用力。'],
  ['Down the group the number of electrons rises (18 → 34 → 70 → 106 → 170), so the electron cloud is larger and more easily polarised.','从上到下电子数增加（18 → 34 → 70 → 106 → 170），电子云更大、更容易极化。'],
  ['id–id forces get stronger, more energy is needed to overcome them, so melting and boiling points increase.','id–id 作用力增强，克服它需要更多能量，所以熔点和沸点升高。'],
  ['At 25 °C: F₂ and Cl₂ are gases, Br₂ is a liquid, I₂ is a solid (switch to Macro). The At₂ values are predictions: astatine is too radioactive to collect in bulk.','25 °C 时：F₂、Cl₂ 是气体，Br₂ 是液体，I₂ 是固体（切换到宏观查看）。At₂ 的数据是预测值，砹放射性太强，无法大量收集。']],
  template:['Down group 17 the number of electrons in each molecule increases. The instantaneous dipole–induced dipole forces between the molecules become stronger, so more energy is needed to overcome them, and the melting and boiling points increase.','从上到下分子的电子数增加 → 分子间 id–id 作用力增强 → 克服需要更多能量 → 熔沸点升高。']},
 hyd:{why:[['Group 14 hydrides (CH₄ → SnH₄) are non-polar, with id–id forces only. Their values rise steadily with the number of electrons: the normal trend.','第 14 族氢化物（CH₄ → SnH₄）是非极性分子，只有 id–id，熔沸点随电子数稳定上升，这是“正常”趋势。'],
  ['In groups 15, 16 and 17 the values also rise from period 3 to period 5, because more electrons means stronger id–id forces.','第 15、16、17 族从第 3 周期到第 5 周期同样升高，因为电子越多，id–id 作用力越强。'],
  ['NH₃, H₂O and HF break the trend. N, O and F are very electronegative, so these molecules form hydrogen bonds, which are much stronger than the other IMFs.','NH₃、H₂O、HF 打破了这一趋势。N、O、F 电负性很大，这些分子之间形成氢键，比其他分子间作用力强得多。'],
  ['H₂O is the highest: each molecule has 2 H atoms and 2 lone pairs, so it forms more hydrogen bonds than NH₃ (one lone pair) or HF (one H).','H₂O 最高：每个分子有 2 个 H 和 2 对孤对电子，形成的氢键比 NH₃（只有 1 对孤对电子）和 HF（只有 1 个 H）更多。']],
  template:['From H₂S to H₂Te the boiling point increases because the number of electrons increases, so the id–id forces become stronger. H₂O has an anomalously high boiling point because hydrogen bonds form between water molecules. These are much stronger than id–id and pd–pd forces, so more energy is needed to overcome them.','H₂S → H₂Te：电子数增加 → id–id 增强 → 沸点升高；H₂O 分子间有氢键，远强于 id–id 和 pd–pd → 克服需要更多能量 → 沸点反常地高。']}
};

/* ---------- module 3: trend chart + viewer ---------- */
const trend={set:'hal',prop:'bp',view:'micro',pick:null};
const trendView=new Viewer($('trendCanvas'),()=>{},{yaw:.4,pitch:.3,animated:true});
trendView.step=dt=>{const s=trend.pick;if(s&&trend.view==='macro')stepBulk(s.bulk,s,dt,25)};
zoomButtons($('trendZoom'),trendView);
const svgNS='http://www.w3.org/2000/svg';
function el(tag,attrs,parent,text){const e=document.createElementNS(svgNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;parent&&parent.appendChild(e);return e}
function marker(g,shape,x,y,r,col,hollow){
 const a={class:'dot',fill:hollow?'var(--paper)':col,stroke:hollow?col:undefined};
 let e;
 if(shape==='square')e=el('rect',{x:x-r*.85,y:y-r*.85,width:r*1.7,height:r*1.7,rx:1.5},g);
 else if(shape==='triangle')e=el('path',{d:`M${x} ${y-r*1.1}L${x+r} ${y+r*.75}L${x-r} ${y+r*.75}Z`},g);
 else if(shape==='diamond')e=el('path',{d:`M${x} ${y-r*1.15}L${x+r*1.15} ${y}L${x} ${y+r*1.15}L${x-r*1.15} ${y}Z`},g);
 else e=el('circle',{cx:x,cy:y,r},g);
 e.setAttribute('class','dot');e.style.fill=hollow?'var(--paper)':col;if(hollow){e.style.stroke=col;e.style.strokeWidth=2.5}
 return e
}
function expectedH2O(){ // straight line through H2S, H2Se, H2Te extrapolated to period 2
 const ys=SERIES.hyd[2].items.slice(1).map(i=>i[trend.prop]),xs=[1,2,3],mx=2,my=ys.reduce((a,b)=>a+b)/3;
 const k=xs.reduce((s,x,i)=>s+(x-mx)*(ys[i]-my),0)/xs.reduce((s,x)=>s+(x-mx)**2,0);
 return my+k*(0-mx)
}
function drawChart(){
 const svg=$('trendChart'),W=max(360,min(640,(svg.parentNode.clientWidth||640)-20)),H=W<500?360:390,L=58,R=trend.set==='hyd'?92:30,Tp=trend.set==='hyd'?40:22,B=52,P=trend.prop;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
 const series=SERIES[trend.set],n=series[0].items.length;
 const vals=series.flatMap(s=>s.items.map(i=>i[P])).concat([25]);
 let exp=null;if(trend.set==='hyd'){exp=expectedH2O();vals.push(exp)}
 const step=trend.set==='hal'?100:50,lo=Math.floor(min(...vals)/step)*step,hi=Math.ceil(max(...vals)/step)*step;
 const X=i=>L+(W-L-R)*(n===1?.5:i/(n-1))*0.92+(W-L-R)*.04,Y=v=>Tp+(H-Tp-B)*(hi-v)/(hi-lo);
 const title=el('title',{id:'trendTitle'},svg,(P==='bp'?'Boiling':'Melting')+' points, '+(trend.set==='hal'?'group 17 elements':'hydrides of groups 14 to 17')+', °C');
 for(let v=lo;v<=hi;v+=step){el('line',{class:'grid',x1:L,x2:W-R+8,y1:Y(v),y2:Y(v)},svg);el('text',{x:L-8,y:Y(v)+4,'text-anchor':'end'},svg,v)}
 el('line',{class:'axis',x1:L,x2:L,y1:Tp-6,y2:H-B},svg);
 el('text',{x:14,y:(Tp+H-B)/2,transform:`rotate(-90 14 ${(Tp+H-B)/2})`,'text-anchor':'middle'},svg,(P==='bp'?'Boiling point':'Melting point')+' / °C');
 el('line',{class:'room',x1:L,x2:W-R+8,y1:Y(25),y2:Y(25)},svg);
 el('text',{class:'room-l',x:W-R+8,y:Y(25)-5,'text-anchor':'end'},svg,'25 °C');
 series[0].items.forEach((it,i)=>{
  const lab=trend.set==='hal'?it.f:(W<500?'P':'Period ')+(i+2);
  el('text',{x:X(i),y:H-B+20,'text-anchor':'middle',class:'lbl'},svg,lab);
  const e=(it.scene||(it.scene=it.build())).mols[0].electrons();
  el('text',{x:X(i),y:H-B+37,'text-anchor':'middle'},svg,e+(W<500?' e⁻':' electrons'))
 });
 if(trend.set==='hyd'){
  // legend row (identity is also carried by marker shape and end labels)
  let lx=L;series.forEach(s=>{const g=el('g',{},svg);marker(g,s.shape,lx+6,14,5,dark()?s.dk:s.col);el('text',{x:lx+16,y:18},svg,W<500?s.name.replace('Group ','G'):s.name);lx+=W<500?62:96});
  const ex=X(0),ey=Y(exp),c=dark()?series[2].dk:series[2].col;
  el('path',{class:'expect',d:`M${X(1)} ${Y(series[2].items[1][P])}L${ex} ${ey}`,stroke:c},svg);
  el('circle',{cx:ex,cy:ey,r:5,fill:'none',stroke:c,'stroke-dasharray':'2 2'},svg);
  el('text',{x:ex+10,y:ey+16,class:'note'},svg,'H₂O expected ≈ '+Math.round(exp)+' °C');
  el('text',{x:ex+10,y:ey+31},svg,'(if no hydrogen bonds)');
 }
 series.forEach(s=>{
  const col=dark()?s.dk:s.col;
  el('path',{class:'series',stroke:col,d:s.items.map((it,i)=>(i?'L':'M')+X(i)+' '+Y(it[P])).join('')},svg);
 });
 // direct end labels, nudged apart so they never collide
 if(trend.set==='hyd'){
  const ends=series.map(s=>({s,y:Y(s.items[n-1][P])})).sort((a,b)=>a.y-b.y);
  for(let i=1;i<ends.length;i++)ends[i].y=max(ends[i].y,ends[i-1].y+15);
  ends.forEach(({s,y})=>el('text',{x:X(n-1)+12,y:y+4,class:'lbl'},svg,s.name));
 }
 series.forEach(s=>s.items.forEach((it,i)=>{
  const g=el('g',{class:'pt'+(trend.pick===it?' on':''),tabindex:0,role:'button','aria-label':`${it.name[0]} ${it.f}: ${P==='bp'?'boiling':'melting'} point ${it[P]} °C${it.predicted?' (predicted)':''}`},svg);
  el('circle',{class:'hit',cx:X(i),cy:Y(it[P]),r:15},g);
  marker(g,s.shape||'circle',X(i),Y(it[P]),6,it.col,it.predicted);
  if(trend.set==='hal')el('text',{x:X(i)+(trend.set==='hal'?(i===0?-4:i===n-1?6:0):10),y:Y(it[P])-(trend.set==='hal'?12:8),'text-anchor':trend.set==='hal'?(i===0?'start':i===n-1?'end':'middle'):'start',class:it.imf.includes('hb')?'note':'lbl'},g,it.f+' '+it[P]+(it.predicted?' (predicted)':''));
  const tip=()=>{const t=$('trendTip'),bx=svg.getBoundingClientRect(),k=bx.width/W;t.hidden=false;t.style.left=(X(i)*k+10)+'px';t.style.top=(Y(it[P])*k+10)+'px';
   t.innerHTML=it.f+' · '+it.name[0]+cn(' '+it.name[1])+'<br>'+(P==='bp'?'b.p. ':'m.p. ')+it[P]+' °C'+(it.predicted?' (predicted)':'')};
  g.addEventListener('pointerenter',tip);g.addEventListener('focus',tip);
  g.addEventListener('pointerleave',()=>$('trendTip').hidden=true);g.addEventListener('blur',()=>$('trendTip').hidden=true);
  g.addEventListener('click',()=>pickTrend(it));
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pickTrend(it)}});
 }));
 if(trend.set==='hyd'){ // hydrogen-bonded period-2 hydrides, labels spread so they never overlap
  const hb=series.map(s=>s.items[0]).filter(it=>it.imf.includes('hb')).map(it=>({it,y:Y(it[P])-8})).sort((a,b)=>a.y-b.y);
  for(let i=1;i<hb.length;i++)hb[i].y=max(hb[i].y,hb[i-1].y+15);
  hb.forEach(({it,y})=>el('text',{x:X(0)+12,y,class:'note'},svg,it.f+' '+it[P]));
 }
 // data table view
 $('trendTable').innerHTML='<table><thead><tr><th>'+(trend.set==='hal'?'Element':'Period')+'</th>'+series.map(s=>'<th>'+(trend.set==='hal'?'Molecule':s.name)+'</th>').join('')+'</tr></thead><tbody>'+
  series[0].items.map((_,i)=>'<tr><td>'+(trend.set==='hal'?series[0].items[i].f.replace('₂',''):i+2)+'</td>'+series.map(s=>{const it=s.items[i];return '<td>'+it.f+': '+it.mp+' / '+it.bp+' °C'+(it.predicted?'*':'')+'</td>'}).join('')+'</tr>').join('')+'</tbody></table><p class="foot">m.p. / b.p.'+(trend.set==='hal'?' · *predicted':'')+'</p>';
}
function pickTrend(it){
 trend.pick=it;if(!it.scene)it.scene=it.build();if(!it.bulk){it.bulk=makeBulk(it);for(let k=0;k<45;k++)stepBulk(it.bulk,it,.033,25)}
 if(trend.view==='micro'){trendView.scene=microScene(it);trendView.radius=max(...it.scene.mols.flatMap(m=>m.atoms.map(a=>vlen(a.p)+EL[a.el].vdw)))*.95}
 else{trendView.scene=macroScene(it);trendView.radius=1.75}
 trendView.c.setAttribute('aria-label',it.name[0]+' '+trend.view+' view. Drag or use arrow keys to rotate.');
 trendView.reset();
 const st=stateOf(it,25),e=it.scene.mols[0].electrons();
 $('trendPick').innerHTML='<strong>'+it.name[0]+cn(it.name[1])+'</strong> <span class="state '+st+'">25 °C: '+bi(STATE[st])+'</span><small>'+it.f+' · '+e+' electrons '+cn(e+' 个电子')+' · m.p. '+it.mp+' °C · b.p. '+it.bp+' °C'+(it.predicted?' (predicted '+cn('预测值')+')':'')+'</small><div class="tags">'+it.imf.map(k=>'<span class="tag '+k+'">'+bi(IMF[k])+'</span>').join('')+'</div>';
 drawChart()
}
function setTrend(){
 const T=TREND_TEXT[trend.set];
 $('trendWhy').innerHTML=T.why.map(w=>'<li>'+w[0]+cn(w[1])+'</li>').join('');
 $('trendTemplate').innerHTML=T.template[0]+cn(T.template[1]);
 const first=trend.set==='hal'?SERIES.hal[0].items[2]:SERIES.hyd[2].items[0];
 pickTrend(first)
}
const segPress=(sel,b)=>document.querySelectorAll(sel).forEach(x=>x.setAttribute('aria-pressed',x===b));
document.querySelectorAll('#trendSet button').forEach(b=>b.onclick=()=>{trend.set=b.dataset.set;segPress('#trendSet button',b);setTrend()});
document.querySelectorAll('#trendProp button').forEach(b=>b.onclick=()=>{trend.prop=b.dataset.prop;segPress('#trendProp button',b);drawChart()});
document.querySelectorAll('#trendView button').forEach(b=>b.onclick=()=>{trend.view=b.dataset.view;segPress('#trendView button',b);pickTrend(trend.pick)});
setTrend();

/* ---------- module 4: ice and liquid water ---------- */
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
const ICE=iceCluster(),liquid={base:ICE.map(m=>({o:vmul(m.o,.972),h:m.h.map(h=>vsub(h,m.o))})),state:ICE.map(()=>({axis:perp([random(),random(),random()]),ang:0,disp:[0,0,0]}))};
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
const iceView=new Viewer($('iceCanvas'),waterScene(()=>ICE),{yaw:.62,pitch:.62,radius:6.6});
iceView.hb=hbonds(ICE);
const iceInner=interiorCount(ICE,iceView.hb,3.6);
$('iceCount').innerHTML=iceInner.toFixed(1)+' H-bonds<br>per molecule';
const liqView=new Viewer($('liqCanvas'),waterScene(()=>liquid.now),{yaw:.62,pitch:.62,radius:6.6,animated:true});
let liqTick=0;
liqView.step=dt=>{stepLiquid(dt);liqView.hb=hbonds(liquid.now);if((liqTick+=dt)>1){liqTick=0;$('liqCount').innerHTML='≈ '+interiorCount(liquid.now,liqView.hb,3.6).toFixed(1)+' H-bonds<br>per molecule now'}};
liqView.hb=hbonds(liquid.now);$('liqCount').innerHTML='≈ '+interiorCount(liquid.now,liqView.hb,3.6).toFixed(1)+' H-bonds<br>per molecule now';
zoomButtons($('iceZoom'),iceView);zoomButtons($('liqZoom'),liqView);

function floatScene(v,t){
 const w=1.35,bot=-1.15,top=.95,lev=.35,s=.95,sub=.917,bob=reduce.matches?0:sin(t*1.3)*.025,glass=v.night?'#9fc5c0':'#7d9a96';
 const box=(x0,x1,y0,y1,z0,z1)=>[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
 const faces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]];
 const G=box(-w,w,bot,top,-w,w);
 for(const [a,b] of [[0,1],[1,5],[5,4],[4,0],[0,3],[1,2],[5,6],[4,7],[3,2],[2,6],[6,7],[7,3]])v.line(G[a],G[b],glass,1.4,null,.9);
 const W=box(-w,w,bot,lev,-w,w),water=v.night?'#3d8fd8':'#4f8fd8';
 faces.forEach((f,i)=>{if(i!==2)v.poly(f.map(k=>W[k]),water,i===3?.28:.16)});
 const y0=lev-s*sub+bob,ang=.35+(reduce.matches?0:t*.05),R=p=>rotAxis(p,[0,1,0],ang);
 const C=box(-s/2,s/2,y0,y0+s,-s/2,s/2).map(R),ice=v.night?'#d8f0ff':'#e6f4fb';
 faces.forEach(f=>v.poly(f.map(k=>C[k]),ice,.9,v.night?'#9cc6dd':'#8cb4c8'));
 v.text(vadd(R([s/2,lev+.13+bob,s/2]),[0,.05,0]),'≈ 8% above',v.night?'#cfe6f5':'#2c5a74',0,-26,'600 13px Segoe UI,Arial,sans-serif');
 v.text([w,lev,w],'water level',dimCol(),-46,12,'12px Segoe UI,Arial,sans-serif');
}
const floatView=new Viewer($('floatCanvas'),floatScene,{yaw:.5,pitch:.35,radius:1.9,animated:true,spin:false});
zoomButtons($('floatZoom'),floatView);

/* ---------- 2D property demos ---------- */
const demos=[];
const demoIO=new IntersectionObserver(es=>es.forEach(e=>{const d=demos.find(d=>d.c===e.target);if(d){d.visible=e.isIntersecting;d.draw()}}));
function demo(id,render){
 const c=$(id),d={c,g:c.getContext('2d'),t:0,visible:true,render,draw(){const w=c.clientWidth,h=c.clientHeight;if(!w)return;const k=min(devicePixelRatio||1,2);if(c.width!==round(w*k)){c.width=round(w*k);c.height=round(h*k)}this.g.setTransform(k,0,0,k,0,0);this.g.clearRect(0,0,w,h);render(this.g,w,h,this.t,this)}};
 demos.push(d);demoIO.observe(c);return d
}
const font=(s,w=400)=>w+' '+s+"px 'Segoe UI',Arial,'Microsoft YaHei',sans-serif";
function label(g,txt,x,y,size=12,col=cssVar('--ink'),w=400,align='center'){g.font=font(size,w);g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(txt,x,y)}
const VISC=[['Hexane','0 –OH',.30,'#d9d2a8'],['Ethanol','1 –OH',1.07,'#d7c486'],['Ethanediol','2 –OH',16,'#cfae5e'],['Glycerol','3 –OH',930,'#b98a2c']];
const viscDemo=demo('viscCanvas',(g,w,h,t)=>{
 const n=VISC.length,cw=w/n,top=34,bot=h-46;
 VISC.forEach(([name,oh,eta,col],i)=>{
  const x=cw*i+cw/2,tw=min(34,cw*.45),T=sqrt(eta)+.35,f=reduce.matches?1:min(1,t/T);
  g.fillStyle=col;g.globalAlpha=dark()?.55:.75;g.fillRect(x-tw/2,top+10,tw,bot-top-10);g.globalAlpha=1;
  g.strokeStyle=cssVar('--dim');g.lineWidth=1.4;g.beginPath();g.moveTo(x-tw/2,top);g.lineTo(x-tw/2,bot);g.lineTo(x+tw/2,bot);g.lineTo(x+tw/2,top);g.stroke();
  const y=top+10+8+(bot-top-26)*f;g.fillStyle=dark()?'#e8eef0':'#3b4a55';g.beginPath();g.arc(x,y,7,0,T*0+2*PI);g.fill();
  label(g,name,x,14,12,cssVar('--ink'),600);
  label(g,oh,x,bot+14,12);label(g,eta+' mPa s',x,bot+30,11,cssVar('--dim'));
 })
});
$('viscGo').onclick=()=>{viscDemo.t=0;viscDemo.draw()};
const VOL=[['Propanone','no H-bond',30.8,'#d77a52'],['Ethanol','1 H-bond site',7.9,'#c9744a'],['Water','most H-bonds',3.17,'#4f8fd8']];
const volDemo=demo('volCanvas',(g,w,h,t,d)=>{
 const n=VOL.length,cw=w/n,bot=h-40,full=90,period=16;
 d.parts=d.parts||[];
 VOL.forEach(([name,note,vp,col],i)=>{
  const x=cw*i+cw/2,bw=min(70,cw*.7),lvl=reduce.matches?.6:max(0,1-t*vp/30.8/period),lh=full*lvl;
  g.fillStyle=col;g.globalAlpha=.75;g.fillRect(x-bw/2,bot-lh,bw,lh);g.globalAlpha=1;
  g.strokeStyle=cssVar('--dim');g.lineWidth=1.4;g.beginPath();g.moveTo(x-bw/2,bot-full-10);g.lineTo(x-bw/2,bot);g.lineTo(x+bw/2,bot);g.lineTo(x+bw/2,bot-full-10);g.stroke();
  if(!reduce.matches&&lvl>0&&random()<vp/30.8*.5)d.parts.push({x:x+(random()-.5)*bw*.8,y:bot-lh,c:col,a:1});
  label(g,name,x,bot+14,12,cssVar('--ink'),600);label(g,note,x,bot+29,11,cssVar('--dim'));
  label(g,round(lvl*100)+'%',x,bot-full-22,12,cssVar('--dim'));
 });
 d.parts=d.parts.filter(p=>p.a>0);
 for(const p of d.parts){p.y-=1.1;p.x+=(random()-.5)*.8;p.a-=.012;g.globalAlpha=max(0,p.a);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,2.6,0,2*PI);g.fill()}
 g.globalAlpha=1;
 if(t>period+4)d.t=0
});
$('volGo').onclick=()=>{volDemo.t=0;volDemo.parts=[];volDemo.draw()};
const solSeed=Array.from({length:120},()=>[random(),random(),random()*2*PI]);
demo('solCanvas',(g,w,h,t)=>{
 const tubes=[['Water + ethanol','one layer: mixes',false],['Water + hexane','two layers',true]],top=26,bot=h-44;
 tubes.forEach(([name,note,layers],i)=>{
  const x=w*(i*2+1)/4,tw=min(76,w*.22),H=bot-top,blue=dark()?'#5f86e8':'#4f8fd8',other=layers?'#d9c46a':'#c9744a';
  g.save();g.beginPath();g.rect(x-tw/2,top,tw,H);g.clip();
  if(layers){g.fillStyle=blue;g.globalAlpha=.28;g.fillRect(x-tw/2,top+H*.5,tw,H*.5);g.fillStyle=other;g.fillRect(x-tw/2,top+H*.12,tw,H*.38);g.globalAlpha=1}
  else{g.fillStyle=blue;g.globalAlpha=.22;g.fillRect(x-tw/2,top+H*.12,tw,H*.88);g.globalAlpha=1}
  solSeed.forEach(([a,b,ph],k)=>{
   const jig=reduce.matches?0:sin(t*1.5+ph)*2;let px=x-tw/2+6+a*(tw-12)+jig,py,c;
   if(layers){const water=k%2===0;py=water?top+H*.52+b*(H*.46):top+H*.14+b*(H*.34);c=water?blue:other}
   else{py=top+H*.14+b*(H*.84);c=k%2?blue:other}
   g.fillStyle=c;g.beginPath();g.arc(px,py+(reduce.matches?0:cos(t*1.2+ph)*1.5),2.6,0,2*PI);g.fill()
  });
  g.restore();
  g.strokeStyle=cssVar('--dim');g.lineWidth=1.4;g.beginPath();g.moveTo(x-tw/2,top);g.lineTo(x-tw/2,bot);g.lineTo(x+tw/2,bot);g.lineTo(x+tw/2,top);g.stroke();
  if(layers){label(g,'hexane',x+tw/2+6,top+H*.3,11,cssVar('--dim'),400,'left');label(g,'water',x+tw/2+6,top+H*.75,11,cssVar('--dim'),400,'left')}
  label(g,name,x,bot+14,12,cssVar('--ink'),600);label(g,note,x,bot+29,11,cssVar('--dim'));
 })
});
let demoLast=0;
function demoLoop(now){
 requestAnimationFrame(demoLoop);
 if(document.hidden||now-demoLast<33)return;const dt=min(.1,(now-demoLast)/1000);demoLast=now;
 for(const d of demos)if(d.visible&&!reduce.matches){d.t+=dt;d.draw()}
}
requestAnimationFrame(demoLoop);
$('theme').addEventListener('click',()=>{drawChart();demos.forEach(d=>d.draw())});
addEventListener('resize',()=>{demos.forEach(d=>d.draw());drawChart()});
