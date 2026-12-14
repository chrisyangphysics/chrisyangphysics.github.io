// Six more adventures for the little scholar. The sheet supplies the cream fur gradient.
(()=>{
 const {ink,light,red,gold,repeat,g,at,path,line,dot,oval,rect,url,gradient,spark,starShape,powder,clouds,birds,pine,forest,leaves,flower,head,scarf,paw,body,tail}=subjectArt.tools;
 const backdrop=(palette,defs='')=>'<defs>'+gradient('horizon',palette)+defs+'</defs>'+rect(0,0,300,280,url('horizon'));
 const mirror=s=>g('scale(-1 1)',s);
 const shine=(x,y,s)=>at(x,y,s,dot(0,0,9,'#b5fffc22','#c7fffb',1.2)+line('M-6-2Q-5-6 0-6','#fff',2)+dot(4,5,1.3,'#ffffed'));
 const gild=(x,y,s,deg=0)=>at(x,y,s,dot(0,2,12,'#dc773e','#945032',1.2)+dot(0,0,12,'#ffce36','#a96133',1.4)+dot(0,0,9.5,'#f1932b','#ffe686',1.2)+at(0,0,.67,path(starShape,'#fff7af'))+line('M-8-6Q-5-11 1-10','#fffce7',2),deg);

 function coralGarden(){
  const sea=backdrop(['#75e6dc','#219cbf','#07508a','#122e62'])+
   path('M74 0L-23 168L104 0M107 0L5 245L178 0M196 0L136 166L233 0M108 0L271 200L173 0','#d6fff731')+
   repeat(5,i=>at(i*77,0,1,path('M-50 0Q-13 13 18 4T60 0M-13 12Q-3 17 34 11Q15 20-13 12','#ffffffb5')))+powder(84,888,'#ffffff99',8,211);
  const fish=(x,y,s,a)=>at(x,y,s,path('M10 0Q32-19 28-3Q31 15 11 4M-10-8Q0-24 12-8','#ffae35',ink,1.7)+
   oval(-1,0,21,12,'#ff702c',ink,1.6)+path('M-11-10Q-7-4-10 11L-3 12Q1 4-3-12Z M9-10Q12 0 8 11L14 8Q17 2 15-8Z',light,ink,1.2)+
   dot(-15,-2,2,ink)+path('M-3 2Q10-2 5 8Q0 8-3 2','#ffbd43','#aa5326',1.1),a);
  const branch=(x,y,s,a,c,h)=>at(x,y,s,['M0 0Q-15-16-6-38T-10-77 M-6-40Q-31-43-24-64M-6-24Q23-23 19-51M-6-58Q7-59 9-70 M-23-53Q-38-54-40-61M18-39Q34-38 32-59'].map(d=>line(d,c,9)+at(-1,-1,1,line(d,h,5))).join(''),a);
  const reef=path('M0 189Q40 157 94 218T183 222Q235 180 302 170V280H0','#103866')+
   branch(300,224,.94,-22,'#8363bf','#b1a3ee')+branch(22,207,.75,7,'#ea7777','#ffac8e')+
   path('M0 185Q51 173 108 235L224 209Q251 181 302 187V280H0','#176087')+
   path('M0 231Q72 214 163 224Q224 203 302 222V282H0','#f4c491')+
   path('M5 236Q190 182 290 259Q125 214 5 236','#fffabe')+oval(156,244,55,4,'#ce9364');
  const fin=(x,y,a)=>at(x,y,.9,path('M-7-4Q-11 19-16 33Q2 39 19 32L6-4Z','#ffc132',ink,2)+line('M-3 6L-9 28M4 7L9 28','#e57632',2.5),a);
  const mask=rect(-50,-8,100,9,ink,2)+rect(-43,-18,86,33,'#fac345',11,ink,2.1)+
   rect(-39,-14,78,25,'#82ddf6',8,ink,1.7)+rect(-37,-12,74,21,'#cbf6fc',7)+
   repeat(2,i=>at(i?24:-16,0,1,dot(0,-1,8.4,'#6ddcf3',ink,1.7)+dot(0,-2,6,'#1e2d4b')+dot(-2,-5,2.1,'#fff')+dot(3,2,1,'#c2f6ff')))+
   line('M-27-10L-33-1M-20-10L-31 5M13-10L4 3M18-10L14-4','#fff',2.5);
  const diver=at(130,107,.98,mirror(tail())+body()+fin(-21,75,23)+fin(22,76,-17)+
   path('M-35 32Q0 39 35 30Q42 49 36 69Q0 84-37 68Z','#2a6388',ink,2)+line('M0 43L1 69M-34 59Q1 68 36 55','#84d8df',3)+rect(-6,57,13,9,'#ffcc48',2,ink,1.6)+scarf()+head({look:4})+mask+
   line('M0 18Q-61 24-59 0V-50',ink,10)+line('M0 18Q-61 24-59 0V-50','#ffae25',5.8)+rect(-64,-60,10,17,red,3,ink,2)+rect(-11,13,23,11,'#4c6d82',4,ink,2)+
   paw(-33,54,1.23,-15)+paw(42,40,1.21,-75),26);
  const star=at(168,242,1.55,path(starShape,'#ff7854','#ae353d',1.1)+repeat(5,i=>at(0,0,1,dot(0,-6,.94,'#ffda75'),72*i))+dot(0,0,2,'#ffcc7a'),18);
  return sea+reef+diver+fish(219,154,1.08,-9)+fish(247,114,.69,9)+fish(231,39,.49,-17)+fish(267,62,.38,10)+
   shine(111,38,.65)+shine(129,23,1.18)+shine(96,21,.37)+shine(199,118,.66)+shine(189,99,.37)+shine(69,158,.38)+shine(53,151,.82)+
   branch(56,281,1.11,13,'#ab3e57','#fd725a')+branch(266,275,.95,-18,'#b44057','#ff7960')+star+
   leaves(5,293,1.03,34,'#164653','#37aaa2')+leaves(0,283,1.12,3,'#093954','#157b80')+
   leaves(304,282,1.14,-15,'#113a54','#18a79a')+leaves(269,293,.7,-51,'#156982','#2caca2')+
   spark(41,65,.8)+spark(221,79,.65)+spark(179,192,.81)+spark(99,233,.6)
 }

 function pollinators(){
  const field=backdrop(['#63c2d6','#fbf5bb','#ffe074'],gradient('honey',['#fff9bd','#ffbc32','#ee7536']))+
   dot(246,59,37,'#fff7b4')+clouds(26,68,.9)+clouds(78,32,.34)+clouds(257,89,.61)+
   path('M0 139Q60 89 163 143Q245 93 300 126V280H0','#83bca0')+path('M0 150Q69 117 164 169Q236 120 300 133V282H0','#61955c')+forest(171,22,.6,'#51814c',68)+
   path('M0 156Q58 148 180 186Q247 137 300 141V281H0','#a4bd43')+repeat(18,i=>flower(18*i,169+11*Math.sin(i*4),.55+i%3*.1,i%2?'#ffe177':'#ffb32e'));
  const wing=path('M1 0Q8-52 39-41C59-33 46 11 1 0Z','#d8fcfbd9','#476c89',1.9)+line('M5-4Q26-6 38-30 M17-10L18-28M26-15L43-18','#87c9bc',1.4);
  const bee=(x,y,s,r)=>at(x,y,s,at(2,-5,.4,wing,-30)+at(2,-5,.4,wing,24)+path('M10 4L21 0L9-3',ink)+
   oval(0,0,15,10,'#ffbc24',ink,1.6)+path('M-1-10Q-5-1-1 10H4Q0-2 4-10ZM9-8Q6 0 9 8Q20 0 9-8',ink)+
   line('M-11-7Q-15-14-19-14',ink,1.6)+dot(-9,-2,2,ink)+dot(-9,3,2,'#ff8a5d'),r);
  const helianthus=(x,y,s,angle)=>at(x,y,s,line('M2 22L-3 139','#456a3b',7)+path('M1 51Q36 30 44 42Q33 69 0 64M-1 76Q-27 40-53 59Q-35 90-2 87','#77a63c','#396248',1.5)+
   repeat(18,i=>at(0,0,i%2?.93:1,path('M0 0Q-17-33-2-51Q18-45 0 0Z',i%2?'#ffac19':'#ffda3a','#e39029',1.2)+line('M0-16L-2-37','#ff8d2f',1.3),20*i))+
   dot(0,0,24,'#934729','#613628',1.6)+dot(0,0,20,'#673434')+repeat(36,i=>{
    const r=Math.sqrt(i)*3.25;return dot(Math.cos(i*2.4)*r,Math.sin(i*2.4)*r,1.5,i%2?'#be6d33':'#e19243')
   }),angle);
  const feeler=line('M-10-25Q-5-57-18-65',ink,3.4)+dot(-18,-65,6,gold,ink,2)+dot(-20,-67,1.8,light);
  const kitten=at(150,111,1.04,at(32,39,1.07,wing,22)+at(-29,32,1.06,mirror(wing),-18)+
   body()+oval(0,54,36,31,url('honey'),ink,2.25)+path('M-36 49Q-1 56 36 49L36 58Q0 66-36 58Z M-30 71Q0 78 31 70L21 79Q3 86-19 80Z',ink)+scarf()+
   head({look:-3})+line('M-26-34Q2-41 26-34',ink,3)+feeler+mirror(feeler)+
   paw(34,46,1.04,-42)+paw(-34,44,1.04,38)+paw(20,82,.95,4)+paw(-15,81,1.03,30),-10);
  return field+helianthus(42,170,.87,7)+helianthus(262,166,.84,19)+
   '<g stroke-dasharray="3 5">'+line('M-10 112Q47 116 34 82Q23 60 12 80Q1 99 51 94 M208 18Q236 11 233 28Q234 45 266 39','#654525',1.45)+'</g>'+
   kitten+bee(64,90,.91,-15)+bee(220,78,1.08,16)+bee(273,33,.65,-22)+
   path('M0 239Q64 199 148 224Q204 194 300 234V280H0Z','#47794c')+
   leaves(33,301,1.18,27,'#195c42','#447a2a')+leaves(292,308,1.23,-14,'#26563d','#679a3c')+
   helianthus(188,240,1.13,-11)+helianthus(83,235,.91,18)+helianthus(294,249,1.31,12)+helianthus(5,264,1.24,-16)+
   flower(38,229,1.16)+flower(56,254,.9)+flower(133,262,1.74)+flower(225,260,1.2)+flower(247,239,.85)+
   powder(33,713,'#ffffca',13,176)+spark(49,41,.68)+spark(245,66,1)+spark(88,155,.59)+spark(182,191,.74)
 }

 function fireflyPond(){
  const sky=backdrop(['#201e57','#644285','#ee9f98'],gradient('aura',['#fff698da','#ffba5d4f','#fff38700'],'glow')+gradient('water',['#617bc6','#315d91','#152752'])+gradient('bud',['#fffbe7','#ffbacb','#dd639a']))+
   dot(224,57,85,url('aura'))+powder(65,18,'#fffdd799',0,128)+path('M238 27A29 29 0 1 0 252 66Q215 64 238 27Z','#fff6b4')+
   path('M0 61L66 107L140 56L221 122L300 92V164H0','#5c4d88')+forest(144,33,1.19,'#3e4471',57)+forest(148,27,.95,'#242e57',23)+
   rect(0,146,300,134,url('water'))+repeat(15,i=>at(222+Math.sin(2*i)*9,146+i*3.8,1,oval(0,0,23-i,1.2,i%3?'#ffd8a899':'#fff2a9')))+
   repeat(25,i=>oval(i*43%306,i*17%124+148,9+i%7,.9,'#aad1fc88'));
  const pad=(x,y,s,deg)=>at(x,y,s,path('M31 21A83 23 0 1 1 63 15L17 8Z','#1c695c','#133556',2)+path('M26 18A83 23 0 1 1 66 11L7 4Z','#368675','#6eb489',1.4)+line('M0 0L-75-4M0 0L-29 17M0 0L33-17M0 0L74-5','#7bcca9',1.25),deg);
  const lotus=(x,y,s)=>at(x,y,s,repeat(7,i=>at(0,0,i%2?.85:1,path('M0 0Q-22-11 0-32Q20-10 0 0Z',url('bud'),'#944877',1.1),i*24-72))+oval(0,-4,7,4,'#efb262')+path('M0 0Q-21 3-23-13Q-7-16 0-8Q12-17 23-12Q14 5 0 0','#ffe7e4','#b05b88',1));
  const bug=(x,y,s,rot)=>at(x,y,s,dot(0,0,35,url('aura'))+oval(-4,-5,4,6,'#a5fff9a8','#f9fbbc',.8)+oval(4,-5,4,6,'#a5fff9a8','#f9fbbc',.8)+dot(0,-7,2.8,ink)+dot(0,0,4.8,'#ffff86','#fff8ce',1.4),rot);
  const back=oval(18,2,55,29,'#d8b491',ink,2.2)+
   path('M-22-15Q-3-30 32-24Q5-23-5-12L-6-15Q-17-9-20 2Z','#ebcda8')+
   path('M69-3Q73 21 28 25L18 20Q52 21 69-3','#b88d72')+
   path('M-25-2Q-12 12 7 14L4 10Q22 22 51 17L47 20Q58 18 65 15Q53 29 18 30Q-4 30-21 21Z','#fff5de');
  const sleeper=at(137,160,.97,at(32,-26,.9,tail(),-14)+at(35,12,1,back)+
   at(-23,-10,.93,at(25,-4,.96,scarf(),-64)+head({sleep:true}),9)+paw(-41,27,1.11,74)+paw(6,29,1.18,-76));
  return sky+pad(48,179,.43,7)+pad(292,182,.53,-4)+pad(123,215,1.23,2)+lotus(35,176,.71)+
   sleeper+pad(244,228,.78,-6)+lotus(243,218,1.07)+pad(25,263,.81,5)+lotus(43,258,1.12)+
   pine(4,165,2.12,'#172842')+leaves(19,-6,1.23,159,'#102c44','#2a5361')+leaves(102,-10,.83,194,'#16344a','#256068')+leaves(270,-26,1.04,159,'#16344a','#236567')+
   leaves(289,303,1.37,7,'#0f2649','#184860')+leaves(7,293,.98,-5,'#142646','#217669')+
   bug(104,111,.66,-22)+bug(162,71,1,26)+bug(49,88,.87,18)+bug(179,124,.68,-38)+bug(266,103,.72,-6)+bug(207,250,1,18)+
   spark(78,57,.79)+spark(184,32,.58)+spark(52,208,.54)+spark(130,252,.76)
 }
 postcardScenes[3]=[coralGarden,pollinators,fireflyPond];

 function marketDay(){
  const village=backdrop(['#ff9a6d','#fff4b1','#f4d084'],gradient('pear',['#fcf371','#b2cc32','#75a943'],'angle')+gradient('brass',['#fff898','#e89033','#c07436']))+
   dot(216,97,39,'#fffada')+clouds(37,96,.68)+clouds(286,81,.46)+birds(189,74,.67,'#915044')+
   repeat(9,i=>at(-10+i*39,124+Math.cos(i*2)*16,1,rect(0,0,39,80,i%2?'#df8461':'#f2af68')+path('M-2 0L18-20L43 0Z','#b45b47')+rect(11,12,11,18,'#945447',5)))+
   path('M0 156Q27 129 75 154T198 155Q246 131 301 151V212H0Z','#839758');
  const awning=repeat(2,i=>at(i*263+12,0,1,rect(0,0,15,207,'#a45844',2,'#7d3d39',2)+line('M4 47V161','#e5905b',3.4)))+
   repeat(9,i=>at(i*34-3,0,1,path('M0 0H34V40A17 17 0 0 1 0 40Z',i%2?'#ffedbe':'#ed5d42','#994038',1.2)+path('M2 0H32L29 30H5Z',i%2?'#fff9e7':'#ff8460')+line('M2 36H32',i%2?'#f8bc70':'#fff1bd',2)))+
   leaves(3,25,.68,160,'#275a4c','#569455')+leaves(300,28,.87,-141,'#326345','#599451')+flower(269,57,1.15)+flower(26,59,.9);
  const vendor=at(105,121,1.02,body()+scarf()+path('M-27 39H26L37 84H-38Z','#178478',ink,2.1)+line('M-25 33L-20 46M26 33L20 46',ink,6)+dot(-20,45,2.2,gold)+dot(20,45,2.2,gold)+head({look:4}),-6);
  const pear=path('M0-28C14-28 10-16 21-5C35 13 16 27 0 24C-21 29-33 6-18-6Q-11-26 0-28Z',url('pear'),'#765732',2.1)+
   line('M-1-25Q-3-37 5-42','#724228',3.5)+path('M1-33Q8-49 26-38Q18-26 1-33','#539440','#355d33',1.7)+
   line('M-16 3Q-17 6-14 11','#fff9aa',4)+dot(-12,-4,1.8,'#fff9aa')+repeat(6,i=>dot(7+i*3%12,2+i*7%16,1.08,'#877637'));
  const scale=at(226,204,.96,rect(-37,27,74,12,'#166e64',5,ink,2)+rect(-8,-42,16,26,url('brass'),4,ink,2)+
   dot(0,0,34,'#30968a',ink,2.4)+dot(0,0,27,'#fff7cf',ink,1.8)+
   repeat(17,i=>at(0,0,1,line('M0-23V-'+(i%4?20:16),ink,i%4?1.3:2.3),i*17-136))+line('M-4 4L11-14',red,3)+dot(0,0,4,'#ff9936',ink,1.3)+
   at(0,-72,1,pear,13)+path('M-48-51H48Q39-34 0-35Q-36-34-48-51Z',url('brass'),ink,2)+line('M-41-48H41','#fff7a0',2));
  const apples=repeat(6,i=>at(22+i%3*32+(i<3?-3:1),205+Math.floor(i/3)*19+Math.cos(i*3)*5,.98,
   dot(0,0,16,i%2?'#fa632e':'#ffad29','#93462f',1.6)+path('M0-13Q-2-28 16-20Q11-11 0-13','#4a8149','#235a36',1.35)+line('M-10-3L-7-8','#fff2be',2.9),i*17-38))+
   rect(-8,225,118,43,'#c16c39',3,'#7c422a',2)+rect(-8,224,118,15,'#efa252',3,'#87452c',1.6)+line('M-9 248H107M7 258H32M43 258H92','#f2ae67',2.5)+dot(97,232,2,'#735233');
  return village+awning+vendor+rect(0,196,300,86,'#f0a557')+rect(0,195,300,5,'#ffd890')+line('M0 220H300M0 255H300M140 248H185','#b96537',1.6)+
   paw(122,196,1.2,-9)+paw(148,173,1.18,55)+gild(162,161,1.04,20)+apples+oval(219,243,55,6,'#86492e6e')+scale+
   gild(134,239,.9,17)+gild(149,242,1.02,6)+leaves(301,292,1.1,-11,'#165a52','#46934d')+flower(282,240,1.24)+flower(262,268,.85)+
   spark(190,107,.9)+spark(58,175,.61)+spark(263,187,.74)+spark(124,221,.68)
 }

 function portOfTrade(){
  const gulf=backdrop(['#68bdee','#fff9c8','#ffc894'],gradient('harbor',['#50c8cc','#287ca2','#243f79']))+
   clouds(4,71,1.1)+clouds(261,45,.9)+clouds(154,23,.39)+
   path('M0 119L38 81L76 105L131 87L154 106L230 91L300 117V150H0','#7397a7')+
   path('M0 117Q71 106 126 131T300 120V152H0','#477787')+
   repeat(7,i=>at(i*27,132+Math.sin(i*4)*7,1,rect(0,0,31,34,i%2?'#dc7057':'#ffe2a7')+path('M-2 0L16-14L33 0Z','#a74e45')+rect(6,5,7,8,'#4e6481')))+
   rect(0,144,300,136,url('harbor'))+repeat(41,i=>oval(i*37%300,145+i*8%83,i%4*4+1,.95,'#e3ffffbb'));
  const beacon=at(257,138,.89,path('M-8-66L-17 0H17L8-66Z','#fff7d7','#4d5d6e',1.8)+path('M-12-43L12-42L15-24H-15Z',red)+
   rect(-10,-81,20,19,'#ffca62',2,ink,1.9)+rect(-14,-66,28,6,'#bc443b',2,ink,1.7)+path('M-15-81L0-96L15-81Z',red,ink,2)+line('M0-81V-67',ink,2.3)+
   path('M-42 8L-17-6L-2-2L12-8L55 7Z','#386775'));
  const freighter=at(242,170,1,path('M-50-12H50L41 4H-40Z','#264a6a',ink,1.7)+line('M-41 1H41',red,3)+
   repeat(3,i=>at(i*20-17,-25,1,rect(0,0,20,13,[gold,'#4eb5a7',red][i],1,ink,1.1)+line('M5 3V9M10 3V9M15 3V9','#724f4966',1.35)))+
   rect(-39,-33,21,21,light,2,ink,1.4)+line('M-35-28H-23','#4b7796',3.3)+rect(-36,-39,8,6,red,0,ink,1.3)+line('M-65 4H54','#fff9d3',1.7));
  const hat=path('M-40-36Q-60-62-29-67Q0-82 28-68Q56-59 38-33Q-3-22-40-36Z','#fffceb',ink,2.5)+
   path('M-39-39Q0-46 38-39Q45-21 0-23Q-46-21-39-39Z','#234981',ink,1.8)+line('M-35-36Q-2-42 35-36',gold,2.2)+
   dot(0,-60,3.5,'none','#306487',2)+line('M0-57V-44M-10-51Q0-37 10-51 M-6-54H6','#306487',2.4);
  const sailor=at(119,118,.99,body()+scarf()+path('M-36 39L-1 62L33 38L38 66H-36Z','#235983',ink,1.9)+head({look:4})+hat,-6);
  const cargo=(x,y,s)=>at(x,y,s,rect(-32,-27,64,54,'#d4793c',2,ink,1.8)+line('M-26-22L26 22M-26 22L26-22M-28-23H28V23H-28Z','#ffbe63',6)+line('M-22-7L-16-13M18-10L23-5','#a95435',1.4));
  const helm=at(133,219,1,repeat(8,i=>at(0,0,1,rect(-5,-62,10,65,'#d9803a',5,ink,1.8)+dot(0,-57,2,'#ffde8a'),45*i))+
   dot(0,0,43,'none',ink,13)+dot(0,0,43,'none','#c36a33',9.3)+dot(0,0,46,'none','#ffc26c',1.9)+
   dot(0,0,15,'#ffb734',ink,2)+dot(0,0,10,'#cf7e2a',ink,1.7)+at(0,0,.63,path(starShape,light)),13);
  const crane=line('M44 147V70L4 77L46 51L46 71M13 77V97','#455466',1.8)+
   path('M35 145L42 70H49L52 145Z M2 73L61 64V73L2 79Z','#f8b048','#595266',1.6)+
   rect(3,96,21,13,'#238999',1,'#334b66',1.5)+line('M9 99V106M14 99V106M19 99V106','#215870',1.5)+
   rect(39,67,15,15,'#fdc86a',1,'#595266',1.4)+rect(42,69,7,7,'#4b6782');
  return gulf+beacon+freighter+birds(178,53,1.07,'#fff7dc')+birds(14,22,.78,'#315c7b')+
   crane+sailor+rect(0,202,300,78,'#a74f36')+
   line('M0 222H300M0 245H300M0 268H300','#733c39',2)+rect(-4,189,310,17,'#ed9348',3,ink,2)+line('M0 193H300','#ffce8d',3)+
   cargo(17,217,.83)+cargo(41,262,.93)+cargo(267,221,1)+cargo(230,266,1.05)+cargo(295,271,.79)+
   helm+paw(93,194,1.26,24)+paw(158,182,1.27,-32)+spark(34,114,.93)+spark(202,110,.67)+spark(201,195,.8)
 }

 function savingsTree(){
  const sky=backdrop(['#ed8192','#ffd08e','#fff8b4'],gradient('ceramic',['#ffbe67','#fa8145','#b84337'])+gradient('can',['#80debf','#279d95','#16636c']))+
   dot(201,114,79,'#fff7bd')+clouds(43,61,.97,'#fff5d3')+clouds(286,109,.6,'#fff7dc')+birds(86,41,.83,'#955369')+
   path('M0 118L29 100L131 166L203 138L254 157L300 124V280H0','#c98b87')+forest(186,18,.93,'#957284',21)+
   path('M0 168Q90 143 164 198Q240 151 300 166V280H0Z','#647d66')+path('M0 189Q170 166 300 226V280H0','#b9bd54')+
   path('M0 262Q139 182 300 218V280H0','#ebbe65')+oval(158,246,111,10,'#aa6e3a88');
  const shoot=(x,y,scale,rot)=>at(x,y,scale,path('M0 0Q-18-35-52-23Q-38 12 0 0Z','#66aa48','#356348',1.7)+line('M-1 0L-40-18','#b7d352',1.55),rot);
  const trunk='M213 211Q229 169 217 136T215 60M220 154Q181 144 181 111M217 128Q263 117 258 90M213 91Q187 92 173 67';
  const tree=line(trunk,'#703d39',9)+line(trunk,'#bd7643',5)+
   shoot(196,142,.78,7)+shoot(220,128,.94,109)+shoot(217,111,.72,19)+shoot(212,81,.9,114)+
   shoot(179,76,.78,14)+shoot(248,113,.74,154)+shoot(223,172,.57,-17)+
   gild(218,48,1.8,-15)+gild(171,61,1.22,12)+gild(179,106,1.43,-12)+gild(259,79,1.63,21)+gild(244,145,1.26,9);
  const pot=at(218,210,1,path('M-39-9L-30 34Q0 44 30 34L39-9Z',url('ceramic'),'#793e36',2.1)+
   rect(-44,-16,88,16,'#ffb76a',6,'#793e36',2)+line('M-39-11H35M-31 7Q0 11 32 7','#ffe593',2.4)+
   at(0,22,1.03,path(starShape,'#fff2ac'))+dot(-18,21,2,'#ffcc87')+dot(18,21,2,'#ffcc87'));
  const cap=path('M-41-30Q-32-75 9-69Q34-65 39-36Z','#b96839',ink,2)+path('M-40-42Q7-46 37-51L42-34L-42-28Z','#538e52',ink,1.6)+
   oval(0,-32,62,8,'#ffcf60',ink,2.3)+path('M-31-45Q-10-73 11-66Q-7-64-15-45','#efab44')+flower(25,-47,1.05);
  const gardener=at(77,153,.86,mirror(tail())+body()+scarf()+head({look:3})+cap+
   paw(-15,80,1.16,19)+paw(16,79,1.12,6),-9);
  const can=at(119,207,.95,line('M-23-6C-68-26-58 21-22 13',ink,10)+line('M-23-6C-68-26-58 21-22 13','#65d5be',5)+
   path('M14 14L56-29L64-20L26 22Z',url('can'),ink,2)+rect(-31,-20,62,45,url('can'),5,ink,2)+line('M-27-16H26M-28 18H26','#8defc4',2)+
   oval(62,-27,5,13,'#ffd252',ink,1.8)+flower(0,1,1.42),-10);
  return sky+tree+pot+gardener+can+line('M176 174Q188 160 202 188M175 179Q186 177 187 187M176 168Q187 154 200 172','#e5ffff',2.1)+
   dot(203,191,1.35,'#fbffff')+dot(203,175,1.7,'#e5ffff')+dot(188,190,1.5,'#d5ffff')+
   paw(96,189,1.08,-28)+paw(119,184,1.1,-71)+gild(174,243,.79,20)+gild(186,248,.86,-18)+
   leaves(0,295,1.08,23,'#184e4a','#528844')+leaves(282,296,1.15,9,'#1b654b','#609444')+flower(41,251,1.1)+flower(70,268,.84)+flower(268,245,1.12)+flower(248,265,.81)+
   spark(35,82,.9)+spark(145,95,.7)+spark(268,38,.84)+spark(232,117,.63)+spark(151,233,.66)+powder(26,32,'#fff7be',0,136)
 }
 postcardScenes[4]=[marketDay,portOfTrade,savingsTree];
})();
