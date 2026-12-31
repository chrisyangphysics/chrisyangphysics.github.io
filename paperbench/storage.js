'use strict';
// Keep one Blob per course. Never expand a whole paper pack into an ArrayBuffer.
// The file and save time are replaced in a single transaction.
const deviceBanks=(()=>{
 const name='paperbench-device-v1',store='courses';
 function run(write,operation){
  return new Promise((resolve,reject)=>{
   let req,finished=false;
   const stop=()=>{finished=true;reject(Error('浏览器未允许此网站使用设备存储'))};
   try{req=indexedDB.open(name,1)}catch{stop();return}
   req.onupgradeneeded=()=>req.result.createObjectStore(store);
   req.onerror=req.onblocked=stop;
   req.onsuccess=()=>{
    const db=req.result;
    if(finished){db.close();return}
    db.onversionchange=()=>db.close();
    let tx;
    try{
     tx=db.transaction(store,write?'readwrite':'readonly');
     const result=operation(tx.objectStore(store));
     tx.oncomplete=()=>{db.close();resolve(result?.result)};
     tx.onabort=()=>{db.close();reject(Error(tx.error?.name==='QuotaExceededError'?'可用空间不足':'浏览器未能完成本机存储操作'))};
    }catch{
     if(tx)tx.abort();db.close();stop();
    }
   };
  });
 }
 async function load(){
  const slots=await run(false,s=>s.getAll());
  return slots.filter(o=>o&&['0625','9702'].includes(o.code)&&o.data instanceof Blob).sort((a,b)=>b.savedAt-a.savedAt);
 }
 async function save(code,file){
  let cap;
  try{cap=await navigator.storage?.estimate()}catch{}
  const size=file.size;
  if(cap&&Number.isFinite(cap.quota-cap.usage)&&cap.quota-cap.usage<size+8*1024*1024)
   throw Error('可用空间不足，需预留约 '+(Math.ceil(size/1048576)+8)+' MiB');
  const data=file.slice(0,size,'application/octet-stream');
  await run(true,s=>s.put({code,pack: /\.pbpack$/i.test(file.name),data,savedAt:Date.now()},code));
 }
 function remove(code){return run(true,s=>s.delete(code))}
 function fileOf(item){
  return new File([item.data],item.pack?'bank.pbpack':'bank.json',{type:'application/octet-stream'});
 }
 return {load,save,remove,fileOf};
})();
