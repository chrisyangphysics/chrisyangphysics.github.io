import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,unlinkSync,rmdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';

test('private library lifecycle in a disposable local database',async t=>{
 const folder=mkdtempSync(join(tmpdir(),'utopia-test-'));
 const port=20000+Math.floor(Math.random()*20000);
 const root='http://127.0.0.1:'+port;
 const proc=spawn(process.execPath,[fileURLToPath(new URL('./library-local.mjs',import.meta.url))],{
  env:{...process.env,PORT:String(port),UTOPIA_DIR:folder}
 });
 t.after(async()=>{
  if(proc.exitCode===null){const ended=once(proc,'exit');proc.kill();await ended}
  for(const name of ['private.sqlite','本机管理员.txt']){
   try{unlinkSync(join(folder,name))}catch(e){if(e.code!=='ENOENT')throw e}
  }
  rmdirSync(folder);
 });
 const ok=await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>false)]);
 assert.ok(ok);
 const pass=readFileSync(join(folder,'本机管理员.txt'),'utf8').split('\r\n')[2];
 const call=(action,data={},session='',origin=root)=>{
  const body=new FormData();body.append('action',action);
  for(const [key,value] of Object.entries(data))body.append(key,value);
  const headers={origin,'x-library':'1'};
  if(session)headers.Authorization='Bearer '+session;
  return fetch(root+'/api/library',{method:'POST',headers,body});
 };
 const json=async(...args)=>{
  const res=await call(...args);assert.equal(res.status,200);return res.json()
 };
 assert.equal((await json('capabilities')).psychology,true);
 const {session}=await json('login',{email:'admin@localhost.test',pass});
 const form={title:'Test',subject:'5',stage:'ig',chapter:'',kind:'Notes',access:'locked',published:false,pass:crypto.randomUUID()};
 const pdf=new File(['%PDF-1.4\n%%EOF'],'test.pdf');
 const create={...form,file:pdf};
 assert.equal((await call('save',create)).status,401);
 assert.equal((await call('save',create,session,'https://example.org')).status,403);
 assert.equal((await call('save',{...form,file:new File(['bad'],'x.pdf')},session)).status,400);
 assert.equal((await call('save',{...create,pass:''},session)).status,400);
 assert.equal((await call('save',{...create,subject:'6'},session)).status,400);
 const {id}=await json('save',create,session);
 const read=async()=> (await json('manage',{},session))[0];
 const draft=await read();
 assert.equal(draft.subject,'5');
 assert.equal((await call('preview',{id})).status,403);
 assert.equal((await call('preview',{id},session)).status,200);
 assert.deepEqual(await json('list'),[]);
 assert.equal((await call('download',{id,pass:form.pass})).status,404);
 const publish={...form,id,pass:'',version:draft.version,published:true};
 await json('save',publish,session);
 assert.equal((await call('save',publish,session)).status,409);
 const [publicRow]=await json('list');
 for(const key of ['object','secret','pass','version','count'])assert.equal(key in publicRow,false);
 assert.equal((await call('download',{id,pass:'wrong'})).status,403);
 assert.equal(await (await call('download',{id,pass:form.pass})).text(),await pdf.text());
 assert.equal((await read()).count,1);
 const changed={...publish,version:(await read()).version,pass:crypto.randomUUID(),file:new File(['%PDF-new'],'new.pdf')};
 await json('save',changed,session);
 assert.equal((await call('download',{id,pass:form.pass})).status,403);
 assert.equal(await (await call('download',{id,pass:changed.pass})).text(),'%PDF-new');
 const setLimit=async (limit,code='',extra={})=>{
  const prev=await read();
  return json('save',{...publish,version:prev.version,pass:code,download_limit:limit,...extra},session);
 };
 for(const limit of ['0','-1','1.2','2e1','2147483648','abc']){
  assert.equal((await call('save',{...publish,version:(await read()).version,download_limit:limit},session)).status,400);
 }
 await setLimit('2');
 assert.equal((await read()).code_used,0);
 const [student]=await json('list');
 assert.equal('download_limit' in student||'code_used' in student,false);
 const attempt=async(code=changed.pass)=>(await call('download',{id,pass:code})).status;
 assert.equal(await attempt('wrong'),403);
 assert.equal((await read()).code_used,0);
 const burst=await Promise.all(Array.from({length:6},()=>attempt()));
 assert.deepEqual(burst.sort(),[200,200,410,410,410,410]);
 assert.equal((await read()).count,4);
 assert.equal((await read()).code_used,2);
 assert.equal((await call('preview',{id,pass:changed.pass})).status,403);
 assert.equal(await (await call('preview',{id},session)).text(),'%PDF-new');
 assert.equal((await read()).count,4);
 assert.equal((await read()).code_used,2);
 await setLimit('1',changed.pass);
 assert.equal(await attempt(),410);
 await setLimit('3');
 assert.equal((await read()).code_used,2);
 assert.equal(await attempt(),200);
 await json('save',{...publish,version:(await read()).version,title:'Updated'},session);
 assert.equal(await attempt(),410);
 const replacement=crypto.randomUUID();
 await setLimit('1',replacement);
 assert.equal((await read()).code_used,0);
 assert.equal(await attempt(),403);
 assert.equal(await attempt(replacement),200);
 assert.equal(await attempt(replacement),410);
 await setLimit('');
 assert.equal(await attempt(replacement),200);
 assert.equal((await read()).code_used,0);
 await setLimit('1');
 assert.equal(await attempt(replacement),200);
 assert.equal((await read()).count,8);
 await json('save',{...publish,version:(await read()).version,access:'open'},session);
 assert.equal((await read()).download_limit,null);
 assert.equal((await read()).code_used,0);
 const publicPreview=await call('preview',{id});
 assert.equal(publicPreview.status,200);
 assert.equal(publicPreview.headers.get('content-type'),'application/pdf');
 assert.equal((await read()).count,8);
 assert.equal((await call('download',{id})).status,200);
 await json('delete',{id,version:(await read()).version},session);
 assert.equal((await call('download',{id})).status,404);
 // A batch can share one code while each resource has its own allowance.
 const batch={...create,published:true,download_limit:'1'};
 const one=await json('save',batch,session),two=await json('save',batch,session);
 for(const item of [one,two]){
  const args={id:item.id,pass:form.pass};
  assert.equal((await call('download',args)).status,200);
  assert.equal((await call('download',args)).status,410);
 }
 await json('logout',{},session);
 assert.equal((await call('manage',{},session)).status,401);
});
