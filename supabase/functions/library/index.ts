import {library, token} from './core.mjs';
import {createClient} from 'npm:@supabase/supabase-js@2.120.0';

function env(key:string) {
 const value=Deno.env.get(key);
 if(!value)throw Error('Missing '+key);
 return value;
}
const url=env('SUPABASE_URL'),owner=env('LIBRARY_OWNER_ID'),origin=env('LIBRARY_ORIGIN');
if(new URL(origin).origin!==origin||!origin.startsWith('https://'))throw Error('Require HTTPS site origin');
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
function projectKey(dict:string,legacy:string):string {
 return JSON.parse(Deno.env.get(dict)||'{}').default||env(legacy);
}
const server=createClient(url,projectKey('SUPABASE_SECRET_KEYS','SUPABASE_SERVICE_ROLE_KEY'),options);
const objects=server.storage.from('utopia-library');
const items=()=>server.from('library_items');
const sessions=()=>server.from('library_sessions');
async function hash(value:string) {
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
function unwrap<T>({data,error}:{data:T,error:unknown}):T{
 if(error)throw Error('Library backend error');
 return data;
}
const db={
 async login(email:string,password:string){
  // Never sign a user into the privileged server client.
  const client=createClient(url,projectKey('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY'),options);
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error||!data.user)return null;
  await client.auth.signOut({scope:'local'});
  if(data.user.id!==owner)return null;
  const session=token();
  unwrap(await sessions().delete().lt('expires',new Date().toISOString()));
  unwrap(await sessions().insert({owner_id:owner,fingerprint:await hash(session)}));
  return session;
 },
 async authorized(s:string){
  if(!/^[a-f0-9]{64}$/.test(s))return false;
  return !!unwrap(await sessions().select('expires').eq('fingerprint',await hash(s))
    .eq('owner_id',owner).gt('expires',new Date().toISOString()).maybeSingle());
 },
 async logout(s:string){unwrap(await sessions().delete().eq('fingerprint',await hash(s)))},
 async allow(key:string,n:number){
  return unwrap(await server.rpc('library_allow',{scope_key:key,max_hits:n}));
 },
 async list(admin:boolean){
  const all=[];
  for(let start=0;;start+=100){
   const query=items().select('id,title,subject,stage,chapter,kind,access,size,ext,published,count,version,download_limit,code_used')
     .order('created_at',{ascending:false}).order('id').range(start,start+99);
   const page=unwrap(await (admin?query:query.eq('published',true)))!;
   all.push(...page);
   if(page.length<100)return all;
  }
 },
 async get(id:string){return unwrap(await items().select().eq('id',id).maybeSingle())},
 async save(row:Record<string,unknown>&{id:string},version?:string){
  const query=version?items().update(row).eq('id',row.id).eq('version',version):items().insert(row);
  return unwrap(await query.select('id').maybeSingle());
 },
 async remove(id:string,version:string){
  return unwrap(await items().delete().eq('id',id).eq('version',version).select('id').maybeSingle());
 },
 async bump(id:string,version:string){
  return unwrap(await server.rpc('library_bump',{item:id,expected:version}));
 },
 async read(key:string){return unwrap(await objects.download(key))},
 async write(key:string,file:File){
  unwrap(await objects.upload(key,file,{contentType:'application/octet-stream',upsert:false}));
 },
 async erase(key:string){unwrap(await objects.remove([key]))}
};
Deno.serve(library(db,origin));
