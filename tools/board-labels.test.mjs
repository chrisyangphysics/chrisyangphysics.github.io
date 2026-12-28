import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import parts from '../board-parts.js';
import signals from '../board-signals.js';
import notes from '../board-notes.js';

const js=readFileSync(new URL('../board-drawing.js',import.meta.url),'utf8');
const drawing=vm.runInNewContext(js+'\nboardDrawing',{boardParts:parts});
const options={show:true,lang:en=>en,wire:-1};
const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;

function checkLayout(sheet,{labelBoxes,blocks,symbols}){
 const ids=sheet.parts.filter(p=>p.type!=='junction').map(p=>p.id);
 assert.equal(labelBoxes.length,ids.length);
 labelBoxes.forEach((box,i)=>{
  const name=sheet.key+' '+ids[i];
  assert.ok(box.left>=0&&box.right<=840&&box.top>=0&&box.bottom<=560,name+' outside sheet');
  assert.ok(blocks.includes(box),name+' unavailable to voltage overlay');
  for(const other of blocks){
   if(other!==box)assert.ok(!intersects(box,other),name+' overlaps '+JSON.stringify(other))
  }
 });
 // Every rendered caption baseline lies in the group reserved for it.
 for(const m of symbols.matchAll(/class="caption" x="([^"]+)" y="([^"]+)"[^>]*>([^<]+)/g)){
  if(m[3]==='+'||m[3]==='−')continue;
  assert.ok(labelBoxes.some(b=>b.left<+m[1]&&b.right>+m[1]&&b.top<+m[2]&&b.bottom>+m[2]),m[3])
 }
}

test('editable templates fit the sheet and avoid components, leads and other labels',()=>{
 for(const key in parts.examples){
  const sheet=parts.example(key),original=JSON.stringify(sheet);
  const wave=signals.analyse(sheet.parts,sheet.wires);
  const render=opts=>drawing.render(sheet,wave.at(.25),{...options,signals:wave,...opts});
  const live=render();
  checkLayout(sheet,live);
  checkLayout(sheet,render({show:false}));
  checkLayout(sheet,render({show:false,printing:true,white:true}));
  assert.deepEqual(render({white:true,arrows:true,pick:sheet.parts[0].id}).labelBoxes,live.labelBoxes);
  assert.equal(JSON.stringify(sheet),original,key+' geometry or wiring changed')
 }
});

test('a new wire or annotation moves the entire meter caption to the other side',()=>{
 const meter=parts.make('ammeter','A1',400,280);
 const sheet={parts:[meter],wires:[]},solved={readings:{A1:{i:.125}}};
 const draw=opts=>drawing.render(sheet,solved,{...options,...opts});
 const first=draw().labelBoxes[0];
 assert.ok(first.bottom<meter.y);
 const chalk={left:350,right:450,top:208,bottom:221};
 const moved=draw({obstacles:[chalk]});
 assert.ok(moved.labelBoxes[0].top>meter.y);
 assert.match(moved.symbols,/125 mA/);
 checkLayout(sheet,moved);
 sheet.parts.push(parts.make('junction','J1',100,220),parts.make('junction','J2',700,220));
 sheet.wires.push(['J1:0','J2:0']);
 assert.ok(draw().labelBoxes[0].top>meter.y);
 sheet.wires.length=0;
 assert.deepEqual(draw().labelBoxes[0],first)
});

test('long AC parameters wrap without hiding units, changing the circuit or crossing the CRO',()=>{
 const sheet=parts.example('fullwave');
 Object.assign(sheet.parts.find(p=>p.id==='AC1'),{phase:180,r:2.4,value:12.2,frequency:4096});
 for(const printing of [false,true]){
  const result=drawing.render(sheet,{readings:{}},{...options,show:!printing,printing});
  checkLayout(sheet,result);
  for(const parameter of ['12.2 V rms','4.096 kHz','∠180°','r = 2.4 Ω'])assert.ok(result.symbols.includes(parameter))
 }
});

test('rotation keeps wipers and LED rays clear of the printed values',()=>{
 for(const type of ['led','ldr','potentiometer']){
  for(let turn=0;turn<4;turn++){
   const p=parts.make(type,'P1',440,280,turn),sheet={parts:[p],wires:[]};
   const result=drawing.render(sheet,{readings:{}},options);
   const [box]=result.labelBoxes;
   assert.ok([box.top>p.y,box.right<p.x,box.bottom<p.y,box.left>p.x][turn]);
   checkLayout(sheet,result)
  }
 }
});

test('meter readings avoid a teacher arrow and note on a crowded branch',()=>{
 const sheet=parts.example('mixed');
 const wave=signals.analyse(sheet.parts,sheet.wires);
 const obstacles=notes.obstacles([{kind:'arrow',points:[[660,165],[660,238]]},{kind:'text',text:'I₂',points:[[640,220]]}]);
 const rendered=drawing.render(sheet,wave.at(0),{...options,obstacles});
 assert.match(rendered.symbols,/33.33 mA/);checkLayout(sheet,rendered)
});

test('component arrows ignore numerical noise at a null or zero crossing',()=>{
 const sheet={parts:[parts.make('galvanometer','G',160,280),parts.make('potentiometer','P',520,280)],wires:[]};
 const draw=i=>drawing.render(sheet,{readings:{G:{i},P:{currents:[i,-i,0]}}},{...options,arrows:true}).symbols;
 assert.doesNotMatch(draw(-1e-15),/M34 -7L49|M-6 -6L6/);
 const active=draw(-.02);
 assert.match(active,/scale\(-1 1\)" d="M34 -7L49/);
 assert.equal(active.match(/M-6 -6L6/g).length,2)
});
