'use strict';
// Local dates at the host venue. Never infer a registration deadline from an exam date.
// This catalogue is shared with the mini program. Keep primary and secondary sources distinct.
const competitionGuide=(()=>{
 const checked='2026-12-30';
 const cn='https://aseeder.asia/',uk='https://www.bpho.org.uk/',bc='https://ukbiologycompetitions.org/';
 const sources={
  cnPhysics:cn+'bpho/',cnBowl:cn+'physicsbowl/',cnChallenge:cn+'ipcspc/',cnMCQ:cn+'en/ipcspc-en/',
  cnBBO:cn+'bbo/',cniBO:cn+'ibo/',cnChem:cn+'ukcho/',cnCCC:cn+'ccc/',cnC3:cn+'c3l6/',
  cnAMC:'https://amcclub.org.cn/ssbm/',cnAMC8:cn+'amc8/',cnAIME:'https://contest.hanlin.com/competitions/aime/',
  cnJMC:cn+'jmc/',cnIMC:cn+'imc/',cnSMC:cn+'smc/',cnBMO:cn+'bmo/',
  amc:'https://maa.org/student-programs/amc/',aime:'https://maa.org/maa-invitational-competitions/',
  ukmt:'https://ukmt.org.uk/competition-calendar',
  cnEO:'https://ieo.seedasdan.com/programs/',cnNEC:'https://nec.org.cn/hwsq',
  bpho:uk+'Competitions/',ipc:uk+'bpho/IPC.html',spc:uk+'bpho/as-challenge.html',
  bbo:bc+'british-biology-olympiad/',ibo:bc+'intermediate-biology-olympiad/',
  ukChem:'https://edu.rsc.org/enrichment/uk-chemistry-olympiad',
  caCCC:'https://www.cheminst.ca/discover/canadian-chemistry-contest/',
  usabo:'https://usabo-trc.org/usabo-2027-calendar',
  nec:'https://nec.councilforeconed.org/',ieo:'https://2027.ieo-official.org/',
  ipsyo:'https://www.ipsyo.org/current-ipsyo.html',
  ukC3:'https://www.c3l6.com/',usBowl:'https://www.aapt.org/Programs/PhysicsBowl/'
 };
 const regions={
  cn:['China','中国区','Asia/Shanghai'],gb:['UK','英国','Europe/London'],
  us:['US','美国','America/New_York'],ca:['Canada','加拿大','America/Toronto'],
  jp:['Japan','日本','Asia/Tokyo'],intl:['International','国际学校','Europe/London']
 };
 const schedule=[];
 function add(id,region,source,start,options={}){
  schedule.push({id,region,source:sources[source],start,end:options.end||start,...options})
 }
 // China. Separate MCQ from the written challenge and experimental final.
 add('BBO','cn','cnBBO','2027-01-16',{close:'2027-01-07',time:'10:00–11:30'});
 add('UKChO','cn','cnChem','2027-01-22',{close:'2027-01-11',time:'17:00–19:00'});
 for(const id of ['IPC','SPC']){
  add(id,'cn','cnMCQ','2027-02-03',{close:'2027-01-25',time:'17:00–18:00',label:['MCQ','选择题'],group:'online'});
  add(id,'cn','cnChallenge','2027-03-05',{close:'2027-02-22',time:'17:00–18:00',label:['Written','笔试'],group:'written'});
  add(id,'cn','cnChallenge','2027-06-26',{close:'2027-06-15',time:'17:00–18:00',label:['Practical final','实验终选'],qualify:true});
 }
 add('R2','cn','cnPhysics','2027-02-21',{close:'2027-02-09',time:'14:00–17:00',qualify:true});
 add('Bowl','cn','cnBowl','2027-03-16',{close:'2027-03-05',time:'17:00–17:45',group:'cn1'});
 add('CCC','cn','cnCCC','2027-04-21',{close:'2027-04-12',time:'17:00–18:00'});
 add('NEC','cn','cnNEC','2027-02-18',{end:'2027-02-21',close:'2027-01-08',cutTime:'23:59',label:['China round · Tentative','中国站 · 暂定'],rule:['Advancing teams','晋阶报名'],secondary:true});
 add('R0','cn','cnPhysics','2026-09-30',{close:'2026-09-20',time:'17:00–18:00'});
 add('R1','cn','cnPhysics','2026-11-10',{time:'17:00–19:00',rule:['Until full','分批报满即止'],qualify:true});
 add('iBO','cn','cniBO','2026-11-07',{close:'2026-11-02',time:'10:00–11:10'});
 add('C3CN','cn','cnC3','2026-12-05',{close:'2026-11-30',time:'14:00–15:30'});
 // IOA's Economics Olympiad uses the IEO name locally. It is distinct from the Tokyo IEO.
 add('EO','cn','cnEO','2026-11-26',{time:'17:00–18:20',label:['High school qualifier','高中初选']});
 add('AMC8','cn','cnAMC8','2027-01-22',{time:'17:00–17:40',close:'2027-01-12'});
 add('AMC8','us','amc','2027-01-21',{end:'2027-01-27',close:'2027-01-05',rule:['Regular school registration','学校常规报名']});
 for(const id of ['AMC10','AMC12']){
  for(const [letter,usDate,cnDate,close] of [['A','2026-11-05','2026-11-06','2026-10-26'],['B','2026-11-13','2026-11-14','2026-11-03']]){
   const view={label:['Paper '+letter,letter+' 卷'],group:letter.toLowerCase()};
   add(id,'cn','cnAMC',cnDate,{...view,close,time:'17:00–18:15',secondary:true});
   add(id,'us','amc',usDate,{...view,close:'2026-10-15',rule:['Regular school registration','学校常规报名']});
  }
 }
 // The two providers have different deadlines and exam end times on the same day.
 add('AIME','cn','cnAIME','2027-02-07',{channel:'amc',label:['AMC-China','AMC-China'],time:'13:00–16:00',close:'2027-01-10',cutTime:'24:00',qualify:true,secondary:true});
 add('AIME','cn','cnAIME','2027-02-07',{channel:'aseeder',label:['ASEEDER','阿思丹'],time:'13:00–16:10',close:'2027-01-26',qualify:true,secondary:true});
 add('AIME','us','aime','2027-02-05',{end:'2027-02-06',qualify:true});
 add('JMC','cn','cnJMC','2026-04-30',{time:'17:00–18:00',close:'2026-04-21'});
 add('IMC','cn','cnIMC','2027-01-28',{time:'17:00–18:00',close:'2027-01-18'});
 add('SMC','cn','cnSMC','2026-10-08',{time:'17:00–18:30',close:'2026-09-28'});
 add('BMO1','cn','cnBMO','2026-11-19',{time:'17:00–20:30',close:'2026-11-09'});
 add('BMO2','cn','cnBMO','2027-01-21',{time:'17:00–20:30',close:'2027-01-11',qualify:true});
 add('JMC','gb','ukmt','2027-05-05');
 add('IMC','gb','ukmt','2027-01-27');
 add('SMC','gb','ukmt','2026-10-07');
 add('BMO1','gb','ukmt','2026-11-18');
 add('BMO2','gb','ukmt','2027-01-30',{qualify:true});
 const partial=[
  {id:'JMC',region:'cn',month:'2027-05',label:['China','中国区'],source:sources.cnJMC},
  {id:'EO',region:'cn',month:'2027-01',label:['Asia round','亚洲轮'],source:sources.cnEO},
  {id:'EO',region:'intl',month:'2027-08',label:['International final','全球总决战'],source:sources.cnEO}
 ];
 add('R0','gb','bpho','2026-10-01');
 add('R1','gb','bpho','2026-11-12',{qualify:true});
 add('R2','gb','bpho','2027-01-21',{qualify:true});
 add('SPC','gb','spc','2027-01-18',{end:'2027-01-22',label:['Online','线上选择题'],group:'online'});
 add('IPC','gb','ipc','2027-01-25',{end:'2027-01-29',label:['Online','线上选择题'],group:'online'});
 add('IPC','gb','ipc','2027-02-26',{label:['Written','笔试'],group:'written'});
 add('SPC','gb','spc','2027-03-05',{label:['Written','笔试'],group:'written'});
 add('IPC','intl','ipc','2027-03-01',{label:['Written','笔试'],group:'written'});
 add('SPC','intl','spc','2027-03-08',{label:['Written','笔试'],group:'written'});
 add('BBO','gb','bbo','2027-01-15',{open:'2026-10-01',end:'2027-01-25'});
 add('iBO','gb','ibo','2027-06-04',{open:'2027-04-17',end:'2027-06-18'});
 add('UKChO','gb','ukChem','2027-01-21',{open:'2026-09-16',close:'2027-01-11'});
 add('C3L6','gb','ukC3','2027-06-01',{open:'2026-09-02',close:'2027-05-31',end:'2027-06-22'});
 // Both language versions specify EDT / HAE even in December. Preserve that exact offset.
 add('CCC','ca','caCCC','2027-01-19',{close:'2026-12-29',cutTime:'12:00 EDT',cutOffset:'-04:00',label:['Parts A & B','A、B 卷']});
 add('USABO','us','usabo','2027-02-03',{open:'2026-08-07',close:'2026-11-22',cutTime:'23:59 ET',time:'16:00 ET',rule:['Student registration','学生报名']});
 add('Semi','us','usabo','2027-03-02',{time:'16:00 ET',qualify:true});
 add('Bowl','us','usBowl','2026-03-18',{end:'2026-04-03',close:'2026-02-25',cutTime:'23:59 ET',group:'top'});
 add('NEC','us','nec','2027-01-02',{end:'2027-03-15',open:'2026-11-02',close:'2027-03-15',label:['Qualifier','资格赛'],rule:['Team registration','组队']});
 add('NEC','us','nec','2027-03-15',{end:'2027-05-01',label:['State rounds','州赛']});
 add('NEC','us','nec','2027-06-09',{end:'2027-06-11',label:['National finals','全美决赛'],qualify:true});
 add('IEO','jp','ieo','2027-08-06',{end:'2027-08-14',label:['Tokyo','东京'],qualify:true});
 // Asia & Oceania dates (UTC+8). June 30 is the qualification deadline.
 add('IPsyO','cn','ipsyo','2027-07-10',{open:'2027-01-01',close:'2027-06-30',qualification:true,
  label:['Module A · Analytical Reasoning','模块 A · 分析推理'],rule:['Qualification bundle · 470+','资格课程满 470 分']});
 add('IPsyO','cn','ipsyo','2027-07-31',{label:['Module B · Advanced Thinking','模块 B · 高阶思维'],
  rule:['Top 6 per country or region in A','模块 A 各国家或地区前 6 名'],qualify:true});
 return {checked,schedule,partial,regions};
})();
if(typeof module!=='undefined')module.exports=competitionGuide;
