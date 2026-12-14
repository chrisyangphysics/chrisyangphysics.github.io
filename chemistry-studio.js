'use strict';
/* The lesson controller uses the molecular data and 3D renderer from chemistry.js.
   No network requests, stored answers or dependencies are needed for a lesson. */
const label=(en,zh)=>bi([en,zh]),put=(id,html)=>$(id).innerHTML=html;
const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const cycle=svg('M3 11a9 6 0 1 1 3 5M3 6v6h6');
const press=(b,state)=>b.setAttribute('aria-pressed',String(state));
const actions=(el,n)=>[...$(el).children].forEach((b,i)=>press(b,i===n));
function choices(id,items,onPick){
 put(id,items.map(text=>'<button>'+text+'</button>').join(''));
 [...$(id).children].forEach((b,i)=>b.onclick=()=>{actions(id,i);onPick(i)})
}
function pref(key,val){try{localStorage.setItem('caie.9702.22.'+key,val)}catch{}}
const chapters=[
 ['shape','Polarity','Molecular polarity','分子极性'],
 ['imf','Forces','Intermolecular forces','分子间作用力'],
 ['trends','Trends','Melting & boiling points','熔点与沸点'],
 ['water','Water','Hydrogen bonding','氢键与物性'],
 ['summary','Review','Think like a chemist','考点与自测']
];
const setChapter=mountCourseNav('chemistry',`<div id="nav">${chapters.map(([id,n,title,zh],i)=>
 '<a href="#'+id+'"><b>0'+(i+1)+'</b> '+title+' <span class="zh" lang="zh">'+zh+'</span></a>').join('')}</div>`);
let motion=!reduce.matches;
function updateControls(){
 $('lang').setAttribute('aria-checked',!root.classList.contains('en'));
 put('theme',themeIcon());
 $('theme').setAttribute('aria-label',dark()?'Light theme':'Dark theme');
 put('motion',motion?svg('M8 5v14m8-14v14')+label('Pause','暂停'):svg('M6 4l13 8-13 8z')+label('Play','播放'));
 put('spin',cycle+label('Auto rotate','自转'));press($('spin'),mv.spin)
}
const compact=matchMedia('(max-width:800px)');
function moveAngle(){
 const slot=compact.matches?$('layers'):$('otherAngle');
 slot.before($('bend'));
}
moveAngle();compact.addEventListener('change',moveAngle);
function redraw(){
 viewers.forEach(v=>v.draw());
 if(!$('trends').hidden)drawPlot()
}
$('lang').onclick=()=>{pref('zh',root.classList.toggle('en')?'0':'1');updateControls();redraw()};
$('theme').onclick=()=>{pref('theme',root.classList.toggle('dark')?'dark':'light');updateControls();redraw()};
$('motion').onclick=()=>{motion=!motion;updateControls()};
reduce.addEventListener('change',e=>{motion=!e.matches;if(!motion)mv.spin=false;updateControls()});
function openLesson(){
 const index=max(0,chapters.findIndex(c=>c[0]===location.hash.slice(1)));
 const [id,,title,zh]=chapters[index];
 chapters.forEach((c,i)=>$(c[0]).hidden=i!==index);
 setChapter('chemistry',id);
 put('title',label(title,zh));document.title=title+' · Chemistry · Chris’s Utopia';
 $('back').href=index?'#'+chapters[index-1][0]:'index.html#labs-chemistry';
 put('back','← '+(index?chapters[index-1][1]:label('Labs','实验室')));
 $('next').href='#'+chapters[(index+1)%5][0];
 put('next',(index<4?label(chapters[index+1][1],chapters[index+1][3]):label('Start again','再来一次'))+' &nbsp;→');
 put('progress','0'+(index+1)+' / 05');
 $('motion').hidden=index===0||index===4;
 if(id!=='shape'){mv.spin=false;mv.onStop()}
 window.scrollTo(0,0);redraw();
 requestAnimationFrame(()=>{window.scrollTo(0,0);redraw()})
}

/* 01 — A molecule can be rotated freely. The vector inset stays in the
   molecule's own coordinate frame, even when a bond is pointing at us. */
const teal=()=>dark()?'#7ce0c7':'#00685f',blue=()=>dark()?'#91cbff':'#2169a9';
const options=[
 ['Dipoles','键偶极',true],['δ±','电荷',true],['Angle','键角',true],['Lone pairs','孤对',false],['χ','电负性',false]
];
const gallery=[3,2,4,6,5,1,0,7,8,9].map(i=>SHAPES[i]);
const pose={NH3:[.12,.47],SF6:[.61,.39],CH4:[.39,.37],CCl4:[.36,.37],CHCl3:[.36,.37]};
// The electric field uses the chemistry arrow convention (towards δ−).
// Rotate the actual 3D geometry, including the lone pairs, never the canvas.
let fieldOn=false,polarity=1,fieldTween=1,reversing=false;
function alignField(v){
 if(!fieldOn)return p=>p;
 const moment=model.net();if(vlen(moment)<.0001)return p=>p;
 const target=rotAxis(rotAxis([-polarity,0,0],[1,0,0],-v.pitch),[0,1,0],-v.yaw);
 const n=vnorm(moment),cross=vcross(n,target);
 const axis=vlen(cross)<1e-6?[0,0,1]:vnorm(cross);
 const amount=acos(max(-1,min(1,vdot(n,target))));
 const u=fieldTween*fieldTween*(3-2*fieldTween);
 const angle=reversing?amount-PI*(1-u):amount*u;
 return p=>rotAxis(p,axis,angle)
}
function fieldSwitch(value){
 reversing=false;fieldOn=value;press($('field'),value);
 $('flipField').hidden=!value;$('dragHelp').hidden=value;
 fieldTween=value&&!reduce.matches&&motion?0:1;mv.animated=value&&fieldTween<1;
 if(value){mv.spin=false;updateControls()}
 refreshShape()
}
let chosen=gallery[0],model,theta,baseAngle,canBend,changed;
const mv=new Viewer($('molCanvas'),shapeScene,{yaw:0,pitch:0,spin:false});
zoomButtons($('molZoom'),mv);
mv.onStop=()=>{press($('spin'),false);if(fieldOn)fieldSwitch(false)};
mv.step=dt=>{fieldTween=min(1,fieldTween+dt*1.24);if(fieldTween>=1){mv.animated=false;mv.draw()}};
$('spin').before(Object.assign(document.createElement('button'),{id:'flipField',hidden:true,innerHTML:'⇄ '+label('Reverse field','反转电场')}));
$('molZoom').lastChild.addEventListener('click',mv.onStop);
$('molCanvas').addEventListener('keydown',e=>{if(e.key==='0')mv.onStop()});
$('spin').onclick=()=>{if(fieldOn)fieldSwitch(false);mv.spin=!mv.spin;updateControls()};
put('dragHelp',svg('M6 10V6a2 2 0 0 1 4 0v4-6a2 2 0 0 1 4 0v6-4a2 2 0 0 1 4 0v5-2a2 2 0 0 1 4 0v5q0 4-4 8H9L2 13q-1-3 2-2l2 2z')+label('Drag to rotate','拖动旋转'));
put('layers',options.map(o=>'<button>'+label(...o)+'</button>').join(''));
[...$('layers').children].forEach((b,i)=>{
 const o=options[i];press(b,o[2]);b.onclick=()=>{o[2]=!o[2];press(b,o[2]);
 if(i===3){
  if(o[2]){mv.spin=false;mv.onStop();mv.yaw=chosen.id==='H2O'?.77:.12;mv.pitch=.22;mv.zoom=1}
  else mv.reset()
 }
 mv.draw()}
});
$('layers').insertAdjacentHTML('beforeend','<button id="field" aria-pressed="false">'+label('Field','电场')+'</button>');
$('field').onclick=()=>fieldSwitch(!fieldOn);
$('flipField').onclick=()=>{polarity*=-1;reversing=true;fieldTween=motion&&!reduce.matches?0:1;mv.animated=!fieldTween;mv.draw()};
function fitRadius(m){return max(...m.atoms.map(a=>vlen(vsub(a.p,m.centre()))+EL[a.el].r))}
function shapeScene(v){
 if(!model)return;
 const tilt=alignField(v);
 v.radius=(canBend?(chosen.id==='H2O'?1.31:1.88):fitRadius(model)*1.52)*(v.w<470?1.22:1)*(fieldOn?1.39:1)*(model.lp.length&&options[3][2]?1.17:1);
 const [poles,delta,angle,lone,chi]=options.map(o=>o[2]);
 const zeroVector=vlen(model.net())<.0001;
 const waterModel=chosen.id==='H2O',two=canBend;
 const off=model.centre(),q=model.charges(),atoms=model.atoms.map(a=>tilt(vsub(a.p,off)));
 const rScale=two?.97:1;
 const radius=i=>EL[model.atoms[i].el].r*rScale;
 const color=i=>EL[model.atoms[i].el].c;
 const g=v.g;
 // An elliptical shadow stays on the drawing surface while the molecule turns.
 const width=min(v.w*.38,v.s*fitRadius(model)*.87);
 g.save();g.translate(v.w/2,v.h*.816);g.scale(1,.085);
 const shadow=g.createRadialGradient(0,0,0,0,0,width);
 shadow.addColorStop(0,'rgba(14,54,55,.15)');shadow.addColorStop(1,'rgba(14,54,55,0)');
 g.fillStyle=shadow;g.fillRect(-width,-width,width*2,width*2);g.restore();
 if(fieldOn){
  g.save();
  for(const sign of [1,-1]){
   const pos=sign===polarity,px=sign===1?20:v.w-20;
   g.fillStyle=g.strokeStyle=pos?blue():ACC();
   g.lineWidth=2;g.textAlign='center';g.font='bold 18px Segoe UI';
   g.beginPath();g.moveTo(px,v.h*.38);g.lineTo(px,v.h*.74);g.stroke();
   for(let k=0;k<4;k++)g.fillText(pos?'+':'−',px+sign*12,v.h*(.423+.087*k))
  }
  g.restore()
 }
 if(angle&&two&&!fieldOn&&!(model.lp.length&&lone)){
  const a=theta*PI/360,o=atoms[0],rad=waterModel?.63:.72;
  const arc=u=>vadd(o,[sin(u)*rad,-cos(u)*rad,0]);
  for(let k=0;k<50;k++)v.line(arc(-a+2*a*k/50),arc(-a+2*a*(k+1)/50),teal(),1.6,[],.85);
  if(abs(cos(v.yaw)*cos(v.pitch))>.42)v.text(arc(0),theta+'°',teal(),0,min(21,v.s*.17),'600 16px Segoe UI, sans-serif')
 }
 for(const [i,j,n] of model.bonds){
  const a=atoms[i],b=atoms[j],dir=vnorm(vsub(b,a)),side=vmul([-dir[1],dir[0],0],.087);
  for(const l of n===2?[1,-1]:[0]){
   const from=vadd(a,vmul(side,l)),to=vadd(b,vmul(side,l));
   v.rod(from,to,n===2?.058:.091,'#aabfc6')
  }
  if(poles){
   const d=EL[model.atoms[j].el].en-EL[model.atoms[i].el].en;
   if(abs(d)<.01)continue;
   // Displace arrows outwards on the two arms; keep the angle visible.
   let a0=vadd(a,vmul(dir,radius(i)*.64)),b0=vsub(b,vmul(dir,radius(j)*.55));
   const offset=two?(b[0]>a[0]?-1:1)*min(v.s*.36,78):min(36,v.s*.23);
   if(hypot(...vsub(v.proj(a0),v.proj(b0)).slice(0,2))>26)v.arrow(d>0?a0:b0,d>0?b0:a0,teal(),2.6,d>0?offset:-offset,true,true)
  }
 }
 if(lone&&!changed)for(const [i,d] of model.lp)v.lobe(atoms[i],tilt(d),IMFCOL.idid());
 model.atoms.forEach(({el},i)=>{
  const p=atoms[i],r=radius(i),[x,y,z,k]=v.proj(p),R=r*k;
  v.ball(p,r,color(i));
  // Put symbols at the depth of their own sphere, to occlude back atoms.
  v.items.push([z+r*.5+.001,c=>{
   c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=['H','F','S','B'].includes(el)?'#173539':'#ffffff';
   c.font='600 '+max(12,min(33,R*.55))+'px Segoe UI, sans-serif';
   if(R>=12)c.fillText(el,x,y);
   if(chi&&R>22){c.font='600 '+min(16,R*.37)+'px Consolas,monospace';c.fillText(EL[el].en.toFixed(2),x,y+min(26,R*.54))}
  }]);
  if(delta&&abs(q[i])>.01){
   const sign=q[i]>0?'δ+':'δ−',neg=q[i]<0;
   const outward=x<v.w/2?-1:1;
   let dx=outward*(R+17),dy=0;
   if(two&&i===0||abs(x-v.w/2)<R*.52){dx=0;dy=(y>v.h/2?1:-1)*(R+17)}
   if(!two&&i===0&&atoms.length>3){dx=-R*.84-13;dy=-R*.77}
   if(model.lp.length&&lone&&i===0){dx=0;dy=R+16}
   if(fieldOn&&two&&i===0&&!zeroVector){dx=-polarity*(R+17);dy=0}
   if(!dx&&!dy)return;
   v.text(p,sign,neg?ACC():blue(),dx,dy,'italic 600 '+min(23,max(17,v.w*.035))+'px Georgia')
  }
 })
}
function makeThumb(spec,el){
 const m=spec.mol(),c=m.centre(),[yaw,pitch]=pose[spec.id]||[0,0];
 el.width=156;el.height=94;
 const v=Object.create(Viewer.prototype);
 Object.assign(v,{g:el.getContext('2d'),w:156,h:94,items:[],yaw,pitch,D:15,s:48/fitRadius(m),night:false});
 const atoms=m.atoms.map(a=>vsub(a.p,c));
 for(const [i,j] of m.bonds)v.rod(atoms[i],atoms[j],.11,'#a5b7bf');
 m.atoms.forEach((a,i)=>v.ball(atoms[i],EL[a.el].r*1.23,EL[a.el].c));
 v.items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1](v.g))
}
put('gallery',gallery.map(s=>'<button title="'+s.name[0]+'"><canvas aria-hidden="true"></canvas>'+s.f+'</button>').join(''));
[...$('gallery').children].forEach((b,i)=>{makeThumb(gallery[i],b.firstChild);b.onclick=()=>pick(i)});
function pick(i){
 if(fieldOn)fieldSwitch(false);
 chosen=gallery[i];actions('gallery',i);
 canBend=['H2O','CO2'].includes(chosen.id);
 baseAngle=parseFloat(chosen.angle);
 $('bend').hidden=!canBend;$('otherAngle').hidden=canBend;
 put('restore',cycle+label('Reset','复原')+' '+chosen.angle);
 mv.home=pose[chosen.id]||[0,0];[mv.yaw,mv.pitch]=mv.home;mv.zoom=1;mv.spin=false;mv.onStop();
 if(canBend)$('angle').value=baseAngle;
 if(options[3][2]&&chosen.id==='H2O'){mv.yaw=.77;mv.pitch=.22}
 const data=chosen.mol();
 const electrons=[...new Set(data.atoms.map(a=>a.el))].map(k=>k+' '+EL[k].en.toFixed(2));
 const bonds=new Map();
 data.dipoles().forEach(({i,j,d})=>{const k=data.atoms[i].el+'–'+data.atoms[j].el;bonds.set(k,d.toFixed(2))});
 put('enTable','<div class="eyebrow">'+label('Electronegativity χ','鲍林电负性')+'</div><p>'+electrons.join(' &nbsp; · &nbsp; ')+'</p><table><tr><th>'+label('Bond','化学键')+'</th><th>Δχ</th></tr>'+[...bonds].map(([k,n])=>'<tr><td>'+k+'</td><td>'+n+'</td></tr>').join('')+'</table>');
 put('reason','<p>'+bi(chosen.note)+'</p><p class="small">'+label('Arrows point to the more electronegative atom. The model uses relative bond dipoles, not measured dipole moments.','箭头指向电负性较大的原子。偶极相加只作定性示意，箭头长度不代表实测偶极矩。')+'</p>');
 refreshShape()
}
$('angle').oninput=refreshShape;
$('restore').onclick=()=>pick(gallery.indexOf(chosen));
function refreshShape(){
 theta=canBend?Number($('angle').value):baseAngle;
 changed=canBend&&theta!==baseAngle;
 const w=chosen.id==='H2O',l=w?.96:1.16;
 model=changed?central(w?'O':'C',bent(theta,l).map(d=>[w?'H':'O',d,l,w?1:2])):chosen.mol();

 $('layers').children[2].hidden=!canBend;$('layers').children[3].hidden=!model.lp.length;
 const vec=model.net(),zero=vlen(vec)<.0001,polarBond=model.dipoles().some(d=>d.d>.001);
 put('sample','<b>'+chosen.f+'</b><div>'+(changed?'<strong class="badge">'+label('What if?','假设构型')+'</strong>':bi(chosen.name))+'</div>');
 put('netTag',zero?'Σ = 0':'Σ ≠ 0');
 put('modelFlag',changed?label('What if?','假设构型'):'');
 put('verdict',zero?label('Non-polar','非极性'):label('Polar','极性'));
 $('verdict').classList.toggle('zero',zero);
 const lookup=Object.fromEntries(model.atoms.map(a=>[a.el,EL[a.el].en]));
 const order=Object.entries(lookup).sort((a,b)=>b[1]-a[1]);
 const k=order.length>1?order.map(([e,en])=>e+' '+en.toFixed(2)).join(' > '):order[0][0]+' '+order[0][1].toFixed(2);
 const geom=canBend?(theta===180?label('Linear','直线形'):label('Bent','V 形')):bi(chosen.shape);
 put('bondInfo','<div class="row"><b>'+geom+'</b><span>'+k+'</span></div>');
 put('deg',theta+'°');
 const intro=!polarBond?label('No polar bond','键无极性'):zero?label('Dipoles cancel','键偶极完全抵消'):label('Dipoles add up','键偶极有合量');
 const pair=chosen.pairs;
 put('vector',vectors(vec,zero)+'<div><b>'+intro+'</b>'+(canBend?(zero?label('Equal and opposite.','大小相等，方向相反。'):w?label('Net dipole towards O.','合偶极指向氧一侧。'):label('Net dipole towards the O atoms.','合偶极指向两个氧的一侧。')):zero?label('Net dipole is zero.','合偶极为零。'):label('A permanent dipole remains.','存在永久偶极。'))+'</div>');
 put('otherAngle','<div class="row"><b>'+label('Bond angle','键角')+'</b><span>'+chosen.angle+'</span></div>'+(pair?'<p>'+label(pair[0]+' bonding regions · '+pair[1]+' lone pair'+(pair[1]===1?'':'s'),'中心原子有 '+pair[0]+' 个成键区域、'+pair[1]+' 对孤对电子')+'</p>':''));
 put('mission',fieldOn?(zero?label('<b>No permanent dipole.</b> Reversing this uniform field has no preferred alignment in our rigid model.','无永久偶极。在这个忽略诱导极化的刚性模型里，反转匀强电场不会引起定向转动。'):label('<b>Reverse the field.</b> The δ− end turns towards the positive plate. Drag to release the molecule.','点击反转电场，观察 δ− 端转向正极板。拖动分子退出电场。')):canBend?changed?label('<b>What if?</b> This is a hypothetical shape. The equilibrium angle is '+chosen.angle+'.','当前为假设构型，实际平衡键角为 '+chosen.angle+'。'):w?label('<b>Try it.</b> Pull the two H atoms apart to 180°. What happens to the net dipole?','把键角拉到 180°，合偶极会怎样变化？'):label('<b>Try it.</b> Bend the molecule. Can two polar bonds still cancel?','让 CO₂ 弯曲，两个极性键的偶极还能抵消吗？'):bi(chosen.note));
 mv.draw()
}
function vectors(net,zero){
 const points=[[0,0]],bonds=model.dipoles();
 const path=(a,b,color,size)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);
  if(l<.5)return '';
  const h=min(l*.44,6);
  return '<g transform="translate('+a.join(' ')+') rotate('+(Math.atan2(dy,dx)*180/PI)+')" stroke="'+color+'"><path d="M0 0H'+l+'" stroke-width="'+size+'"/><path d="M'+(l-h)+' -'+h*.65+'L'+l+' 0l-'+h+' '+h*.65+'" stroke-width="'+size+'"/></g>'
 };
 let lines='';
 if(canBend){
  const a=theta*PI/360,s=chosen.id==='H2O'?1:-1,u=32*sin(a),r=32*cos(a)*s;
  const start=[50,36+r],mid=[50+u,36],end=[50,36-r];
  lines=path(start,mid,'var(--teal)',2)+path(mid,end,'var(--teal)',2)+path([47,36+r],[47,36-r],'var(--accent)',3);
  if(zero)lines=path([53,32],[88,32],'var(--teal)',2)+path([88,41],[53,41],'var(--teal)',2);
 }else{
  const axis=vnorm(zero?[0,1,0]:net),other=zero?[1,0,0]:perp(axis);
  for(const {v} of bonds){const p=points.at(-1);points.push([p[0]+vdot(v,other),p[1]-vdot(v,axis)])}
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const scale=min(58/(max(...xs)-min(...xs)||1),49/(max(...ys)-min(...ys)||1));
  const pixels=points.map(([x,y])=>[59+(x-(max(...xs)+min(...xs))/2)*scale,36+(y-(max(...ys)+min(...ys))/2)*scale]);
  pixels.slice(1).forEach((p,i)=>{lines+=path(pixels[i],p,'var(--teal)',2)});
  if(!zero)lines+=path([23,61],[23,11],'var(--accent)',3)
 }
 return '<svg viewBox="0 0 104 74" aria-hidden="true" style="background:var(--mint);border-radius:11px">'+lines+(zero?'<text x="10" y="43" font-size="16" fill="var(--teal)" stroke="none">Σ=0</text>':'')+'</svg>'
}

/* 02 & 03 — one thermal control, with phase, local interactions and bulk
   motion deliberately labelled as three different scales. */
function vessel(id,state,col){
 const gas=state==='gas',solid=state==='solid';
 const crystal=(x,y,d)=>'<g transform="translate('+x+' '+y+') rotate('+d+')"><path d="M0 -25L22 -9L16 14L-8 19L-23 -3Z" fill="'+col+'" stroke="#fff" stroke-width=".8"/><path d="M0 -25L-23 -3L0 1L22 -9Z" fill="#fff" opacity=".48"/><path d="M0 1L22 -9L16 14L-8 19Z" fill="#0c2433" opacity=".27"/></g>';
 const fill=solid?crystal(43,127,-16)+crystal(87,122,23)+crystal(61,100,19)+crystal(60,134,45):gas?
 '<path d="M20 32H110V142Q65 161 20 142Z" fill="url(#'+id+'f)" opacity=".31"/><path d="M34 108q18-22 10-40t3-20m29 76q-8-9 2-25t-3-36" stroke="'+col+'" opacity=".54" stroke-width="3" stroke-linecap="round" fill="none"/>':
 '<path d="M20 83H110V142Q65 161 20 142Z" fill="url(#'+id+'f)"/><ellipse cx="65" cy="83" rx="45" ry="8" fill="'+col+'" stroke="#ffffffaa"/><ellipse cx="65" cy="83" rx="44" ry="7" fill="#fff" opacity=".25"/>';
 return '<svg class="glass" viewBox="0 0 130 175" aria-hidden="true" stroke="none"><defs>'+
 '<linearGradient id="'+id+'f"><stop stop-color="'+col+'"/><stop offset=".27" stop-color="'+mix(col,'#ffffff',.35)+'"/><stop offset="1" stop-color="'+mix(col,'#182d3c',.26)+'"/></linearGradient>'+
 '<linearGradient id="'+id+'g"><stop stop-color="#338292" stop-opacity=".16"/><stop offset=".16" stop-color="white" stop-opacity=".5"/><stop offset=".5" stop-color="#a7e9ef" stop-opacity=".1"/><stop offset=".88" stop-color="white" stop-opacity=".26"/><stop offset="1" stop-color="#386479" stop-opacity=".26"/></linearGradient></defs>'+
 '<ellipse cx="65" cy="155" rx="57" ry="9" fill="#143c46" opacity=".1"/><path d="M18 30H112V142Q112 156 65 156T18 142Z" fill="url(#'+id+'g)" stroke="#78a1a6" stroke-width="1.4"/>'+fill+
 '<ellipse cx="65" cy="31" rx="48" ry="8" stroke="#80a7ac" stroke-width="2.2" fill="#c3e3e4" fill-opacity=".34"/><path d="M24 30Q65 20 106 30M28 43V132M103 49V137" stroke="#fff" stroke-width="3" opacity=".74"/>'+
 Array.from({length:9},(_,j)=>'<path d="M93 '+(50+10*j)+'h-'+(j%2?7:14)+'" stroke="#42676d" opacity=".68" stroke-width="1.5"/>').join('')+'</svg>'
}
const phaseColor=s=>({'Cl₂':'#b5c451','F₂':'#dae56a','Br₂':'#ac391b','I₂':'#58476c'}[s.f]||'#76bcd2');
const imfNames={idid:['London dispersion','色散力'],pdpd:['Permanent dipoles','永久偶极'],hb:['Hydrogen bonds','氢键'],contact:['Contact points','接触点']};
function temperature(el,id,minT,maxT,change){
 put(el,'<div class="temp"><div class="stat"><label for="'+id+'">'+svg('M10 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0ZM13 8v10')+label('Temperature','温度')+'</label><output id="'+id+'Out"></output></div><input type="range" id="'+id+'" step=".1" min="'+minT+'" max="'+maxT+'" value="25"><div class="actions"><button>25 °C</button><button>'+label('Cool','降温')+'</button><button>'+label('Heat','加热')+'</button></div></div>');
 const r=$(id);
 const render=()=>{const x=+r.value;put(id+'Out',x+' °C');change(x)};
 const set=t=>{r.value=t;render()};
 r.oninput=render;
 [...$(el).querySelectorAll('button')].forEach((btn,i)=>btn.onclick=()=>set([25,minT,maxT][i]));
 return {set,render,get value(){return +r.value}}
}
function lab(id,parent,heat){
 $(parent).insertAdjacentHTML('beforeend','<article class="lab" id="'+id+'"><div class="specimen row" id="'+id+'Name"></div>'+
 '<div class="crossSection"><div class="beaker" id="'+id+'Glass"></div><div class="blueprint"><canvas id="'+id+'View" aria-label="Rotate with arrow keys. Zoom with + and −"></canvas><div class="zoom" id="'+id+'Zoom"></div><div id="'+id+'Caption" class="microCaption"></div></div></div>'+
 '<div id="'+id+'Modes" class="modes"></div><div id="'+id+'Points" class="points"></div></article>');
 const view=new Viewer($(id+'View'),()=>{},{yaw:0,pitch:0,spin:false,animated:true});
 zoomButtons($(id+'Zoom'),view);
 let sub,temp,lastPhase='',mode=0;
 choices(id+'Modes',[label('Attractions','吸引力'),label('Space fill','比例模型'),label('Motion','粒子运动')],i=>{mode=i;scene()});
 function scene(){
  actions(id+'Modes',mode);
  if(sub.predicted){
   view.scene=()=>{};view.step=null;view.animated=false;view.draw();return
  }
  const data=sub.scene??=sub.build(),type=data.flicker?'idid':data.links[0]?.type||sub.imf.at(-1);
  const side=['CH₃(CH₂)₃CH₃','CH₃COCH₃','CH₃CH₂CH₂CH₃','CH₃OCH₃'].includes(sub.f);
  const radius=max(...data.mols.flatMap(m=>m.atoms.map(a=>vlen(a.p)+(mode===1?EL[a.el].vdw:EL[a.el].r))));
  view.animated=mode===2||!!data.flicker;
  if(mode===2){
   view.bulk=makeBulk();view.scene=macroScene(sub);
   for(let k=0;k<75;k++)stepBulk(view.bulk,sub,.04,temp);
   view.step=dt=>stepBulk(view.bulk,sub,dt,temp);
   view.home=[.53,.3];view.radius=1.52;
   put(id+'Caption',label('1 sphere = 1 molecule','一球代表一个分子'))
  }else{
   const draw=microScene(sub);view.step=null;
   view.scene=v=>{imfState.style=mode===1?'fill':'ball';draw(v)};
   view.home=side?[.26,1.08]:data.flicker||sub.f==='HCl'?[.16,.18]:data.mols.length===5?[.67,1.37]:[.22,.52];
   view.radius=radius*(data.flicker?(sub.f==='Cl₂'?1.015:.94):1.09);
   const n=data.links.filter(x=>x.type==='contact').length;
   const word=type==='contact'?n+' × '+label(n===1?'contact':'contacts','接触点'):bi(imfNames[type]);
   put(id+'Caption','<i class="dash '+type+'"></i>'+word)
  }
  view.reset()
 }
 function update(t){
  temp=t;
  if(!sub||sub.predicted)return;
  const ph=stateOf(sub,t),edge=t===sub.mp||t===sub.bp;
  const state=edge?(t===sub.mp?label('Melting','熔点'):label('Boiling','沸点')):bi(STATE[ph]);
  if(lastPhase!==state){
   lastPhase=state;
   const col=sub.f==='I₂'&&ph==='gas'?'#9955bc':phaseColor(sub);
   put(id+'Glass',vessel(id,ph,col)+'<b>'+state+'</b><div class="small">'+(edge?label('Phase boundary','相变边界'):'1 atm')+'</div>');
   if(mode===2)scene()
  }
  $(id+'Points').querySelectorAll('button').forEach((btn,i)=>press(btn,t===(i?sub.bp:sub.mp)));
  view.draw()
 }
 function select(s){
  sub=s;lastPhase='';temp=heat.value;
  $(id+'Modes').hidden=$(id+'Zoom').hidden=!!s.predicted;
  $(id+'View').hidden=!!s.predicted;
  put(id+'Name','<div><h3>'+s.f+'</h3><span>'+bi(s.name)+'</span></div><div class="small">'+(s.predicted?label('Estimated','估测值'):(s.scene??=s.build()).mols[0].electrons()+' e⁻<br>'+s.imf.map(k=>k==='hb'?'H-bond':IMF[k][0]).join(' · '))+'</div>');
  put(id+'Points',['mp','bp'].map(k=>'<button '+(s.predicted?'disabled':'')+'>'+k.toUpperCase()+' '+cn(k==='mp'?'熔点':'沸点')+' <b>'+s[k]+' °C</b></button>').join(''));
  [...$(id+'Points').children].forEach((b,i)=>b.onclick=()=>heat.set(i?s.bp:s.mp));
  if(s.predicted){
   put(id+'Glass','<span class="question">?</span>');
   put(id+'Caption',label('Data are estimates. The structure of elemental astatine is uncertain.','数据为估测，砹单质的结构尚不明确，因此不绘制分子模型。'))
  }
  scene();update(temp)
 }
 return {select,update,view}
}
const tempPair=temperature('heat','pairTemp',-230,130,t=>pairLabs.forEach(l=>l.update(t)));
const pairLabs=['left','right'].map(k=>lab(k,'pairLabs',tempPair));
const pairNames=[
 ['Electron count','电子数'],['Contact points','接触点'],['F₂ & HCl','极性对比'],['C=O','羰基'],['H₂O & H₂S','水与硫化氢'],['O–H','同分异构']
];
choices('pairChoices',pairNames.map((n,i)=>'<b>'+['id–id','id–id','pd–pd','pd–pd','H-bond','H-bond'][i]+'</b><span>'+bi(n)+'</span>'),pickPair);
function pickPair(i){
 const p=PAIRS[i],a=SUB[p.a],b=SUB[p.b];
 actions('pairChoices',i);
 // In the contact comparison choose a temperature with both samples liquid.
 tempPair.set([25,5,-100,25,25,25][i]);
 pairLabs[0].select(a);pairLabs[1].select(b);
 const headline=[
  ['Why is bromine liquid at 25 °C?','为什么室温下溴是液体？'],
  ['Same formula, different boiling points','分子式相同，沸点为何不同？'],
  ['What does a permanent dipole add?','永久偶极带来了什么？'],
  ['Where does the carbonyl group matter?','羰基怎样影响沸点？'],
  ['Why does water boil so much higher?','为什么水的沸点高这么多？'],
  ['Where is the hydrogen attached?','氢原子连在哪个原子上？']
 ][i];
 const key=[2,1,2,1,1,1][i];
 put('mechanism','<p class="heatCaption">'+label('Attractions shows a close encounter. In a gas, this is brief. Choose Motion to follow particle spacing as you heat or cool. Select MP or BP to reach a phase boundary.','“吸引力”放大分子靠近时的情形，气体中也可能短暂相遇。“粒子运动”展示温度对排列的影响。点熔点或沸点可直达相变边界。')+'</p>'+
 (i===1?'<p class="small">'+label('The dots count close H···H pairs in this specific arrangement. They change with molecular orientation.','圆点统计这组摆放方式下靠得较近的 H···H 原子对。换一种排列，接触点数会改变。')+'</p>':'')+
 '<div class="callout"><div class="eyebrow">'+bi(imfNames[p.legend[0]==='contact'&&i===1?'contact':p.type])+'</div><h3>'+bi(headline)+'</h3><p>'+bi(p.why[key])+'</p></div>'+
 (p.type==='pdpd'?dipoleControl():'')+
 '<details class="detail"><summary>'+label('Build an exam answer','逐步分析与答题示范')+'</summary><div class="explain"><div>'+p.why.map(line=>'<p>'+bi(line)+'</p>').join('')+'</div><div><div class="eyebrow">Model answer '+cn('参考表述')+'</div><p>'+bi(p.template)+'</p><p class="hint">'+label('Boiling separates whole molecules. Their covalent bonds remain intact. Melting also depends on crystal packing.','沸腾时分子彼此分离，分子内的共价键保持完整。熔点还受到晶体堆积方式的影响。')+'</p></div></div></details>');
 if(p.type==='pdpd')wireDipoles();
 $('bridge').hidden=p.type!=='hb';
 if(p.type==='hb')bridgePair(i===4?water:ethanol)
}
function dipoleControl(){
 return '<div class="sheet field"><div><h3>'+label('Line up two dipoles','排列两个偶极')+'</h3><p>'+label('Keep the distance fixed. Change the dipole size or flip one molecule.','保持间距不变，改变偶极大小或翻转一个分子。')+'</p><input id="strength" type="range" min="1" max="10" value="6" aria-label="Relative dipole"><button id="flip" class="primary">'+label('Flip','翻转')+'</button></div><div id="orientation" aria-live="polite"></div></div>'
}
function wireDipoles(){
 let flipped=false;
 function render(){
  const k=+$('strength').value;
  const unit=(sign,x)=>'<circle cx="'+x+'" cy="40" r="20" fill="'+(sign?'var(--sea)':'var(--accent)')+'"/><text x="'+x+'" y="46" fill="var(--paper)" text-anchor="middle" stroke="none">δ'+(sign?'+':'−')+'</text>';
  put('orientation','<svg viewBox="0 0 284 82"><path d="M30 40h55M195 40h55" stroke="var(--dim)" stroke-width="10"/><path d="M110 40H176" stroke-dasharray="4 8" stroke="'+(flipped?'var(--accent)':'var(--teal)')+'" stroke-width="'+(1+k*k*.066)+'"/>'+unit(true,32)+unit(false,86)+unit(!flipped,198)+unit(flipped,252)+'</svg><b>'+ (flipped?label('Like ends repel','同号端相斥'):label('Opposite ends attract','异号端相吸'))+'</b><div class="small">'+label('Line weight shows relative force for this orientation.','线越粗，这一取向下的作用力越大。')+'</div>')
 }
 $('flip').onclick=()=>{flipped=!flipped;render()};$('strength').oninput=render;render()
}

/* 03 — use one hit target per substance, so closely spaced MP/BP markers
   and values on different hydride curves never compete for the same click. */
const families=[SERIES.hal[0],SERIES.hyd[2],SERIES.hyd[0],SERIES.hyd[1],SERIES.hyd[3]];
const setNames=[['Halogens','卤素单质'],['Group 16','氧族氢化物'],['Group 14','碳族氢化物'],['Group 15','氮族氢化物'],['Group 17','卤化氢']];
const trendNotes=[
 ['More electrons, more distortion','电子越多，电子云越易变形','From F₂ to I₂ the electron cloud becomes more polarisable. Stronger London forces mean more energy is needed to separate molecules. Both MP and BP rise. *Astatine is an estimate, outside the measured molecular series.','F₂ 到 I₂ 的电子云越来越容易变形，色散力增强，分离分子需要更多能量，熔点和沸点都升高。*砹的数据是估测值，单独标注。'],
 ['Why is water off the trend?','水为什么反常？','Follow H₂S → H₂Se → H₂Te. Dispersion grows and both temperatures rise. Water is much lighter, yet its extensive O–H···O hydrogen bonding lifts both points far above that trend.','先看 H₂S、H₂Se、H₂Te，色散力增强，熔沸点升高。水的相对分子质量更小，分子间却能形成广泛的 O–H···O 氢键网络，使熔沸点反常地高。'],
 ['A useful baseline','先看没有氢键的一族','These tetrahedral molecules are non-polar. Larger, more polarisable clouds explain the rise in boiling points. Melting also depends on packing, so the first two melting points do not follow the same pattern.','这些正四面体分子无极性。电子云越来越容易变形，沸点逐渐升高。晶体堆积也会影响熔点，前两种物质的熔点没有同步升高。'],
 ['Ammonia breaks the pattern','氨的沸点反常','NH₃ molecules form N–H···N hydrogen bonds. Its BP is higher than that of PH₃ despite having fewer electrons. The much larger SbH₃ can still have a higher BP than NH₃.','NH₃ 分子间形成 N–H···N 氢键，电子数比 PH₃ 少，沸点却更高。更大的 SbH₃ 依然可能凭借较强色散力拥有更高沸点。'],
 ['Hydrogen fluoride is unusual','氟化氢的特殊性','HF forms hydrogen bonds, raising its BP well above HCl. From HCl to HI, dispersion increases enough for BP to rise even though bond polarity decreases.','HF 分子间形成氢键，沸点远高于 HCl。从 HCl 到 HI，尽管键的极性减小，色散力增强仍使沸点升高。']
];
let family=1,subIndex=0;
const trendHeat=temperature('trendHeat','trendTemp',-240,240,t=>trendLab.update(t));
const trendLab=lab('one','trLab',trendHeat);
choices('sets',setNames.map(bi),selectSet);
function selectSet(i){
 family=i;actions('sets',i);
 const list=families[i].items;
 put('plotHead','<div class="eyebrow">'+(i?'Hydrides · '+families[i].name:'Group 17 · VII')+' &nbsp; / &nbsp; °C</div><h3>'+label(i?'Hydrides down a group':'Halogens down the group','同族变化趋势')+'</h3><p>'+label('Pick a column to inspect the substance.','选一列，查看对应的物质。')+'</p><div class="legend"><b>◆ MP '+cn('熔点')+'</b><b>● BP '+cn('沸点')+'</b></div>');
 choices('keys',list.map(x=>x.f),selectPoint);
 const [title,zh,en,cnText]=trendNotes[i];
 put('trendNote','<div class="eyebrow">'+label('Read the graph','读图思路')+'</div><h3>'+label(title,zh)+'</h3><p>'+label(en,cnText)+'</p>');
 put('dataTable','<table><tr><th>'+label('Substance','物质')+'</th><th>MP / °C</th><th>BP / °C</th><th>25 °C</th></tr>'+list.map(s=>'<tr><td>'+s.f+'</td><td>'+s.mp+'</td><td>'+s.bp+'</td><td>'+(s.predicted?'—':bi(STATE[stateOf(s,25)]))+'</td></tr>').join('')+'</table>');
 selectPoint(i===0?2:0)
}
function selectPoint(i){
 subIndex=i;actions('keys',i);
 const item=families[family].items[i];
 trendLab.select(item);
 $('trendHeat').hidden=!!item.predicted;drawPlot()
}
function drawPlot(){
 const list=families[family].items,el=$('chart');
 const width=max(255,el.clientWidth),h=width<375?230:269;
 const step=family===0?100:family===1?50:family===2?40:30;
 const low=Math.floor((min(...list.map(it=>it.mp))-4)/step)*step,high=Math.ceil((max(...list.map(it=>it.bp))+6)/step)*step;
 const X=(width-44)/list.length,x=i=>42+(i+.5)*X,y=t=>18+(high-t)/(high-low)*(h-40);
 const box=(i,selected)=>'<rect x="'+(x(i)-X*.46)+'" y="1" width="'+X*.92+'" height="'+(h-6)+'" rx="10" class="band" fill="var(--mint)" opacity="'+(selected?1:0)+'"/>';
 let str='<svg viewBox="0 0 '+width+' '+h+'" aria-label="Temperature in degrees Celsius">'+box(subIndex,true);
 for(let t=low;t<=high;t+=step){
  str+='<path d="M39 '+y(t)+'H'+width+'" stroke="var(--'+(t?'line':'dim')+')" stroke-width="1" stroke-dasharray="'+(t?'3 5':'0')+'"/><text x="33" y="'+(y(t)+4)+'" font-size="12" text-anchor="end">'+t+'</text>'
 }
 for(const k of ['mp','bp']){
  const c=k==='mp'?'var(--sea)':'var(--accent)';
  list.forEach((s,i)=>{
   if(i)str+='<path stroke="'+c+'" stroke-width="2.5" d="M'+x(i-1)+' '+y(list[i-1][k])+'L'+x(i)+' '+y(s[k])+'" '+(s.predicted?'stroke-dasharray="4 6"':'')+'/>';
  });
  list.forEach((s,i)=>{
   const r=i===subIndex?6:4.4,cy=y(s[k]);
   str+='<g fill="'+(s.predicted?'var(--paper)':c)+'" stroke="'+(s.predicted?c:'var(--paper)')+'" stroke-width="1.8">'+(k==='mp'?'<rect transform="translate('+x(i)+' '+cy+') rotate(45)" x="'+(-r*.8)+'" y="'+(-r*.8)+'" width="'+r*1.6+'" height="'+r*1.6+'"/>':'<circle cx="'+x(i)+'" cy="'+cy+'" r="'+r+'"/>')+'</g>';
   if(i===subIndex)str+='<text x="'+x(i)+'" y="'+(cy+(k==='mp'?19:-12))+'" text-anchor="middle" font-size="13" font-weight="700" style="fill:'+c+';stroke:var(--mint);stroke-width:4;paint-order:stroke">'+s[k]+'</text>'
  })
 }
 list.forEach((s,i)=>str+='<g role="button" aria-label="'+s.name[0]+' '+s.mp+' / '+s.bp+' degrees Celsius" tabindex="0" data-index="'+i+'">'+box(i,false)+'</g>');
 put('chart',str+'</svg>');
 el.querySelectorAll('g[role=button]').forEach((node,i)=>{
  node.onclick=()=>selectPoint(i);
  node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();selectPoint(i);el.querySelectorAll('g[role=button]')[i].focus()}}
 })
}
function familyComparison(){
 $('trends').insertAdjacentHTML('beforeend','<details class="detail"><summary>'+label('Compare all four hydride families','对照四族氢化物')+'</summary><div><div class="tabs" id="compareBy"></div><div id="matrix"></div></div></details>');
 const draw=i=>{
  const key=i?'mp':'bp';
  put('matrix','<table><tr><th>'+label('Group','族')+'</th>'+[2,3,4,5].map(n=>'<th>'+label('Period','周期')+' '+n+'</th>').join('')+'</tr>'+[2,3,1,4].map(k=>'<tr><th>'+families[k].name.slice(-2)+'</th>'+families[k].items.map((s,n)=>'<td><button data-family="'+k+'" data-i="'+n+'" style="--fill:'+max(3,(s[key]+200)/3)+'%">'+s.f+'<small>'+s[key]+'°</small></button></td>').join('')+'</tr>').join('')+'</table><p class="small">'+label('The shaded length runs from −200 °C to 100 °C. Select a cell to open its graph.','底色长度对应 −200 °C 到 100 °C 的统一标尺。点单元格查看对应曲线。')+'</p>');
  $('matrix').querySelectorAll('button').forEach(b=>b.onclick=()=>{selectSet(+b.dataset.family);selectPoint(+b.dataset.i);window.scrollTo(0,0)});
 };
 choices('compareBy',[label('Boiling point','沸点'),label('Melting point','熔点')],draw);
 actions('compareBy',0);draw(0)
}

/* 04 — a small, locally tetrahedral ice lattice and an illustrative, perturbed
   liquid network. Counts are computed, never presented as measured constants. */
const waterTabs=[['Ice & water','冰与水'],['Viscosity','黏度'],['Volatility','挥发性'],['Solubility','溶解性'],['Surface tension','表面张力']];
const iceViews=[];
function waterPanels(){
 $('structure').insertAdjacentHTML('afterbegin','<div class="temp"><label for="mass">'+label('Same mass','相同质量')+'</label><output id="grams"></output><input type="range" min="10" max="250" value="100" step="5" id="mass"><div class="actions"><button id="local">'+label('Nearest neighbours','只看近邻')+'</button><button id="bonds">'+label('H-bonds','氢键')+'</button></div></div>');
 let close=false,show=true;
 const draw=ice=>{
  const id=ice?'solid':'melt';
  $( 'icePair').insertAdjacentHTML('beforeend','<article class="lab"><div class="specimen row"><h3>'+ (ice?label('Ice','冰'):label('Water','液态水'))+'</h3><span>ρ ≈ '+(ice?'0.917':'1.000')+' g cm⁻³</span></div><div class="blueprint lattice"><canvas id="'+id+'Lattice" aria-label="Rotate the network of water molecules"></canvas><div class="zoom" id="'+id+'Zoom"></div><div class="microCaption"><i class="dash hb"></i><span id="'+id+'Count"></span></div></div><div class="volume"><div class="row"><span>'+label('Volume','体积')+'</span><b id="'+id+'Vol"></b></div><div class="level"><i id="'+id+'Level"></i></div></div></article>');
  const get=()=>ice?ICE:liquid.now;
  const centralIndex=ICE.findIndex(m=>vlen(m.o)<.01);
  const near=ICE.map((m,i)=>vlen(m.o)<3?i:-1).filter(i=>i>=0);
  let links=hbonds(get());
  const scene=v=>{
   const mols=get(),chosen=close?near.map(i=>mols[i]):mols;
   v.hb=!show?[]:close?links.filter(([a,,b])=>near.includes(a)&&near.includes(b)).map(([a,h,b])=>[near.indexOf(a),h,near.indexOf(b)]):links;
   waterScene(()=>chosen)(v)
  };
  const view=new Viewer($(id+'Lattice'),scene,{yaw:.24,pitch:.2,radius:7.9,spin:false,animated:!ice});
  let tick=0;
  function count(){
   const n=close?links.filter(([a,,b])=>a===centralIndex||b===centralIndex).length:interiorCount(get(),links,3.6).toFixed(1);
   put(id+'Count',n+' '+(close?label('at centre','中心分子的氢键'):label('per molecule · model','内部平均值 · 示意')))
  }
  if(!ice)view.step=dt=>{stepLiquid(dt);links=hbonds(get());if((tick+=dt)>.42){tick=0;count()}};
  zoomButtons($(id+'Zoom'),view);
  count();iceViews.push({view,count});
 };
 draw(true);draw(false);
 $('mass').oninput=()=>{
  const mass=+$('mass').value;
  put('grams',mass+' g');
  ['solid','melt'].forEach((k,i)=>{
   const volume=mass/(i?.99984:.917);
   put(k+'Vol','≈ '+volume.toFixed(1)+' cm³');$(k+'Level').style.width=volume/2.75+'%'
  })
 };
 $('mass').oninput();
 press($('local'),false);press($('bonds'),true);
 $('local').onclick=()=>{
  close=!close;press($('local'),close);iceViews.forEach(({view,count})=>{view.radius=close?4.6:7.9;view.reset();count()})
 };
 $('bonds').onclick=()=>{show=!show;press($('bonds'),show);iceViews.forEach(({view})=>view.draw())};
 put('iceExplain','<div class="iceStory"><div class="blueprint cube"><canvas id="float" aria-label="Ice cube floating in water"></canvas><div class="zoom" id="cubeZoom"></div></div><div><div class="eyebrow">ρ = m / V &nbsp; · &nbsp; 0 °C</div><h3>'+label('Why does ice float?','冰为什么浮在水面？')+'</h3><p>'+label('An interior molecule in ideal ice donates two hydrogen bonds and accepts two. This open tetrahedral arrangement takes up about 9% more volume than the same mass of liquid water near 0 °C.','理想冰晶内部，一个水分子提供两个氢并接受两个氢键，形成开放的四面体排列。接近 0 °C 时，相同质量的冰比液态水多占约 9% 的体积。')+'</p><p>'+label('As ice melts, some hydrogen bonds break and reform. Molecules can pack closer. Lower-density ice floats with roughly 8% of its volume above the surface.','融化时部分氢键断裂并重组，分子可以靠得更近。冰的密度较小，浮在水面时约有 8% 的体积露出水面。')+'</p><div class="small">'+label('The changing count is a geometric estimate in this model. The slider changes sample mass, not the magnified region.','氢键读数按模型中的距离和方向估算。滑块只调整样品质量，放大区域保持不变。')+'</div></div></div>');
 const cube=new Viewer($('float'),floatScene,{yaw:.51,pitch:.33,radius:2.08,animated:true,spin:false});
 zoomButtons($('cubeZoom'),cube)
}

/* Hydrophilic, hydrophobic and polyol examples. Attach donors to oxygen
   lone pairs and place the complete neighbours around the central molecule. */
function glycerol(){
 const m=chain(3);
 for(let i=0;i<3;i++){
  const j=m.nb(i).find(k=>m.atoms[k].el==='H');
  const anchor=m.atoms[i].p,axis=vnorm(vsub(m.atoms[j].p,anchor));
  m.atoms[j]={el:'O',p:vadd(anchor,vmul(axis,1.43))};
  m.bond(j,m.atom('H',vadd(m.atoms[j].p,vmul(m.free(j,3)[0],.96))));m.addLP(j,2)
 }
 return m
}
function donateTo(m,other){
 const mols=[m],links=[];
 m.atoms.forEach((o,i)=>{
  if(o.el!=='O')return;
  const h=m.nb(i).find(k=>m.atoms[k].el==='H');
  if(h==null)return;
  const d=vnorm(vsub(m.atoms[h].p,o.p)),n=other(),[j,lp]=n.lp[0];
  mols.push(attach(mols,n,lp,vmul(d,-1),vadd(o.p,vmul(d,2.8)),n.atoms[j].p));
  links.push({a:[0,h],b:[mols.length-1,j],type:'hb',lp:true})
 });
 const c=vmul(mols.reduce((s,m)=>vadd(s,m.centre()),[0,0,0]),1/mols.length);
 return {mols:mols.map(m=>m.map(p=>vsub(p,c))),links}
}
function waterSurface(isSurface){
 const sc=network(water,2.8,'hb');
 if(isSurface){
  sc.mols=sc.mols.slice(0,3);
  sc.links=sc.links.slice(0,2)
 }
 return sc
}
const drops={
 hex:{name:['Hexane','己烷'],col:'#d6b367',make:()=>stack(chain(6),[0,0,4],false,'contact'),text:['Non-polar chains interact mainly through London forces. Hexane flows readily.','非极性碳链之间主要是色散力。己烷容易流动。']},
 ethanol:{name:['Ethanol','乙醇'],col:'#46aaa0',make:()=>donateTo(ethanol(),ethanol),text:['One –OH per molecule can form hydrogen bonds. Neighbours must rearrange as the liquid flows.','每个分子有一个 –OH，可形成氢键。流动时分子间的连接需要重新排列。']},
 glycerol:{name:['Glycerol','甘油'],col:'#e39155',make:()=>donateTo(glycerol(),glycerol),text:['Three –OH groups offer several hydrogen-bonding sites. An extensive network resists flow.','每个甘油分子有三个 –OH，可形成广泛的氢键网络，流动阻力较大。']},
 ketone:{name:['Propanone','丙酮'],col:'#d48463',make:SUB.propanone.build,text:['The C=O group is polar, but pure propanone lacks an O–H donor. It has the highest vapour pressure here.','丙酮的羰基有极性，但纯丙酮不含能提供氢键的 O–H。这组三种液体中，丙酮的蒸气压最高。']},
 aqua:{name:['Water','水'],col:'#67acd7',make:SUB.water.build,text:['Many hydrogen bonds hold water molecules together. Relatively few molecules escape into the vapour at this temperature.','水分子间形成广泛的氢键网络。相同温度下，进入气相的分子相对少。']},
 mix:{name:['Ethanol + water','乙醇和水'],col:'#43a998',make:()=>donateTo(ethanol(),water),text:['Ethanol and water are miscible. Their –OH groups can form new hydrogen bonds across the two liquids.','乙醇和水互溶，乙醇的羟基与水分子之间能形成新的氢键。']},
 separate:{name:['Hexane + water','己烷和水'],col:'#dda64d',make:()=>({mols:[chain(6).map(p=>p,[0,2.3,0]),water().map(p=>p,[-1.5,-1.8,0]),water().map(p=>p,[1.3,-1.8,0])],links:[]}),text:['Hexane cannot replace the hydrogen bonds lost when water molecules separate. A less dense hexane-rich layer forms on top.','非极性己烷难以补偿水分子分开时损失的氢键。己烷和水几乎不互溶，密度较小的己烷层在上方。']},
 surface:{name:['Surface','表面'],make:()=>waterSurface(true),text:['A surface molecule has fewer neighbours above it. Creating more surface costs energy because cohesive interactions are lost.','水面上的分子在上方缺少邻居。形成更多表面会减少分子间的吸引作用，因此需要能量。']},
 inside:{name:['Interior','内部'],make:()=>waterSurface(false),text:['In the bulk liquid, a molecule can hydrogen-bond in several directions. The surrounding network is constantly rearranging.','液体内部，水分子可以向多个方向形成氢键，周围的网络不断重新排列。']}
};
const investigations=[
 null,
 {samples:['hex','ethanol','glycerol'],title:['Which ball falls last?','哪颗小球最后落底？'],unit:['Viscosity · 25 °C · mPa·s','黏度 · 约值'],data:['0.30','1.07','≈ 930'],action:['Drop balls','释放小球'],note:['Viscosity measures resistance to flow. Identical dense balls fall more slowly in a more viscous liquid. Temperature, size and shape also matter. Times are compressed for comparison.','黏度描述流动阻力。相同的高密度小球在高黏度液体里下落更慢。温度、分子大小和形状也有影响。动画压缩了时间差。']},
 {samples:['ketone','ethanol','aqua'],title:['Which liquid is most volatile?','哪种液体最容易挥发？'],unit:['Vapour pressure · 25 °C · kPa','平衡蒸气压 · 约值'],data:['30.8','7.87','3.17'],action:['Watch vapour form','观察蒸发'],note:['At the same temperature, higher equilibrium vapour pressure means greater volatility. In a closed vessel evaporation and condensation continue at equal rates once equilibrium is reached. The dots are illustrative.','温度相同时，平衡蒸气压越高，挥发性越强。密闭容器内达到平衡时，蒸发和凝结仍在继续，速率相同。粒子点数仅为示意。']},
 {samples:['mix','separate'],title:['Shake, then let it settle','摇匀，再静置'],unit:['Mixing with water','与水混合'],data:['1 phase','2 phases'],action:['Shake','摇一摇'],note:['Solubility depends on interactions with the solvent as well as within each substance, and on entropy. A polar group helps a small molecule mix with water. A long non-polar chain can outweigh that effect. Colours distinguish liquids in the model.','溶解性取决于溶质和溶剂内部及彼此之间的作用力，还与熵有关。极性基团有利于小分子溶于水，长的非极性碳链会削弱这种作用。液体颜色仅用于区分。']},
 {samples:['surface','inside'],title:['Why do drops merge?','水滴为什么会合并？'],unit:['Two spheres · same total volume','球形水滴 · 总体积不变'],action:['Bring drops together','合并水滴'],note:['Hydrogen bonding gives water a relatively high surface tension. Merging two equal spherical droplets reduces total surface area by about 21% at constant volume. The final radius is ∛2 times the original.','氢键使水具有较高的表面张力。两个等大的球形水滴合并，总体积不变，半径变为原来的 ∛2 倍，总表面积减少约 21%。']}
];

let prop=0,progress=0,running=false,selectedSample=0;
const propView=new Viewer($('propCanvas'),()=>{},{yaw:.3,pitch:.4,radius:4,spin:false});
zoomButtons($('propZoom'),propView);
function sample(i){
 selectedSample=i;actions('propPick',i);
 const name=investigations[prop].samples[i],d=drops[name],data=d.scene??=d.make();
 const draw=microScene({scene:data});
 propView.scene=v=>{imfState.style='ball';draw(v)};
 const radius=max(...data.mols.flatMap(m=>m.atoms.map(a=>vlen(a.p)+EL[a.el].r)));
 propView.radius=radius*1.14;
 propView.home=['hex','ketone'].includes(name)?[.15,1.23]:['aqua','inside'].includes(name)?[.67,1.37]:[.04,.23];
 propView.reset();
 const tag=data.links[0]?.type;
 put('propKind',tag?'<i class="dash '+tag+'"></i> '+bi(imfNames[tag]):label('Phase boundary','两相界面'));
 put('propText','<p>'+bi(prop===2&&name==='ethanol'?['Ethanol can form hydrogen bonds, but its hydrocarbon part limits the network compared with water.','乙醇可以形成氢键，但与水相比，乙基限制了氢键网络的延伸。']:d.text)+'</p>');
 paintDemo()
}
function tube(key,i,x){
 const d=drops[key],a=progress,id='liquid'+i,c=d.col;
 const shake=prop===3?sin(38*a)*8*max(0,1-a*2):0;
 const top=prop===1?41:prop===2?119:72;
 let extra='',layer='';
 if(prop===1){
  const u=min(1,a*[6,3.15,1][i]);
  extra='<ellipse cx="0" cy="194" rx="13" ry="3" fill="#18495e" opacity=".13"/><circle cx="0" cy="'+(51+130*u)+'" r="11.5" fill="url(#steel)" stroke="#314755" stroke-width=".7"/>';
 }else if(prop===2){
  const count=[32,9,4][i],limit=min(1,a*1.6);
  for(let j=0;j<count*limit;j++){
   const px=sin(j*5.31+a*7)*24,py=116-79*abs(sin(j*1.81+a*5))*min(1,(limit-j/count)*3);
   extra+='<circle cx="'+px+'" cy="'+py+'" r="3.1" fill="'+c+'" opacity=".88"/>'
  }
 }else{
  const blend=i===0?min(1,a*3.5):min(1,a*4,2.2*(1-a));
  layer='<path fill="#529cda" opacity="'+(1-blend)+'" d="M-32 135Q0 142 32 135V181Q32 199 0 199T-32 181Z"/><ellipse cx="0" cy="135" rx="32" ry="5" fill="#a4d8f6" opacity="'+(1-blend)+'"/>';
  for(let j=0;j<34;j++)extra+='<circle cx="'+sin(j*13+a*6)*26+'" cy="'+(132+sin(j*2.41+a*9)*51)+'" r="'+(3+j%4)+'" fill="'+(j%2?'#4891d2':c)+'" opacity="'+max(0,sin(PI*min(1,a*1.14)))*.8+'"/>'
 }
 const name=prop===3?(i?'C₆H₁₄ + H₂O':'C₂H₅OH + H₂O'):d.name[0];
 const displayValue=prop===3&&a<.88?(a<.03?'2 layers':'Mixing…'):investigations[prop].data[i];
 return '<defs><linearGradient id="'+id+'"><stop stop-color="'+c+'"/><stop offset=".29" stop-color="'+mix(c,'#ffffff',.56)+'"/><stop offset="1" stop-color="'+mix(c,'#223555',.13)+'"/></linearGradient></defs>'+
 '<g transform="translate('+x+' 0)"><ellipse cx="0" cy="203" rx="46" ry="6" fill="#346672" opacity=".13"/><g transform="rotate('+shake+' 0 108)">'+
 '<path d="M-34 20V182Q-34 202 0 202T34 182V20Z" stroke="#81a8ab" stroke-width="1.6" fill="#83bfcc" fill-opacity=".12"/>'+
 '<path d="M-32 '+top+'H32V181Q32 199 0 199T-32 181Z" fill="url(#'+id+')"/><ellipse cx="0" cy="'+top+'" rx="32" ry="6" fill="'+c+'" stroke="white" stroke-width="1" opacity=".83"/>'+layer+extra+
 '<ellipse cx="0" cy="20" rx="35" ry="6" fill="#b7d3db" fill-opacity=".47" stroke="#819ca3" stroke-width="1.6"/>'+
 (prop===1?'':'<rect x="-34" y="8" width="68" height="15" rx="5" fill="#586d72"/><ellipse rx="34" ry="5" cx="0" cy="9" fill="#829aa0"/>')+
 '<path d="M-24 33V175M26 29V171" stroke="#fff" opacity=".76" stroke-width="3"/>'+
 Array.from({length:7},(_,j)=>'<path d="M16 '+(50+19*j)+'h'+(j%2?6:11)+'" stroke="#285069" opacity=".45" stroke-width="1.4"/>').join('')+
 '</g><text y="231" font-size="15">'+name+'</text><text y="253" font-size="17" font-weight="600" style="fill:'+(i===selectedSample?'var(--teal)':'var(--sub)')+'">'+displayValue+'</text>'+
 (i===selectedSample?'<path d="M-18 263h36" stroke="var(--teal)" stroke-width="3"/>':'')+'</g>'
}
function paintDemo(){
 const spec=investigations[prop];if(!spec)return;
 let diagram='';
 if(prop!==4)diagram=spec.samples.map((key,i)=>tube(key,i,(i+.5)*420/spec.samples.length)).join('');
 else{
  const merge=min(1,max(0,(progress-.46)/.3)),a=min(1,progress/.46);
  const dx=(111-61*a)*(1-merge);
  // During contact, conserve volume for the union of two spherical lobes.
  // The centre separation is 2 dx. Integrate circular slices about this axis.
  let r=50;
  if(dx<50)for(let j=0;j<5;j++)r-=(2*r**3+3*dx*r*r-dx**3-4*50**3)/(6*r*r+6*dx*r);
  const area=dx>=50?1:r*(r+dx)/(2*50**2);
  const join=sqrt(max(0,r*r-dx*dx));
  const merged='<path d="M210 '+(119-join)+'a'+r+' '+r+' 0 1 0 0 '+2*join+'a'+r+' '+r+' 0 1 0 0 '+(-2*join)+'Z" fill="url(#drop)" stroke="#74bcd1"/>';
  const droplet=x=>'<circle cx="'+x+'" cy="119" r="'+r+'" fill="url(#drop)" stroke="#74bcd1" stroke-width="1"/><ellipse cx="'+(x-r*.33)+'" cy="'+(119-r*.49)+'" rx="'+(r*.26)+'" ry="'+(r*.12)+'" transform="rotate(-32 '+(x-r*.33)+' '+(119-r*.49)+')" fill="#ffffff" opacity=".73"/>';
  diagram='<ellipse cx="210" cy="196" rx="'+(90+dx*.6)+'" ry="9" fill="#317799" opacity=".1"/>'+(dx<.001?droplet(210):dx<50?merged:droplet(210-dx)+droplet(210+dx))+'<text x="210" y="236" font-size="17">'+(area<1?'A ≈ '+area.toFixed(2)+' A₀':'A = A₀')+'</text>'
 }
 put('macroDemo','<svg viewBox="0 0 420 273" stroke="none" text-anchor="middle" aria-hidden="true"><defs><radialGradient id="steel" cx=".34" cy=".26" r=".78"><stop stop-color="white"/><stop offset=".42" stop-color="#83959b"/><stop offset=".91" stop-color="#253744"/><stop offset="1" stop-color="#a6bac7"/></radialGradient><radialGradient id="drop" cx=".32" cy=".24" r=".86"><stop stop-color="white"/><stop offset=".4" stop-color="#afe6f6"/><stop offset=".78" stop-color="#449ed3"/><stop offset=".96" stop-color="#236392"/><stop offset="1" stop-color="#c2efff"/></radialGradient></defs>'+diagram+'</svg>');
 $('timeline').value=round(progress*100)
}
function chooseInvestigation(i){
 prop=i;actions('waterChoices',i);running=false;
 $('structure').hidden=i!==0;$('properties').hidden=i===0;
 if(!i){redraw();return}
 const spec=investigations[i];
 put('propertyTitle','<div class="eyebrow">'+bi(spec.unit)+'</div><h3>'+bi(spec.title)+'</h3>');
 put('propActions','<button class="primary" id="startDemo">'+bi(spec.action)+'</button><input aria-label="Experiment progress" id="timeline" type="range" min="0" max="100"><button id="demoReset" aria-label="Reset experiment">'+cycle+'</button>');
 put('propNote','<div class="eyebrow">'+label('What to notice','观察重点')+'</div><p>'+bi(spec.note)+'</p>');
 $('timeline').oninput=e=>{running=false;progress=+e.target.value/100;paintDemo()};
 $('startDemo').onclick=()=>{running=true;motion=true;updateControls();progress=0;paintDemo()};
 $('demoReset').onclick=()=>{running=false;progress=0;paintDemo()};
 choices('propPick',spec.samples.map(k=>bi(drops[k].name)),sample);
 progress=0;sample(i===1?2:0);
 $('macroDemo').setAttribute('aria-label',spec.samples.map((k,j)=>drops[k].name[0]+(spec.data?' '+spec.data[j]:'')).join(', '));
 redraw()
}
function stepExperiment(dt){
 if(!running||!motion||$('water').hidden)return;
 progress=min(1,progress+dt/5);paintDemo();if(progress>=1)running=false
}
choices('waterChoices',waterTabs.map(bi),chooseInvestigation);

/* 05 — original, self-marking concept questions. All state is local to this tab. */
const rules=[
 ['Bond polarity','键极性','Compare electronegativity. The more electronegative atom attracts bonding electrons more strongly and is δ−.','比较电负性。电负性较大的原子更强地吸引共用电子对，显 δ−。'],
 ['Molecular shape','分子形状','Add bond dipoles as vectors. Check the three-dimensional arrangement and whether the outer atoms are identical.','按空间方向合成键偶极，检查几何构型及外围原子是否相同。'],
 ['Dispersion · id–id','色散力','All molecules have fluctuating electron clouds. More polarisable clouds and greater surface contact usually strengthen dispersion.','所有分子都存在电子云涨落。可极化性越大、有效接触面积越大，色散力通常越强。'],
 ['Permanent dipoles · pd–pd','永久偶极','Polar molecules attract in favourable orientations. At fixed separation and orientation, larger permanent dipoles give a stronger interaction.','极性分子在合适取向下相吸。距离和取向相同时，永久偶极越大，作用越强。'],
 ['Hydrogen bonds','氢键','A special dipole interaction. In water and ammonia, H bonded to O or N is attracted to a lone pair on a neighbouring O or N. HF is another example.','特殊的永久偶极作用。水和氨中，与 O 或 N 相连的 H 被邻近分子中 O 或 N 的孤对电子吸引。HF 也是一个例子。'],
 ['Macroscopic evidence','宏观证据','Stronger attractions generally mean more energy is needed for vaporisation. Compare crystal packing too when explaining melting.','分子间吸引力越强，汽化通常需要更多能量。解释熔点时也要考虑晶体堆积。']
];
const quiz=[
 {q:['Both C=O bonds are polar. Why is CO₂ non-polar?','两个 C=O 键都有极性，为什么 CO₂ 无极性？'],a:[['Carbon has no electrons.','碳原子没有电子。'],['The dipoles are equal and opposite.','两个偶极等大反向。'],['O and C have the same electronegativity.','氧和碳电负性相同。']],k:1,why:['CO₂ is linear. The two bond dipoles cancel at 180°. Try bending the model.','CO₂ 为直线形，180° 时两个偶极抵消。试着让它弯曲。'],go:()=>pick(1),page:0},
 {q:['Which interaction acts in every molecular substance?','所有分子物质中都存在哪种作用力？'],a:[['London dispersion','色散力'],['Hydrogen bonds','氢键'],['Permanent dipole attractions','永久偶极吸引']],k:0,why:['A temporary imbalance of electrons can induce a dipole in a neighbouring molecule, even in Cl₂.','电子分布瞬时不均能诱导邻近分子产生偶极，Cl₂ 也不例外。'],go:()=>pickPair(0),page:1},
 {q:['Which C₅H₁₂ isomer has the higher boiling point?','哪种 C₅H₁₂ 异构体的沸点更高？'],a:[['2,2-dimethylpropane','新戊烷'],['Both are equal.','二者相同。'],['Pentane','正戊烷']],k:2,why:['The straight chains can lie alongside one another with greater surface contact. Stronger dispersion takes more energy to overcome.','直链能并排靠近，有效接触面积更大。克服更强的色散力需要更多能量。'],go:()=>pickPair(1),page:1},
 {q:['What happens when pure water boils?','纯水沸腾时发生什么？'],a:[['O–H covalent bonds break.','O–H 共价键断裂。'],['Water molecules separate.','完整的水分子彼此分离。'],['Hydrogen and oxygen gas form.','生成氢气和氧气。']],k:1,why:['The vapour contains H₂O. The process overcomes intermolecular attractions, including hydrogen bonds.','蒸气中仍为 H₂O。过程克服分子间吸引力，包括氢键。'],go:()=>{pickPair(4);tempPair.set(108)},page:1},
 {q:['Which pair has the same electron count but differs in hydrogen bonding in the pure liquids?','哪组分子电子数相同，但纯液体中形成氢键的能力不同？'],a:[['F₂ and HCl','氟气与氯化氢'],['H₂O and H₂S','水与硫化氢'],['Ethanol and methoxymethane','乙醇与甲醚']],k:2,why:['These C₂H₆O isomers both have 26 electrons. Ethanol contains an O–H donor. Methoxymethane has oxygen lone pairs but lacks an O–H donor.','两种 C₂H₆O 异构体各有 26 个电子。乙醇含 O–H，甲醚有氧的孤对电子，但不含 O–H。'],go:()=>pickPair(5),page:1},
 {q:['Why is the BP of H₂O above that of H₂Te?','为什么水的沸点高于 H₂Te？'],a:[['Water forms an extensive hydrogen-bond network.','水分子间形成广泛的氢键网络。'],['Water has more electrons.','水的电子数更多。'],['Only water has dispersion forces.','只有水存在色散力。']],k:0,why:['Strong hydrogen bonding in H₂O outweighs the increased dispersion expected for the heavier hydride.','水分子间的氢键足以超过较重氢化物因色散力增加带来的影响。'],go:()=>selectSet(1),page:2},
 {q:['What increases when 100 g of water freezes at 0 °C?','0 °C 时，100 g 水结冰后什么量增加？'],a:[['Density','密度'],['Mass','质量'],['Volume','体积']],k:2,why:['The open tetrahedral arrangement in ice takes up more space at the same mass. Its density is lower.','冰中开放的四面体排列占据更大空间。相同质量下，冰的密度更低。'],go:()=>chooseInvestigation(0),page:3},
 {q:['At the same temperature, which measurement indicates greater volatility?','相同温度下，哪一项表示挥发性更强？'],a:[['Lower equilibrium vapour pressure','平衡蒸气压较低'],['Higher equilibrium vapour pressure','平衡蒸气压较高'],['Higher viscosity alone','仅黏度较高']],k:1,why:['The liquid with a greater tendency to enter the gas phase has the higher equilibrium vapour pressure.','液体进入气相的倾向越大，平衡蒸气压越高。'],go:()=>chooseInvestigation(2),page:3}
];
let qIndex=0,score=0,missed=[];
function ask(){
 const done=qIndex===quiz.length,question=quiz[qIndex];
 put('practice','<div class="row"><div class="eyebrow">'+label('Quick check','课堂自测')+'</div><span>'+min(qIndex+1,quiz.length)+' / '+quiz.length+'</span></div><div id="progressTrack"><div style="width:'+qIndex/quiz.length*100+'%"></div></div>'+
 (done?'<h2>'+score+' / '+quiz.length+'</h2><p>'+(missed.length?label('Revisit these ideas.','再看看这些知识点。'):label('All correct. Try explaining one answer without looking.','全部正确。试着不看答案，向同学讲解其中一道题。'))+'</p><div id="reviewLinks"></div>':
 '<h3>'+bi(question.q)+'</h3><div class="answer" id="answer"></div><div id="feedback" aria-live="polite"></div>')+
 '<div class="row"><button id="restart">'+cycle+label('Restart','重做')+'</button>'+(done?'':'<button class="primary" id="advance" disabled>'+(qIndex===quiz.length-1?label('Results','查看结果'):label('Next','下一题'))+' →</button>')+'</div>');
 $('restart').onclick=()=>{qIndex=0;score=0;missed=[];ask()};
 if(done){
  missed.forEach(q=>{
   const a=document.createElement('a');a.href='#'+chapters[q.page][0];a.innerHTML='<p>↗ '+bi(q.q)+'</p>';a.onclick=q.go;$('reviewLinks').append(a)
  });return
 }
 put('answer',question.a.map((ans,j)=>'<button><b>'+String.fromCharCode(65+j)+'</b><span class="block">'+bi(ans)+'</span></button>').join(''));
 [...$('answer').children].forEach((b,i)=>b.onclick=()=>{
  const ok=i===question.k;if(ok)score++;else missed.push(question);
  [...$('answer').children].forEach((button,j)=>{button.disabled=true;if(question.k===j)button.classList.add('good');else if(i===j)button.classList.add('miss')});
  put('feedback','<b>'+(ok?label('Correct','答对了'):label('Answer '+String.fromCharCode(65+question.k),'正确答案 '+String.fromCharCode(65+question.k)))+'</b><p>'+bi(question.why)+'</p><a id="revisit" href="#'+chapters[question.page][0]+'">'+label('See the experiment','回到对应实验')+' ↗</a>');
  $('revisit').onclick=question.go;
  $('advance').disabled=false
 });
 $('advance').onclick=()=>{qIndex++;ask();$('practice').scrollIntoView({block:'nearest'})}
}
put('notes','<div class="eyebrow">'+label('The reasoning chain','从结构推到物性')+'</div>'+rules.map(([en,zh,t,d],i)=>'<div class="rule"><span>0'+(i+1)+'</span><div><h3>'+label(en,zh)+'</h3><p>'+label(t,d)+'</p></div></div>').join(''));
ask();

/* Donor, acceptor and the bond that survives boiling. Keep every
   intramolecular coordinate fixed when the two molecules move apart. */
const bridgeView=new Viewer($('bridgeView'),()=>{},{spin:false,yaw:.02,pitch:.08,radius:4});
zoomButtons($('bridgeZoom'),bridgeView);
function bridgePair(make){
 const m=make(),o=m.atoms.findIndex(a=>a.el==='O'),h=m.nb(o).find(j=>m.atoms[j].el==='H');
 const unit=[1,0,0],axis=vnorm(vsub(m.atoms[h].p,m.atoms[o].p));
 const donor=rotFromTo(axis,unit),accept=rotFromTo(m.lp[0][1],[-1,0,0]);
 function place(f,angle){
  const R=p=>rotAxis(f(p),unit,angle);
  return m.map(R,vmul(R(m.atoms[o].p),-1))
 }
 const a=place(donor,0),b=place(accept,make===water?.93:2.2);
 $('separation').value=0;
 function update(){
  const f=+$('separation').value/100,gap=1.4+1.48*f;
  bridgeView.radius=(make===water?2.98:5.22)+f*.46;
  bridgeView.scene=v=>{
   const factor=min(1,max(0,(v.w-42)/v.h/2.3));
   v.s*=factor*(make===water?1.5:1.26);
   const y=make===water?0:.18,shift1=[-gap,y,0],shift2=[gap,y,0];
   const atom=(m,i,t)=>vadd(m.atoms[i].p,t);
   for(const [part,t] of [[a,shift1],[b,shift2]]){
    for(const [j,k] of part.bonds)v.rod(atom(part,j,t),atom(part,k,t),.085,'#92a8b3');
    part.atoms.forEach(({el},i)=>v.ball(atom(part,i,t),EL[el].r,EL[el].c))
   }
   const hydrogen=atom(a,h,shift1),oxygen=atom(b,o,shift2);
   if(f<.64)v.line(vadd(hydrogen,[.26,0,0]),vadd(oxygen,[-.66,0,0]),ACC(),3,[5,6],1-f/.64,true);
   for(let j of [-1,1])v.ball(vadd(oxygen,[-.59,j*.10,0]),.065,IMFCOL.idid());
   v.text(hydrogen,'δ+',blue(),0,-.28*v.s-14,'italic 600 18px Georgia');
   v.text(oxygen,'δ−',ACC(),-18,-.4*v.s-13,'italic 600 18px Georgia')
  };
  put('bridgeStatus',f>=.64?label('Separated · O–H intact','分子分离，O–H 保留'):f>.08?label('Weaker attraction','吸引力减弱'):label('O–H···O hydrogen bond','O–H···O 氢键'));
  bridgeView.draw()
 }
 $('separation').oninput=update;update();bridgeView.reset()
}

waterPanels();chooseInvestigation(0);
selectSet(1);trendHeat.render();familyComparison();
tempPair.render();pickPair(0);
pick(0);updateControls();openLesson();
addEventListener('hashchange',openLesson);
addEventListener('resize',redraw);
requestAnimationFrame(loop);
