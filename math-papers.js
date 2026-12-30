'use strict';
// Cambridge Mathematics, current 9709 syllabus and corresponding IGCSE sessions.
// Each token represents an individually checked file in the public source index.
const mathsSessions=(()=>{
 const inventory={
  '0580_m20':'er gt ms12 ms22 ms32 ms42 qp12 qp22 qp32 qp42',
  '0580_m21':'er gt ms12 ms22 ms32 ms42 qp12 qp22 qp32 qp42',
  '0580_m22':'er gt ms12 ms22 ms32 ms42 qp12 qp22 qp32 qp42',
  '0580_m23':'er gt ms12 ms22 ms32 ms42 qp12 qp22 qp32 qp42',
  '0580_m24':'er gt ms12 ms22 ms32 ms42 qp12 qp22 qp32 qp42',
  '0580_m25':'er gt ms12 ms22 ms32 ms42 qp12 qp22 qp32 qp42',
  '0580_m26':'er gt ms12 ms22 ms32 ms42 qp12 qp22 qp32 qp42',
  // MS33 is printed as 31. Its ten problems match QP33, including the shop and the triangle transformations.
  '0580_s21':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_s22':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_s23':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_s24':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_s25':'gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_s26':'gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_w20':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_w21':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_w22':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_w23':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_w24':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '0580_w25':'gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43',
  '9709_m20':'er gt ms12 ms22 ms32 ms42 ms52 ms62 qp12 qp22 qp32 qp42 qp52 qp62',
  '9709_m21':'er gt ms12 ms22 ms32 ms42 ms52 ms62 qp12 qp22 qp32 qp42 qp52 qp62',
  '9709_m22':'er gt ms12 ms22 ms32 ms42 ms52 ms62 qp12 qp22 qp32 qp42 qp52 qp62',
  '9709_m23':'er gt ms12 ms22 ms32 ms42 ms52 ms62 qp12 qp22 qp32 qp42 qp52 qp62',
  '9709_m24':'er gt ms12 ms22 ms32 ms42 ms52 ms62 qp12 qp22 qp32 qp42 qp52 qp62',
  '9709_m25':'er gt ms12 ms22 ms32 ms42 ms52 ms62 qp12 qp22 qp32 qp42 qp52 qp62',
  '9709_m26':'er gt ms12 ms22 ms32 ms42 ms52 ms62 qp12 qp22 qp32 qp42 qp52 qp62',
  '9709_s21':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_s22':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_s23':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_s24':'gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_s25':'gt ms11 ms12 ms13 ms15 ms21 ms22 ms23 ms25 ms31 ms32 ms33 ms35 ms41 ms42 ms43 ms45 ms51 ms52 ms53 ms55 ms61 ms62 ms63 ms65 qp11 qp12 qp13 qp15 qp21 qp22 qp23 qp25 qp31 qp32 qp33 qp35 qp41 qp42 qp43 qp45 qp51 qp52 qp53 qp55 qp61 qp62 qp63 qp65',
  '9709_s26':'gt ms11 ms12 ms13 ms15 ms21 ms22 ms23 ms25 ms31 ms32 ms33 ms35 ms41 ms42 ms43 ms45 ms51 ms52 ms53 ms55 ms61 ms62 ms63 ms65 qp11 qp12 qp13 qp15 qp21 qp22 qp23 qp25 qp31 qp32 qp33 qp35 qp41 qp42 qp43 qp45 qp51 qp52 qp53 qp55 qp61 qp62 qp63 qp65',
  '9709_w20':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_w21':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_w22':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_w23':'er gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_w24':'gt ms11 ms12 ms13 ms21 ms22 ms23 ms31 ms32 ms33 ms41 ms42 ms43 ms51 ms52 ms53 ms61 ms62 ms63 qp11 qp12 qp13 qp21 qp22 qp23 qp31 qp32 qp33 qp41 qp42 qp43 qp51 qp52 qp53 qp61 qp62 qp63',
  '9709_w25':'gt ms11 ms12 ms13 ms15 ms21 ms22 ms23 ms25 ms31 ms32 ms33 ms35 ms41 ms42 ms43 ms45 ms51 ms52 ms53 ms55 ms61 ms62 ms63 ms65 qp11 qp12 qp13 qp15 qp21 qp22 qp23 qp25 qp31 qp32 qp33 qp35 qp41 qp42 qp43 qp45 qp51 qp52 qp53 qp55 qp61 qp62 qp63 qp65',
 };
 return Object.fromEntries(Object.entries(inventory).map(([key,list])=>{
  const code=key.slice(0,4),year='20'+key.slice(-2);
  const level=code==='0580'?'igcse':'international-a-level';
  const base='https://bestexamhelp.com/exam/cambridge-'+level+'/mathematics-'+code+'/'+year+'/';
  const files=Object.fromEntries(list.split(' ').map(k=>[k,key+'_'+k.slice(0,2)+(k.length>2?'_'+k.slice(2):'')+'.pdf']));
  const sources=key==='0580_s26'?{ms41:'https://dynamicpapers.com/wp-content/uploads/2015/09/0580%20Mathematics%20June%202026%20Mark%20Scheme%20%2041.pdf'}:undefined;
  return [key,{base,archive:base,files,sources}];
 }));
})();
