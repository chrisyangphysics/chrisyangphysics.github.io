'use strict';
// Shared by the homepage, the subject menus and the two archives.
// Stage splits follow the current Cambridge syllabuses. Historic components remain searchable.
const paperCatalog = [
 {i:1,key:'physics',en:'Physics',zh:'物理',ig:'0625',al:'9702',as:'123',a2:'45',events:[
  ['R1','BPhO R1','British Physics Olympiad · Round 1','英国物理奥林匹克第一轮'],
  ['R2','BPhO R2','British Physics Olympiad · Round 2','英国物理奥林匹克第二轮'],
  ['R0','BPhO R0','British Physics Olympiad · Round 0','英国物理奥林匹克第零轮'],
  ['IPC','IPC','Intermediate Physics Challenge','中级物理挑战赛'],
  ['SPC','SPC','Senior Physics Challenge','高级物理挑战赛'],
  ['Bowl','PhysicsBowl','PhysicsBowl · AAPT','物理碗']
 ]},
 {i:2,key:'chemistry',en:'Chemistry',zh:'化学',ig:'0620',al:'9701',as:'123',a2:'45',events:[
  ['UKChO','UKChO','UK Chemistry Olympiad · Round 1','英国化学奥林匹克第一轮'],
  ['C3L6','C3L6','Cambridge Chemistry Challenge','剑桥化学挑战赛'],
  ['C3CN','C3L6 China','Cambridge Chemistry Challenge · China','剑桥化学挑战赛中国赛'],
  ['CCC','CCC / CCO','Canadian Chemistry Contest & Olympiad','加拿大化学竞赛与奥林匹克']
 ]},
 {i:3,key:'biology',en:'Biology',zh:'生物',ig:'0610',al:'9700',as:'123',a2:'45',events:[
  ['BBO','BBO','British Biology Olympiad','英国生物奥林匹克'],
  ['iBO','iBO','Intermediate Biology Olympiad','英国中级生物奥林匹克'],
  ['USABO','USABO Open','USA Biology Olympiad · Open','美国生物奥林匹克初赛'],
  ['Semi','USABO Semi','USA Biology Olympiad · Semifinal','美国生物奥林匹克半决赛']
 ]},
 {i:4,key:'economics',en:'Economics',zh:'经济',ig:'0455',al:'9708',as:'12',a2:'34',events:[
  ['IEO','IEO','International Economics Olympiad','国际经济学奥林匹克'],
  ['EO','EO','Economics Olympiad · International Final','经济学奥林匹克国际决赛'],
  ['NEC','NEC · Samples','National Economics Challenge · Samples','全美经济学挑战赛样题']
 ]}
];
// For 9709, Mechanics and Statistics 1 can be taken in either year.
paperCatalog.push({i:0,key:'mathematics',en:'Mathematics',zh:'数学',ig:'0580',al:'9709',as:'1245',a2:'3456',events:[
 ['AMC8','AMC 8','American Mathematics Competition 8','美国数学竞赛 8'],
 ['AMC10','AMC 10','American Mathematics Competition 10','美国数学竞赛 10'],
 ['AMC12','AMC 12','American Mathematics Competition 12','美国数学竞赛 12'],
 ['AIME','AIME','American Invitational Mathematics Examination','美国数学邀请赛'],
 ['JMC','JMC','UKMT Junior Mathematical Challenge','英国初级数学挑战赛'],
 ['IMC','IMC','UKMT Intermediate Mathematical Challenge','英国中级数学挑战赛'],
 ['SMC','SMC','UKMT Senior Mathematical Challenge','英国高级数学挑战赛'],
 ['BMO1','BMO 1','British Mathematical Olympiad · Round 1','英国数学奥林匹克第一轮'],
 ['BMO2','BMO 2','British Mathematical Olympiad · Round 2','英国数学奥林匹克第二轮']
]});
paperCatalog.push({i:5,key:'psychology',en:'Psychology',zh:'心理学',ig:'0266',al:'9990',as:'12',a2:'34',igSpecimen:true,events:[
 ['IPsyO','IPsyO','International Psychology Olympiad','国际心理学奥林匹克']
]});
const contestCatalog=paperCatalog;
const paperUrl=(s,stage='')=>'papers.html?code='+(stage==='ig'?s.ig:s.al)+(['as','a2'].includes(stage)?'&paper='+stage:'');
const contestUrl=(s,event=s.events[0][0])=>'competitions.html?event='+event;
