'use strict';
// No paths or URLs are resolved from the file. Every image comes from a
// bounded PNG slice of the one file the user chose, and only on demand.
const tiers=['基础','标准','进阶'],bands=['D1','D2','D3','D4','D5'];
const terms={m:'2–3 月',s:'5–6 月',w:'10–11 月'};
const kindNames={single:'单专题',within:'同章综合',cross:'跨章综合'};
const chapterOf=t=>parseInt(t,10);
const stamp=(y,s)=>y*3+'msw'.indexOf(s);
const isMC=(code,p)=>p===(code==='0625'?2:1);
const bySyllabus=(a,b)=>a.high-b.high||a.rank-b.rank||a.paper-b.paper;
function check(ok,why='文件结构无效'){if(!ok)throw Error(why)}
function validate(obj,bin=null){
 const valid=(n,max,min=1)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const str=(t,max)=>typeof t==='string'&&t.trim()&&t.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/.test(t);
 check(obj&&obj.version===1&&['0625','9702'].includes(obj.course)&&Array.isArray(obj.questions)&&valid(obj.questions.length,10000),'请使用 0625 或 9702 的 v1 题库，最多 10000 题');
 const code=obj.course,c=courses[code],labels=[...c.topics.keys()],ids=new Set(),textKeys=new Set();
 let cursor=0;
 function tiles(arr){
  check(bin&&Array.isArray(arr)&&valid(arr.length,30),'题图、答案或参考页缺失');
  return arr.map(t=>{
   check(t&&t.start===cursor&&valid(t.size,20000000,33)&&valid(t.width,6000)&&valid(t.height,6000)&&t.width*t.height<=16000000&&valid(t.page,1000),'图片索引无效');
   cursor+=t.size;
   check(cursor<=bin.size,'图文包不完整');
   if(t.navBox!=null)check(Array.isArray(t.navBox)&&t.navBox.length===4&&t.navBox.every(n=>Number.isFinite(n)&&n>=0&&n<=100)&&t.navBox[0]<t.navBox[2]&&t.navBox[1]<t.navBox[3],'翻页指引区域无效');
   return {start:t.start,size:t.size,width:t.width,height:t.height,page:t.page,navBox:t.navBox};
  });
 }
 const rows=obj.questions.map((q,i)=>{
  const require=(ok,why)=>check(ok,'第 '+(i+1)+' 条记录，'+why);
  require(q&&typeof q.id==='string'&&/^[\w.-]{1,96}$/.test(q.id)&&!ids.has(q.id),'编号缺失、重复或无效');ids.add(q.id);
  require(valid(q.year,2100,1900)&&typeof q.season==='string'&&Object.hasOwn(terms,q.season),'考试时间无效');
  require(valid(q.paper,4)&&Object.hasOwn(c.papers,q.paper)&&c.levels.includes(q.level),'卷型或级别无效');
  require(valid(q.marks,100)&&(!isMC(code,q.paper)||q.marks===1),'分值与题型不符');
  require(Array.isArray(q.tags)&&valid(q.tags.length,labels.length)&&q.tags.every(t=>c.topics.has(t)),'请核对专题编码');
  const tags=[...new Set(q.tags)].sort((a,b)=>labels.indexOf(a)-labels.indexOf(b));
  const high=chapterOf(tags.at(-1)),rank=labels.indexOf(tags.find(t=>chapterOf(t)===high));
  const kind=tags.length===1?'single':chapterOf(tags[0])===high?'within':'cross';
  if(code==='9702')require((q.paper===4)===(high>11)&&(q.paper===4)===(q.level==='A2'),'卷型、级别与最高考查章冲突');
  require((code==='9702'&&q.paper!==1?tiers:bands).includes(q.difficulty),'难度无效');
  require(!Object.hasOwn(q,'source')||str(q.source,48)&&!/\s{2}|\r|\n/.test(q.source),'来源需为简短说明');
  const row={id:q.id,year:q.year,season:q.season,paper:q.paper,level:q.level,marks:q.marks,tags,high,rank,kind,difficulty:q.difficulty,source:q.source||'',when:stamp(q.year,q.season)};
  if(bin){row.qp=tiles(q.qp);row.ms=tiles(q.ms)}
  else{
   require(str(q.question,12000)&&str(q.solution,12000),'题面或答案缺失，单项最多 12000 字符');
   const key=q.question.trim().replace(/\s+/g,' ');
   require(!textKeys.has(key),'存在相同题面，请核对重复题');textKeys.add(key);
   row.question=q.question;row.solution=q.solution;
  }
  return row;
 });
 const refs={};
 if(bin){
  for(const k of Object.keys(obj.refs||{})){check(Object.hasOwn(c.papers,k));refs[k]=tiles(obj.refs[k])}
  if(code==='9702')check(rows.every(q=>refs[q.paper]?.length>=(q.paper===4?2:1)),'缺少对应的公式或数据页');
  check(cursor===bin.size,'包长度与索引不符');
 }
 return {code,rows:rows.sort(bySyllabus),bin,refs,example:obj.example===true};
}
async function readBank(file){
 const packed=/\.pbpack$/i.test(file.name);
 check(packed||/\.json$/i.test(file.name),'请选择 .pbpack 或 .json');
 const start=packed?4:0;
 check(file.size>start&&file.size<=2**31,'文件为空或过大');
 const bytes=packed?new DataView(await file.slice(0,4).arrayBuffer()).getUint32(0,true):file.size;
 check(bytes>0&&bytes<=16000000&&bytes+start<=file.size,'索引长度无效或超过 16 MB');
 let obj;
 try{obj=JSON.parse(await file.slice(start,start+bytes).text())}catch{throw Error('无法解析 JSON，请检查编码和格式')}
 return validate(obj,packed?file.slice(4+bytes):null);
}
async function png(bin,t){
 const part=bin.slice(t.start,t.start+t.size,'image/png');
 const v=new DataView(await part.slice(0,24).arrayBuffer());
 check(v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&v.getUint32(8)===13&&v.getUint32(12)===0x49484452&&v.getUint32(16)===t.width&&v.getUint32(20)===t.height,'图像格式或尺寸不符');
 return part;
}
