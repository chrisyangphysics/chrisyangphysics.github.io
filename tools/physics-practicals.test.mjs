import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import M from '../practical-model.js';

const benches={};
for(const file of ['bench-mechanics','bench-heat-light','bench-electric']){
 const code=readFileSync(new URL('../'+file+'.js',import.meta.url),'utf8');
 vm.runInNewContext(code,{window:{benches}});
}
const state=lab=>Object.fromEntries(lab.controls.map(c=>[c.key,c.value]));
const read=(key,s)=>Array.from(benches[key].read(s),r=>r.value);
test('IG controls produce complete diagrams and readings at each limit',()=>{
 assert.equal(Object.keys(benches).length,6);
 for(const lab of Object.values(benches)){
  for(const c of lab.controls){
   for(const v of c.options?c.options.keys():[c.min,c.value,c.max]){
    const s={...state(lab),[c.key]:v};
    assert.doesNotMatch(lab.draw(s),/NaN|Infinity|undefined/);
    assert.equal(lab.read(s).length,3);
    for(const meter of lab.read(s))assert.doesNotMatch(meter.value,/NaN|Infinity|undefined/);
   }
  }
 }
});
test('Hooke region, non-proportional extension and moment balance',()=>{
 assert.deepEqual(read('spring',{mass:400}),['4.0','10.0','4.0']);
 assert.deepEqual(read('spring',{mass:600}),['6.0','13.6','7.6']);
 assert.deepEqual(read('moments',{left:3,right:4,d1:40,d2:30}),['1.20','1.20','0.00']);
});
test('heating reproduces displayed rise and distinguishes heat loss',()=>{
 const s={material:0,mass:1,power:30,time:180,loss:0};
 assert.deepEqual(read('heat',s),['5400','6.00','900']);
 assert.deepEqual(read('heat',{...s,loss:1}),['5400','5.18','1042']);
 assert.equal(read('heat',{...s,time:0})[2],'—');
});
test('lens at twice f, focus, and inside f',()=>{
 assert.deepEqual(read('lens',{u:24,f:12}),['24.0','-1.00','4.0']);
 assert.deepEqual(read('lens',{u:12,f:12}),['∞','—','—']);
 assert.deepEqual(read('lens',{u:8,f:12}),['-24.0','3.00','12.0']);
});
test('wire obeys R = ρL/A and meter readings obey Kirchhoff within precision',()=>{
 for(const length of [10,40,80,100]){
  const [v,i,r]=read('wire',{length,material:0,area:.05}).map(Number);
  assert.ok(Math.abs(.098*length-r)<1e-9);
  assert.ok(Math.abs(v+5*i-1.5)<.00031);
 }
});
test('induction vanishes at rest and changes sign under reversal',()=>{
 const s={speed:20,position:-3,turns:100,pole:0};
 const emf=overrides=>+read('induction',{...s,...overrides})[0];
 assert.ok(emf({})<0);
 assert.equal(emf({speed:0}),0);
 assert.equal(emf({speed:-20}),-emf({}));
 assert.equal(emf({pole:1}),-emf({}));
 assert.ok(Math.abs(emf({turns:200})-2*emf({}))<.02);
});
test('pendulum records single timings, arbitrary lengths and repeated measurements',()=>{
 const a=M.timing(.20,9,10),b=M.timing(.20,4.51,5);
 assert.equal(a.T,.9);assert.equal(b.square,(4.51/5)**2);
 const stats=M.repeats([a,b],.20,'T');
 assert.ok(Math.abs(stats.mean-.901)<1e-10);
 assert.ok(Math.abs(stats.halfRange-.001)<1e-10);
 assert.equal(M.fit([a,b],'square'),null);
 const rows=[.2,.35,.5,.65,.8,1].map(L=>M.timing(L,M.time(L,10,()=>.5),10));
 const fit=M.fit(rows,'square');
 assert.ok(Math.abs(4*Math.PI**2/fit.m-9.81)<.02);
 assert.ok(Math.abs(fit.c)<.005)
});
test('wire readings use instrument resolution and include contact resistance',()=>{
 const rows=[.25,.37,.37,.75].map(L=>M.wire(L,()=>.5));
 const [a,,,b]=rows;
 assert.deepEqual(a,{L:.25,v:.54,i:.191,resistance:.54/.191});
 assert.deepEqual(b,{L:.75,v:.91,i:.118,resistance:.91/.118});
 const fit=M.fit(rows,'resistance');
 assert.ok(Math.abs(fit.m-9.8)<.1);
 assert.ok(Math.abs(fit.c-.40)<.05);
 assert.equal(M.repeats(rows,.37,'resistance').halfRange,0)
});
