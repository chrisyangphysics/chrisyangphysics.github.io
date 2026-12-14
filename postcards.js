/* Collectible subject postcards: three numbered cards per subject, drawn with the
   same kit as subject-art.js. No. 1 reuses the homepage scene; Nos. 2 and 3 are new.
   Each postcard is a self-contained 600 x 300 SVG so it can be saved as a PNG. */
const subjectPostcards=(()=>{
 const {ink,light,red,gold,repeat,g,at,path,line,dot,oval,rect,url,gradient,spark,starShape,powder,clouds,birds,forest,leaves,flower,meadow,head,scarf,paw,body,tail,book,coin,bottle,butterfly}=subjectArt.kit;
 const furGrad=gradient('fur',['#fffef5','#fff7df','#ffe2bb'],'angle');
 const glow=gradient('glow',['#fffbd5cc','#fff8cc00'],'glow');
 const text=(x,y,s,size,fill,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" '+extra+'>'+s+'</text>';
 const cat=(x,y,s,options={},extra='',deg=0)=>at(x,y,s,tail()+body()+paw(-17,78,1.1,12)+paw(23,76,1.1,-12)+extra+scarf()+head(options),deg);
 const sitting=(x,y,s,options={},front='',deg=0)=>at(x,y,s,tail()+body()+scarf()+head(options)+front,deg);
 const sky=(colors)=>gradient('sky',colors);
 const ground=(y,colors)=>path('M0 '+y+'Q90 '+(y-18)+' 170 '+(y-4)+'T300 '+(y-10)+'V280H0Z',colors[0])+path('M0 '+(y+22)+'Q110 '+(y+6)+' 300 '+(y+20)+'V280H0Z',colors[1]);

 // Two overlapping circles give a crescent with clean arcs.
 function crescent(cx,cy,r,dx,dy,r2,fill){
  const d=Math.hypot(dx,dy),a=(r*r-r2*r2+d*d)/(2*d),h=Math.sqrt(r*r-a*a);
  const ux=dx/d,uy=dy/d,px=cx+a*ux,py=cy+a*uy;
  const p1=[px+h*uy,py-h*ux],p2=[px-h*uy,py+h*ux],f=v=>v.toFixed(1);
  return path('M'+f(p1[0])+' '+f(p1[1])+'A'+r+' '+r+' 0 1 0 '+f(p2[0])+' '+f(p2[1])+'A'+r2+' '+r2+' 0 0 1 '+f(p1[0])+' '+f(p1[1])+'Z',fill)
 }

 // ---- Mathematics ----
 function mathsMoon(){
  const numbers='<g font-family="Georgia,serif" font-style="italic" fill="#fff4c4aa">'+
   [[30,50,'1'],[62,30,'1'],[98,58,'2'],[140,26,'3'],[186,48,'5'],[40,120,'8'],[276,236,'13'],[22,210,'21']].map(([x,y,n])=>text(x,y,n,14,'#fff4c4aa')).join('')+'</g>';
  const moon=crescent(130,168,92,40,-30,80,url('moon'))+crescent(130,168,92,40,-30,80,'none');
  const rod=line('M166 150L262 34','#8a4e2b',4)+line('M262 34Q268 60 262 132','#fff6d8',1.2)+dot(166,150,4,'#5d3626');
  const pi=at(262,150,1,dot(0,-6,24,url('glow'))+text(-14,8,'π',40,'#ffd35a','font-family="Georgia,serif" font-style="italic" stroke="#7a4a12" stroke-width="1.2"'),-6);
  const kitty=sitting(128,128,.74,{look:5},paw(34,30,1.1,-40)+paw(-10,40,1));
  return sky(['#16255a','#3a4c97','#a47ec6'])+'|'+powder(90,7,'#fff6d2cc',0,250)+numbers+spark(230,70,.9)+spark(50,90,.7)+spark(200,230,.6)+
   moon+kitty+rod+pi+clouds(70,262,1.2,'#ffffff30')+clouds(250,268,.9,'#ffffff26')
 }
 function mathsSunflower(){
  const seeds=repeat(190,n=>{
   const a=n*137.508*Math.PI/180,r=2.15*Math.sqrt(n);
   return dot((r*Math.cos(a)).toFixed(1),(r*Math.sin(a)).toFixed(1),1.45,n%2?'#5b3419':'#8a5524')
  });
  const petals=repeat(26,i=>g('rotate('+(i*360/26)+')',oval(0,-40,8,17,i%2?'#ffc83a':'#ffb21f','#c7781a',1.2)));
  const flowerHead=at(196,96,1,petals+dot(0,0,31,'#6b3d1c',ink,2)+seeds,8);
  const stem=line('M198 128Q210 190 196 262','#4c8a3c',6)+at(200,200,1,path('M0 0Q30-20 52-6Q26 10 0 0Z','#6fae4a',ink,1.5),-10)+at(203,232,1,path('M0 0Q-30-18-50-4Q-26 10 0 0Z','#5c9a42',ink,1.5));
  const spiral=line('M196 96 m0 0 a3 3 0 0 1 3 3 a6 6 0 0 1-6 6 a9 9 0 0 1-9-9 a15 15 0 0 1 15-15 a24 24 0 0 1 24 24','#fff3c099',1.6);
  const kitty=cat(82,160,.86,{look:5},paw(40,30,1.1,-60));
  return sky(['#7cc6ec','#d8f1ff','#fff1b0'])+'|'+dot(250,40,60,url('glow'))+clouds(40,50,.7)+clouds(280,80,.5)+birds(110,40,.7,'#3f6c88')+
   ground(232,['#9fcf74','#6caa58'])+stem+flowerHead+spiral+kitty+meadow(258,['#4f9a4a','#3f8a46','#79b94f'],71)+
   flower(30,262,1)+flower(270,258,1.1)+flower(240,272,.8)+butterfly(260,140,.6,'#ff9d5c')
 }

 // ---- Physics ----
 function physicsApple(){
  const tree=path('M44 280L52 150Q48 120 30 104M52 160Q66 128 92 118','#7a4a32',ink,0)+path('M38 280L46 150L60 150L66 280Z','#8c5638',ink,2)+
   repeat(9,i=>dot([20,56,96,14,52,92,130,34,74][i],[60,44,62,104,92,104,84,20,16][i],[34,38,32,30,34,30,26,26,26][i],i%2?'#4f9c52':'#3f8a48'))+
   repeat(5,i=>dot([30,80,110,50,10][i],[70,40,90,110,100][i],5.5,'#ff5a46',ink,1.2));
  const apple=at(150,104,1,path('M0-10c-9-5-20 0-20 11 0 11 9 17 20 13 11 4 20-2 20-13 0-11-11-16-20-11Z','#ff5a46',ink,2)+line('M0-10v-8',ink,2.4)+path('M2-16Q12-24 16-14Q8-12 2-16Z','#7cc46a',ink,1.2)+line('M-9-4Q-12 2-10 7','#fff',2.5));
  const motion=line('M140 66v18M150 58v20M160 66v18','#ffffffaa',2.2);
  const arrow=line('M196 92V152',red,3)+path('M189 148L196 162L203 148Z',red)+text(206,132,'g',22,red,'font-family="Georgia,serif" font-style="italic"');
  const kitty=cat(150,180,.8,{look:-2},'');
  const label=text(206,156,'9.81 m/s²',11,'#7a3420','font-family="Arial,sans-serif"');
  return sky(['#8fd2f0','#d9f2ff','#fff4c8'])+'|'+dot(250,50,70,url('glow'))+clouds(230,40,.8)+clouds(290,90,.5)+
   ground(238,['#a6d27c','#72b05c'])+tree+motion+apple+arrow+label+kitty+book(238,262,.9,'#355f8c',-6)+meadow(262,['#4f9a4a','#3f8a46','#79b94f'],90)+flower(110,266,1)+flower(276,250,.8)
 }
 function physicsPrism(){
  const beam=path('M0 104L112 112L112 118L0 112Z','#fffdf0');
  const spectrum=['#ff4b4b','#ff9a2e','#ffe04a','#5cd16b','#3fa8ff','#5b5bff','#a14bff'];
  const fan=spectrum.map((c,i)=>path('M150 '+(116+i*1.5)+'L300 '+(60+i*24)+'L300 '+(84+i*24)+'L150 '+(117.5+i*1.5)+'Z',c+'cc')).join('');
  const prism=path('M132 64L170 132H94Z',url('prism'),'#cfe9ff',2.4)+line('M126 80L112 110','#ffffff',2.5);
  const kitty=cat(72,182,.78,{look:5},paw(38,36,1.1,-70));
  const room=rect(0,0,300,280,'#00000000')+repeat(6,i=>dot(30+i*50,30+(i%2)*20,1.2,'#ffffff88'));
  return sky(['#141737','#2a2f66','#3c3a7c'])+'|'+room+powder(50,17,'#ffffff55',0,200)+beam+fan+prism+
   path('M0 240Q150 226 300 236V280H0Z','#262a5a')+path('M0 252Q150 244 300 250V280H0Z','#1c1f47')+kitty+spark(240,40,.8)+spark(40,60,.6)
 }

 // ---- Chemistry ----
 const water=(x,y,s)=>at(x,y,s,line('M0 0L-14 11M0 0L14 11','#ffffff',3.5)+dot(0,0,9,'#ff5d5d',ink,1.5)+dot(-14,11,5.5,'#ffffff',ink,1.4)+dot(14,11,5.5,'#ffffff',ink,1.4));
 function chemistryBubbles(){
  const bubble=(x,y,r,mol)=>dot(x,y,r,'#ffffff30','#ffffffdd',1.6)+line('M'+(x-r*.6)+' '+(y-r*.3)+'A'+r*.7+' '+r*.7+' 0 0 1 '+(x-r*.2)+' '+(y-r*.65),'#ffffff',2)+(mol?water(x,y-2,r/26):'');
  const bubbles=bubble(196,92,30,1)+bubble(248,52,22,1)+bubble(250,140,18,1)+bubble(160,40,14,0)+bubble(282,100,10,0)+bubble(214,170,11,0)+bubble(118,58,9,0);
  const wand=line('M118 168L156 122',ink,4)+line('M118 168L156 122','#ffb6d3',2)+dot(162,115,10,'none','#ffb6d3',3.5);
  const kitty=cat(96,170,.8,{look:6},paw(30,10,1.1,-50));
  return sky(['#f7b6d2','#ffe3f0','#d7c4ff'])+'|'+dot(80,60,80,url('glow'))+clouds(40,40,.6,'#ffffffaa')+
   ground(236,['#c7a6ef','#a585d8'])+kitty+wand+bubbles+flower(40,256,1,'#fff')+flower(270,262,1.1,'#fff')+spark(270,30,.7)+spark(130,24,.6)
 }
 function chemistryBlocks(){
  const tile=(x,y,num,sym,c,deg=0)=>at(x,y,1,rect(-24,-24,48,48,c,7,ink,2.2)+rect(-20,-20,40,40,'none',5,'#ffffff66',1.4)+
   text(-17,-9,num,9,'#25324a','font-family="Arial,sans-serif"')+text(0,12,sym,22,'#1c2840','font-family="Georgia,serif" font-weight="700" text-anchor="middle"'),deg);
  const stack=tile(176,232,'11','Na','#ffb35c')+tile(228,232,'17','Cl','#8be08b',2)+tile(202,184,'6','C','#9cc8ff',-3)+tile(254,186,'8','O','#ff8d8d',4)+tile(226,138,'1','H','#fff1a6',-5)+
   tile(150,184,'2','He','#e2b6ff',3);
  const salt=at(60,232,1,path('M-18 0L-12-34H12L18 0Z','#f4f8ff',ink,2)+rect(-13,-44,26,11,'#d8dfee',4,ink,1.8)+repeat(3,i=>dot(-5+i*5,-39,1.2,ink))+text(0,-12,'NaCl',9,ink,'font-family="Arial,sans-serif" text-anchor="middle"'));
  const kitty=sitting(98,148,.76,{look:5},paw(40,60,1.1,-40)+paw(-20,70,1));
  return sky(['#ffd3a8','#fff2d8','#ffc9b8'])+'|'+dot(150,90,100,url('glow'))+repeat(8,i=>dot(20+i*38,30+(i%3)*14,2,'#ffffffaa'))+
   rect(0,256,300,30,'#c97c5d')+rect(0,256,300,4,'#e9a07e')+kitty+stack+salt+spark(270,60,.8)+spark(40,80,.6)
 }

 // ---- Biology ----
 function biologySeedling(){
  const sun=at(246,52,1,repeat(12,i=>g('rotate('+i*30+')',line('M0-34V-46','#ffcd3a',4)))+dot(0,0,26,'#ffd84a','#f0a321',2.5)+line('M-9 4Q0 12 9 4',ink,2)+dot(-8,-4,2.4,ink)+dot(8,-4,2.4,ink));
  const pot=at(206,232,1,path('M-30-30H30L22 14H-22Z','#d86b44',ink,2.2)+rect(-34,-38,68,12,'#ef8a5c',4,ink,2.2)+
   line('M0-38Q-2-70 2-92',  '#4c8f3d',4)+path('M2-80Q-26-98-34-78Q-12-70 2-80Z','#79c25a',ink,1.6)+path('M2-90Q28-112 38-90Q16-80 2-90Z','#8fd365',ink,1.6));
  const arrows=text(240,124,'O₂',13,'#2a6c8a','font-family="Arial,sans-serif" font-weight="700"')+line('M228 132Q238 122 236 112','#2a6c8a',1.8)+
   text(150,98,'CO₂',13,'#5b5b5b','font-family="Arial,sans-serif" font-weight="700"')+line('M174 104Q184 112 186 124','#5b5b5b',1.8);
  const can=at(126,158,1,path('M-24-14H18V18H-24Z','#6cb3e8',ink,2)+line('M18-8L46-26',ink,5)+line('M18-8L46-26','#6cb3e8',3)+path('M-24-6Q-40 0-26 14',  'none',ink,3)+
   repeat(4,i=>path('M'+(52+i*6)+' '+(-18+i*10)+'q-3 5 0 7q3-2 0-7','#9fd8ff',ink,.8)),-10);
  const kitty=cat(80,176,.8,{look:4},paw(42,-4,1.1,-60));
  return sky(['#8fd8f0','#e6fbff','#fff5c8'])+'|'+dot(246,52,80,url('glow'))+sun+clouds(80,44,.7)+
   ground(240,['#9ed37a','#6aac57'])+kitty+can+pot+arrows+meadow(262,['#4f9a4a','#3f8a46','#79b94f'],33)+flower(30,262,1)+flower(262,268,1)+butterfly(150,70,.6,'#ffc245')
 }
 function biologyMicroscope(){
  const scope=at(176,236,1,rect(-40,-6,80,12,'#55607a',4,ink,2)+path('M14-6Q30-60 4-96','none',ink,9)+path('M14-6Q30-60 4-96','none','#8b97b5',5)+
   rect(-30,-54,40,8,'#55607a',2,ink,1.8)+at(-8,-92,1,rect(-8,-36,16,44,'#dfe6f5',4,ink,2)+rect(-10,-44,20,10,'#55607a',3,ink,1.8)+rect(-5,8,10,10,'#55607a',2,ink,1.5),-22));
  const cells=repeat(7,i=>{
   const x=[-26,4,32,-12,18,-36,40][i],y=[-20,-26,-14,6,4,14,18][i];
   return path('M'+(x-14)+' '+(y-10)+'L'+(x+12)+' '+(y-12)+'L'+(x+16)+' '+(y+10)+'L'+(x-12)+' '+(y+13)+'Z','#bfe98d','#3f7d33',2)+dot(x,y,4,'#5b8f3a')+dot(x+6,y+6,2,'#2f9c4a')+dot(x-6,y-4,2,'#2f9c4a')
  });
  const lens=at(222,80,1,dot(0,0,56,'#eaffd8',ink,3)+'<clipPath id="@lens"><circle r="52"/></clipPath><g clip-path="url(#@lens)">'+cells+'</g>'+dot(0,0,52,'none','#ffffff88',3));
  const beam=path('M168 130L190 118L180 160Z','#ffffff40');
  const kitty=cat(96,168,.8,{look:6},paw(40,20,1.1,-70));
  return sky(['#8fd6cf','#dff7f1','#c6ecdf'])+'|'+repeat(6,i=>rect(10+i*48,24,36,46,'#ffffff40',4))+
   rect(0,236,300,50,'#4f8f86')+rect(0,236,300,5,'#6fb3a8')+kitty+scope+beam+lens+bottle(36,236,.55,'#ff9ccf',1)+bottle(262,236,.5,'#9ad7ff',0)+spark(140,40,.7)
 }

 // ---- Economics ----
 function economicsLemonade(){
  const stand=at(210,236,.92,rect(-70,-60,140,60,'#ffe7a8',4,ink,2.2)+repeat(7,i=>rect(-70+i*20,-60,10,60,'#ffd76a'))+rect(-70,-60,140,60,'none',4,ink,2.2)+
   rect(-78,-70,156,12,'#e9b04f',4,ink,2)+line('M-66-70V-150M66-70V-150','#8b5a3c',4)+
   path('M-82-150H82L70-128H-70Z','#ff6b5b',ink,2)+repeat(4,i=>path('M'+(-82+i*41)+' -150h20l-3 22h-20Z','#fff3e6'))+
   rect(-46,-46,92,28,'#fffaf0',5,ink,1.8)+text(0,-27,'Lemonade $1',13,'#c04a2c','font-family="Georgia,serif" font-weight="700" text-anchor="middle"'));
  const jug=at(178,172,.9,path('M-12-26H12L16 0H-16Z','#fff6b0cc',ink,2)+path('M-14-10H14L16 0H-16Z','#ffe14d')+path('M14-20Q26-16 16-6','none',ink,2.4));
  const cups=at(222,174,.9,path('M-7-14H7L5 0H-5Z','#fffbe0',ink,1.6)+path('M13-14H27L25 0H15Z','#fffbe0',ink,1.6));
  const lemons=dot(254,168,7,'#ffe14d',ink,1.6)+dot(266,170,6,'#ffd23a',ink,1.6);
  const kitty=cat(62,170,.74,{look:5},paw(40,20,1.1,-60));
  return sky(['#7fd0ee','#e4f8ff','#fff3b8'])+'|'+dot(60,50,70,url('glow'))+clouds(240,40,.7)+clouds(40,70,.5)+
   ground(232,['#b6d977','#86bb5e'])+kitty+stand+jug+cups+lemons+coin(118,256,.8,-20)+coin(138,262,.7,12)+flower(30,260,1)+flower(278,262,1)+spark(270,90,.7)
 }
 function economicsScale(){
  const fish=at(0,0,1,path('M-24 0Q-6-14 16 0Q-6 14-24 0Z','#7cc4e8',ink,1.8)+path('M14 0L28-10V10Z','#5aa9d6',ink,1.6)+dot(-14,-2,2,ink)+line('M-4-6Q0 0-4 6','#ffffff99',1.4));
  const bread=at(0,0,1,path('M-22 6Q-24-14 0-14Q24-14 22 6Z','#f0b25f',ink,1.8)+line('M-10-8L-6-2M0-10L4-3M10-8L14-2','#c27a32',1.6));
  const pan=(x,y,item)=>at(x,y,1,line('M-30 0L0-60L30 0','#7a6a55',1.4)+path('M-34 0H34Q30 12 0 12Q-30 12-34 0Z','#d9b25c',ink,1.8)+at(0,-12,1,item));
  const scale=at(190,214,.9,rect(-6,-110,12,110,'#9a6a45',3,ink,2)+rect(-34,0,68,12,'#9a6a45',4,ink,2)+dot(0,-112,7,gold,ink,2)+
   line('M-80-110H80','#9a6a45',6)+pan(-80,-50,fish)+pan(80,-50,bread));
  const coins=coin(112,256,.8,-10)+coin(132,262,.7,20)+coin(270,256,.75,0);
  const kitty=cat(56,176,.74,{look:6},paw(40,10,1.1,-70));
  const tag=at(246,100,1,rect(-20,-12,40,24,'#fffaf0',4,ink,1.6)+text(0,5,'trade',10,ink,'font-family="Arial,sans-serif" text-anchor="middle"'),8);
  return sky(['#ffcf9a','#fff1cc','#ffe6a0'])+'|'+dot(150,70,90,url('glow'))+
   path('M0 60H300V80H0Z','#ff8f6a')+repeat(8,i=>path('M'+i*40+' 80h20l-10 14Z','#ffffffcc'))+
   rect(0,236,300,50,'#d99a62')+rect(0,236,300,5,'#f0b57a')+kitty+scale+tag+coins+spark(270,120,.7)+spark(30,110,.6)
 }

 const scenes=[[null,mathsMoon,mathsSunflower],[null,physicsApple,physicsPrism],[null,chemistryBubbles,chemistryBlocks],[null,biologySeedling,biologyMicroscope],[null,economicsLemonade,economicsScale]];
 const subjects=[['Mathematics','数学','#345dbc'],['Physics','物理','#2a3f8f'],['Chemistry','化学','#83459c'],['Biology','生物','#3f7d33'],['Economics','经济学','#aa481e']];
 const titles=[
  [['Triangle studio','三角形工作室'],['Fishing for π','钓一个 π'],['Sunflower spirals','向日葵螺旋']],
  [['Moonwalk','月球漫步'],['The falling apple','落下的苹果'],['A rainbow in glass','棱镜里的彩虹']],
  [['Morning lab','早晨的实验室'],['Bubble molecules','泡泡分子'],['Element blocks','元素积木']],
  [['Mushroom explorer','蘑菇探险家'],['Growing green','慢慢长大'],['Tiny worlds','微观世界']],
  [['Coin shower','金币雨'],['Lemonade stand','柠檬水小摊'],['A fair trade','公平交换']]
 ];
 const notes=[
  [['The angles in any triangle always add up to 180°.','任何三角形的内角和都是 180°。'],
   ['Some numbers never end. π = 3.14159… goes on forever without repeating.','有些数永远写不完：π = 3.14159…，无限不循环。'],
   ['Count a sunflower’s spirals: 21, 34, 55… they are Fibonacci numbers!','数一数向日葵的螺旋：21、34、55……都是斐波那契数。']],
  [['Saturn is less dense than water. In a big enough bath, it would float!','土星的平均密度比水还小，理论上能浮在水面上。'],
   ['Ignore air resistance and everything near Earth falls at about 9.81 m/s².','忽略空气阻力，地面附近的物体下落加速度都约为 9.81 m/s²。'],
   ['White light is a mix of colours. A prism bends violet more than red.','白光由多种色光组成，棱镜对紫光的偏折比红光大。']],
  [['Like dissolves like: polar water mixes well with polar ethanol.','相似相溶：极性的水和极性的乙醇能互溶。'],
   ['A water molecule is bent. The H–O–H angle is about 104.5°.','水分子是弯曲形，H–O–H 键角约 104.5°。'],
   ['Sodium and chlorine are fierce alone, but together they make table salt.','钠和氯单独都很活泼，结合起来却是餐桌上的食盐。']],
  [['Ladybirds are tiny beetles that help farmers by eating aphids.','瓢虫是小甲虫，会吃蚜虫，是农民的好帮手。'],
   ['Plants use light, water and CO₂ to make sugar, and give out oxygen.','植物利用光、水和二氧化碳制造糖类，同时释放氧气。'],
   ['Plant cells have a cell wall and chloroplasts. Animal cells don’t.','植物细胞有细胞壁和叶绿体，动物细胞没有。']],
  [['Resources are scarce, so every choice has an opportunity cost.','资源稀缺就要选择，每个选择都有机会成本。'],
   ['On a hot day, demand for lemonade rises, and the price can rise too.','天热时柠檬水需求上升，价格也可能随之上涨。'],
   ['Money is a medium of exchange: no more swapping fish for bread.','货币是交换媒介：不用再拿鱼去换面包。']]
 ];
 function wrap(s,max,cjk){
  // Keep latin words and numbers whole; never start a Chinese line with punctuation.
  const tokens=cjk?s.match(/[A-Za-z0-9.°–\-…²₂⁺⁻/]+|./g):s.split(' ');
  const out=[];let row='';
  for(const w of tokens){
   const next=row?(cjk?row+w:row+' '+w):w;
   if(next.length>max&&row&&!(cjk&&/^[，。、；：！？）」』]$/.test(w))){out.push(row.trim());row=w}else row=next
  }
  return row?out.concat(row.trim()):out
 }
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
 function scene(i,n){
  if(n===0)return subjectArt(i).replace('<svg class="painting"','<svg x="16" y="14" width="300" height="272"').replace(/<g class="ill-joy">/g,'<g display="none">');
  const [defs,layers]=scenes[i][n]().split('|');
  return '<svg x="16" y="14" width="300" height="272" viewBox="0 0 300 280" preserveAspectRatio="xMidYMid slice"><defs>'+defs+furGrad+glow+
   gradient('moon',['#fff6c8','#ffd76a','#f2a93c'])+gradient('prism',['#ffffffcc','#bfe3ff66','#e6d2ff88'],'across')+'</defs>'+rect(0,0,300,280,url('sky'))+layers+'</svg>'
 }
 // Returns a standalone SVG for subject i (0-4) and card n (0-2).
 function postcard(i,n){
  const [en,zh,color]=subjects[i],[title,titleZh]=titles[i][n],[note,noteZh]=notes[i][n];
  const sans='font-family="Arial,Helvetica,sans-serif"',cjk='font-family="Microsoft YaHei,PingFang SC,Noto Sans CJK SC,sans-serif"',serif='font-family="Georgia,Times New Roman,serif"';
  const enRows=wrap(note,37,false),zhRows=wrap(noteZh,20,true);
  const lines=enRows.map((s,k)=>text(338,166+k*16,esc(s),12.5,'#2f3a44',serif+' font-style="italic"')).join('');
  const zhLines=zhRows.map((s,k)=>text(338,172+enRows.length*16+k*17,esc(s),11.5,'#4f5d68',cjk)).join('');
  const perf=repeat(9,k=>dot(510+k*7.5,18,2.4,'#fffaf0')+dot(510+k*7.5,92,2.4,'#fffaf0'))+repeat(11,k=>dot(510,18+k*7.4,2.4,'#fffaf0')+dot(570,18+k*7.4,2.4,'#fffaf0'));
  const stamp=rect(510,18,60,74,color)+perf+rect(516,24,48,62,'#fffaf0',2)+
   at(540,52,1.05,path(starShape,'#ffd269','#e3a320',1.4))+text(540,80,'No.'+(n+1),9,color,sans+' text-anchor="middle" font-weight="700"');
  const postmark=at(530,116,1,dot(0,0,21,'none',color+'aa',1.5)+dot(0,0,16,'none',color+'66',1)+
   text(0,-2,'UTOPIA',6.5,color+'cc',sans+' text-anchor="middle" letter-spacing="1.2"')+text(0,8,(n+1)+' / 3',7,color+'cc',sans+' text-anchor="middle"'),-14)+
   line('M552 112q6-4 12 0t12 0M552 120q6-4 12 0t12 0',color+'88',1.2);
  const address=line('M338 276H580','#c9bfa8',1)+
   text(338,268,'To: a curious mind',11,'#7a6f5c',serif+' font-style="italic"')+text(470,268,'致：好奇的你',11,'#7a6f5c',cjk);
  return ('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="900" viewBox="0 0 600 300" role="img" aria-label="'+en+' postcard No. '+(n+1)+' · '+title+'" fill="none" stroke="none" stroke-linecap="round" stroke-linejoin="round">'+
   '<defs><clipPath id="@frame"><rect x="16" y="14" width="300" height="272" rx="10"/></clipPath></defs>'+
   rect(0,0,600,300,'#fffaf0',14)+rect(5,5,590,290,'none',11,color+'55',1.5)+
   '<g clip-path="url(#@frame)">'+scene(i,n)+'</g>'+rect(16,14,300,272,'none',10,'#00000018',1)+
   line('M327 30V270','#d8cfb8',1.2)+
   text(338,40,'CHRIS’S UTOPIA',8.5,'#9a8f78',sans+' letter-spacing="2.4"')+
   text(338,70,esc(en)+'<tspan dx="8" font-size="14" '+cjk+'>'+zh+'</tspan>',23,color,serif)+
   text(338,96,'No. '+(n+1)+' / 3',12,color,sans+' font-weight="700" letter-spacing="1"')+
   text(338,118,esc(title),13,'#3a4650',serif+' font-weight="700"')+text(338,136,titleZh,11.5,'#6a7680',cjk)+
   line('M338 148H480','#e6dcc4',1)+lines+zhLines+stamp+postmark+address+'</svg>').replaceAll('@','pc'+i+n+'-')
 }
 postcard.subjects=subjects;postcard.titles=titles;
 return postcard
})();
