import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,extname,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import {library,maxSize,token,digest,matches} from '../supabase/functions/library/core.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const dir=resolve(process.env.UTOPIA_DIR||join(homedir(),'.utopia-library'));
if((dir+'/').toLowerCase().startsWith(root.toLowerCase()))throw Error('Private data must be outside the website');
mkdirSync(dir,{recursive:true,mode:0o700});
const port=Number(process.env.PORT||4326),host='127.0.0.1:'+port,origin='http://'+host;
const sql=new DatabaseSync(join(dir,'private.sqlite'));
sql.exec('CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, data BLOB); CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY, version TEXT, meta TEXT,count INTEGER DEFAULT 0); CREATE TABLE IF NOT EXISTS owner (hash TEXT)');
if(!sql.prepare('pragma table_info(items)').all().some(col=>col.name==='code_used'))
 sql.exec('alter table items add column code_used integer not null default 0');
const owner=sql.prepare('select hash from owner').get();
if(!owner){
 const pass=token().slice(0,24);
 writeFileSync(join(dir,'本机管理员.txt'),origin+'/admin/\r\nadmin@localhost.test\r\n'+pass+'\r\n仅用于本机，妥善保存，不要上传或分享。\r\n',{mode:0o600,flag:'wx'});
 sql.prepare('insert into owner values (?)').run(await digest(pass));
}
const hash=sql.prepare('select hash from owner').get().hash;
const parse=r=>r&&({...JSON.parse(r.meta),count:r.count,code_used:r.code_used});
const limits=new Map(),sessions=new Map();
const api=library({
 allow(key,n){
  let entry=limits.get(key);
  if(!entry||entry.until<Date.now()){entry={count:0,until:Date.now()+60000};limits.set(key,entry)}
  return ++entry.count<=n;
 },
 async login(email,pass){
  if(email!=='admin@localhost.test'||!await matches(pass,hash))return null;
  const s=token();sessions.set(s,Date.now()+3600000);return s;
 },
 authorized:s=>sessions.get(s)>Date.now(),
 logout:s=>sessions.delete(s),
 list:admin=>sql.prepare('select * from items order by rowid desc').all().map(parse).filter(r=>admin||r.published),
 get:id=>parse(sql.prepare('select * from items where id=?').get(id)),
 save:({code_used,...r},v)=>v?sql.prepare('update items set version=?,meta=?,code_used=coalesce(?,code_used) where id=? and version=?').run(r.version,JSON.stringify(r),code_used??null,r.id,v).changes:sql.prepare('insert into items(id,version,meta) values(?,?,?)').run(r.id,r.version,JSON.stringify(r)).changes,
 remove:(id,v)=>sql.prepare('delete from items where id=? and version=?').run(id,v).changes,
 bump:(id,v)=>sql.prepare(`update items set count=count+1,
  code_used=code_used+(json_extract(meta,'$.download_limit') is not null)
  where id=? and version=? and json_extract(meta,'$.published')
  and (json_extract(meta,'$.download_limit') is null or code_used<json_extract(meta,'$.download_limit'))`).run(id,v).changes,
 read:key=>sql.prepare('select data from files where id=?').get(key)?.data,
 write:async(key,file)=>sql.prepare('insert into files values (?,?)').run(key,new Uint8Array(await file.arrayBuffer())),
 erase:key=>sql.prepare('delete from files where id=?').run(key)
},origin);
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.zip':'application/zip','.woff2':'font/woff2','.ico':'image/x-icon'};
createServer(async(req,res)=>{
 try{
  if(req.headers.host!==host){res.writeHead(403).end();return}
  const url=new URL(req.url,origin);
  if(url.pathname==='/api/library'){
   let total=0;const body=[];
   for await(const chunk of req){total+=chunk.length;if(total>maxSize+65536){res.writeHead(413).end();return}body.push(chunk)}
   const result=await api(new Request(url,{method:req.method,headers:req.headers,body:total?Buffer.concat(body):undefined}));
   res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
  }
  if(url.pathname==='/admin'){res.writeHead(302,{location:'/admin/'}).end();return}
  const name=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  const mime=types[extname(name)],path=join(root,name);
  if(!mime||!/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/.test(name)||!existsSync(path)){res.writeHead(404).end();return}
  const data=readFileSync(path);
  res.writeHead(200,{'content-type':mime,'cache-control':'no-store'});res.end(data);
 }catch{res.writeHead(400).end()}
}).listen(port,'127.0.0.1',()=>console.log(origin+'/admin/ · '+dir));
