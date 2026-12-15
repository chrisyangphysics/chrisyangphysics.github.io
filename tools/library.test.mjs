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
 const {session}=await json('login',{email:'admin@localhost.test',pass});
 const form={title:'Test',subject:'1',stage:'ig',chapter:'',kind:'Notes',access:'locked',published:false,pass:crypto.randomUUID()};
 const pdf=new File(['%PDF-1.4\n%%EOF'],'test.pdf');
 const create={...form,file:pdf};
 assert.equal((await call('save',create)).status,401);
 assert.equal((await call('save',create,session,'https://example.org')).status,403);
 assert.equal((await call('save',{...form,file:new File(['bad'],'x.pdf')},session)).status,400);
 assert.equal((await call('save',{...create,pass:''},session)).status,400);
 const {id}=await json('save',create,session);
 const read=async()=> (await json('manage',{},session))[0];
 const draft=await read();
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
 await json('save',{...publish,version:(await read()).version,access:'open'},session);
 assert.equal((await call('download',{id})).status,200);
 await json('delete',{id,version:(await read()).version},session);
 assert.equal((await call('download',{id})).status,404);
 await json('logout',{},session);
 assert.equal((await call('manage',{},session)).status,401);
});
