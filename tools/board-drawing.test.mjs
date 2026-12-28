import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import parts from '../board-parts.js';
import solver from '../board-solver.js';

const js=readFileSync(new URL('../board-drawing.js',import.meta.url),'utf8');
const drawing=vm.runInNewContext(js+'\nboardDrawing',{boardParts:parts});
function draw(key,options={}){
 const sheet=parts.example(key);
 const solution=solver.solve(sheet.parts,sheet.wires);
 const opts={wire:-1,law:'kcl',show:true,arrows:true,lang:en=>en,...options};
 const {symbols,cables}=drawing.render(sheet,solution,opts);
 return symbols+cables
}

test('dropping a lamp splits the return wire and lights the complete selected loop',()=>{
 const sheet=parts.example('parallel'),lamp=parts.make('lamp','L1',300,320);
 const hit=drawing.snapWire(sheet,lamp,{x:300,y:455});
 assert.ok(hit?.reverse);
 drawing.insertOnWire(sheet,lamp,hit);
 sheet.parts.push(lamp);
 assert.deepEqual([lamp.x,lamp.y,lamp.turn],[300,460,0]);
 assert.equal(drawing.snapWire(sheet,lamp,{x:120,y:180}),null);
 const result=solver.solve(sheet.parts,sheet.wires);
 assert.ok(Math.abs(result.readings.B1.i+.15)<1e-8);
 const focus=result.loops.find(l=>l.terms.some(t=>t.id==='L1'));
 const svg=drawing.render(sheet,result,{law:'kvl',focus,wire:-1,show:true,lang:en=>en});
 assert.equal(svg.symbols.match(/loopPart/g).length,6);
 assert.equal(svg.symbols.match(/loopTrace/g).length,8)
});

test('a switch fits a 120-unit vertical return just above a corner',()=>{
 const sheet=parts.example('parallel'),sw=parts.make('switch','S2',140,400);
 const at={x:140,y:400};
 assert.equal(drawing.snapWire(sheet,sw,at,true),null);
 const hit=drawing.snapWire(sheet,sw,at);
 assert.deepEqual([hit.x,hit.y,hit.turn],[120,400,1]);
 drawing.insertOnWire(sheet,sw,hit);
 sheet.parts.push(sw);
 const current=()=>solver.solve(sheet.parts,sheet.wires).readings.A1.i;
 assert.ok(Math.abs(current()-.3)<1e-8);
 sw.closed=false;
 assert.equal(Math.abs(current()),0)
});

test('vertical drops rotate components and leave probes and ambiguous crossings alone',()=>{
 const sheet=parts.example('parallel'),at={x:121,y:180};
 sheet.parts.find(p=>p.id==='B1').y+=80;
 assert.equal(drawing.snapWire(sheet,{type:'resistor',turn:0},at).turn,1);
 for(const type of ['cro','voltmeter','potentiometer'])assert.equal(drawing.snapWire(sheet,{type},at),null);
 sheet.wires.push(sheet.wires[0]);
 assert.equal(drawing.snapWire(sheet,{type:'lamp'},at),null)
});

test('straight joins are quiet and only branches get a solid dot',()=>{
 const svg=draw('parallel');
 assert.match(svg,/class="port quiet" data-port="R1:0"/);
 assert.match(svg,/class="port" data-port="J1:0"/);
 assert.equal((svg.match(/class="socket" r="5.5"/g)||[]).length,2);
 const sheet=parts.example('parallel');
 sheet.wires=sheet.wires.filter(w=>!w.includes('A3:0'));
 const result=solver.solve(sheet.parts,sheet.wires);
 const render=printing=>drawing.render(sheet,result,{printing,lang:en=>en}).symbols;
 assert.match(render(false),/class="port quiet" data-port="J1:0"/);
 assert.doesNotMatch(render(true),/cx="540" cy="100" r="6"/);
 assert.match(render(true),/cx="540" cy="460" r="6"/)
});

test('KVL trace cancels the shared return stub in both directions',()=>{
 const c=parts.example('mixed');
 // Both vertical branches run back to L1 along the same horizontal lead.
 c.wires=c.wires.filter(w=>!w.includes('J2:0'));
 c.wires.push(['L2:1','L1:0'],['J4:0','L1:0']);
 const result=solver.solve(c.parts,c.wires);
 const loop=solver.loopChoices(result).choices.find(l=>l.terms.map(t=>t.id).sort().join(',')==='A2,L2,R1');
 for(const cw of [true,false]){
  const focus=drawing.orient(c,loop,cw);
  const trace=drawing.loopPath(c,focus.terms);
  assert.equal(trace.area>0,cw);
  assert.ok(trace.segments.every(s=>Math.min(s.a.x,s.b.x)>=440));
  assert.ok(trace.segments.some(s=>s.a.y===460&&s.b.y===460));
  const opts={wire:-1,law:'kvl',focus,lang:en=>en,loopArrows:true,arrows:false};
  assert.match(drawing.render(c,result,opts).symbols,/loopArrow/);
  assert.doesNotMatch(drawing.render(c,result,{...opts,printing:true}).symbols,/loopArrow|loopTrace/)
 }
});

test('changing the canvas colour keeps the circuit and readings intact',()=>{
 for(const options of [{},{white:true},{black:true}]){
  const svg=draw('parallel',options);
  for(const i of [100,200,300])assert.match(svg,new RegExp(i+' mA'));
  assert.equal(svg.match(/data-wire=/g).length,10);
  assert.equal(svg.match(/data-part=/g).length,9);
  assert.equal(svg.match(/M-32 -12H32V12H-32Z/g).length,2)
 }
});

test('exam export retains supplied values but removes answers and editor marks',()=>{
 for(const key in parts.examples){
  const svg=draw(key,{white:true,printing:true,show:false,arrows:false});
  assert.doesNotMatch(svg,/undefined|NaN|Infinity|class="socket"|stroke="transparent"|stroke-dasharray/);
  assert.ok(!svg.includes('mA'));
  if(key==='parallel'){
   assert.match(svg,/30 Ω/);assert.match(svg,/60 Ω/);assert.match(svg,/6 V/);
   assert.doesNotMatch(svg,/ffca83|81f2d8/)
  }
 }
});

test('a shunt across a resistor never passes through the resistor symbol',()=>{
 for(let turn=0;turn<4;turn++){
  const p=parts.make('resistor','R1',320,240,turn);
  const route=drawing.route(parts.point(p,0),parts.point(p,1));
  assert.ok(route.length>=4);
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i];
   assert.ok(a.x===b.x||a.y===b.y);
   assert.ok(Math.max(a.x,b.x)<p.x||Math.min(a.x,b.x)>p.x||
    Math.max(a.y,b.y)<p.y||Math.min(a.y,b.y)>p.y)
  }
 }
});
