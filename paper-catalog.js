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
const paperUrl=(s,stage='')=>'papers.html?code='+(stage==='ig'?s.ig:s.al)+(['as','a2'].includes(stage)?'&paper='+stage:'');
const contestUrl=(s,event=s.events[0][0])=>'competitions.html?event='+event;
