'use strict';
window.utopiaLibrary=(()=>{
 const local=location.hostname==='127.0.0.1'&&location.port==='4326';
 const cloud=location.origin==='https://chrisyangphysics.github.io'
  ?'https://ausulotqumyylibqhekb.supabase.co/functions/v1/library':'';
 const endpoint=local?'/api/library':cloud;
 const key='utopia.library.session.'+endpoint;
 let session='',timer;
 function clear(){
  session='';clearTimeout(timer);
  try{sessionStorage.removeItem(key)}catch{}
 }
 function expire(){
  clear();window.dispatchEvent(new Event('library-expired'));
 }
 function remember(value,until){
  session=value;clearTimeout(timer);
  timer=setTimeout(expire,Math.max(0,until-Date.now()));
  try{sessionStorage.setItem(key,JSON.stringify({value,until}))}catch{}
 }
 if(endpoint)try{
  const previous=JSON.parse(sessionStorage.getItem(key));
  if(previous?.until>Date.now())remember(previous.value,previous.until);
  else clear();
 }catch{}
 window.addEventListener('pageshow',e=>{if(e.persisted&&endpoint)location.reload()});
 // The current library endpoint accepts only a fixed set of metadata fields.
 // Keep the optional display position separate from chapter text in every UI.
 const collator=new Intl.Collator('zh-Hans-CN-u-co-pinyin',{numeric:true,sensitivity:'base'});
 function compareFiles(a,b){
  const title=r=>(r.sortTitle??r.title??r.en).normalize('NFKC').trim();
  return (a.rank??Infinity)-(b.rank??Infinity)||collator.compare(title(a),title(b))||
   (a.id??a.path).localeCompare(b.id??b.path,'en');
 }
 function decode(item){
  const match=/⟦cu:(\d{1,6})⟧$/.exec(item.chapter);
  if(match){item.rank=Number(match[1]);item.chapter=item.chapter.slice(0,match.index)}
  return item;
 }
 function encode({chapter,rank}){
  const text=chapter.trim();
  if(/⟦cu:\d{1,6}⟧$/.test(text))throw Error('请移除章节末尾的保留排序标记');
  const value=text+(rank==null?'':'⟦cu:'+rank+'⟧');
  if(value.length>60)throw Error('章节名称过长，请缩短章节后重试。');
  return value;
 }
 async function call(action,values={}){
  if(action==='save'){
   const chapter=encode(values);
   values={...values,chapter};delete values.rank;
  }
  if(!endpoint)throw Error('未连接资料服务');
  const form=new FormData();
  form.set('action',action);
  for(const [k,v] of Object.entries(values))if(v!=null)form.set(k,v);
  const headers={'x-library':'1'};
  if(session&&!['login','list','download'].includes(action))headers.Authorization='Bearer '+session;
  const res=await fetch(endpoint,{method:'POST',body:form,headers,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  if(!res.ok){
   if(res.status===401&&action!=='login')expire();
   const error=Error((await res.text()).slice(0,130)||'服务连接失败');
   error.status=res.status;
   throw error;
  }
  if(action==='download'||action==='preview')return res.blob();
  const data=await res.json();
  if(action==='manage'||action==='list')return data.map(decode);
  if(action==='login')remember(data.session,Date.now()+3600000);
  return data;
 }
 return {call,compareFiles,encode,local,enabled:!!endpoint,clear,get hasSession(){return !!session}};
})();
