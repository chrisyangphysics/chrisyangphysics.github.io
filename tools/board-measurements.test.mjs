import test from 'node:test';
import assert from 'node:assert/strict';
import parts from '../board-parts.js';
import signals from '../board-signals.js';
import measurements from '../board-measurements.js';

function sample(sheet,phase=0,ref=null){
 const model=signals.analyse(sheet.parts,sheet.wires).at(phase);
 return {...measurements.analyse(sheet,model,ref),model}
}
test('wire flow has direction and respects current splitting',()=>{
 const sheet=parts.example('parallel');
 const m=sample(sheet);
 assert.deepEqual(sheet.wires.map((_,i)=>Math.round(m.wireFlow(i)*1000)),[300,300,300,200,100,200,100,100,-200,300]);
 sheet.parts.find(p=>p.type==='switch').closed=false;
 const open=sample(sheet);
 assert.ok(sheet.wires.every((_,i)=>open.wireFlow(i)===0))
});
test('changing reference shifts the whole KVL path without changing potential differences',()=>{
 const sheet=parts.example('series');
 for(const [ref,expected] of [['B1:1',[0,6,4,0]],['B1:0',[-6,0,-2,-6]]]){
  const m=sample(sheet,0,ref);
  assert.deepEqual(m.steps(m.model.loops[0].terms).map(v=>+v.toFixed(6)),expected)
 }
});
test('floating voltage cannot be measured from a disconnected reference',()=>{
 const sheet=parts.example('series');
 sheet.parts.push(parts.make('cell','E1',500,500));
 const m=sample(sheet);
 assert.equal(m.volts.has(m.net.get('E1:1')),false);
 assert.equal(m.relative(m.net.get('E1:1')).get(m.net.get('E1:0')),1.5)
});
test('AC potential and current reverse at opposite half cycles',()=>{
 const sheet=parts.example('ac'),a=sample(sheet,.25),b=sample(sheet,.75);
 assert.ok(a.wireFlow(0)>0&&b.wireFlow(0)<0);
 assert.ok(Math.max(...a.volts.values())>8&&Math.min(...b.volts.values())< -8)
});
