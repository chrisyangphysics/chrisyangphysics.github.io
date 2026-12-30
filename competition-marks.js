'use strict';
// Rows: calendar year, values in legend order. Null means no verified award, never zero.
// Every record links to its report, paper or clearly labelled secondary compilation.
const competitionMarks=(()=>{
 const groups=[];
 const data=(id,key,title,columns,rows,ref,options={})=>{
  groups.push({id,key,title,columns,rows:rows.map(([year,...values])=>({
   year,values,ref:typeof ref==='function'?ref(year):ref
  })),...options});
 };
 const primary=(name,url)=>({name,url});
 const secondary=(name,url)=>({name,url,secondary:true});
 const medals=['gold','silver','bronze'];
 const bp=secondary('BPhO.net.cn','https://www.bpho.net.cn/lnfsx/');
 data('R1','global',['Global awards','全球奖项'],['top','gold','silver','b1','b2'],[
  [2017,81,70,57,47,null],[2018,61,52,43,37,null],[2019,60,50,40,33,null],[2020,54,43,34,27,null],
  [2021,49,39,30,23,11],[2022,39,30,21,16,7],[2023,45,34,23,16,10],[2024,58,41,28,20,13],[2025,55,40,30,20,10]
 ],bp);
 const hanlin=secondary('Hanlin','https://contest.hanlin.com/competitions/bpho/');
 data('R0','cn',['China · Round 1 qualifying score','中国区 · 晋级 R1'],['qualify'],[[2025,17],[2026,11]],
  y=>y===2025?primary('ASEEDER','https://aseeder.asia/bpho/'):hanlin);
 data('R0','awards',['China · Awards','中国区 · 奖项'],['distinction','merit'],[[2026,12,9]],hanlin);
 data('R2','global',['Global awards','全球奖项'],medals,[[2021,45,30,0]],hanlin);
 data('IPC','written',['Written · Global','笔试 · 全球奖项'],['gold','silver','b1','b2'],[
  [2022,24,18,14,10],[2023,26,20,15,5],[2024,21,16,11,5],[2025,26,19,13,5],[2026,24,18,13,5]
 ],bp);
 data('SPC','written',['Written · Global','笔试 · 全球奖项'],['gold','silver','b1','b2','bronze'],[
  [2022,26,21,17,12,null],[2023,18,12,9,5,null],[2024,25,19,14,6,null],[2025,22,14,null,null,6],[2026,22,14,null,null,5]
 ],bp);
 data('IPC','online',['Online · Global','选择题 · 全球奖项'],medals,[
  [2023,22,15,10],[2024,20,14,9],[2025,22,15,8],[2026,22,14,8]
 ],bp);
 data('SPC','online',['Online · Global','选择题 · 全球奖项'],medals,[
  [2023,30,24,16],[2024,27,21,12],[2025,23,16,8],[2026,28,22,9]
 ],bp);
 const bowlRef=y=>y===2026?secondary('X-NewEdu','https://www.x-newedu.com/n/202605/61663.html'):
  y===2025?secondary('PhysicsBowl.net.cn','https://physicsbowl.net.cn/news/1984/'):
  secondary('X-NewEdu','https://www.xngj.com/news/show-506.html');
 data('Bowl','cn1',['China · Division 1','中国区 · D1'],['top','gold','silver','bronze'],[
  [2022,null,25,21,19],[2023,null,23,19,17],[2024,null,28,24,22],[2025,29,23,19,17],[2026,34,30,26,23]
 ],bowlRef);
 data('Bowl','cn2',['China · Division 2','中国区 · D2'],['top','gold','silver','bronze'],[
  [2022,null,33,28,24],[2023,null,25,21,19],[2024,null,27,24,22],[2025,32,28,24,21],[2026,39,36,31,27]
 ],bowlRef);
 const aapt={
  2015:'PhysicsBowl-2015-Global-Top-scores',2016:'PhysicsBowl_2016_Results_Top_100',
  2017:'PhysicsBowl_2017_Results_Top_100',2018:'PhysicsBowl-Overall-Top-Results-2018_Updated',
  2019:'PhysicsBowl-Overall-Top-Results-2019-2',2021:'2021-PhysicsBowl-Global-Top-Scores-6',
  2022:'PhysicsBowl-2022-Overall-Top_v3-2',2023:'2023-Global-Top-Scores-2',
  2024:'2024-Global-Top-Scores_final_v3-3',2025:'2025-Global-Top-Scores_updated-2',2026:'2026-Global-Top-Scores_v3-2'
 };
 data('Bowl','top',['Global · Score at rank 100','全球榜单 · 第 100 名成绩'],['d1','d2'],[
  [2015,25,22],[2016,30,27],[2017,28,23],[2018,33,32],[2019,29,29],
  [2021,30,32],[2022,31,36],[2023,30,32],[2024,34,32],[2025,34,35],[2026,39,40]
 ],y=>primary('AAPT','https://'+(y===2018?'':'www.')+'aapt.org/Programs/PhysicsBowl/upload/'+aapt[y]+'.pdf'));
 const rsc={
  "2020": "uk-chemistry-olympiad-2020-round-1-results-released/4011253.article",
  "2021": "round-one-results-of-chemistry-olympiad-2021-released/4013313.article",
  "2022": "chemistry-olympiad-2022-round-one-results/4015272.article",
  "2023": "round-one-results-of-2023-chemistry-olympiad/4017073.article",
  "2024": "2024-chemistry-olympiad-round-one-results/4019075.article",
  "2025": "2025-uk-chemistry-olympiad-round-one-results/4021092.article",
  "2026": "2026-uk-chemistry-olympiad-round-one-results/4023143.article"
};
 data('UKChO','round1',['Round 1','第一轮'],medals,[
  [2018,40,25,16],[2020,37,22,12],[2021,36,25,17],[2022,26,16,9],[2023,38,24,14],[2024,30,18,10],[2025,29,16,9],[2026,38,23,13]
 ],y=>y===2018?secondary('UKChO.org.cn','https://ukcho.org.cn/news/787.html'):primary('RSC','https://edu.rsc.org/rsc-education-news/'+rsc[y]));
 const rg=['rg','gold','silver','copper'];
 // Archive references are resolved from the same file catalogue as the papers tab.
 data('C3L6','uk',['UK · June','英国 · 6 月'],rg,[
  [2011,53,40,30,20],[2012,43,31,24,15],[2013,44,28,20,10],[2014,42,27,21,14],[2015,46,33,26,17],
  [2016,48,33,26,16],[2017,50,33,25,15],[2018,49,30,22,14],[2019,49,29,21,14],[2020,54,43,35,25],
  [2021,45,27,19,11],[2022,54,35,25,17],[2023,59,38,28,18],[2024,50,27,19,13],[2025,52,29,21,15],[2026,51,30,21,14]
 ],y=>y===2026?primary('C3L6','https://www.c3l6.com/downloads'):{name:'C3L6',file:'ER'});
 data('C3CN','cn',['China · December','中国区 · 12 月'],rg,[[2024,54,30,20,14],[2025,50,29,18,12]],
  y=>y===2024?secondary('XDF','https://liuxue.xdf.cn/blog/blog_7871203.shtml'):{name:'C3L6',file:'ER'});
 data('CCC','cn',['China · National awards','中国区 · 全国奖项'],medals,[
  [2022,19,16,14],[2023,20,16,14],[2024,21,16,14],[2025,18,15,13],[2026,20,17,15]
 ],y=>y<2024?secondary('CCOlympiad','https://ccc.ccolympiad.org.cn/ssjs'):secondary('XDF','https://liuxue.xdf.cn/blog/blog_8103036.shtml'));
 const ukbc={name:'UKBC',file:'QP',page:2};
 data('BBO','global',['Global awards','全球奖项'],medals,[
  [2019,53,47,41],[2020,65,59,55],[2021,64,58,55],[2022,63.63,56.53,50.87],[2023,65.81,60.76,56.62],
  [2024,58.96,53.80,50.03],[2025,57.31,51.94,48.09],[2026,71.99,67.45,64.04]
 ],y=>y<2025?ukbc:secondary('BBO Biology','https://bbobiology.org.cn/news/1461/'),{percent:true});
 data('iBO','global',['Global awards','全球奖项'],medals,[
  [2020,68,59,51],[2021,76.28,70.66,64.91],[2022,74.39,67.88,62.23],[2023,73.55,68.26,63.64],[2024,68.96,64.57,60.09]
 ],ukbc,{percent:true});
 const usabo=secondary('Biolympiads Academy','https://biolympiads.com/usabo/');
 data('USABO','us',['US · Semifinal qualification','美国 · 半决赛晋级线'],['qualify'],[
  [2005,26],[2006,26],[2007,30],[2008,29],[2009,27],[2010,21],[2011,29],[2012,24],[2013,25],[2014,28.5],[2015,22.5],
  [2016,23.88],[2017,24.21],[2018,21],[2019,25],[2020,19],[2021,24],[2022,24],[2023,24],[2024,23],[2025,28],[2026,25]
 ],usabo);
 data('Semi','us',['US · National finals qualification','美国 · 全国决赛晋级线'],['qualify'],[
  [2012,134],[2013,139.34],[2014,162],[2015,142.34],[2016,142],[2017,138.91],[2018,93.75],[2019,136.54],
  [2020,73.35],[2021,121],[2022,110.5],[2023,95.4],[2024,73.5],[2025,95.5],[2026,92.5]
 ],usabo);
 data('NEC','cn',['China round · Team qualification by season','中国站 · 各赛季团队晋级线'],['as','dr','pre'],[
  [2023,740,840,null],[2024,740,840,540],[2025,820,820,480],[2026,880,810,450],[2027,960,950,500]
 ],y=>y<=2024?secondary('NEC.org.cn','https://nec.org.cn/news/2060.html'):
  y===2025?secondary('Hanlin','https://www.hanlin.com/archives/1166839'):secondary('NEC.org.cn','https://nec.org.cn/cjwt'));
 const eoReports={2024:'09/05',2025:'08/26',2026:'08/17'};
 const eo=y=>primary('EO','https://economicsolympiad.org/'+y+'/'+eoReports[y]+'/'+y+'-international-final-round/');
 data('EO','top',['International final · Score at rank 10','国际总决赛 · 第 10 名总成绩'],['tenth'],[
  [2024,186],[2025,198.2],[2026,201.8]
 ],eo);
 data('EO','medal',['International final · Lowest medal scores','国际总决赛 · 奖牌最低分'],medals,[
  [2024,186,113,87],[2026,201.8,148,135.8]
 ],eo);
 // Minimum published individual medalist scores, not team scores or advance predictions.
 data('IEO','individual',['Individual medals · Lowest published score','个人奖牌 · 榜单最低分'],medals,[
  [2019,151.178,131.428,110.166],[2020,153.304,131.824,110.919],[2021,154.173,128.467,101.104],
  [2022,150.301,130.326,106.266],[2023,159.68,132.578,97.693],[2024,160.295,135.830,105.798],
  [2025,151.137,130.583,104.164],[2026,157.054,127.475,99.594]
 ],y=>primary('IEO',y===2026?'https://tools.ieo-official.org/results':
  'https://files.ieo-official.org/'+y+(y<=2023?'/IEO_Results_'+y+'.xlsx':'/IEO_Final_Report_'+y+'.pdf')));
 // The published lists contain medalists' scores, not announced qualifying thresholds.
 data('IPsyO','individual',['Individual medals · Lowest published score','个人奖牌 · 榜单最低分'],medals,[
  [2025,274.67,262.67,239],[2026,346,323,248]
 ],y=>primary('IPsyO','https://www.ipsyo.org/past-ipsyo/'+y+'_IPsyO_Results_Summary_Web.html'),{separateScales:true});
 const math=typeof module==='undefined'?addMathMarks:require('./math-marks.js');
 math(data,primary,secondary);
 const legends={
  top1:['Top 1%','前 1%'],top5:['Top 5%','前 5%'],top10:['Top 10%','前 10%'],top25:['Top 25%','前 25%'],
  aime:['AIME','AIME 晋级'],ai:['A + I','A + I'],aii:['A + II','A + II'],bi:['B + I','B + I'],bii:['B + II','B + II'],
  jmo1:['JMO I','JMO I'],jmo2:['JMO II','JMO II'],mo1:['MO I','MO I'],mo2:['MO II','MO II'],
  jK:['Kangaroo','袋鼠赛'],jmo:['JMO','JMO'],sK:['Kangaroo','袋鼠赛'],bmo1:['BMO 1','BMO 1'],
  grey:['Grey','灰袋鼠'],pink:['Pink','粉袋鼠'],cayley:['Cayley','Cayley'],hamilton:['Hamilton','Hamilton'],maclaurin:['Maclaurin','Maclaurin'],
  y13:['Y13','Y13'],y12:['Y12','Y12'],y11:['Y11','Y11'],y10:['≤ Y10','≤ Y10'],
  tenth:['10th','第 10 名'],
  as:['AS','AS'],dr:['DR','DR'],pre:['Pre','Pre'],distinction:['Distinction','Distinction'],merit:['Merit','Merit'],
  gold:['Gold','金奖'],silver:['Silver','银奖'],bronze:['Bronze','铜奖'],b1:['Bronze I','铜Ⅰ'],b2:['Bronze II','铜Ⅱ'],
  top:['Top Gold','超级金奖'],d1:['D1','D1'],d2:['D2','D2'],rg:['Rg','特等奖'],copper:['Copper','铜奖'],qualify:['Qualifying','晋级线']
 };
 function resolve(archives){
  return groups.map(group=>({...group,rows:group.rows.map(row=>{
   const {file,page,url}=row.ref;
   const docs=archives[group.id].years[row.year];
   return {...row,hasPaper:!!docs,href:url||docs[file]+(page?'#page='+page:'')};
  })}));
 }
 return {legends,resolve};
})();
if(typeof module!=='undefined')module.exports=competitionMarks;
