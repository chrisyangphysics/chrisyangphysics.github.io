const encoder=new TextEncoder();
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
export const token=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
export const maxSize=10*1024*1024;
export async function digest(pass,salt=token()){
 const key=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:encoder.encode(salt),iterations:600000,hash:'SHA-256'},key,256);
 return salt+'.'+hex(bits);
}
export async function matches(pass,value){
 if(!value||typeof pass!=='string'||pass.length>128)return false;
 const check=await digest(pass,value.split('.')[0]);
 let diff=value.length^check.length;
 for(let i=0;i<check.length;i++)diff|=check.charCodeAt(i)^value.charCodeAt(i);
 return diff===0;
}
const fail=(status,msg)=>{throw new Response(msg,{status})};
function str(v,n,optional=false){
 if(typeof v!=='string'||v.trim().length>n||(!optional&&!v.trim())||/[\x00-\x1f]/.test(v))fail(400,'请检查资料名称、章节和分类');
 return v.trim();
}
const exhausted=r=>r.access==='locked'&&r.download_limit!=null&&r.code_used>=r.download_limit;
const noUses=()=>fail(410,'这份资料的口令下载次数已用完，请联系老师。');
function expose(r,admin){
 const {id,title,subject,stage,chapter,kind,access,size,ext}=r;
 return {id,title,subject,stage,chapter,kind,access,size,ext,...(admin?{published:r.published,count:r.count,version:r.version,download_limit:r.download_limit??null,code_used:r.code_used??0}:{})};
}
function validateFile(file){
 const ext=file.name.split('.').pop().toLowerCase();
 if(!['pdf','zip','docx','pptx','xlsx'].includes(ext)||!file.size||file.size>maxSize)fail(400,'仅支持 10 MB 以内的 PDF、ZIP 或 Office 文档');
 return ext;
}
export function library(db,origin){
 async function handle(req){
  if(req.method==='OPTIONS')return new Response(null,{status:204});
  if(req.method!=='POST'||req.headers.get('x-library')!=='1')fail(405,'不支持的请求');
  if(Number(req.headers.get('content-length'))>maxSize+65536)fail(413,'文件过大');
  const form=await req.formData(), action=form.get('action'), id=form.get('id');
  const code=form.get('pass')||'';
  if(typeof code!=='string'||code.length>128)fail(400,'口令过长');
  const bearer=req.headers.get('authorization')?.replace(/^Bearer /,'');
  if(action==='capabilities')return Response.json({downloadLimits:true,pdfPreview:true,psychology:true});
  if(action==='list')return Response.json((await db.list(false)).map(r=>expose(r,false)));
  if(action==='login'){
   if(!await db.allow('login',12))fail(429,'登录尝试过多，请稍后再试');
   const session=await db.login(str(form.get('email'),254),code);
   if(!session)fail(401,'管理员账号或密码错误');
   return Response.json({session});
  }
  if(action!=='download'&&action!=='preview'&&(!bearer||!await db.authorized(bearer)))fail(401,'请重新登录管理员账号');
  if(action==='logout'){await db.logout(bearer);return Response.json({ok:true})}
  if(action==='manage')return Response.json((await db.list(true)).map(r=>expose(r,true)));
  if(id&&!uuid.test(id))fail(400,'资料编号无效');
  const old=id?await db.get(id):null;
  if(id&&!old)fail(404,'资料不存在或已下架');
  if(action==='preview'){
   // Anonymous preview is limited to already-public, published PDFs.
   if(!old||old.ext!=='pdf')fail(404,'无法预览该资料');
   const admin=!!bearer&&await db.authorized(bearer);
   if(bearer&&!admin)fail(401,'请重新登录管理员账号');
   if(!admin&&(!old.published||old.access!=='open'))fail(403,'仅支持预览公开 PDF');
   const data=await db.read(old.object);
   if(!data)fail(503,'文件暂时无法读取');
   if((await db.get(id))?.version!==old.version)fail(409,'资料已更新，请刷新后重试');
   return new Response(data,{headers:{'Content-Type':'application/pdf','Content-Disposition':'inline; filename="preview.pdf"'}});
  }
  if(action==='download'){
   if(!old?.published)fail(404,'资料不存在或已下架');
   if(old.access==='locked'){
    if(!await db.allow('file-'+id,30))fail(429,'尝试次数过多，请稍后再试');
    if(!await matches(code,old.secret))fail(403,'口令不正确，请重新输入');
    if(exhausted(old))noUses();
   }
   const data=await db.read(old.object);
   if(!data)fail(503,'暂时无法读取资料，请稍后重试');
   if(!await db.bump(id,old.version)){
    const latest=await db.get(id);
    if(latest?.version===old.version&&exhausted(latest))noUses();
    fail(409,'资料已更新，请刷新后重试');
   }
   return new Response(data,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="resource.'+old.ext+'"'}});
  }
  if(old&&old.version!==form.get('version'))fail(409,'资料已更新，请刷新后重试');
  if(action==='delete'&&old){
   if(!await db.remove(id,old.version))fail(409,'资料已更新');
   await db.erase(old.object);
   return Response.json({ok:true});
  }
  if(action!=='save')fail(400,'请求无效');
  const file=form.get('file');
  if(!old&&!file)fail(400,'请选择资料文件');
  const row={
   id:old?.id||crypto.randomUUID(),version:crypto.randomUUID(),
   title:str(form.get('title'),100),chapter:str(form.get('chapter'),60,true),
   subject:str(form.get('subject'),1),stage:str(form.get('stage'),2),
   kind:str(form.get('kind'),15),access:str(form.get('access'),8),
   published:form.get('published')==='true',secret:null,
   size:file?.size||old?.size,ext:file?validateFile(file):old.ext,
   object:file?crypto.randomUUID():old.object
  };
  if(!/^[0-5]$/.test(row.subject)||!['ig','as','a2','sl','hl'].includes(row.stage)||
    !['Notes','Slides','Worksheet','Answers','Other'].includes(row.kind)||!['locked','open'].includes(row.access))fail(400,'分类或权限无效');
  if(row.access==='locked'){
   if(code&&code.trim().length<8)fail(400,'口令至少 8 位');
   const raw=form.get('download_limit');
   if(raw!==null&&raw!==''&&(typeof raw!=='string'||!(/^[1-9][0-9]{0,9}$/).test(raw)||Number(raw)>2147483647))
    fail(400,'下载次数请填正整数，留空表示不限次');
   row.download_limit=raw===null?(old?.download_limit??null):raw?Number(raw):null;
   const replace=code&&!await matches(code,old?.secret);
   row.secret=replace?await digest(code):old?.secret;
   if(!row.secret)fail(400,'请设置下载口令');
   // Never overwrite a concurrent download with an earlier usage snapshot.
   if(replace||row.download_limit==null||old?.download_limit==null)row.code_used=0;
  }else{
   row.download_limit=null;
   row.code_used=0;
  }
  if(file){
   const head=Array.from(new Uint8Array(await file.slice(0,5).arrayBuffer()));
   if(!(row.ext==='pdf'?String.fromCharCode(...head)==='%PDF-':head[0]===80&&head[1]===75))fail(400,'文件内容与扩展名不符');
   await db.write(row.object,file);
  }
  if(!await db.save(row,old?.version)){
   if(file)await db.erase(row.object);
   fail(409,'保存冲突，请刷新重试');
  }
  if(file&&old)await db.erase(old.object);
  return Response.json({id:row.id});
 }
 return async req=>{
  const from=req.headers.get('origin');
  if(from&&from!==origin)return new Response('Forbidden',{status:403});
  let res;
  try{res=await handle(req)}catch(e){
   res=e instanceof Response?e:new Response('服务暂时不可用，请刷新后检查资料状态',{status:500});
  }
  for(const [k,v] of Object.entries({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, x-library, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'}))res.headers.set(k,v);
  return res;
 }
}
