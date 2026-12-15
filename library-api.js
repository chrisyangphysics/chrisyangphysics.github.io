'use strict';
window.utopiaLibrary=(()=>{
 const local=location.hostname==='127.0.0.1'&&location.port==='4326';
 const cloud=''; // Set only the deployed public Edge Function URL, never a secret.
 const endpoint=local?'/api/library':cloud;
 let session='';
 async function call(action,values={}){
  if(!endpoint)throw Error('未连接资料服务');
  const form=new FormData();
  form.set('action',action);
  for(const [k,v] of Object.entries(values))if(v!=null)form.set(k,v);
  const headers={'x-library':'1'};
  if(session)headers.Authorization='Bearer '+session;
  const res=await fetch(endpoint,{method:'POST',body:form,headers,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  if(!res.ok){
   if(res.status===401&&action!=='login')window.dispatchEvent(new Event('library-expired'));
   throw Error((await res.text()).slice(0,130)||'服务连接失败');
  }
  if(action==='download')return res.blob();
  const data=await res.json();
  if(action==='login')session=data.session;
  return data;
 }
 return {call,local,enabled:!!endpoint,clear(){session=''}};
})();
