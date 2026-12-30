// Printable, self-contained art. A complete card is a 6 × 3 inch PNG at 300 pixels per inch.
const mailArt=(()=>{
 const {at,repeat,dot,g,line,oval,path,rect,url,gradient,head,scarf,paw,starShape,spark,clouds,birds}=subjectArt.tools;
 // Each row is a subject. Slot zero uses its familiar cover.
 const editions=[
  [
   ['Mountain Lines','山间几何','I drew the peaks with just three lines.','三笔画出一座山，你会怎么画？'],
   ['Kite Symmetry','对称风筝','Fold the sky along the kite’s spine.','沿着风筝的中轴线，把天空对折。'],
   ['Fibonacci Garden','斐波那契花园','Count the spirals, then turn around.','数完顺时针的螺旋，再数数反方向的。'],
   ['Sine Serenade','正弦小夜曲','One crest to the next, a tune repeats.','浪峰到浪峰，正好哼完一个周期。']
  ],[
   ['Moon Walk','月球漫步','My paws feel lighter on the Moon.','到了月球，体重变轻，质量依旧。'],
   ['Prism Light','棱镜之光','A rainbow hid inside white light.','一束白光里，藏着整道彩虹。'],
   ['Wave Rider','追浪小船','The wave travels. My boat bobs.','波向前走，小船在原处起伏。'],
   ['Polar Night','极光之夜','Tonight the sky glows with oxygen.','今晚，氧原子点亮了绿色的极光。']
  ],[
   ['Salt City','食盐之城','Six neighbours for every ion inside.','晶体深处，每个离子都有六个异号近邻。'],
   ['Crystal Cave','晶体洞穴','One tiny pattern fills a cavern.','一个小小的排列，重复成一整座晶洞。'],
   ['Colour Lab','缤纷试剂','A drop of indicator tells a pH story.','一滴指示剂，让酸碱度有了颜色。'],
   ['Bubble Garden','泡泡花园','Each sphere holds a little breath.','一层薄薄的液膜，包住一口气。']
  ],[
   ['Under the Cap','蘑菇伞下','A mushroom is a fungus’s fruiting body.','蘑菇是真菌长出的子实体。'],
   ['Coral Garden','珊瑚花园','This garden is built by tiny animals.','建造这座花园的，是小小的珊瑚虫。'],
   ['The Pollinators','花间信使','A grain of pollen catches a ride.','一粒花粉，搭上了去另一朵花的便车。'],
   ['Firefly Pond','萤火池塘','A flash of light can mean hello.','一闪一闪，萤火虫在传递信号。']
  ],[
   ['Coin Shower','金币雨','One last coin. A book or a cake?','只剩一枚金币，买书还是买蛋糕？'],
   ['Market Day','晨光市集','What if everyone wants the last pear?','如果大家都想要最后一个梨呢？'],
   ['Port of Trade','贸易港湾','What will the next ship bring?','下一艘商船，会带来什么货物？'],
   ['Savings Tree','储蓄之树','A little saved today can grow.','今天存下的一点，来日也能生息。']
  ],[
   ['Two Views','两种视角','Which face is closer?','哪一面离你更近？'],
   ['In the Clouds','云中遐想','Do you see a rabbit too?','你也看见了一只兔子吗？'],
   ['Memory Lane','记忆小径','Which pair belongs together?','哪两张卡片是一对？'],
   ['The Same Moon','同一轮月','Both golden circles are equal.','两个金色圆盘一样大。']
  ]
 ];
 const tones=[
  ['#225c91','#c6e6fc','#86bde5'],['#363e82','#dfdfff','#aca7e1'],
  ['#85407c','#f5def1','#d7a8cb'],['#28674f','#d5efd6','#90caa1'],['#9a451a','#ffe4b1','#f4b97f'],
  ['#903052','#ffe2e6','#e9a2b2']
 ];
 const ink='#163f45',paper='#fff9e9',gold='#ffbd44';
 const letters=['MA','PH','CH','BI','EC','PS'];
 const serif='Georgia,Times New Roman,serif',sans='Arial,Microsoft YaHei,sans-serif';
 const label=(s,x,y,size,color=ink,font=sans,attrs='')=>'<text x="'+x+'" y="'+y+'" font-family="'+font+'" font-size="'+size+'" fill="'+color+'" '+attrs+'>'+s+'</text>';
 const fur=gradient('fur',['#fffef5','#fff7df','#ffe2bb'],'angle');
 function sheet(contents,defs=''){
  return ('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="900" viewBox="0 0 600 300" fill="none" stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+contents+'</svg>')
   .replaceAll('@','mail-').replaceAll('class="ill-joy"','display="none"')
 }
 const logo=(i,c)=>[
  line('M-12 9H12L-2-11ZM-8 3h5v6M-2-11V9',c,1.8)+dot(-2,-11,2,gold),
  repeat(3,k=>at(0,0,1,oval(0,0,5.5,13,'none',c,1.3),k*60))+dot(0,0,2.7,gold,c,1),
  path('M-4-10v8L-11 9Q-12 11-9 11H9Q12 11 11 9L4-2V-10Z','none',c,1.7)+path('M-5 2Q0-1 5 2L9 9H-9Z',gold)+line('M-6-10H6',c,1.9)+dot(8,-6,1.7,c),
  path('M-9 8Q-14-10 10-12Q13 11-9 8Z','none',c,1.8)+line('M-12 12 6-7M-4 3v-7M0-1h5',c,1.7),
  dot(0,0,12,gold,c,1.7)+dot(0,0,9.3,'none',c,1)+at(0,0,.58,path(starShape,paper,c,1.8)),
  line('M-13 0Q0-17 13 0Q0 17-13 0Z',c,1.8)+dot(0,0,5,gold,c,1.4)+dot(0,0,2,c)
 ][i];
 function stamp(i){
  const [tone,pale]=tones[i];
  const edge=repeat(10,j=>dot(2+j*5,0,1.32,paper)+dot(2+j*5,54,1.32,paper))+repeat(11,j=>dot(0,2+j*5,1.35,paper)+dot(49,2+j*5,1.35,paper));
  const print=rect(0,0,49,54,tone)+rect(3.5,3.5,42,47,pale)+edge+at(24,23,1.13,logo(i,tone))+label('UTOPIA',9,46,6.9,tone,sans,'font-weight="bold" letter-spacing="1.25"');
  const pawPrint=oval(0,2,4.7,3.5,tone)+[-1,0,1].map(n=>oval(n*4,-3+Math.abs(n)*1.5,1.45,1.95,tone)).join('');
  const postmark=dot(0,0,17,'none',tone,1)+dot(0,0,14,'none',tone,.65)+pawPrint+repeat(3,j=>at(-66,5*j-6,1,line('M0 0q6-4 12 0t12 0t12 0t12 0',tone,1)));
  return at(533,17,1,print,5)+at(520,58,1,postmark,-11,'opacity=".68"')
 }
 function art(i,v){
  if(!v)return subjectArt(i).replace(/^<svg[^>]+>/,'').replace(/<\/svg>$/,'');
  return postcardScenes[i][v-1]()
 }
 function print(i,v){
  const [title,zh,msg,translation]=editions[i][v], [tone,pale]=tones[i];
  const defs=fur+'<clipPath id="photo"><rect x="10" y="10" width="300" height="280" rx="2"/></clipPath>';
  const photo='<g clip-path="url(#photo)">'+at(10,10,1,art(i,v))+'</g>';
  const rule=line('M336 163H568M336 197H568M336 227H568','#e7dcbf',.72);
  const rail=repeat(14,k=>at(320,13+k*20,1,line('M0 0V8',k%2?'#e7815d':'#6e9f9f',1.4)));
  const writing=label(models[i][0].toUpperCase(),336,37,10,tone,sans,'letter-spacing="2.1" font-weight="bold"')+
   label(title,335,119,title.length>14?28:31,ink,serif,'letter-spacing="-1.05"')+
   label(zh,337,144,12.5,tone,sans,'letter-spacing="2"')+
   label(msg,336,190,13.2,ink,serif,'font-style="italic"')+label(translation,336,220,11.4,ink)+
   label('Chris’s Utopia',336,269,17,tone,serif,'font-style="italic"')+
   rect(494,252,76,21,pale,3)+label(letters[i]+' 0'+(v+1)+' / 04',502,266,9.8,tone,'Consolas,monospace','letter-spacing=".55"');
  return sheet(rect(0,0,600,300,paper)+photo+rail+rule+stamp(i)+writing,defs)
 }
 function envelope(i){
  const [tone,pale,mid]=tones[i],cream='#fffef1';
  const mail=path('M-107 0L-7-78Q0-84 7-78L107 0V103H-107Z',mid,tone,2)+path('M-106 0L0 84 106 0Z',tone);
  const kitty=at(0,-12,1.22,scarf()+at(0,0,1,head({look:2}),-7));
  const front=path('M-107 0V95Q-107 103-98 103H98Q107 103 107 95V0L0 69Z',cream,tone,2)+
   path('M-105 100L-6 39Q0 36 6 39L105 100Q105 103 99 103H-99Q-105 103-105 100',paper,tone,1.6)+
   dot(0,54,19,'#f16b44','#9e4131',1.6)+dot(0,54,14.6,'#cc5037','#ffb176',1.3)+at(0,54,.92,path(starShape,'#ffdb75'),-8)+
   paw(-50,29,1.22,14)+paw(51,29,1.23,-12)+
   repeat(16,j=>at(-93+j*12,91,1,path('M0 7 4 0H10L6 7Z',j%2?tone:'#e56a49')));
  const envelope=at(300,142,1.06,oval(0,112,124,7,tone+'2a')+mail+kitty+front,-3);
  const side=clouds(29,90,1.2,cream)+clouds(512,194,1.64,cream)+clouds(148,216,.72,cream)+birds(454,95,1,tone)+
   '<g stroke-dasharray="5 6">'+line('M-17 221C91 218 134 109 86 127S149 230 174 97 M431 217C524 210 494 132 459 167S548 192 618 86',tone+'99',1.6)+'</g>'+
   at(171,92,1.21,path('M-23-7 26-11 -6 15 -7 5Z',paper,tone,1.7)+line('M-7 5 26-11',tone,1.4),-27)+
   at(531,61,1.94,logo(i,tone),13)+dot(531,61,36,'none',tone,1)+dot(531,61,31,'none',tone,.8)+
   spark(95,201,1.63,gold)+spark(211,58,1.13,cream)+spark(377,61,1.25,gold)+spark(415,115,1.03,tone)+spark(543,235,1.19,gold)+spark(116,79,.87,tone);
  return sheet(rect(0,0,600,300,url('wash'))+dot(300,145,123,cream+'91')+side+envelope,fur+gradient('wash',[mid,pale,'#fff5d9']))
 }
 return {editions,print,envelope}
})();
