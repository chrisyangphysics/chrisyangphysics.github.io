'use strict';
const api=window.utopiaLibrary, el=id=>document.getElementById(id);
const subjects=['数学 Mathematics','物理 Physics','化学 Chemistry','生物 Biology','经济学 Economics','心理学 Psychology'];
const login=el('login'), edit=el('edit'), fields=edit.elements, panel=el('panel'), upload=el('upload');
let rows=[],editing=null,queue=[],busy=false;
function msg(text){el('message').textContent=text}
el('env').textContent=api.local?'本机试用':api.enabled?'正式资料库':'尚未连接';
el('hint').textContent=api.local?'仅保存在这台电脑，操作不会影响正式网站。':api.enabled?'仅限网站管理员登录。':'云端资料库尚未连接，管理员登录和上传暂未开放。学生仍可正常下载公开资料。';
el('credentials').hidden=!api.enabled;
el('backToFiles').hidden=api.enabled;
login.querySelector('button').disabled=!api.enabled;
if(api.local)login.elements.email.value='admin@localhost.test';
subjects.forEach((s,i)=>fields.subject.add(new Option(s,i)));
function signed(on){
 el('desk').hidden=el('exit').hidden=!on;el('sign').hidden=on;
 if(!on){
  api.clear();rows=[];el('items').replaceChildren();panel.close();edit.reset();queue=[];editing=null;
 }
}
window.addEventListener('library-expired',()=>{signed(false);msg('会话已过期，请重新登录')});
if(api.hasSession){
 login.querySelector('button').disabled=true;
 api.call('manage').then(data=>{
  rows=data;render();signed(true);
 }).catch(err=>msg(err.message)).finally(()=>login.querySelector('button').disabled=false);
}
login.onsubmit=async e=>{
 e.preventDefault();msg('正在登录…');
 const btn=login.querySelector('button');btn.disabled=true;
 try{
  await api.call('login',Object.fromEntries(new FormData(login)));
  if(new URLSearchParams(location.search).get('next')==='stats'){
   location.replace('../stats.html');return;
  }
  signed(true);await refresh();
 }catch(err){msg(err.message)}
 finally{login.elements.pass.value='';btn.disabled=false}
};
el('exit').onclick=async()=>{
 const pending=api.call('logout');signed(false);msg('');
 try{await pending}catch{msg('已退出本机界面，服务端会话可能仍有效')}
};
async function refresh(){
 try{rows=await api.call('manage');render();msg('')}
 catch(err){msg(err.message)}
}
function node(tag,text,cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
}
function render(){
 const n=rows.filter(r=>r.published).length;
 el('stats').textContent=n+' 份已发布　·　'+(rows.length-n)+' 份草稿　·　'+rows.reduce((sum,r)=>sum+r.count,0)+' 次下载授权';
 const filter=el('filter').value.trim().toLowerCase(),scope=el('scope').value;
 const list=el('items');list.replaceChildren();
 for(const r of rows){
  const status=r.published?r.access:'draft';
  const details=[subjects[r.subject],r.stage.toUpperCase(),r.chapter,r.kind,r.ext.toUpperCase(),Math.ceil(r.size/1024)+' KB',r.count+' 次授权',r.download_limit?'口令已用 '+r.code_used+' / '+r.download_limit+' 次，剩余 '+Math.max(0,r.download_limit-r.code_used)+' 次':''].filter(Boolean).join(' · ');
  if((scope&&status!==scope)||!(r.title+' '+details).toLowerCase().includes(filter))continue;
  const entry=node('article','','entry'),info=node('div','');
  info.append(node('strong',r.title),node('p',details));
  const change=node('button','编辑'),remove=node('button','删除','danger');
  change.onclick=()=>openForm(r);
  remove.onclick=async()=>{
   if(!confirm('永久删除「'+r.title+'」及文件？此操作无法撤销。'))return;
   remove.disabled=true;
   try{await api.call('delete',{id:r.id,version:r.version});await refresh()}
   catch(err){msg(err.message);remove.disabled=false}
  };
  entry.append(info,node('span',({draft:'草稿',locked:'口令',open:'公开'})[status],'tag '+status),change,remove);
  list.append(entry);
 }
 if(!list.children.length)list.append(node('p',rows.length?'没有匹配的资料':'还没有上传资料。点击右上角「上传资料」开始。','empty'));
}
el('filter').oninput=el('scope').onchange=render;
el('refresh').onclick=refresh;
el('newFile').onclick=()=>openForm(null);
function permission(){
 const locked=fields.access.value==='locked';
 el('lock').hidden=fields.pass.disabled=!locked;
 el('quota').hidden=fields.download_limit.disabled=!locked;
 const keep=editing?.access==='locked';
 fields.pass.required=locked&&!keep;
 fields.pass.placeholder=keep?'留空沿用原口令，输入新口令即可更换':'至少 8 位，建议使用随机口令';
 if(!locked)fields.pass.value='';
}
fields.access.onchange=permission;
function openForm(r){
 editing=r;edit.reset();queue=[];upload.multiple=!r;
 el('heading').textContent=r?'编辑资料':'上传资料';
 el('progress').textContent='';
 el('fileLabel').textContent=r?'当前 '+r.ext.toUpperCase()+' · 选择新文件可替换':'＋ 拖动文件到这里，或点击选择';
 fields.title.disabled=false;fields.subject.value='1';
 if(r)for(const key of ['title','subject','stage','chapter','kind','access'])fields[key].value=r[key];
 fields.download_limit.value=r?.download_limit??'';
 el('usage').textContent=r?.download_limit?'当前已用 '+r.code_used+' / '+r.download_limit+' 次，剩余 '+Math.max(0,r.download_limit-r.code_used)+' 次。':'';
 el('publish').textContent=r?.published?'保存更改':'发布资料';
 el('draft').textContent=r?.published?'下架为草稿':'保存草稿';
 permission();panel.showModal();
}
el('cancel').onclick=()=>panel.close();
panel.onclose=()=>{edit.reset();queue=[];editing=null};
panel.oncancel=e=>{if(busy)e.preventDefault()};
const basename=f=>f.name.replace(/\.[^.]+$/,'').slice(0,100);
const igNames={
 'ig-motion-forces-energy':['Motion, forces & energy','运动、力与能量'],
 'ig-thermal-physics':['Thermal physics','热学'],
 'ig-waves':['Waves','波'],
 'ig-electricity-magnetism':['Electricity & magnetism','电与磁'],
 'ig-definitions':['85 key definitions','85 个必背定义'],
 'ig-ordered-questions':['Definitions · ordered questions','正序默写题目','Worksheet'],
 'ig-ordered-answers':['Definitions · ordered answers','正序默写答案','Answers'],
 'ig-shuffled-questions':['Definitions · shuffled questions','乱序默写题目','Worksheet'],
 'ig-shuffled-answers':['Definitions · shuffled answers','乱序默写答案','Answers']
};
async function fingerprint(blob){
 return new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())).join('.');
}
function choose(files){
 if(!files.length||busy)return;
 queue=Array.from(files);upload.value='';
 fields.title.disabled=queue.length>1;
 if(!editing)fields.title.value=queue.length>1?'按各文件名自动命名':basename(queue[0]);
 el('fileLabel').textContent=queue.length>1?'已选择 '+queue.length+' 份资料':queue[0].name;
 el('progress').textContent='';
}
upload.onchange=()=>choose(upload.files);
const drop=el('drop');
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{
 e.preventDefault();drop.classList.remove('over');
 if(editing&&e.dataTransfer.files.length!==1){el('progress').textContent='替换时请选择一份文件';return}
 choose(e.dataTransfer.files);
};
edit.onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 const progress=el('progress'),published=e.submitter?.value==='true';
 if(!editing&&!queue.length){progress.textContent='请先选择文件';return}
 const invalid=queue.find(f=>!f.size||f.size>10485760||!/\.(pdf|zip|docx|pptx|xlsx)$/i.test(f.name));
 if(invalid){progress.textContent=invalid.name+' 格式或大小不支持';return}
 const values=Object.fromEntries(new FormData(edit));
 if(editing)Object.assign(values,{id:editing.id,version:editing.version,rank:String(editing.subject)===values.subject&&editing.stage===values.stage?editing.rank:null});
 const count=queue.length||1;
 busy=true;const controls=Array.from(edit.elements).filter(c=>!c.disabled);
 controls.forEach(c=>c.disabled=true);
 let done=0;
 try{
  for(let i=0;i<count;i++){
   progress.textContent='正在保存 '+(i+1)+' / '+count;
   const file=queue[0];
   const meta=!editing&&values.subject==='1'&&values.stage==='ig'&&file.name.endsWith('.pdf')&&Object.hasOwn(igNames,basename(file))?igNames[basename(file)]:null;
   const data={...values,title:values.title||meta?.[0]||basename(file),file,published};
   if(meta&&!values.title){data.chapter=values.chapter||meta[1];data.kind=meta[2]||values.kind}
   const block=values.access==='blocked';
   if(block){data.access='locked';data.pass=crypto.randomUUID()+crypto.randomUUID()}
   const {id}=await api.call('save',data);
   queue.shift();done++;
   if(block&&published&&file){
    const saved=await api.call('download',{id,pass:data.pass});
    if(await fingerprint(saved)!==await fingerprint(file))throw Error('云端文件校验失败，请核对后替换');
   }
  }
  panel.close();await refresh();msg('已'+(published?'发布':'保存为草稿')+' '+done+' 份资料');
 }catch(err){
  if(done)await refresh();
  progress.textContent='已保存 '+done+' 份。'+(queue[0]?.name||'')+' '+err.message;
  if(queue.length)el('fileLabel').textContent='还剩 '+queue.length+' 份，重新选择可更换文件';
 }finally{controls.forEach(c=>c.disabled=false);busy=false}
};
