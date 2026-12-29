'use strict';
const byId=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
try{
 const pref=k=>localStorage.getItem('caie.9702.22.'+k);
 document.documentElement.classList.toggle('dark',pref('theme')==='dark');
 document.documentElement.classList.toggle('en',pref('zh')==='0');
}catch{}
const english=document.documentElement.classList.contains('en');
const dual=(en,zh)=>en+(english?'':' · '+zh);
const subjectPicker=byId('subject');
for(const s of (byId('archive')?contestCatalog:paperCatalog))subjectPicker.add(new Option(dual(s.en,s.zh),s.key));

function showArchive(s,area){
 const contest=area==='competitions';
 const specimen=area==='ig'&&s.igSpecimen;
 const title=s.en+(contest?' competitions':specimen?' specimen papers':' past papers');
 const chinese=s.zh+(contest?'竞赛试卷':specimen?'官方样卷':'历年真题');
 document.title=dual(title,chinese)+' | Chris’s Utopia';
 byId('heading').innerHTML=title+' <span>'+chinese+'</span>';
 subjectPicker.value=s.key;
 byId('back').href='index.html#'+s.key+'-files';
 if(contest)return;
 const tabs=[
  ['ig',paperUrl(s,'ig'),'IGCSE <small>'+s.ig+'</small>'],
  ['as',paperUrl(s,'as'),'AS <small>'+s.al+'</small>'],
  ['a2',paperUrl(s,'a2'),'A2 <small>'+s.al+'</small>'],
  ['competitions',contestUrl(s),'Competitions <span>竞赛</span>']
 ];
 document.querySelector('.courses').innerHTML=tabs.map(([key,url,label])=>
  '<a data-stage="'+key+'" href="'+url+'"'+(key===area?' aria-current="page"':'')+'>'+label+'</a>'
 ).join('');
}
function saveFilters(values){
 if(location.protocol!=='file:')history.replaceState(null,'','?'+new URLSearchParams(values));
}
function archiveReady(){
 clearTimeout(loadTimer);
 byId('loading').remove();
 document.querySelector('main').hidden=false;
}
