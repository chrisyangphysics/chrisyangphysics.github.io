'use strict';
const examBoards=(()=>{
 // Each entry lists international GCSE, international A Level, UK GCSE, UK AS, UK A Level.
 const courses={
  edexcel:{
   physics:['4PH1 4WPH1 4WPH2','WPH11 WPH12 WPH13 WPH14 WPH15 WPH16','1PH0','8PH0','9PH0'],
   chemistry:['4CH1 4WCH1 4WCH2','WCH11 WCH12 WCH13 WCH14 WCH15 WCH16','1CH0','8CH0','9CH0'],
   biology:['4BI1 4WBI1 4WBI2','WBI11 WBI12 WBI13 WBI14 WBI15 WBI16','1BI0','8BN0','9BN0 9BI0'],
   economics:['4EC1','WEC11 WEC12 WEC13 WEC14 WEC01 WEC02 WEC03 WEC04','','8EC0','9EC0 9EB0'],
   psychology:['','WPS01 WPS02 WPS03 WPS04','1PS0','8PS0','9PS0'],
   mathematics:['4MA1 4MB1 4WM1F 4WM1H 4WM2F 4WM2H','WMA11 WMA12 WMA13 WMA14 WME01 WME02 WME03 WST01 WST02 WST03 WDM11','1MA1','8MA0','9MA0']
  },
  aqa:{
   physics:['9203','9630 PH01 PH02 PH03 PH04 PH05','8463','7407','7408'],
   chemistry:['9202','9620 CH01 CH02 CH03 CH04 CH05','8462','7404','7405'],
   biology:['9201','9610 BL01 BL02 BL03 BL04 BL05','8461','7401','7402'],
   economics:['9214','9640 EC01 EC02 EC03 EC04','8136','7135','7136'],
   psychology:['9218','9685 PS01 PS02 PS03 PS04','8182','7181','7182'],
   mathematics:['9260','9660 MA01 MA02 MA03 MA04 MA05','8300','7356','7357']
  }
 };
 const levels=['ig','ial','gcse','as','al'];
 const labels={ig:'International GCSE',ial:'International A Level',gcse:'GCSE',as:'AS',al:'A Level'};
 const uk=level=>['gcse','as','al'].includes(level);
 const title=(board,level)=>board==='edexcel'?'Edexcel':uk(level)?'AQA':'OxfordAQA';
 const codes=(board,subject,level)=>courses[board]?.[subject]?.[levels.indexOf(level)]||'';
 function href(board,subject,level,stage=''){
  const p=new URLSearchParams({board,subject,level});
  if(level==='ial'&&['as','a2'].includes(stage))p.set('stage',stage);
  return 'exam-papers.html?'+p;
 }
 function unitStage(code){
  const n=Number(code.replace(/[AR]$/,'').at(-1));
  if(/^(WMA|WEC|WPS|PS|MA|EC|PH|CH|BL)/.test(code))return n<=2?'as':'a2';
  if(/^W(ME|ST|DM)/.test(code))return n===1?'both':'a2';
  return n<=3?'as':'a2';
 }
 function unitName(code){
  const unit=code.replace(/[AR]$/,'');
  const ox={MA01:'P1',MA02:'PSM1',MA03:'P2',MA04:'S2',MA05:'M2'};
  const prefix={WMA:'P',WST:'S',WME:'M',WDM:'D'}[unit.slice(0,3)];
  return ox[unit]||(prefix||'Unit ')+unit.at(-1);
 }
 return {courses,levels,labels,uk,title,codes,href,unitStage,unitName};
})();
