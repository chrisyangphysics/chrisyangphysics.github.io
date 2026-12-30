import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../course-nav.js',import.meta.url),'utf8');
const subjects=['mathematics','physics','chemistry','biology','economics','psychology'];
const {read,path,labPath,stages}=runInNewContext(source+'\ncreateStudyPaths(subjects)',{subjects});
const levels=['',...Object.keys(stages)];
const check=(hash,result)=>assert.deepEqual({...read(hash)},result,hash);

test('Every subject overview, collection and stage has a distinct URL',()=>{
 const paths=new Set();
 for(const [i] of subjects.entries())for(const stage of levels)for(const type of ['','files','papers','videos']){
  const hash=path(i,stage,type);
  assert.ok(!paths.has(hash),hash);
  paths.add(hash);
  check(hash,{view:'shelf',type,i,stage})
 }
 assert.equal(paths.size,144);
 for(const stage of levels)for(const type of ['files','papers','videos']){
  check(path(-1,stage,type),{view:'shelf',type,i:-1,stage})
 }
});

test('Home and classroom do not mount a resource listing',()=>{
 for(const hash of ['','#subjects','#top','#classroom','#not-a-subject'])
  check(hash,{view:'home',type:'',i:-1,stage:''})
});

test('Earlier study-material and video bookmarks keep their original level',()=>{
 for(const hash of ['#downloads','#files','#resources','#courses','#practice','#revision'])
  check(hash,{view:'shelf',type:'files',i:-1,stage:''});
 check('#chemistry-ig-files',{view:'shelf',type:'files',i:2,stage:'ig'});
 check('#physics-ig-videos',{view:'shelf',type:'videos',i:1,stage:'ig'});
 check('#physics-as-papers',{view:'shelf',type:'papers',i:1,stage:'as'});
 check('#papers-hl',{view:'shelf',type:'papers',i:-1,stage:'hl'});
});

test('Only physics uses the stage and topic filters',()=>{
 check('#labs',{view:'labs',type:'labs',i:-1,stage:'',topic:''});
 for(const [i] of subjects.entries())for(const s of levels){
  const stage=i===1&&['ig','as','a2'].includes(s)?s:'';
  const topic=i===1?'optics':'';
  check(labPath(i,s,'optics'),{view:'labs',type:'labs',i,stage,topic})
 }
 for(const hash of ['#labs-physics-as','#physics-as-labs','#physics-as-models','#physics-as-lessons'])
  check(hash,{view:'labs',type:'labs',i:1,stage:'as',topic:''});
 check('#labs-chemistry-nacl',{view:'labs',type:'labs',i:2,stage:'',topic:''});
 check('#labs-physics-ig-optics',{view:'labs',type:'labs',i:1,stage:'ig',topic:'optics'});
});

test('Only known directory URLs are eligible for the existing page-view counter',()=>{
 const script=readFileSync(new URL('../site-stats.js',import.meta.url),'utf8');
 const urls=[],listeners={},mockWindow={};
 mockWindow.top=mockWindow;
 const location={origin:'https://chrisyangphysics.github.io',pathname:'/',hash:'',search:'?q=private'};
 const document={title:'Library',visibilityState:'visible',referrer:'',addEventListener(){}};
 const navigator={language:'zh-CN'};
 const fetch=async(url,opt)=>urls.push(JSON.parse(opt.body).payload.url);
 runInNewContext(script,{location,document,navigator,screen:{width:390,height:844},fetch,
  localStorage:{getItem:()=>null},window:mockWindow,addEventListener:(name,fn)=>listeners[name]=fn});
 for(const hash of ['#papers','#physics-as-papers','#papers-sl','#classroom','#labs-physics-ig-optics',
  '#papers-search-private','#unknown','#classroom-private']){
  location.hash=hash;
  listeners.hashchange()
 }
 navigator.doNotTrack='1';
 location.hash='#downloads';listeners.hashchange();
 assert.deepEqual(urls,['/','/#papers','/#physics-as-papers','/#papers-sl','/#classroom','/#labs-physics']);
});
