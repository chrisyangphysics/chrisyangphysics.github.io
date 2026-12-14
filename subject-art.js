/* Original miniature illustrations for the five subjects.
   The same little scholar visits each scene. All coordinates are in a 300 x 280 viewBox. */
const subjectArt=(()=>{
 const ink='#39374a', light='#fff9e6', warm='#874837', red='#ef5834', gold='#ffbe38';
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const g=(transform,contents,attrs='')=>'<g transform="'+transform+'" '+attrs+'>'+contents+'</g>';
 const at=(x,y,s,contents,angle=0,attrs='')=>g('translate('+x+' '+y+') rotate('+angle+') scale('+s+')',contents,attrs);
 const anim=(name,contents)=>'<g class="ill-'+name+'">'+contents+'</g>';
 const paint=(fill,stroke,width)=>' fill="'+(fill||'none')+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+(width||1.6)+'"':'');
 const path=(d,f,c,w)=>'<path d="'+d+'"'+paint(f,c,w)+'/>';
 const line=(d,c,w)=>path(d,'',c,w);
 const dot=(x,y,r,f,c,w)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+paint(f,c,w)+'/>';
 const oval=(x,y,a,b,f,c,w)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+paint(f,c,w)+'/>';
 const rect=(x,y,w,h,f,round=0,c,sw)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+round+'"'+paint(f,c,sw)+'/>';
 const url=name=>'url(#@'+name+')';
 function gradient(name,colors,kind='vertical'){
  const tag=kind==='glow'?'radialGradient':'linearGradient',attrs=kind==='glow'?'':kind==='vertical'?'x2="0%" y2="100%"':kind==='across'?'x2="100%" y2="0%"':'x2="60%" y2="100%"';
  return '<'+tag+' id="@'+name+'" '+attrs+'>'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c.slice(0,7)+'" stop-opacity="'+(c.length===9?parseInt(c.slice(7),16)/255:1)+'"/>').join('')+'</'+tag+'>'
 }
 function randomizer(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 }
 const spark=(x,y,s=1,color='#fff7cd')=>at(x,y,s,path('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10',color));
 const starShape='M0-12 Q1-13 2-10 L5-5 11-4 Q13-4 11-1 L7 3 8 10 Q8 12 6 11 L0 8 -6 11 Q-8 12-8 10 L-7 3 -11-1 Q-13-4-11-4 L-5-5-2-10Q-1-13 0-12Z';
 function powder(n,seed,color,top=0,height=280){
  const r=randomizer(seed);
  return repeat(n,()=>dot(Math.floor(r()*300),Math.floor(top+r()*height),Number((r()*1.2+.25).toFixed(1)),color))
 }
 function clouds(x,y,s,c='#fff9e4'){
  return at(x,y,s,path('M-69 0Q-72-3-53-4C-52-11-43-14-37-12C-31-25-23-24-18-23C-8-50 22-47 28-21C39-24 48-18 47-10Q59-12 66-4Q91-1 66 0Z',c)+oval(-64,5,21,1.4,c)+oval(26,4,27,1.1,c))
 }
 const birds=(x,y,s,c)=>at(x,y,s,line('M0 0 Q6-2 10 4 Q13-2 18-3 M22 11 Q26 10 29 13 Q31 8 36 7',c,1.7));
 function pine(x,y,s,c){
  return at(x,y,s,path('M-2 0V-13L-14-10 -6-21 -13-19 -5-32 -10-29 -4-42 -7-40 0-63 8-39 5-41 12-28 6-31 14-18 8-21 16-10 2-13 2 0Z',c))
 }
 function forest(y,count,size,color,seed){
  const r=randomizer(seed);
  return repeat(count,i=>pine(Math.floor(300*i/count),y+Math.sin(i*.5)*5,size*(.55+r()*.65),color))
 }
 function leaves(x,y,scale,deg,color,tint){
  return at(x,y,scale,line('M0 0Q-3-39 1-83',color,2.3)+repeat(5,i=>{
   const y=-10-i*13;
   return at(-1,y,1-i*.106,path('M0 0 Q-22-2-23-21 Q-5-18 0 0Z M0-3Q19-8 21-27Q5-26 0-3Z',i%2?color:tint))
  })+path('M0-68 Q-12-88 1-98 Q12-82 0-68',color),deg)
 }
 function flower(x,y,s,petal='#fff5cf'){
  return at(x,y,s,repeat(5,i=>g('rotate('+i*72+')',oval(0,-4,2.7,4,petal)))+dot(0,0,2.6,'#f7a931'))
 }
 function meadow(y,colors,seed=826){
  const r=randomizer(seed);
  return repeat(65,()=>{
   const x=Math.floor(r()*300),py=Math.floor(y+10*r()),d=Math.floor(r()*27)-13;
   return at(x,py,1,path('M0 3 Q-5-8 '+d+' -'+Math.floor(5+r()*22)+'Q3-6 2 3Z',colors[Math.floor(r()*colors.length)]))
  })
 }
 // Character artwork is built from separate ears, scarf, limbs and face layers.
 function head(options={}){
  const {sleep=false,glasses=false,look=0}=options;
  const fur=path('M-49-6C-53-20-52-43-47-47Q-42-51-20-36Q1-42 22-36Q41-52 47-47Q53-42 50-7Q62 22 36 32C21 39-19 39-36 32Q-61 22-49-6Z',url('fur'),ink,2.45)+
  path('M-48-7Q-53-31-46-46Q-42-48-21-35Q-37-29-48-7 M24-35Q41-48 46-46Q51-43 49-10Q44-27 24-35','#f5bb62')+
  path('M-44-21Q-45-32-43-39L-31-31Q-38-27-44-21M44-21Q45-32 43-39L32-31Q39-27 44-21','#f88771')+
  path('M-17-36Q-2-40 10-36Q8-24 4-23L1-31Q-4-17-7-23L-8-31Q-14-20-17-36','#f4be6b')+
  path('M-48 17Q-33 35 0 32Q39 33 50 15Q39 42-15 35Q-42 34-48 17','#f2d3af');
  const closed=line('M-26 1Q-21 8-16 1M16 1Q21 8 26 1',ink,2.8);
  const open=repeat(2,i=>at(i?21:-21,1,1,oval(0,0,3.25,5.35,ink)+dot(-.85,-2,1,'#fff')));
  const smile=line('M-7 9Q-4 14 0 9Q4 14 7 9',ink,2)+path('M-2 7Q0 5 2 7L0 9Z','#b85b43',ink,1);
  const happy=line('M-27 1 Q-22-8-15 1M15 1 Q22-8 27 1',ink,2.7)+path('M-6 8Q0 10 6 8Q5 18 0 18Q-5 18-6 8Z','#ce6b53',ink,1.8);
  const face=at(look,0,1,oval(-32,8,8,4,'#ffab90')+oval(32,8,8,4,'#ffab90')+anim('calm',(sleep?closed:anim('blink',open))+smile)+anim('joy',happy));
  const frames=glasses?line('M-6-2Q0-6 6-2M-38-4L-50-7M38-4L50-7',ink,3)+repeat(2,i=>at(i?22:-22,0,1,dot(0,0,16.2,'#92e4ee33',ink,2.75)+line('M-12-4Q-10-10-5-11','#ffffff',2.5))):'';
  return fur+face+frames+line('M-42 6L-54 3M-41 11L-54 13 M42 6L54 3 M41 11L54 14','#634841',1.55)
 }
 function scarf(){
  return path('M-36 27Q-4 37 35 26Q42 29 38 39Q16 49-31 43Q-43 40-36 27',red,ink,2)+path('M-35 32Q-2 42 36 31Q29 40-28 38','#ff9662')+path('M16 32L18 44 26 43 24 30Z','#ffcb6e')
 }
 const paw=(x,y,s=1,deg=0)=>at(x,y,s,oval(0,0,10,12,url('fur'),ink,2)+line('M-4 9v-3M1 11V7','#bf8464',1.2),deg);
 const body=()=>path('M-28 21Q-42 45-37 72Q-26 90 31 77Q46 65 28 19',url('fur'),ink,2.4)+oval(0,64,25,15,'#ffefcf');
 const tail=()=>anim('tail',path('M22 72Q59 82 62 48C64 35 81 38 80 50Q78 95 21 86',url('fur'),ink,2.2)+path('M62 54Q64 32 77 43Q82 48 77 60Z M60 61L74 68 69 75 55 68Z','#f6b058'));
 const book=(x,y,s,color,angle)=>at(x,y,s,path('M-48-9H46V8H-48Q-56 0-48-9Z',color,ink,1.5)+path('M-42-5H46V4H-42Q-46 0-42-5','#fff0cb')+line('M-36 0H39','#e3b68c',.8)+path('M18-5H26V10L22 7L18 10Z','#dc4d3c'),angle);

 function maths(){
  const grid=repeat(16,i=>line('M'+i*20+' 0v270M0 '+i*20+'h300','#4175ab22',.82));
  const diagram=dot(144,130,105,'none','#296da27a',1.1)+line('M1 202L205 14L264 202ZM62 206L173 24L282 205 Z','#fff9d4',1.7)+
  '<g stroke-dasharray="4 5">'+line('M8 130H290 M144 10V253 M52 79L236 181 M252 130A108 108 0 0 0 36 130','#3378aa99',1.3)+'</g>'+
  dot(61,74,3.4,light,'#2679a1',1.5)+dot(144,25,3,light,'#2679a1',1.5)+dot(205,14,3,light,'#2679a1',1.5)+dot(248,130,3,light,'#2679a1',1.5);
  const peaks=path('M0 172L29 147L53 180L111 116L180 184L219 142L247 172L299 113L300 280H0','#789cb7')+path('M247 172L300 113V183L282 153Z M29 147L46 182L18 172Z','#b5dbe0')+path('M0 184Q48 157 122 218L300 164V282H0','#47899e')+path('M0 175Q67 182 120 242Q248 182 300 182V280H0','#286277');
  const setSquare=at(194,140,.94,'<path fill-rule="evenodd" d="M-67 71L64-67V71Z M-17 50H42V-12Z" fill="url(#@ruler)" stroke="#8d482c" stroke-width="2.4"/>'+
   line('M-61 69H61V-59','#fff1a0',3)+repeat(14,i=>line('M64 '+(-47+8*i)+'h-'+(i%4===0?12:6),'#ad6536',1.65))+
   line('M-28 59H50V-26','#f19432',1.7),8);
  const pencil=at(0,0,1,path('M-9-73H9V50L0 78L-9 50Z','#ffb020',ink,2.1)+path('M-8-57V50L-2 53V-57','#ffdf64')+path('M8-57H3V50H8','#e5781f')+rect(-9,-81,18,16,'#f27b68',4,ink,2)+rect(-9,-69,18,10,'#a4d4d0',0,ink,1.8)+path('M-8 50Q-4 45 0 50Q4 45 8 50L0 76Z','#fff2d3')+path('M-3 66H3L0 77Z',ink),-24);
  const scholar=at(135,125,1.01,tail()+body()+path('M-31 42Q-11 48 22 42L29 73Q-4 78-33 70Z','#407baa',ink,2)+line('M-28 35L-18 59H18L28 35','#234877',4)+
   paw(28,74,1,32)+paw(-17,78,1.1,12)+scarf()+head({glasses:true})+
   g('translate(0 -42) rotate(-8)',path('M-37 2Q-32-18 3-18Q30-18 38 1Q31 12-34 7Z','#275492',ink,2)+path('M-27-8Q-5-22 18-14Q2-13-15-5Z','#679bcd')+line('M0-17L4-23',ink,4)+line('M-30 4Q-4 9 31 3','#102f61',3))+
   anim('pencil',at(-58,22,1,pencil)+paw(-42,42,1.15,48))+paw(23,55,.95,-15));
  const desk=path('M0 233L300 212V285H0','#d98e52')+path('M0 232L300 211V234L0 260Z','#ffda8c')+line('M0 262L300 234','#945135',2)+line('M0 273L110 262M98 271L233 257M17 251L58 247','#f6b964',1.3);
  // Draw the three overpasses last to leave the knot's crossings legible.
  const loop=(start,steps)=>repeat(steps+1,i=>{
   const t=(start+i)*Math.PI/72,r=10*(2+Math.cos(t*3));
   return (i?'L':'M')+(r*Math.sin(t*2)).toFixed(1)+' '+(-r*Math.cos(t*2)).toFixed(1)
  });
  const thread=d=>line(d,'#fff6df',8)+line(d,'#2864ad',4.5);
  const knot=at(220,54,1,thread(loop(0,144))+repeat(3,i=>thread(loop(6+i*48,12))),12);
  const mathsNote='<g font-family="Georgia,serif" font-style="italic" font-size="22" fill="#254775"><text x="17" y="127" transform="rotate(-12 17 127)">π</text><text x="201" y="76" transform="rotate(10 201 76)">√2</text></g>';
  return grid+diagram+powder(29,4,'#ffffff',0,165)+clouds(19,92,.73)+clouds(306,128,.9)+clouds(12,160,.42)+peaks+birds(216,103,.75,'#2d6383')+desk+setSquare+
   book(151,233,1.26,'#274b70',-3)+book(146,214,1.23,'#ce5830',3)+scholar+anim('calm',mathsNote)+anim('joy',knot)+
   leaves(6,307,1.16,12,'#144d60','#2d7f74')+leaves(304,305,1.05,-25,'#155369','#158674')+leaves(311,285,.98,-5,'#23565d','#368f85')+flower(21,248,.85)+flower(272,260,1.23)+spark(188,36,.85)+spark(51,155,.65)+spark(243,193,.72)
 }
 function physics(){
  const starfield=powder(130,44,'#fff6d2bb')+spark(70,95,.82)+spark(46,43,1.15)+spark(156,26,.68)+spark(272,144,.78)+spark(34,158,.75)+spark(224,182,1.05);
  const planet=at(237,66,.96,oval(0,0,61,10,'none','#f9b367',6)+dot(0,0,35,url('saturn'))+path('M-34-9Q0-16 34-9L35-2Q0-9-35-3ZM-30 17Q0 13 30 17L25 24Q0 21-25 24Z','#eb794d')+
    path('M-29-19Q0-26 29-19L25-24Q0-30-25-24Z','#ffecad')+
    line('M-61 0A61 10 0 0 0 61 0','#fff2bf',6)+line('M-66 0A66 14 0 0 0 66 0','#ffc86e',1.4),-25);
  const comet=path('M96 54L200 4L99 61Z','#ffe397')+line('M116 60L175 30','#fff6d8',1.5)+
   dot(96,56,11,'#fff7c166')+spark(96,56,1.78)+spark(120,36,.63);
  const constellation=line('M0 72L21 60L42 72L85 36L107 49L135 18','#dce8ff77',1)+repeat(6,i=>dot([0,21,42,85,107,135][i],[72,60,72,36,49,18][i],i%2?2.3:1.8,'#fffad7'));
  const scarfEnd=path('M-28 31C-70 15-67 42-106 10L-99 29L-115 31Q-72 63-26 38Z',red,ink,2)+line('M-80 25L-86 44M-74 26L-80 45','#ffbf4c',3);
  const helmet=dot(0,-9,65,url('helmet'),'#d6fafd',2.6)+dot(0,-9,61,'none','#6da6d6',1.7)+rect(-67,-17,17,35,'#fcdb93',8,ink,2)+rect(53,-17,17,35,'#fcdb93',8,ink,2)+head({look:4})+
   line('M-53-32Q-42-59-15-64','#ffffff',5)+line('M-6-66L1-66','#fff',4)+line('M54 11Q50 21 43 29','#ffffffaa',3);
  const astronaut=at(140,130,.94,
   rect(-53,13,72,60,'#f0a745',10,ink,2)+rect(-50,20,12,43,'#bb5747',3)+scarfEnd+
   g('rotate(-18 30 38)',rect(24,30,46,22,light,10,ink,2)+rect(55,30,9,22,'#ff9148',1,ink,2)+paw(72,41,1,30))+
   g('rotate(-39 -36 53)',rect(-42,31,22,45,light,9,ink,2)+rect(-42,58,22,8,'#fa8441',1,ink,1)+paw(-31,74))+
   g('rotate(18 -22 65)',rect(-36,61,24,39,light,8,ink,2)+rect(-40,85,28,15,'#94c5dc',5,ink,2))+
   g('rotate(-24 20 65)',rect(7,60,26,43,light,8,ink,2)+rect(7,87,32,16,'#94c5dc',5,ink,2))+
   body()+rect(-17,50,34,21,'#90abc3',4,ink,1.7)+dot(-9,58,3,'#e75236')+dot(0,58,3,'#ffe46c')+line('M-9 65H8',ink,1.6)+helmet+scarf(),-18);
  const moon=path('M-1 244Q118 179 301 233V284H-1Z',url('moon'))+path('M0 252Q130 192 300 244V280H0','#7477ab')+path('M0 260Q128 212 300 259V280H0','#52527f')+
  repeat(7,i=>at([18,73,46,186,209,271,129][i],[262,234,242,220,260,244,268][i],[1,.5,.29,.4,1.2,.64,.48][i],oval(0,1,22,8,'#c1cafa')+oval(0,-1,21,7,'#4c5382')+oval(1,1,15,4,'#7375a1'),i<3?-12:8));
  const atom=at(243,146,1,repeat(3,i=>g('rotate('+i*60+')',oval(0,0,27,10,'none','#b5f3fe',1.55)+dot(27,0,3.6,'#fff5ae')))+dot(0,0,7,'#ffac4a')+dot(-2,-2,3,'#fff8bd'));
  return path('M0 211Q92 106 300 90V211Z','#a49df222')+path('M0 226Q145 114 310 120V200Z','#bcb2ff18')+anim('calm',constellation)+starfield+planet+anim('joy',comet+at(233,56,1,line('M-16 0Q-13-7-9 0M7 0Q10-7 14 0M-5 2Q-1 8 3 2',ink,2.3),-19))+
   line('M-10 180Q64 125 126 36 M199 264Q263 208 308 127','#afc3fe6e',1.1)+anim('orbit',atom)+moon+anim('float',astronaut)+spark(79,200,.65)+spark(208,120,.56)
 }

 function bottle(x,y,scale,liquid,kind){
  const shape=kind===0?'M-10-80V-52C-45-41-45 0 0 0S45-41 10-52V-80Z':'M-10-80V-53L-37-10Q-41 0-26 0H26Q41 0 37-10L10-53V-80Z';
  return at(x,y,scale,path(shape,url('glass'),'#5b416b',2.35)+
   path(kind===0?'M-29-35Q-8-41 3-36T29-35C49 8-49 8-29-35':'M-21-31Q-9-36 5-31T21-31L33-10Q36-4 25-4H-25Q-36-4-33-10Z',liquid)+
   oval(0,kind===0?-36:-31,kind===0?27:20,3.5,'#ffffff5e')+line('M-6-73V-55M-21-14L-16-22','#fff',3)+rect(-14,-82,28,7,'#ffe8fa',3,'#59435e',2)+dot(8,-18,3,'#ffffff8e')+dot(14,-11,1.6,'#fff'))
 }
 function chemistry(){
  const window=path('M47 196V103A103 103 0 0 1 253 103V196Z',url('sunrise'),'#8a68a6',6)+line('M49 93H251 M151 0V148M71 38L148 100L228 37','#bb84a9',4)+
   dot(150,97,38,'none','#f195a3',3)+line('M50 196V103A100 100 0 0 1 250 103V196','#ffe6bc',3.5)+path('M249 26L124 198H174L281 64M210-10L127 122H137L243-2','#fff5de4d');
  const shelves=rect(-5,138,68,9,'#7b507b')+rect(237,117,70,8,'#8f6390')+bottle(282,117,.51,'#df84c0',1)+bottle(252,117,.46,'#845bc6',0)+bottle(17,138,.75,'#9b79d7',1)+bottle(42,138,.55,'#fa7a8c',0);
  const goggles=rect(-51,-12,8,11,ink,1)+rect(43,-12,8,11,ink,1)+path('M-40-18Q0-23 40-18Q51-17 45 6Q42 15 18 13Q9 13 5 3Q-1-4-6 3Q-9 13-18 13Q-42 15-45 6Q-51-17-40-18Z','#48c8de49',ink,2.8)+line('M-37-13L-42-4 M-31-13L-40 3 M33-13L25 1 M39-12L35-6','#ffffffcc',2.3);
  const scholar=at(139,115,1.08,body()+path('M-45 91L-40 46Q-34 31-23 30L-1 68L24 31Q49 37 45 93Z','#e5edfa',ink,2)+line('M-33 40L-19 57L-30 59L-1 82L30 55L20 55L29 39',ink,1.5)+scarf()+head()+goggles,5);
  const smoke=anim('bubbles',path('M197 156Q157 138 203 113Q228 93 223 68Q243 103 222 116Q196 135 204 152Z','#bcfcebad')+repeat(10,i=>{
   const a=i*.79, x=199+Math.sin(a)*18+i*3, y=144-i*11,r=[5,7,3,6,9][i%5];
   return dot(x,y,r,'#71efeb87','#fffcf0',1.2)+dot(x-r*.3,y-r*.4,r*.26,'#fff')
  }));
  const testTubes=at(31,177,.96,repeat(3,i=>at(i*17,0,1,rect(-6,-9,13,72,url('glass'),6,'#673b67',1.65)+rect(-4,10+i*5,9,51-i*5,['#e96c9e','#ffc457','#6786f4'][i],4)+rect(-8,-9,17,5,'#fff0d5',2,'#633959',1.5),i*3-3))+
   rect(-17,51,68,16,'#9b5b65',3,ink,1.7)+rect(-18,26,72,8,'#ffae72',3,ink,1.7)+line('M-13 58H45','#d08b80',2));
  const hex=at(41,41,1,line('M-14 0L-6-14H10L18 0L10 14H-6ZM18 0L26-14H42L50 0L42 14H26Z M-6 14L-16 28','#fff9fa',1.8)+dot(42,-14,4,light)+dot(-14,0,3,light)+dot(26,14,4.5,light),-20);
  const neighbours=at(54,51,.92,line('M0-33V33M-32-13L32 13M26-19L-26 19','#fff9ef',3)+
   dot(0,0,12,'#804cad',light,2)+line('M-5 0H5M0-5V5',light,2.5)+
   [[0,33],[0,-33],[-32,-13],[32,13],[26,-19],[-26,19]].map(([x,y])=>
    dot(x,y,10,'#099e94',light,1.8)+line('M'+(x-4)+' '+y+'h8',light,2.1)).join(''));
  return window+shelves+anim('calm',hex)+anim('joy',neighbours)+powder(37,9,'#fff6e2',0,155)+scholar+
   rect(0,211,300,70,url('worktop'))+line('M0 214H300M12 249H160M200 259H310','#ffd5a3',2)+
   oval(184,251,81,7,'#59294666')+smoke+testTubes+paw(104,212,1.42,54)+paw(162,210,1.45,-46)+
   bottle(201,250,1.22,url('potion'),1)+bottle(265,246,.85,'#fb7794',0)+
   at(143,244,1,rect(-12,-8,24,16,'#c87c4b',3,ink,1.6)+oval(-12,0,4,8,'#f8b16c',ink,1.4)+line('M-7-4H8','#ffab6a',2),24)+
   spark(84,72,.78)+spark(161,51,.78)+spark(244,147,.92)+spark(219,222,.61)+spark(107,248,.86)
 }
 function butterfly(x,y,s,c){
  return at(x,y,s,path('M0 2C-6-14-21-14-17-2Q-16 4-8 5C-18 16-3 19 0 5C2 20 15 16 9 6C21 4 21-21 6-9Z',c,ink,1.6)+path('M-1 5L-3-5Q3-11 2 4Z',ink)+line('M0-1Q0-12-6-13M0-3Q1-14 5-16',ink,1.3)+dot(-11,-4,2.4,light)+dot(11,-5,2.3,light),19)
 }
 function biology(){
  const jungle=dot(177,91,116,url('sunbeam'))+forest(210,22,2.4,'#81b88e',247)+forest(235,18,1.72,'#438f79',333)+
    path('M0 180Q123 204 302 155V280H0Z','#266f5c')+path('M35-5Q44 56 7 160L31 249H-5V0ZM276-5Q288 68 271 117L266 194H302V-5Z','#518572')+
    repeat(22,i=>dot(i*16,14+Math.cos(i*.52)*25,15+i%5*3,i%2?'#5a9d69':'#4b8f5a'))+
    path('M262-10L58 234H111L284-8M179-8L28 174L207-9','#fffdd738')+
    leaves(55,-19,1.15,170,'#3d7951','#70a44d')+leaves(11,-13,1.35,153,'#285b48','#608f41')+leaves(295,12,1.29,-156,'#286650','#498b4c')+leaves(325,4,1.8,-184,'#154d43','#327852')+powder(64,13,'#fff9bb',0,237);
  const mushroom=at(152,216,1,path('M-25 0L-37 77H37L24 0',url('fur'),ink,2.3)+oval(0,4,97,22,'#f3c998','#703a33',2)+repeat(23,i=>g('rotate(0)',line('M'+((i-11)*1.4)+'-8L'+((i-11)*8)+' '+(22-Math.pow(i-11,2)*.115),'#ce9568',2)))+
   path('M-99 7Q-109-4-76-30C-41-59 49-58 79-28Q110-4 99 8Q87 21 0 13Q-85 23-99 7Z',url('cap'),'#792d31',2.3)+path('M-96-4Q-81 7-26 4Q90 14 99-4Q104 16 67 14Q30 13-3 12Q-99 21-96-4','#b83b35')+
   oval(-67,-15,13,7,light)+oval(-41,1,9,5,light)+oval(19,-3,12,6,light)+oval(58,-19,12,7,light)+oval(83,-4,6,4,light)+dot(-80,0,4,light),-3);
  const hat=path('M-46-29Q-43-65-4-65Q39-65 43-29Z','#ffc66b',ink,2.3)+path('M-44-40Q-7-46 41-43L42-31H-46Z','#6d9240',ink,1.7)+oval(-2,-30,62,8,'#ffdb87',ink,2.3)+path('M-28-45Q-27-58-5-62Q-14-55-15-46','#fff5b0')+path('M17-37Q24-66 46-69Q43-45 17-37','#67a64e',ink,1.4)+line('M19-39L37-60','#405539',1.2);
  const scout=at(143,117,.95,tail()+body()+paw(-18,79,1.33,-36)+paw(33,73,1.16,-8)+scarf()+head({look:4})+hat,-6);
  // A second discovery inside the glass when the biology star lights up.
  const ladybird=at(3,2,.96,dot(0,-9,8.5,ink)+line('M-4-12L-10-19M4-12L10-19',ink,1.6)+
   oval(0,3,12,13.5,'#ff6741',ink,2)+line('M0-9V16',ink,2)+dot(-6,0,2.7,ink)+dot(6,0,2.7,ink)+
   dot(-5,8,2.3,ink)+dot(5,8,2.3,ink)+dot(-6,-4,2,light),35);
  const helix=at(1,1,1,line('M-7-15H7M-5-10H5M-7-4H7M-9 2H9M-6 8H6M-6 15H6','#fff7be',2)+
   line('M-9-18C-10-6 10-6 9 2S-9 11-9 18','#166975',3.2)+
   line('M9-18C10-6-10-6-9 2S9 11 9 18','#ed603a',3.2),30);
  const lens=at(200,140,1,line('M-16 22L-39 56',ink,10)+line('M-18 25L-38 54','#b86e3b',6)+dot(0,0,30,'#a8f4eb9c',ink,5)+anim('calm',ladybird)+anim('joy',helix)+dot(0,0,27,'none','#eac270',2)+line('M-21-6Q-16-22 1-22','#fff',3.5),-6);
  return jungle+mushroom+scout+lens+paw(171,177,1.14,30)+anim('butterfly',butterfly(220,85,.83,'#ffc245'))+butterfly(39,148,.55,'#ff8d54')+
   leaves(13,305,1.51,6,'#144c3b','#237355')+leaves(10,279,1.1,41,'#47994b','#97b944')+leaves(281,298,1.42,-19,'#134d41','#1c7152')+leaves(292,319,1.74,1,'#508d44','#80b045')+meadow(275,['#1f5f48','#407e41','#3d8b4e'])+
   flower(42,251,1)+flower(62,242,.73)+flower(234,254,1.48)+flower(255,243,.77)+flower(214,266,.75)+spark(72,134,.57)+spark(256,165,.56)
 }

 const coin=(x,y,s,angle)=>at(x,y,s,oval(0,2,12,13,'#bd641b','#9d501a',1.3)+oval(0,0,12,13,url('coin'),'#ce751c',1.4)+oval(0,0,9,10,'none','#e29621',1.4)+at(0,0,.61,path(starShape,'#ed9019'))+line('M-7-7Q-4-11 1-10','#fff5bb',2),angle);
 function economics(){
  const hills=path('M0 158L22 143L44 154L75 131L112 148L151 137L191 156L222 133L232 136L272 114L301 126V257H0','#7cbbb2')+
   path('M0 164Q21 131 75 172Q138 212 301 136V255H0','#4c9f89')+
   path('M0 162Q45 132 158 204L300 149V236H0','#b7ca70')+
   path('M0 211Q108 161 300 212V261H0','#ebc45c')+path('M0 182Q105 209 300 227V280H0','#619755')+
   path('M300 188Q128 227 68 240L300 260Z','#427c52');
  const mill=at(49,166,.94,path('M-9-30L-14 11H15L9-30Z','#fff3c9','#765346',1.2)+path('M-14-26L0-41L15-26Z','#d94d34','#765346',1.5)+rect(-4,0,7,11,'#945843',2)+
    at(0,-28,1,anim('mill',dot(0,0,2,'#9b5b2e')+repeat(4,i=>g('rotate('+(22+i*90)+')',line('M0 0V-29','#74493d',2)+path('M0-27H-7L-4-8H0','#fff9da','#74493d',1)))),0));
  const cloud=at(151,77,.98,path('M-52 15Q-82 17-80-7C-79-20-69-26-56-24Q-48-46-27-41Q-4-67 23-44Q44-46 54-27Q78-26 79-7C86 20 50 21 27 18Q8 24-11 18Q-39 22-52 15Z',url('cloud'),'#557e8c',1.8)+
   path('M-77-6Q-62 12-49 3Q-38 16-13 9Q6 19 26 9Q61 15 77-8Q82 18 35 16Q9 22-8 16Q-79 22-77-6','#cde8e6')+
   oval(-33,0,7,3.6,'#ffa17e')+oval(33,0,7,3.6,'#ffa17e')+anim('calm',anim('blink',oval(-21,-6,2.7,4,ink)+oval(21,-6,2.7,4,ink)))+anim('joy',line('M-27-5Q-21-15-15-5M15-5Q21-15 27-5',ink,2.65))+line('M-7-1Q0 7 7-1',ink,2.5)+
   line('M1-52Q0-57 4-65','#438346',2)+path('M0-61Q-3-78-19-74Q-15-60 0-61M1-60Q7-80 22-73Q17-59 1-60','#68a345'));
  const heart=path('M0 13C-23-3-9-17 0-7C8-17 23-3 0 13Z','#ff6f67','#fff9da',2.2)+dot(-6,-4,2.1,light);
  const rain=[[88,120,.86,-21],[146,112,.54,18],[196,124,.98,32],[251,105,.74,-32],[46,91,.62,21],[223,166,.62,-14]].map(([x,y,s,a],i)=>at(x,y,s,anim('rain rain-'+i,anim('calm',coin(0,0,1,a))+anim('joy',heart)))).join('');
  const bank=at(194,229,1.15,rect(-27,16,13,16,'#ec7a72',3,ink,1.8)+rect(19,17,14,14,'#ec7a72',4,ink,1.8)+line('M35-9C61-22 54 1 48-6Q45-14 60-13','#9b5151',2.5)+oval(0,0,42,27,url('pig'),ink,2.2)+
   path('M-37-14Q-40-32-24-20L-18-13','#ffad93',ink,2)+dot(-28,-6,2.6,ink)+oval(-39,3,9,7,'#f47f72',ink,1.8)+line('M-42 2V5M-37 2V5',ink,1.45)+
   line('M-5-20Q4-23 15-20','#7f4142',3.6)+oval(-21,3,5.5,2.8,'#ee6966')+at(11,3,.83,path(starShape,'#fff0c1')),2);
  return dot(231,103,85,url('sunbeam'))+clouds(15,63,.6)+clouds(302,53,.69)+clouds(275,95,.41)+birds(33,117,.68,'#436981')+hills+mill+anim('float',cloud)+
   path('M-2 231Q112 208 301 244V283H0','#f6c65b')+
   at(119,173,.82,g('scale(-1 1)',tail())+body()+scarf()+head({look:4})+paw(24,69,1.12)+paw(-17,75,1.1)+paw(41,36,1.24,-64),7)+
   oval(168,265,95,7,'#bf703f6e')+anim('tip',coin(200,181,.88,8))+bank+rain+coin(110,255,.96,-26)+coin(130,251,.8,32)+
   leaves(1,290,1.27,17,'#245f4a','#4a9544')+leaves(302,308,1.4,-12,'#245f4a','#4a9544')+leaves(329,282,1.1,-47,'#83a836','#478641')+
   flower(29,249,1.2)+flower(53,273,.91)+flower(280,248,1)+spark(181,101,.8)+spark(72,88,.62)+spark(230,141,1)+spark(165,241,.6)
 }
 const skies=[['#80bde9','#d3edff','#ffe89c'],['#18184b','#394e9b','#f2999d'],['#8d7bc8','#ecbdf3','#fbdfc0'],['#7bc99f','#fffbc1','#649e69'],['#56b7d9','#fff4c9','#ffe57c']];
 function picture(i){
  const defs=gradient('sky',skies[i])+gradient('fur',['#fffef5','#fff7df','#ffe2bb'],'angle')+
   [gradient('ruler',['#fff3a8','#ffc13b','#ff8c25']),
   gradient('saturn',['#fff5ab','#ffac56','#c84e46'])+gradient('helmet',['#beedff','#72c7e878','#91baff55'],'angle')+gradient('moon',['#fbdbc6','#b5abea','#848bc7']),
   gradient('sunrise',['#ffc3bf','#fff4c3','#f3b7d2'])+gradient('worktop',['#f4ac87','#b55a63'])+gradient('glass',['#fddfffcc','#ffffff99','#cda2e7de'],'across')+gradient('potion',['#67fbda','#04bebd','#147ca1']),
   gradient('cap',['#ffad4d','#fa5f35','#d6382b']),
   gradient('cloud',['#fffff6','#fffcdf','#dfedf3'])+gradient('pig',['#ffd3b1','#ff988b','#ef736a'])+gradient('coin',['#ffed89','#ffbd18','#ffc847'],'angle')][i]+
   gradient('sunbeam',['#fffbd5cc','#fff8cc00'],'glow');
  const layers=[maths,physics,chemistry,biology,economics][i]();
  return ('<svg class="painting" viewBox="0 0 300 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>'+defs+'</defs>'+rect(0,0,300,280,url('sky'))+layers+'</svg>').replaceAll('@','subj'+i+'-')
 }
 // Self-contained so the same artwork can be printed or saved offline.
 picture.postcard=()=>{
  const defs=gradient('sky',['#17295c','#48579b','#d68594','#ffcf86'])+
   gradient('fur',['#fffef2','#fff1cf','#ffcd9a'],'angle')+
   gradient('glow',['#ffe18699','#ffd28300'],'glow');
  const stars=[[338,83],[379,39],[420,68],[464,47],[503,90]];
  const constellation=line('M'+stars.map(p=>p.join(' ')).join('L'),'#ffde9a99',1.3)+
   stars.map(([x,y],i)=>dot(x,y,24,url('glow'))+at(x,y,.69,path(starShape,'#ffd269','#fff6c5',1.8),11*i-22)).join('');
  const sky=rect(0,0,600,300,url('sky'))+powder(91,81,'#fff8ca9c',0,180)+
   at(300,0,1,powder(103,293,'#fff7cbbf',0,171))+
   dot(546,55,74,url('glow'))+path('M551 30A26 26 0 1 0 569 70A27 27 0 0 1 551 30','#fff4b4')+
   constellation+spark(53,52,.83)+spark(293,81,.85)+spark(366,116,.85)+spark(522,131,1.04)+spark(186,37,.48);
  const valley=clouds(92,210,1.8,'#ffddbd66')+clouds(312,183,.76,'#ffddbd88')+
   path('M0 182L44 198 70 186 98 202 154 194 187 217 230 200 243 202 282 178 325 194 352 178 401 195 538 163 600 172V300H0','#756695')+
   path('M0 187Q65 207 155 229T328 214L413 194L600 174V300H0','#484f7c')+
   path('M0 209Q57 198 199 246Q259 262 339 231Q477 168 600 211V300H0','#273f66')+
   forest(283,27,1.12,'#253659',42)+at(300,0,1,forest(251,27,1,'#253659',39))+
   pine(592,232,2.03,'#193858')+pine(568,255,1.75,'#193858')+pine(14,275,1.78,'#193858')+
   path('M0 254Q74 230 159 259C311 300 303 195 605 226V300H0','#152e47');
  const scholar=at(427,154,.92,tail()+body()+scarf()+at(0,0,1,head({sleep:true}),9))+
   oval(426,245,103,11,'#0a1f39')+book(422,231,1.5,'#308b91',-3)+book(430,214,1.24,'#e47737',4)+
   paw(399,206,1.17,-18)+paw(452,208,1.23,23);
  const ground=leaves(329,290,.83,-29,'#277173','#4e9284')+leaves(322,281,.68,13,'#3c8c83','#75afa0')+
   leaves(522,294,1.06,37,'#23646a','#4f9988')+leaves(532,288,.67,-14,'#58a697','#418882')+
   flower(348,257,1.13)+flower(364,268,.72)+flower(514,259,1.1)+flower(555,234,.8)+spark(492,194,.67)+spark(361,179,.88);
  const caption='<g fill="#fff4d8" font-family="Georgia,serif"><text x="49" y="107" font-family="Arial,sans-serif" font-size="13" letter-spacing="3.7">CHRIS’S UTOPIA</text><text x="46" y="160" font-size="50" font-style="italic">Stay curious.</text></g>';
  return ('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="900" viewBox="0 0 600 300" role="img" aria-label="Chris’s Utopia · Stay curious." stroke="none" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+
   sky+valley+scholar+ground+caption+rect(11,11,578,278,'none',7,'#fff0bc99',1)+'</svg>')
   .replaceAll('@','gift-').replace('<g class="ill-joy">','<g display="none">')
 };
 // Shared drawing kit for postcards.js.
 picture.kit={ink,light,red,gold,repeat,g,at,anim,path,line,dot,oval,rect,url,gradient,randomizer,spark,starShape,powder,clouds,birds,pine,forest,leaves,flower,meadow,head,scarf,paw,body,tail,book,coin,bottle,butterfly};
 return picture
})();
