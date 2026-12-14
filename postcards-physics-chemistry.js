/* Six full-bleed plates for the science postcards. Each plate uses
   the same little scholar and the 300 × 280 frame of the home gallery. */
(()=>{
 const {ink,light,red,gold,repeat,g,at,path,line,dot,oval,rect,url,gradient,spark,
  starShape,powder,clouds,birds,pine,forest,leaves,flower,meadow,head,scarf,paw,body,tail,book}=subjectArt.tools;
 const layer=(sky,defs='')=>'<defs>'+gradient('sky',sky)+defs+'</defs>'+rect(0,0,300,280,url('sky'));
 const glow=(id,c)=>gradient(id,[c+'bb',c+'00'],'glow');
 const twinkles=(points,color)=>points.map(([x,y,s])=>spark(x,y,s,color)).join('');

 // Light through a glass prism, seen from the loft at dusk.
 function prism(){
  const sky=layer(['#27205c','#8e63b9','#ffab8c','#ffc273'],
   gradient('crystal',['#e3fdffdf','#6fe2fa91','#928ade94'],'angle')+
   gradient('desk',['#7b4770','#502858','#281e4b'])+glow('shine','#ffe67e'));
  const horizon=powder(84,2,'#fff4c8b8',0,165)+dot(228,58,48,url('shine'))+
   path('M232 34A22 22 0 1 0 246 70A22 22 0 0 1 232 34','#fff5ba')+
   clouds(281,120,1.13,'#ffd8b373')+clouds(6,111,.8,'#ffbba876')+
   path('M0 160L50 119L88 144L182 130L247 143L286 110L300 116V220H0Z','#775393')+
   forest(184,24,.93,'#493788',15)+forest(199,21,1.18,'#36285d',74);
  const window=path('M0 63Q17 38 70 0H0ZM300 0H230Q273 25 300 63Z','#372854')+
   line('M0 78Q18 29 83 0M217 0Q274 24 300 78M55 17V182M263 28V192','#52315b',7)+
   line('M0 85Q27 30 86 1M214 1Q269 25 300 85M59 15V154M259 24V165','#f8a770',2)+
   line('M0 86H300','#663e77',5)+line('M0 88H300','#faad75',1.4);
  const scholar=at(132,108,1.12,tail()+body()+scarf()+at(0,0,1,head({glasses:true,look:1}),7),-2);
  const desk=rect(0,184,300,96,url('desk'))+line('M0 184H300M5 250H97M158 260H308','#b35e70',2.4)+
   oval(143,235,104,12,'#241644')+oval(148,236,77,5,'#8ecfff58')+
   book(267,187,.96,'#ed7155',-3)+book(272,170,.92,'#2a5680',5)+book(265,156,.87,'#869b4a',1);
  const glass=path('M77 233L139 134L156 130L224 229L211 233Z',url('crystal'),'#daf1ff',2)+
   path('M139 134L156 130L224 229L211 233Z','#7a99eb90','#daefff',1.5)+
   path('M77 233L96 227L156 130L139 134Z','#dbfdff77')+
   path('M79 232L98 224H217L211 233Z','#61eafaa3')+
   line('M104 199L137 146M117 193L132 168M110 228H194','#efffff',2.4);
  const spectrum=['#ff5357','#ff9739','#ffe767','#7eed8b','#32d9ff','#6491ff','#b781ff'];
  const rays=path('M5 219L107 182V190L6 234Z','#ffea9d80')+line('M8 225L107 186L179 188','#fffdd6',4.3)+
   path('M107 184L179 184V193L106 187Z','#ffffff85')+
   repeat(7,i=>path('M'+(177+i)+' '+(185+i)+'L306 '+(201+i*11)+'v12L'+(178+i)+' '+(186+i)+'Z',spectrum[i]))+
   dot(107,186,27,url('shine'))+dot(179,188,36,url('shine'))+spark(108,186,1.27,'#fff')+spark(179,188,1.64,'#fff');
  const torch=at(40,215,1,rect(-69,-11,63,22,'#ed734e',4,ink,2)+rect(-25,-16,31,32,gold,6,ink,2)+
   repeat(3,i=>rect(-20+5*i,-14,2,28,'#d1773c',1))+oval(6,0,7,16,'#fff7a6',ink,2)+oval(7,0,4,13,'#fff'),-20);
  return sky+horizon+window+scholar+desk+paw(79,180,1.34,23)+paw(209,182,1.32,-26)+glass+rays+torch+
   powder(23,91,'#ffc8d999',157,123)+twinkles([[31,115,.78],[82,35,1],[166,54,.58],[201,98,.72],[253,120,.74],[151,143,.56],[73,258,.8],[139,214,.63],[260,232,.88]]);
 }

 // Three different phases of the swell, with scalloped white breakers.
 function waves(){
  const sky=layer(['#46b6dc','#a6e6e2','#fff9ca','#ffca8d'],
   gradient('sail',['#fffceb','#fff1c9','#fcbd78'],'angle')+
   gradient('boat',['#ff7946','#d03d35','#b12337'])+glow('sun','#fffdb0'));
  const coast=dot(71,73,72,url('sun'))+dot(71,73,39,'#fff7b6')+
   clouds(30,113,.97)+clouds(109,106,.48)+clouds(264,75,1.39)+clouds(293,97,.75)+
   path('M0 148L30 119L46 132L70 117L107 152L148 128L232 146L289 104L300 107V180H0','#6fabb4')+
   path('M0 120Q29 104 79 154Q98 173 139 156L300 120V175H0','#3a8e94')+
   at(32,122,.94,path('M-9 3L-6-36H6L10 4Z',light,ink,1.45)+path('M-7-27H7L8-14H-8Z',red)+
    rect(-8,-48,16,13,gold,1,ink,1.5)+path('M-12-48L0-60L12-48Z',red,ink,1.6)+
    line('M-11-35H11M0-47V-36M0-60V-64',ink,2)+rect(-2,-9,5,12,'#355980',2))+
   birds(108,30,.93,'#285979')+birds(61,51,.53,'#285979')+birds(235,93,.8,'#285979');
  const sea=rect(0,149,300,135,'#4dabbf')+
   repeat(9,i=>oval(58+Math.cos(1.7*i)*12,152+i*3.3,5+i*2.7,1.2,'#fff4bf'))+
   path('M0 167C45 142 139 205 221 164Q278 130 300 162V280H0Z','#1c88ab')+
   line('M0 165Q15 157 43 161M242 155Q276 139 302 159','#fffce1',3);
  const sail=path('M-8-134Q-90-99-101-15L-8-27Z',url('sail'),ink,2.25)+
   path('M-11-118Q-83-80-98-18L-81-20Q-73-79-11-118','#ff9560')+
   path('M-99-17L-8-27L-9-38Q-60-38-99-17','#ffcf67')+
   line('M-3-162V11',ink,6)+line('M-3-162V11','#db9556',3)+
   path('M-5-158Q-29-166-68-153L-45-147L-62-127Q-31-141-5-133Z',red,ink,2)+
   at(-26,-147,.65,path(starShape,light),8)+dot(-3,-164,4.3,gold,ink,1.5);
  const hat=path('M-35-28Q-57-38-38-52Q-10-70 28-59Q52-54 38-32Z',light,ink,2.5)+
   path('M-40-29L-37-39Q0-46 35-38V-28Q-2-33-40-29Z','#235189',ink,2)+
   line('M-35-36Q-3-42 32-35','#85cede',2)+at(2,-50,.64,path(starShape,gold,'#ba5c31',1));
  const captain=at(51,-58,.85,body()+scarf()+at(0,0,1,head({look:2})+hat,8)+at(46,39,1,rect(-31,-10,37,21,url('fur'),10,ink,2)+paw(0,0,1.08,23),-27));
  const hull=path('M-108-5Q1 12 122-11L72 47H-74Z',url('boat'),ink,2.4)+
   path('M-103 7Q-10 24 111 2L104 13Q28 29-96 17Z','#fff3cc')+
   line('M-110-5Q1 13 124-11',ink,8)+line('M-110-5Q1 13 124-11','#ffcf7d',4)+
   repeat(2,i=>at(29+i*36,26-i*4,1,dot(0,0,8,'#154868',ink,1.5)+dot(0,0,6,'none','#ffce65',2)+dot(-1,-2,2,'#b8eaff')));
  const buoy=at(-48,12,.87,dot(0,0,19,'none',ink,17)+dot(0,0,19,'none','#fff4cf',13)+
   repeat(4,i=>g('rotate('+(90*i+14)+')',path('M-7-24Q0-27 7-24L4-12Q0-14-4-12Z','#f85b3d'))));
  const spray=(x,y,s,angle)=>at(x,y,s,path('M0 0Q-7-33 15-39Q-2-22 0 0M5-2Q12-26 31-18Q18-18 5-2','#fffde9')+
   dot(23,-42,3.6,light)+dot(-7,-35,3,light)+dot(33,-24,2,light),angle);
  const swell=path('M0 191C31 188 32 247 122 228S242 194 256 207Q241 202 239 214C267 196 303 196 311 210V281H0Z','#12668f')+
   path('M0 194C55 215 63 246 138 225C209 205 228 199 261 208C219 205 178 220 133 240Q66 265 0 219Z','#3bced0')+
   line('M0 193C55 215 63 246 138 225C209 205 228 199 261 208','#fffbea',5)+
   path('M0 246Q74 209 146 255C230 307 235 176 301 179V280H0Z','#21a7bb')+
   line('M0 246Q74 209 146 255C230 307 235 176 301 179','#9df4e8',5)+
   line('M30 251Q66 234 112 255M117 258L130 265M233 256Q256 246 269 224M212 265L221 261','#bffff1',3.3);
  return sky+coast+sea+at(153,188,1,sail+captain+hull+buoy+paw(20,-3,1.04,14),-7)+swell+
   spray(40,212,.89,-54)+spray(263,205,.94,4)+spark(175,244,.74)+spark(247,43,.86)+spark(49,153,.7)+powder(61,54,'#ecffea',204,71)
 }

 // A quiet loch and the dancing lights in the north.
 function aurora(){
  const sky=layer(['#121b55','#295597','#86c8d3','#f1c2c4'],
   gradient('ribbon',['#917ff100','#8595ea92','#53f4d8ca','#c9ffa8'])+
   gradient('blue',['#6c50fb00','#98dbfd97','#c0fcf8'])+glow('porch','#ffb544'));
  const lightshow=path('M-1-33H301V65C231 175 190 7 120 73Q43 146-1 65Z',url('ribbon'))+
   path('M-1 28Q68 99 136 37T301 12V-40H-1Z',url('blue'))+
   repeat(42,i=>{
    const x=i*7.5,y=67+26*Math.sin(i*.31);
    return line('M'+x+' '+y+'l15-'+(31+i%7*5),'#c4ffeb1a',i%4+1)
   })+line('M0 63Q43 146 120 73C190 7 231 175 300 65','#caffd372',2)+
   powder(119,862,'#fffeda',0,143)+twinkles([[32,32,.96],[122,95,.58],[169,25,.86],[230,60,.85],[261,33,.53],[282,98,.95]]);
  const mountains=path('M0 144L38 109L71 142L137 89L217 164L266 115L300 152V230H0Z','#4c70a1')+
   path('M19 126L38 109L59 130L42 123L38 130L32 119ZM97 122L137 89L178 127L144 110L137 125L129 111ZM247 134L266 115L289 139L265 129L262 136L257 130Z','#acdfee')+
   path('M0 150L82 194L213 137L233 150L290 121L300 128V240H0Z','#2d5894')+
   forest(204,33,.78,'#26487a',85)+path('M0 214Q126 197 300 193V280H0Z','#b9e2fc');
  const cottage=at(53,188,.94,path('M-29-25L-9-48L26-25V14H-29Z','#583a53')+rect(-34,-50,9,32,'#473857')+
   path('M-41-24L-12-58H16L43-24H21L-11-46L-31-24Z','#b86146')+
   path('M-43-27L-13-61H16L45-27H20L-12-52L-36-27Z','#fff')+
   rect(-23,-19,16,19,'#ffce58',1)+rect(5,-19,14,19,'#ffcc52',1)+
   dot(-14,-11,25,url('porch'))+dot(12,-11,24,url('porch'))+
   line('M-15-19V0M12-19V0M-24-10H-6M4-10H20','#9f4e43',2)+
   path('M-30-50C-12-62-44-73-19-90Q-24-82-16-78Q-2-64-30-50','#ffffff5e'));
  const snowTree=(x,y,s)=>at(x,y,s,pine(0,0,1,'#173768')+
   path('M0-64L-8-38L-1-44L9-39ZM-4-42L-11-28L-3-31L0-29L3-35L13-28L6-41L0-36ZM-9-24L-14-17L-6-21L1-18L3-22L15-17L10-26L3-26Z','#c4f6fd'));
  const foreground=snowTree(5,218,1.58)+snowTree(98,206,.8)+snowTree(275,206,1.3)+snowTree(296,207,1.75)+
   path('M0 204Q39 180 138 214Q213 177 300 200V280H0Z','#e5f2ff')+
   path('M0 225Q37 194 107 216Q157 231 228 208Q263 197 300 217V280H0Z','#abd4ee')+
   path('M0 234Q66 210 156 217T300 247V280H0Z','#e5f7ff')+
   oval(172,235,103,11,'#6fa9d4')+oval(181,222,82,12,'#8ac1e0');
  const ears=line('M-51-9Q-44-58 2-55Q36-53 49-12',ink,8)+
   line('M-51-9Q-44-58 2-55Q36-53 49-12','#ec4e45',4)+
   repeat(2,i=>at(i?49:-49,-2,1,oval(0,0,11,18,'#da4a47',ink,2)+oval(1,0,8,14,'#ff7962')+spark(1,0,.73,light)));
  const cat=at(182,149,1.01,tail()+body()+scarf()+at(0,0,1,head({look:-4})+ears,-14)+
   paw(25,77,1.21,12)+paw(-26,75,1.21,15));
  const thermos=at(168,201,.93,rect(10,-7,21,18,'none',6,ink,6)+rect(10,-7,21,18,'none',6,light,3)+
   rect(-21,-12,42,35,'#009294',7,ink,2)+oval(0,-12,21,6,light,ink,1.8)+oval(0,-11,17,3.5,'#965347')+
   at(0,7,.79,path(starShape,gold))+path('M-10-15C-33-31-5-28-18-46Q-2-36-12-30T-10-15','#ffffffb5'));
  const sled=at(136,249,1,path('M-39-13Q-35 8-13 5H127Q135 4 130-1H-13Q-32 0-32-14Z','#d87539',ink,1.6)+
   line('M-30-4Q-28 2-11 2H128','#ffcb65',2.3)+
   rect(-1,-19,10,18,'#b84c32',1,ink,1.6)+rect(85,-19,10,18,'#b84c32',1,ink,1.6)+
   rect(-19,-22,139,11,'#ed6946',4,ink,1.7)+line('M-12-19H113','#ffcd70',2.25),3);
  return sky+lightshow+mountains+cottage+foreground+sled+cat+thermos+paw(141,199,1.14,25)+paw(196,203,1.13,-26)+
   powder(61,631,'#ffffffde',111,169)+twinkles([[85,124,.72],[115,210,.57],[244,164,.58],[276,241,.8]],'#ffffff');
 }
 postcardScenes[1]=[prism,waves,aurora];

 // Quartz and amethyst. The headlamp picks out the faces of the crystals.
 function cavern(){
  const cave=layer(['#24224d','#48337c','#da97f2','#5e3b94'],glow('lamp','#fff074')+glow('cave','#dd9cff'))+
   dot(137,130,138,url('cave'))+
   path('M0 145L39 93L60 108L71 93L115 168L226 121L251 147L285 96L300 119V280H0Z','#75549e')+
   path('M0 189L104 171L180 195L300 166V280H0Z','#583e8c')+
   path('M0 245L111 184L196 182L300 196V280H0Z','#392859')+
   path('M0 77L46 13L97 35L150 14L228 39L300 154V0H0ZM0 22L56 9L35 89L29 45L0 112Z','#423470')+
   path('M0 69L35 18L71 3L123 17L146 0H0M210 0L261 46L249 24L276 44L284 103L300 83V0ZM89 4L111 54L116 8Z','#1b1e43')+
   powder(51,114,'#f5baff',32,163);
  const mineral=[['#5fdff9','#5e82e5','#3146ae','#bfffff'],['#cc95ff','#915ee8','#49299d','#ffdfff'],['#ffb6cf','#d453a2','#702982','#fff5ee']];
  const quartz=(x,y,s,angle,index=0)=>{
   const [a,b,c,d]=mineral[index];
   return at(x,y,s,path('M-21 3V-66L-4-101L20-71V2Z',b,ink,1.7)+
    path('M-20 1V-66L-5-60V2Z',a)+path('M-5-60L-4-99L-20-66Z',d)+
    path('M-5-60L-4-99L19-71L9-58Z',a)+path('M9-58L19-71V1H9Z',c)+
    path('M-21-16L10-52V-37L-21-3ZM-20-25L7-54L-20-32Z','#ffffff44')+
    line('M-20-66L-5-60L9-58L19-71M-5-60V-18M-18-63V-41','#ffffffb3',1.4)+
    line('M0-93L15-73','#fff5eb',2.5),angle)
  };
  const geode=quartz(258,210,1.18,-20,1)+quartz(264,204,1.42,4)+
   quartz(288,207,.91,20,2)+quartz(73,204,1.13,6,2)+quartz(65,223,1.38,-17);
  const lamp=path('M-45-19Q-45-62-6-62Q36-63 43-19Z','#ffa92a',ink,2)+
   path('M-11-61Q-6-70 7-62L10-26L-14-26Z','#ef7133',ink,1.6)+
   path('M-47-32Q-11-38 46-32L46-23H-47Z','#126a83',ink,2)+
   rect(-51,-23,103,8,gold,3,ink,2)+dot(0,-36,17,'#4f4a78',ink,1.8)+
   dot(0,-36,13,'#febd41','#ffee98',2)+dot(0,-36,8,light);
  const explorer=at(151,132,1,tail()+body()+path('M-28 27L-8 46H11L28 27L38 66Q7 79-36 69Z','#236982',ink,2)+
   rect(-21,48,37,17,'#5ea4b2',5,ink,1.3)+scarf()+at(0,0,1,head({look:-3})+lamp,-11)+
   paw(-20,75,1.19,-12)+paw(22,76,1.22,18));
  const find=at(141,196,.48,quartz(0,0,1,-9,1)+quartz(8,0,.66,29)+quartz(-10,0,.47,-40,2),-3);
  const floor=quartz(51,266,.83,26,1)+quartz(52,282,1.12,-15,2)+quartz(29,265,.73,-33)+
   quartz(255,276,.93,-12,1)+quartz(254,265,.62,-42)+quartz(268,268,1.08,19,2)+
   path('M0 235L67 252L101 233L193 244L248 229L300 236V280H0Z','#252243')+
   path('M0 255L66 259L101 233L154 248L76 247L103 271L46 259L26 280H0ZM198 246L246 228L278 242L246 240L230 257Z','#43336a')+
   quartz(123,264,.37,-36)+quartz(126,266,.42,2,1)+quartz(118,268,.26,32,2)+
   oval(204,255,9,4,'#996fc6')+oval(191,261,6,2,'#7762af');
  return cave+geode+oval(154,206,80,13,'#2e2758')+explorer+
   path('M143 90L0 26V101L143 102Z','#fff7b629')+dot(144,97,49,url('lamp'))+spark(144,97,1.18,'#fff')+
   find+paw(121,185,1.11,-24)+paw(160,186,1.12,34)+floor+
   twinkles([[19,112,.71],[60,170,1.16],[42,212,.66],[79,69,1.04],[128,150,.57],[204,39,.85],[216,94,.72],[250,153,1.05],[278,117,.62],[141,246,.58]],'#fffdee')
 }

 // Each of the seven samples has a different indicator colour.
 function colours(){
  const palette=['#e22b64','#f06b26','#fdbc2d','#8dd146','#18b59e','#2a80e0','#7a4cc5'];
  const room=layer(['#ed8d7f','#ffddb2','#ffe4bd'],
   gradient('tile',['#fce8ca','#fac69a'])+gradient('top',['#ffbf83','#d47c68','#a3535a'])+
   gradient('tube',['#a3dded','#ffffffab','#fffcec','#7fd4dc'],'across'))+
   rect(12,13,276,157,url('tile'),12,'#ba6267',3)+
   repeat(8,i=>line('M'+(28+35*i)+' 14v154','#e9ad90',1))+
   repeat(4,i=>line('M13 '+(32+37*i)+'h274','#e9ad90',1))+
   rect(149,27,121,65,light,4,'#b0544e',2)+
   repeat(7,i=>rect(160+i*14,37,14,20,palette[i]))+
   line('M160 65H258M163 62L160 65L163 68M255 62L258 65L255 68','#8a515c',1.5)+
   '<text x="209" y="85" font-family="Georgia,serif" font-style="italic" font-size="14" text-anchor="middle" fill="#483e59">pH</text>'+
   path('M242 8L121 176H174L285 14M198 10L90 173L217 10','#fff7c345')+
   leaves(49,-27,1.06,193,'#3d7b5f','#79ad65')+leaves(10,-7,1.15,151,'#2b7d70','#529c6b')+
   leaves(306,-22,1.37,204,'#138880','#6f994d');
  const goggles=path('M-49-12H48V0H-49Z','#47698255')+
   path('M-43-16Q0-23 43-16Q52-13 43 10Q38 15 17 13Q10 14 5 4Q0 0-5 4Q-10 14-17 13Q-38 15-43 10Q-52-13-43-16Z','#55d9ef5a',ink,2.6)+
   line('M-38-11L-42-4M-30-12L-38 3M36-13L29 0M42-12L39-6','#fffef0',2.8);
  const scholar=at(98,113,1.12,body()+path('M-46 88L-38 41L-23 29L0 63L25 31L45 45L51 90Z','#f7f4ff',ink,2)+
   line('M-32 37L-21 49L-33 52L-2 76L32 54L20 51L32 38',ink,1.6)+
   rect(33,44,45,21,'#e8edff',9,ink,2)+scarf()+at(0,0,1,head({look:5})+goggles,8),-6);
  const tray=rect(0,199,300,82,url('top'))+line('M0 201H300M14 253H215M225 223H300','#fdd1a8',2)+
   oval(151,256,121,11,'#78394580')+rect(25,238,249,19,'#ac4f48',6,ink,1.9)+
   rect(25,238,249,8,'#fdad57',4,ink,1.9)+
   repeat(7,i=>at(49+i*33.6,233,1,rect(-11,-65,22,69,url('tube'),11,'#644264',2)+
    path('M-8-45Q0-48 8-45V-8A8 8 0 0 1-8-8Z',palette[i])+
    oval(0,-45,8,2,'#ffffff66')+dot(1,-38,2.5,'#fff6d576')+dot(-2,-14,1.6,'#fff6d5c7')+
    line('M-6-54V-26','#ffffffbd',2.4)+rect(-14,-66,28,7,light,3,'#644264',1.7)))+
   rect(27,204,244,10,'#ffbe65',3,ink,1.7)+dot(33,209,2,ink)+dot(264,209,2,ink);
  const dropper=at(183,140,1,path('M-5-36H5V-8L2 0H-2L-5-8Z',url('tube'),ink,1.7)+
   path('M-3-24H3V-8L0-2L-3-8Z','#48bed4')+
   rect(-8,-64,16,28,'#f37970',8,ink,1.8)+rect(-10,-41,20,9,'#315974',3,ink,1.8)+
   line('M-3-56V-49','#fff6ce',2.5),38)+
   path('M183 145C178 154 175 160 183 161C192 159 188 153 183 145Z','#36d0db',ink,1.2)+dot(181,156,1.6,'#fff');
  return room+scholar+dropper+paw(172,143,1.1,65)+tray+paw(24,197,1.13,-17)+
   twinkles([[27,93,.88],[117,41,1.21],[227,141,.82],[259,105,.66],[273,225,.92],[68,252,.63]],'#fffef0')
 }

 // Soap films reflect iridescent echoes of the garden.
 function bubbles(){
  const sky=layer(['#88dcd9','#fee5ac','#c5df80','#58a07e'],
   gradient('soap',['#fc8fd699','#ffe6b589','#baf6dc40','#8af0ff7d','#d49afcd9'],'angle')+
   gradient('dew',['#fedbff','#ed788c','#ffd180','#67d5f6','#ad77dc'],'across')+
   glow('light','#ffffe9'))+dot(163,55,99,url('light'))+
   clouds(250,119,1.16,'#fff7d3')+clouds(47,85,1.28)+clouds(136,96,.48,'#fff8dd');
  const lawn=path('M0 147Q156 95 300 145V280H0Z','#a5c966')+
   path('M0 151Q50 132 300 202V280H0Z','#6cba72')+
   path('M0 232Q79 181 300 151V280H0Z','#4fa16c')+
   repeat(21,i=>flower(16*i,146+(i*27)%67,.41+i%3*.12,i%2?'#fff5c9':'#ffe1cc'))+
   path('M0 240Q198 168 300 211V280H0Z','#94bc56')+
   oval(134,224,80,11,'#377a5b99');
  const fence=repeat(11,i=>at(30*i+1,149+7*Math.cos(i*.8),1,path('M-8 38V-29L0-40L8-29V38Z','#fff3cf','#d6b785',1)))+
   rect(-4,138,310,9,'#fff9e2',3,'#e0ad77',1)+rect(-4,168,310,8,'#fff9e2',3,'#e0ad77',1);
  const vines=leaves(61,-25,.99,167,'#469657','#72af56')+leaves(4,-22,1.27,160,'#286d55','#5dab64')+
   leaves(300,-20,1.39,197,'#28694e','#599f53')+flower(20,49,1.5,'#ffe4c3')+flower(285,39,1.12,'#ffbc98');
  const overalls=path('M-35 47Q-25 51 25 47L33 38L40 71Q1 87-40 72Z','#82bba0',ink,2)+
   line('M-30 39L-20 51M28 38L19 51',ink,6)+line('M-30 39L-20 51M28 38L19 51','#85c0a3',3)+
   dot(-19,53,3,gold,ink,1)+dot(19,53,3,gold,ink,1)+rect(-12,53,24,16,'#498e81',5,ink,1.2);
  const cat=at(113,143,.97,tail()+body()+overalls+scarf()+
   at(0,0,1,head({sleep:true,look:4})+flower(-43,-26,1.42,'#ffae79'),-8)+
   paw(-24,77,1.28,-28)+paw(19,81,1.32,8)+paw(-34,55,1.1,20),-7);
  const wand=at(183,133,1,line('M0 12V66',ink,7)+line('M0 12V66','#f27560',4)+
   dot(0,0,14,'#ffedd590',ink,5)+dot(0,0,14,'none','#f5765a',2.8)+
   line('M-9-4Q-8-8-3-9','#fff',2),19)+paw(165,181,1.08,29);
  const bubble=(x,y,s,a)=>at(x,y,s,dot(0,0,34,url('soap'),'#fff',2.3)+
   dot(0,0,32,'none',url('dew'),2)+path('M-27-12Q-18-33 7-29Q-16-24-21-10Z','#fffcfe')+
   path('M-23 14Q-4 38 21 14Q12 34-13 26Z','#fff7f781')+dot(-25,-3,2.7,'#fff')+
   oval(20,14,2,4.4,'#fff')+dot(17,19,1.4,'#fff'),a);
  const pot=at(215,239,.92,path('M-18-55H18V-38Q30-33 27-7Q26 2 0 2Q-25 2-27-7Q-30-33-18-38Z','#85e3e6',ink,2.1)+
   path('M-24-26Q0-29 24-26Q31 0 0 0Q-29 1-24-26Z','#27789e')+
   rect(-21,-56,42,9,'#ff9950',4,ink,2)+rect(-17,-31,34,26,light,5,ink,1.5)+flower(0,-18,1.23,'#fa9977'),7);
  const flowers=leaves(6,294,1.32,8,'#1a735b','#3d9351')+leaves(10,288,1,38,'#598d40','#799d42')+
   leaves(304,293,1.48,-19,'#236f54','#359752')+leaves(272,306,1.12,4,'#67943f','#91b34a')+
   meadow(285,['#267957','#508348','#799834'])+
   repeat(6,i=>flower([18,40,63,254,282,267][i],[245,221,248,253,214,228][i],1.28+(i%3)*.33,i%2?'#fffcee':'#ffad88'))+
   flower(117,263,1.24)+flower(173,251,1.02,'#ffbf9a');
  return sky+lawn+fence+vines+cat+wand+pot+flowers+
   bubble(195,103,.47,-6)+bubble(222,61,1.08,16)+bubble(160,76,.44,-21)+bubble(122,38,.68,13)+
   bubble(61,61,.3,-9)+bubble(42,158,.59,22)+bubble(266,125,.5,4)+bubble(181,27,.25,13)+
   twinkles([[84,75,.62],[144,23,.9],[251,86,1.11],[244,163,.76],[57,196,.55],[198,226,.53]],'#fffdea')
 }
 postcardScenes[2]=[cavern,colours,bubbles];
})();
