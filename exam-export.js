'use strict';
// All four downloads use the same immutable list, including other boards hidden by the current filter.
const ExamExport=(C=>{
 const enc=new TextEncoder();
 const bytes=s=>enc.encode(s);
 const compact=d=>d.replace(/-/g,'');
 const stamp=t=>new Date(t).toISOString().slice(0,19).replace(/[-:]/g,'')+'Z';
 const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([;,])/g,'\\$1');
 function fold(s){
  let size=0,out='';
  for(const char of s){
   const n=bytes(char).length;
   if(size+n>75){out+='\r\n ';size=1}
   out+=char;size+=n;
  }
  return out;
 }
 const join=a=>a.filter(Boolean).join(' · ');
 function project(list,data,en=false){
  const urls=[];
  function ref(u){if(!urls.includes(u))urls.push(u);return urls.indexOf(u)+1}
  const exams=list.map(p=>{
   const links=C.unique([p.url,p.info.times,p.board==='AP'&&data.ap.details[p.subject]].filter(Boolean));
   const numbers=links.map(u=>'['+ref(u)+']').join(' ');
   const source=new URL(p.info.url).hostname.replace(/^www\./,'')+(p.page?' p.'+p.page:'');
   const tentative=p.info.provisional?C.tr('provisional',en):'';
   return {p,links,numbers,source,
    title:p.code.includes(p.subject)?p.code:join([p.code,p.subject]),meta:join(C.unique([p.board,p.course,C.tr(p.series,en),C.areaText(p,en)])),
    date:p.start+(p.end?' – '+p.end:''),paper:p.paper,
    session:join([C.timingText(p,en),C.formatDuration(p.mins,en)]),
    flag:join([tentative,C.tr(p.alert,en)]),note:C.note(p,en),version:p.info.version,
    summary:join([tentative,p.code,p.code.includes(p.subject)?'':p.subject,p.end?C.tr('WINDOW',en):p.slot==='LOCAL'?'':C.sessionText(p,en)])};
  });
  return {exams,urls,en,revision:data.revision,year:data.year};
 }
 function text(model){
  const {year,en,exams,urls,revision}=model;
  const lines=[year+(en?' · My exam calendar':' · 我的考试日历'),(en?'Timetables checked ':'考期核对于 ')+revision,''];
  exams.forEach((e,i)=>lines.push((i+1)+'. '+e.date+'  '+e.session+(e.flag?'  '+e.flag:''),e.title,e.paper,e.meta,
    join([e.version,e.numbers]),e.note,''));
  lines.push(en?'Official sources':'官方来源',...urls.map((u,i)=>'['+(i+1)+'] '+u));
  return lines.join('\n');
 }
 function calendar(model,now=Date.now()){
  const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chris Utopia//Exam Calendar 1//EN','CALSCALE:GREGORIAN',
   'X-WR-CALNAME:'+esc(model.en?'My exams '+model.year:model.year+' 考试日历')];
  for(const e of model.exams){
   const p=e.p;
   out.push('BEGIN:VEVENT','UID:'+encodeURIComponent(p.id)+'@exams.chrisyangphysics.github.io',
    'DTSTAMP:'+stamp(now),'SEQUENCE:'+Number(compact(model.revision)));
   if(p.time){
    out.push('DTSTART:'+stamp(p.at));
    if(p.mins>0)out.push('DTEND:'+stamp(p.until));
   }else{
    out.push('DTSTART;VALUE=DATE:'+compact(p.start),'DTEND;VALUE=DATE:'+compact(C.shift(p.end||p.start,1)));
   }
   out.push('SUMMARY:'+esc(e.summary),
    'DESCRIPTION:'+esc([e.date+'  '+e.session,e.title,e.paper,e.meta,e.flag,e.note,e.version+' · '+model.revision,...e.links].filter(Boolean).join('\n')),
    'URL:'+p.url,'STATUS:'+(p.info.provisional?'TENTATIVE':'CONFIRMED'),
    'TRANSP:'+(p.time?'OPAQUE':'TRANSPARENT'),'END:VEVENT');
  }
  out.push('END:VCALENDAR');
  return out.map(fold).join('\r\n')+'\r\n';
 }
 function download(blob,name){
  const href=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=href;a.download=name;a.rel='noopener';a.target='_blank';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(href),90000);
 }
 // Store already compressed PNG pages in one ZIP, so a browser need not allow multiple downloads.
 const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++)n=n&1?(n>>>1)^0xedb88320:n>>>1;
  return n>>>0;
 });
 function zip(files){
  const chunks=[],tail=[];
  let start=0,length=0;
  for(const {name,data}of files){
   const filename=bytes(name);
   let crc=0xffffffff;
   for(const b of data)crc=crcTable[(crc^b)&255]^(crc>>>8);
   crc=(crc^0xffffffff)>>>0;
   const header=new DataView(new ArrayBuffer(30));
   header.setUint32(0,0x04034b50,true);header.setUint16(4,20,true);header.setUint16(6,0x800,true);
   header.setUint16(12,0x21,true);header.setUint32(14,crc,true);
   header.setUint32(18,data.length,true);header.setUint32(22,data.length,true);header.setUint16(26,filename.length,true);
   const directory=new DataView(new ArrayBuffer(46));
   directory.setUint32(0,0x02014b50,true);directory.setUint16(4,20,true);
   new Uint8Array(directory.buffer).set(new Uint8Array(header.buffer,4),6);
   directory.setUint32(42,start,true);
   chunks.push(header,filename,data);tail.push(directory,filename);
   start+=30+filename.length+data.length;length+=46+filename.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
  end.setUint32(12,length,true);end.setUint32(16,start,true);
  return new Blob([...chunks,...tail,end],{type:'application/zip'});
 }
 const W=1800,A4=2546,TOP=288,FOOT=162,LEFT=88;
 const ink='#122f32',teal='#006963',muted='#476462',red='#a23d1d',line='#c3d0c5';
 function font(size,weight=400){return weight+' '+size+'px "Segoe UI","PingFang SC","Microsoft YaHei",Arial,sans-serif'}
 function wrap(g,s,w,f){
  g.font=f;
  const lines=[];
  let line='';
  for(const token of s.match(/[a-zA-Z0-9._/+:-]+|\s+|./gu)||[]){
   if(line&&g.measureText(line+token).width>w){lines.push(line.trimEnd());line=''}
   if(!line&&!token.trim())continue;
   for(const char of token){
    if(line&&g.measureText(line+char).width>w){lines.push(line.trimEnd());line=''}
    line+=char;
   }
  }
  if(line)lines.push(line);
  return lines;
 }
 function paginate(g,model,pdf){
  const limit=pdf?A4:6750;
  const pages=[];
  let page;
  for(const e of model.exams){
   const entry={e,lines:[]};
   const width=1142;
   for(const [s,size,weight,color,step]of [[e.title,37,700,ink,49],[e.paper,31,500,ink,43],[e.meta,28,500,muted,40],
    [e.session,31,600,teal,43],[e.source+'   ·   '+e.version,26,400,muted,37]]){
    for(const txt of wrap(g,s,width,font(size,weight)))entry.lines.push({txt,size,weight,color,step});
   }
   entry.height=Math.max(e.flag?255:235,entry.lines.reduce((n,l)=>n+l.step,0)+40);
   if(!page||page.next+entry.height>limit-FOOT){
    page={rows:[],next:TOP};pages.push(page);
   }
   entry.y=page.next;
   page.rows.push(entry);page.next+=entry.height;
  }
  for(const pg of pages)pg.height=pdf?A4:pg.next+FOOT;
  return pages;
 }
 function draw(canvas,page,model,pageNo,count){
  canvas.width=W;canvas.height=page.height;
  const g=canvas.getContext('2d',{alpha:false});
  const put=(s,x,y,f,c=ink,a='left')=>{g.font=f;g.fillStyle=c;g.textAlign=a;g.fillText(s,x,y)};
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const {en,year,revision}=model;
  box(0,0,W,page.height,'#fffef9');
  box(0,0,W,18,teal);
  put('C H R I S ’ S   U T O P I A',LEFT,91,font(28,700),teal);
  put(year+'   /   '+(en?'EXAM SCHEDULE':'个人考试安排'),W-LEFT,91,font(29,600),muted,'right');
  put('Exam calendar',LEFT,188,'78px Georgia, serif');
  if(!en)put('考试日历',642,184,font(46,600),teal);
  put(model.exams.length+(en?' entries':' 项考试安排'),W-LEFT,182,font(37,600),ink,'right');
  box(LEFT,221,W-2*LEFT,2,teal);
  put(en?'EXAM DATE':'考试日期',LEFT,266,font(25,600),muted);
  put(en?'PAPER & SESSION':'试卷与场次',543,266,font(25,600),muted);
  for(const {e,lines,y,height}of page.rows){
   const x=LEFT+5;
   box(LEFT,y,W-2*LEFT,2,line);
   box(LEFT,y+34,7,91,e.flag?red:teal);
   put(e.p.start,x+25,y+65,font(44,650));
   put(e.p.end?(en?'to ':'至 ')+e.p.end:C.dayText(e.p.start,en,false),x+25,y+117,font(31,500),muted);
   if(e.p.end)put(C.tr('WINDOW',en),x+25,y+163,font(29,600),teal);
   if(e.flag)for(const [i,s]of wrap(g,e.flag,392,font(27,700)).entries())put(s,x+25,y+207+i*33,font(27,700),red);
   let lineY=y+14;
   for(const l of lines){lineY+=l.step;put(l.txt,543,lineY,font(l.size,l.weight),l.color)}
   if(lineY>y+height-15)throw Error('Page overflow');
  }
  box(LEFT,page.height-FOOT+15,W-2*LEFT,2,line);
  put(en?'Confirm final dates and local start times with your school.':'考试窗口内的具体日期、未注明时刻的场次及最终入场安排，请以学校通知为准。',LEFT,page.height-87,font(28,500),muted);
  put((en?'Source check  ':'数据核对  ')+revision+'     ·     chrisyangphysics.github.io/exam-calendar.html',LEFT,page.height-39,font(25,500),teal);
  put(pageNo+'   /   '+count,W-LEFT,page.height-44,font(29,600),muted,'right');
 }
 function canvasBlob(c,mime){
  return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('No image data')),mime,0.945));
 }

 // Independent A4 pages preserve CJK glyphs without loading external fonts.
 // Include searchable paper IDs and clickable primary sources on each page.
 function pdfFile(images){
  const paperW=595.28,paperH=841.89;
  const chunks=[],offsets=[0];
  let length=0;
  const write=s=>{const b=typeof s==='string'?bytes(s):s;length+=b.length;chunks.push(b)};
  const obj=(n,...parts)=>{
   offsets[n]=length;write(n+' 0 obj\n');
   for(const b of parts)write(b);
   write('\nendobj\n');
  };
  const num=(a)=>a.toFixed(2);
  const literal=s=>String(s).replace(/[^\x20-\x7e]/g,' ').replace(/[()\\]/g,'\\$&');
  write('%PDF-1.4\n%âãÏÓ\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(4+i*3)+' 0 R').join(' ')+'] >>');
  obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  images.forEach(({data,rows},i)=>{
   const id=4+i*3;
   const annotations=[];
   let stream='q '+paperW+' 0 0 '+paperH+' 0 0 cm /Im Do Q\n';
   for(const {e,y,height} of rows){
    const low=num(paperH-(y+height)*paperH/A4),high=num(paperH-y*paperH/A4);
    annotations.push('<< /Type /Annot /Subtype /Link /Rect [28 '+low+' 566 '+high+'] /Border [0 0 0] /A << /S /URI /URI ('+literal(e.p.url)+') >> >>');
    const searchable=[e.date,e.p.time,e.p.board,e.p.code,e.p.subject,e.p.slot,e.p.mins?Math.abs(e.p.mins)+' min':'',e.version].join(' ');
    stream+='BT /F1 7 Tf 3 Tr 32 '+num(Number(high)-20)+' Td ('+literal(searchable)+') Tj ET\n';
   }
   obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+paperW+' '+paperH+'] /Resources << /Font << /F1 3 0 R >> /XObject << /Im '+(id+1)+' 0 R >> >> /Annots ['+annotations.join(' ')+'] /Contents '+(id+2)+' 0 R >>');
   obj(id+1,'<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+A4+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+data.length+' >>\nstream\n',data,'\nendstream');
   obj(id+2,'<< /Length '+bytes(stream).length+' >>\nstream\n'+stream+'endstream');
  });
  const xref=length;
  write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(const n of offsets.slice(1))write(String(n).padStart(10,'0')+' 00000 n \n');
  write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
 }
 async function graphic(model,pdf=false,progress=()=>{}){
  if(!model.exams.length)throw Error('Empty selection');
  const canvas=document.createElement('canvas');
  const pages=paginate(canvas.getContext('2d',{alpha:false}),model,pdf),files=[];
  for(const [i,page]of pages.entries()){
   progress(i+1,pages.length);
   draw(canvas,page,model,i+1,pages.length);
   const blob=await canvasBlob(canvas,pdf?'image/jpeg':'image/png');
   canvas.width=canvas.height=1;
   if(!pdf&&pages.length===1)return {blob,ext:'png'};
   files.push({name:'Exams-'+model.year+'-'+String(i+1).padStart(3,'0')+'.png',data:new Uint8Array(await blob.arrayBuffer()),rows:page.rows});
  }
  return {blob:pdf?pdfFile(files):zip(files),ext:pdf?'pdf':'zip'};
 }
 return {project,calendar,text,graphic,download,fold,zip,pdfFile};
})(typeof module!=='undefined'?require('./exam-plan.js'):ExamPlan);
if(typeof module!=='undefined')module.exports=ExamExport;
