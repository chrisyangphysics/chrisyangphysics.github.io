// Three miniature plates for the mathematics collection.
(()=>{
 const {ink,light,red,gold,repeat,g,at,path,line,dot,oval,rect,url,gradient,spark,starShape,powder,
  clouds,birds,pine,leaves,flower,meadow,head,scarf,paw,body,tail}=subjectArt.tools;
 const sky=(stops,extra='')=>'<defs>'+gradient('horizon',stops)+extra+'</defs>'+rect(0,0,300,280,url('horizon'));

 // Reflect a single decorated wing across the spar to keep the kite exactly symmetric.
 function kite(){
  const backdrop=sky(['#2b9bc9','#82dce8','#fff5ce','#f9d39c'])+
   dot(236,52,38,'#ffffe632')+dot(236,52,27,'#fffbc4')+
   clouds(191,68,.64)+clouds(287,90,1.2)+clouds(-5,96,.8)+birds(149,32,.91,'#1c6384')+
   line('M0 29Q16 25 34 25M246 111Q268 105 300 105M152 100Q170 92 191 93Q212 94 207 85Q203 79 198 85','#ecffffa1',1.6);
  const alps=path('M0 161L40 123 70 141 128 99 187 153 204 142 231 154 278 107 300 129V240H0','#73adbe')+
   path('M86 129L128 99 157 126 137 120 138 125 117 116 107 129 107 121Z M255 130L278 107 300 129 281 121 280 126 274 121Z','#fffce2')+
   path('M0 132L48 164 80 151 92 154 128 133 144 143 154 138 190 165 215 169 300 132V220H0','#3b8c9d')+
   path('M0 145Q53 160 104 182L139 168 155 174 300 141V196H0','#22667a')+
   rect(0,187,300,55,'#71d9dd')+line('M0 191H123M52 195H78M96 206H142M73 216H116M16 202H44M0 221H64','#fcffdf',1.4)+
   path('M54 211L64 190V211ZM66 210V195L72 210Z',light)+path('M52 212H77L73 216H55Z','#cc6744');
  const hill=path('M0 242Q108 196 190 204T300 174V280H0','#9bbd5a')+
   pine(282,208,1,'#245c62')+pine(263,212,.72,'#3e8675')+pine(7,236,1.23,'#267067')+pine(25,231,.72,'#347e69')+
   path('M0 234Q69 213 141 216T300 196V280H0','#e6d96b')+
   path('M0 250Q65 223 157 237T300 214V280H0','#74ad57')+oval(183,245,65,7,'#36614466')+
   meadow(278,['#347d63','#619735','#baca43','#54893a']);
  const wing=path('M0-42L52 0 0 63Z','#ffe69a',ink,1.75)+path('M1-40L49 0H1Z','#f96847')+
   path('M2-32L23-15 2-6Z','#ffbb23')+path('M1 2L48 2 20 35Z','#da383e')+
   path('M1 8L17 37 1 56Z','#007c94')+line('M5 0H50M29-10L39-2M39 5L21 27',light,2)+
   at(12,17,.45,path(starShape,light))+line('M2-25L14-15 2-10','#fff5c5',1.35);
  const ribbon=(x,y,deg,color)=>at(x,y,1,path('M0 0L-7-7 -10 4 0 1 7 7 10-4Z',color,ink,1.2)+dot(0,0,2,light,ink,1),deg);
  const kiteBody=line('M109 119C98 161 57 106 42 142Q35 161 10 155','#625761',1.4)+
   ribbon(96,136,64,red)+ribbon(66,131,116,gold)+ribbon(41,144,30,red)+ribbon(18,156,72,gold)+
   at(83,62,1,wing+g('scale(-1 1)',wing)+line('M0-45V65','#803529',2)+
    '<g stroke-dasharray="3 4">'+line('M0-55V77',light,1.7)+'</g>'+dot(0,0,6.4,'#ffcd54',ink,1.4)+dot(0,0,2,light),-24);
  const cord='M83 62Q133 106 141 192';
  const spool=at(-43,44,1,rect(-18,-4,36,8,'#bb5f37',4,ink,1.8)+rect(-11,-11,22,22,'#ffea9f',3,ink,1.6)+
   repeat(6,i=>line('M'+(-8+i*3)+' -9l2 18','#e49538',1.4))+rect(-13,-14,4,28,red,1,ink,1.3)+rect(9,-14,4,28,red,1,ink,1.3),17);
  const runner=at(191,157,1.01,tail()+body()+
   path('M32 31C68 38 73-3 107 3L99 12 108 17C82 14 70 59 30 44Z',red,ink,2)+line('M90 5L93 18M84 8L87 20','#ffcb66',3)+
   path('M-31 41L30 37L38 69Q20 88-36 75Z','#267e98',ink,2)+line('M-28 45L-16 57 12 56 24 43',light,3)+
   paw(-27,77,1.13,37)+paw(28,73,1.1,-20)+scarf()+at(0,0,1,head({look:-4}),7)+spool+
   paw(-41,47,1,34)+paw(-6,55,.99,69),8);
  return backdrop+alps+hill+kiteBody+line(cord,'#256675',2.6)+line(cord,'#fffbe4',1.35)+runner+
   leaves(4,289,.76,25,'#155977','#2b8477')+leaves(292,302,.93,-16,'#185c55','#24845c')+
   flower(36,256,1.35)+flower(52,266,.86)+flower(98,246,.75)+flower(263,251,1.2)+flower(251,268,.85)+
   spark(148,64,.76)+spark(39,108,.66)+spark(251,122,.96)+spark(97,192,.83)
 }

 // Place each new seed a golden angle from the previous seed. Radius grows with sqrt(n).
 function fibonacci(){
  const peach=sky(['#e992a4','#ffca8c','#fff2c7','#cbe07b'],
   gradient('ray',['#fff585','#ffc637','#eb5821'])+gradient('disk',['#673443','#a4492a'],'glow')+
   gradient('jug',['#9df3d9','#37b6b0','#167789'],'across'))+
   dot(196,26,91,'#ffdfae44')+clouds(159,102,.96,'#fff3d7ad')+clouds(283,100,.8,'#fff6d9db')+
   path('M0 107Q81 148 159 137Q257 105 300 123V263H0','#d3c16a')+
   path('M0 186Q159 124 300 166V280H0','#a0b554')+
   path('M0 190Q87 217 180 191T300 182V280H0','#688d4c')+meadow(223,['#9cac41','#7aa343','#b9c352'])+
   path('M0 215Q150 237 300 210V280H0','#cbd65d')+oval(192,243,75,9,'#5e7a4a77');
  const stalk=line('M81 89Q62 154 96 254','#396342',10)+line('M84 87Q66 155 98 247','#869946',4)+
   path('M84 219Q9 231 14 170Q66 161 84 219M80 181Q78 131 142 133Q119 182 80 181','#509663','#256742',1.7)+
   line('M20 177Q56 189 83 220L86 228M52 195L49 180M61 202L38 205M77 187Q94 154 132 139','#a4c758',2.5);
  const coronet=repeat(21,i=>at(0,0,.97+.05*Math.sin(2*i),
   path('M0-27Q-29-53 0-74Q21-59 0-27','#f59c24','#aa511a',1.25),i*360/21+9))+
   repeat(21,i=>at(0,0,1+.07*Math.cos(3*i),path('M0-28C-6-33-20-49 0-72Q18-57 0-28',url('ray'),'#da6916',1.2)+
   line('M-3-41Q-7-53-2-62','#fff586',1.35),i*360/21));
  const seeds=repeat(233,i=>{
   const angle=Math.PI*(3-Math.sqrt(5))*i,r=2.22*Math.sqrt(i);
   return dot(+((Math.sin(angle)*r).toFixed(2)),+((Math.cos(angle)*r).toFixed(2)),i<22?1.15:1.42,
    i%21===0?'#fff69e':i%13===0?'#ffcd49':i<87?'#e68440':'#ffac37')
  });
  const bloom=at(80,91,1,coronet+dot(0,0,37,url('disk'),'#9b4427',2)+seeds,-9);
  const hat=at(2,-39,1,oval(0,5,64,11,'#d08440',ink,2)+
   path('M-44 4Q-44-34-7-35Q37-39 41 3Z','#ffd768',ink,2)+
   path('M-43-7Q-4-3 39-10L40 2L-45 4Z','#478b71',ink,1.7)+
   path('M-64 4Q10-7 64 4Q62 15-64 8Z','#fff3af',ink,1.8)+
   line('M-33-18L-28-15M-23-18L-18-15M-6-28L0-25M3-18L9-15M12-24L17-21','#d8913f',2)+flower(34,-9,1.47),8);
  const apron=path('M-30 34L-16 36L-12 53H13L14 35H27L35 80Q0 94-38 78Z','#3a997d',ink,2)+
   line('M-32 77Q-5 86 30 79','#fdf8b7',2)+dot(-18,56,2.7,gold)+dot(18,56,2.7,gold);
  const can=at(-49,65,.98,dot(20,-2,18,'none',ink,8)+dot(20,-2,18,'none','#42b3ae',4)+
   path('M-19 11L-60-24 -64-17 -20 27Z','#4fbeb2',ink,2)+
   path('M-58-23L-62-15 -75-16 -67-33Z',gold,ink,2)+line('M-75-16L-67-33','#f9bf45',3)+
   rect(-25,-15,50,43,url('jug'),5,ink,2)+oval(0,-15,25,5,'#22536b',ink,1.5)+
   line('M-22 20H22M-22-6H22','#efffa1',1.8)+flower(0,7,1.35),-24);
  const cat=at(198,149,1.06,tail()+body()+paw(-24,81,1.1,23)+paw(27,78,1.06,-19)+
   apron+scarf()+at(0,0,1,head({look:-4,glasses:true})+hat,4)+paw(-43,47,1,-18)+can+paw(-13,53,1.1,-50),-4);
  const bee=at(208,47,.96,oval(-6,-10,6,10,'#fffcdb',ink,1.5)+oval(5,-10,6,11,'#e1fcfc',ink,1.5)+
   oval(0,1,14,10,gold,ink,1.8)+path('M0-8V10Q5 10 5 9V-8Z M10-5V7L16 1Z',ink)+dot(-8,1,1.9,ink),-19);
  const flight='<g stroke-dasharray="3 5">'+line('M311 51C284 74 233 47 260 28C283 12 290 66 226 47','#944e49',1.3)+'</g>';
  const water=line('M71 231Q58 220 48 233M71 237Q61 233 60 242M71 227Q53 213 39 222','#96fffc',2)+
   oval(59,246,2,2.8,'#c8fff5')+dot(46,238,2,'#c8fff5')+dot(35,226,2,'#c8fff5');
  const garden=path('M0 242Q71 242 119 257Q193 276 300 231V280H0','#518641')+
   meadow(282,['#07544f','#628f35','#d1c455'])+leaves(-7,294,1.01,13,'#125d4e','#348046')+
   leaves(294,307,1.09,-13,'#146651','#318049')+leaves(42,301,.73,38,'#246e42','#8bad48')+
   flower(30,241,1.42)+flower(54,267,1.21)+flower(84,258,.78)+flower(230,263,1.11)+flower(258,248,1.36);
  return peach+stalk+bloom+flight+bee+cat+water+garden+spark(29,154,1)+spark(157,63,.7)+spark(275,127,1)+
   spark(119,185,.7)+spark(177,30,.68)
 }

 // The starlight graph and the successive waves share the same sinusoidal construction.
 function serenade(){
  const sine=(y,amplitude,period,offset)=>repeat(101,i=>(i?'L':'M')+i*3+' '+
   (y+amplitude*Math.sin((3*i-offset)*Math.PI*2/period)).toFixed(2));
  const sea=(y,a,p,o,color,foam)=>path(sine(y,a,p,o)+'V280H0Z',color,foam,1.35);
  const night=sky(['#18194d','#3e468e','#ac73ab','#f7bc97','#469aaf'],
   gradient('halo',['#fff5aa98','#ffc57100'],'glow')+gradient('nap',['#4a76b3','#1a3268'],'angle')+
   gradient('ocean',['#39b4c0','#0b6083'])+gradient('surf',['#2b78a4','#113455']))+
   powder(128,26,'#fff6ccbe',0,154)+clouds(15,132,.8,'#fbadc861')+clouds(258,131,.57,'#dbaffd68')+
   dot(54,51,55,url('halo'))+path('M64 22A31 31 0 1 0 83 65Q44 65 64 22Z','#fff3ac')+
   spark(68,44,1.17)+spark(79,32,.6)+spark(131,48,.72)+spark(268,26,.78)+spark(32,108,.82)+
   line('M186 34L219 17 M182 26L191 21','#ffbda4',1.2)+spark(187,34,.6);
  const curve=sine(68,26,168,8);
  const music='<g stroke-dasharray="3 5">'+line('M0 68H300M92 33V103M218 32V102','#ffebb882',.9)+'</g>'+
   line(curve,'#ffdf6955',4.5)+line(curve,'#ffe6ae',1.1)+
   repeat(7,i=>{
    const x=8+42*i,y=68+26*Math.sin(i*Math.PI/2);
    return dot(x,y,i%2?22:12,url('halo'))+(i%2?
     at(x,y,.68,path(starShape,'#ffce5c','#fff9d8',1.5),15-10*i):dot(x,y,2.5,light))
   });
  const cap=at(0,-34,1,path('M-51 9Q-45-35 13-31Q56-29 67 20Q58 8 19 8Z',url('nap'),ink,2.1)+
   path('M-51 4Q-16-10 42-4Q49 1 46 9Q-12 3-49 15Q-56 12-51 4Z','#ccdff6',ink,2.2)+
   at(-11,-16,.58,path(starShape,gold),-20)+at(29,-14,.36,path(starShape,gold),8)+
   dot(65,20,11,light,ink,2)+dot(6,-12,2.2,light)+dot(50,3,1.65,light),10);
  const cat=at(145,157,1.03,body()+scarf()+at(0,0,1,head({sleep:true})+cap,13),-4);
  const boat=path('M36 164L150 193L264 165L210 240H87Z','#bb6584',ink,2)+
   path('M107 219L150 183L201 223Z','#f2bb92',ink,1.8)+
   path('M36 164L210 238L88 240Z','#fff9dc',ink,2.1)+
   path('M39 167L123 212L84 233Z','#d5e6fa')+
   path('M264 165L205 240H80Z','#fff5d2',ink,2.15)+
   path('M211 229L160 213L256 171Z','#ffdaa0')+
   line('M47 172L119 212L87 229M213 224L164 212L256 171','#ffffff',1.4)+
   at(188,208,.92,path(starShape,'#e95148'),-13)+paw(103,186,1.03,30)+paw(144,197,.97,20);
  const seaSky=path('M0 173L22 155L49 174L67 166L121 181L220 175L270 151L300 163V220H0','#695585')+
   path('M0 169Q26 174 65 198L199 200Q275 174 300 171V240H0','#38376d')+
   sea(193,7,154,20,'#5e8cbd','#f7cdd8')+sea(211,11,160,83,url('ocean'),'#abf4ff');
  const surf=sea(229,8,120,8,url('surf'),'#a2e9df')+sea(253,10,168,67,'#133f63','#6ab3cf')+
   line('M26 243Q39 247 52 242M73 248Q88 237 107 237M178 254Q195 247 212 249M245 264Q266 273 286 265','#c4f8eb',1.25)+
   repeat(5,i=>at(28+60*i,[206,257,240,260,224][i],i%2?.58:.77,
    dot(0,0,23,url('halo'))+path(starShape,'#ffdf89','#fff9c6',1.5),i*20))+
   powder(33,68,'#ffefc8c9',230,50)+spark(54,260,.55)+spark(227,237,.82)+spark(119,252,.56);
  return night+music+seaSky+cat+boat+surf+spark(60,145,.82)+spark(244,135,1.14)+spark(254,116,.61)
 }
 postcardScenes[0]=[kite,fibonacci,serenade];
})();
