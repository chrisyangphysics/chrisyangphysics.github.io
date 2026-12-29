// Three visual puzzles for the psychology postcard set.
(()=>{
 const {ink,light,red,repeat,at,path,line,dot,oval,rect,url,gradient,spark,starShape,powder,clouds,birds,forest,head,scarf,paw,body,tail}=subjectArt.tools;
 const sky=colors=>'<defs>'+gradient('sky',colors)+'</defs>'+rect(0,0,300,280,url('sky'));
 const cat=(x,y,s,tilt=0)=>at(x,y,s,tail()+body()+scarf()+at(0,0,1,head({look:2}),tilt)+paw(-29,69,1,16)+paw(29,69,1,-16));
 function inTheClouds(){
  const rabbit=at(181,95,1,oval(-27,6,46,27,light)+dot(-74,-1,14,light)+dot(20,-12,29,light)+
   at(5,-44,1,oval(0,0,11,34,light),-25)+at(25,-45,1,oval(0,0,10,34,light),9)+
   oval(8,21,33,9,light)+oval(-55,26,27,9,light)+clouds(-6,19,.57,light));
  return sky(['#4c83b7','#ffb4a4','#fff0b6'])+dot(52,68,30,'#fff4be')+clouds(33,98,1.2,'#ffe3c5b3')+
   rabbit+birds(58,126,1,ink)+clouds(285,150,.98,'#ffecd6')+path('M0 157L108 202 253 168 300 190V280H0','#a7768d')+
   forest(262,28,1.14,'#654e72',27)+path('M0 245Q132 207 300 236V280H0','#473a61')+
   cat(125,191,.93,-13)+spark(57,197,.7)+spark(250,222,.8)+spark(206,173,.51)
 }
 function memoryLane(){
  const cards=[path(starShape,'#ffbf49',ink,1.6),dot(0,0,11,'#5fc2bd',ink,1.7),
   line('M-10-10H10V10H-10Z',red,3),path(starShape,'#ffbf49',ink,1.6)];
  return sky(['#ce7891','#ffd7bc','#ffefce'])+powder(66,38,'#ffffdabd',0,162)+
   clouds(41,67,.86,'#ffecc461')+clouds(285,116,.79,'#ffecc486')+cat(142,89,1.24,7)+
   rect(0,162,300,125,'#794661')+rect(0,161,300,5,'#f8bc8d')+paw(110,167,1.21,10)+paw(179,167,1.21,-8)+
   cards.map((symbol,i)=>at(50+67*i,220,1,rect(-25,-28,50,65,'#472e50',5)+rect(-25,-32,50,65,light,5,ink,2)+
    rect(-21,-28,42,57,'none',3,'#cb8d84',1)+symbol,[-6,6,-5,4][i])).join('')+
   spark(48,104,1.12)+spark(241,83,1)+spark(226,40,.64)
 }
 function sameMoon(){
  const moons=(x,r,d,n)=>at(x,85,1,repeat(n,i=>at(0,0,1,dot(d,0,r,'#cbcbf5'),360*i/n))+dot(0,0,15,'#ffc04a'));
  return sky(['#2c2451','#815395','#ff8988'])+powder(95,42,'#fff2d3ad',0,225)+moons(76,19,44,6)+moons(224,6,27,8)+
   forest(236,22,.92,'#453057',34)+path('M0 230Q126 182 300 227V280H0','#382846')+
   cat(149,197,.95,5)+clouds(20,264,1.13,'#afa1db')+clouds(283,259,1.18,'#d2aada')+
   spark(144,55,.65)+spark(205,148,.88)+spark(79,167,.79)
 }
 postcardScenes[5]=[inTheClouds,memoryLane,sameMoon]
})();
