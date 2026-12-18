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
 async function call(action,values={}){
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
  if(action==='login')remember(data.session,Date.now()+3600000);
  return data;
 }
 return {call,local,enabled:!!endpoint,clear,get hasSession(){return !!session}};
})();
