import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import solver from '../board-solver.js';
import board from '../board-parts.js';

const {solve}=solver;
const part=(id,type,value,options)=>({id,type,value,...options});
const source=part('V1','battery',6);
const resistor=(id,value)=>part(id,'resistor',value);
const parallel=(a,b)=>[[a+':0',b+':0'],[a+':1',b+':1']];
const series=(a,b,c)=>[[a+':0',b+':0'],[b+':1',c+':0'],[c+':1',a+':1']];
const close=(actual,expected)=>assert.ok(
 Number.isFinite(actual)&&Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected
);
function check(result,n){
 assert.equal(result.error,null);
 if(n!==undefined)assert.equal(result.loops.length,n);
 for(const node of result.nodes){
  assert.ok(Number.isFinite(node.v));
  for(const t of node.terms)assert.ok(Number.isFinite(t.i));
  close(node.terms.reduce((sum,t)=>sum+t.i,0),0)
 }
 for(const loop of result.loops){
  for(const t of loop.terms)assert.ok(Number.isFinite(t.v));
  close(loop.terms.reduce((sum,t)=>sum+t.v,0),0)
 }
 return result.readings
}

test('plain script with no browser or module dependencies',()=>{
 const source=readFileSync(new URL('../board-solver.js',import.meta.url),'utf8');
 const blank=vm.runInNewContext(source+'\nboardSolver.solve([],[])');
 assert.equal(blank.error,null);
 assert.equal(blank.nodes.length,0)
});

test('the editable examples use ordinary solver parts and obey both laws',()=>{
 const sample=key=>{
  const {parts,wires}=board.example(key);
  return check(solve(parts,wires))
 };
 for(const key of Object.keys(board.examples))sample(key);
 const parallel=sample('parallel');
 close(parallel.A1.i,.3);close(parallel.A2.i,.2);close(parallel.A3.i,.1);
 const series=sample('series');
 close(series.V1.v,2);close(series.R2.v,4);
 close(sample('two').R3.v,4);
 close(sample('bridge').G1.i,0);
 close(sample('divider').V1.v,3);
 close(sample('sensor').V1.v,3);
 close(sample('led').LED1.i,4/210);
 close(sample('internal').V1.v,1.25)
});

test('series loop, reference node, polarity, voltmeter and open switch',()=>{
 const parts=[source,resistor('R1',2),resistor('R2',4),part('V2','voltmeter'),part('S1','switch')];
 const wires=[...series('V1','R1','R2'),...parallel('R2','V2'),...parallel('R1','S1')];
 const circuit=solve(parts,wires),r=check(circuit,1);
 close(circuit.nodes.find(n=>n.terminals.includes('V1:1')).v,0);
 close(r.V1.i,-1);close(r.R1.i,1);close(r.R2.v,4);
 close(r.V2.v,4);close(r.V2.i,0);close(r.S1.v,2);close(r.S1.i,0);
 parts.at(-1).closed=true;
 const on=check(solve(parts,wires),2);
 close(on.S1.i,1.5);close(on.R1.i,0);close(on.V2.v,6)
});

test('junctions, duplicate links, two loops and signs at a split',()=>{
 const result=solve([source,resistor('R1',3),resistor('R2',6),part('J1','junction')],[
  ['V1:0','J1:0'],['J1:0','R1:0'],['R2:0','J1:0'],['V1:0','R2:0'],
  ['V1:1','R1:1'],['V1:1','R2:1']
 ]);
 const r=check(result,2);
 assert.equal(result.nodes.length,2);
 close(r.V1.i,-3);close(r.R1.i,2);close(r.R2.i,1);
 assert.equal(result.nodes[0].terms.length,3)
});

test('KVL menu follows lamp rewiring and includes non-basis paths exactly once',()=>{
 const {parts,wires}=board.example('parallel');
 parts.push(board.make('lamp','L1',300,420),board.make('lamp','L2',300,200));
 wires.splice(wires.findIndex(w=>w.includes('B1:1')),1);
 wires.push(['A1:1','L2:1'],['L2:0','L1:1'],['J2:0','L1:1']);
 function verify(rank,count){
  const result=solve(parts,wires);
  check(result,rank);
  const {choices}=solver.loopChoices(result);
  assert.equal(choices.length,count);
  const keys=new Set(choices.map(({terms})=>{
   close(terms.reduce((s,t)=>s+t.v,0),0);
   return terms.map(t=>t.id).sort().join(' ')
  }));
  assert.equal(keys.size,count);
  return keys
 }
 assert.ok(verify(2,3).has('A3 L2 R2'));
 wires.push(['L1:0','B1:1']);
 const closed=verify(3,6);
 for(const path of ['A1 B1 L1 L2 S1','A1 A2 B1 L1 R1 S1','A1 A3 B1 L1 R2 S1'])assert.ok(closed.has(path));
 parts.find(p=>p.id==='S1').closed=false;
 verify(2,3)
});
test('parallel multigraph bounds display while retaining independent loops',()=>{
 const loads=Array.from({length:18},(_,i)=>resistor('R'+(i+1),20));
 const result=solve([source,...loads],loads.flatMap(p=>parallel(source.id,p.id)));
 const menu=solver.loopChoices(result);
 assert.equal(menu.choices.length,128);assert.ok(menu.truncated);
 assert.deepEqual(menu.choices.slice(0,18),result.loops)
});
test('balanced Wheatstone bridge has three independent loops',()=>{
 const parts=[source,...[10,20,30,60].map((v,j)=>resistor('R'+(j+1),v)),part('G1','galvanometer')];
 const r=check(solve(parts,[...series('V1','R1','R2'),...series('V1','R3','R4'),
  ['R1:1','G1:0'],['R3:1','G1:1']]),3);
 close(r.G1.i,0);close(r.V1.i,-4/15)
});

test('two islands, dangling probes, disconnected ammeter and open circuit',()=>{
 const parts=[source,part('B1','cell',1.5),resistor('R1',3),part('V2','voltmeter'),part('A1','ammeter')];
 const result=solve(parts,[...parallel('B1','R1'),['V1:0','V2:0'],['V2:1','B1:1']]);
 const r=check(result,1);
 assert.equal(new Set(result.nodes.map(n=>n.island)).size,3);
 assert.equal(r.V2.v,null);close(r.V2.i,0);
 close(r.V1.i,0);close(r.V1.v,6);close(r.B1.i,-.5);close(r.A1.i,0)
});

test('internal resistance, direct shorts and warning-only fuse',()=>{
 const real={...source,r:2};
 let r=check(solve([real,resistor('R1',4)],parallel('V1','R1')),1);
 close(r.V1.v,4);close(r.V1.i,-1);assert.equal(r.V1.shorted,false);
 const fuse=part('F1','fuse',1);
 r=check(solve([real,fuse],parallel('V1','F1')),1);
 close(r.V1.i,-3);close(r.V1.v,0);assert.ok(r.V1.shorted);assert.ok(r.F1.overload);
 assert.equal(solve([source],[['V1:0','V1:1']]).error,'short');
 assert.equal(solve([source,fuse],parallel('V1','F1')).error,'short');
 assert.equal(solve([source,part('S1','switch',0,{closed:true}),part('A1','ammeter')],
  series('V1','S1','A1')).error,'short')
});

test('incompatible EMFs and the undetermined current split of ideal parallel sources',()=>{
 const wires=[...parallel('V1','B1'),...parallel('V1','R1')];
 let result=solve([source,part('B1','supply',9),resistor('R1',3)],wires);
 assert.equal(result.error,'conflict');
 result=solve([source,part('B1','supply',6),resistor('R1',3)],wires);
 assert.equal(result.error,'indeterminate');
 assert.equal(result.readings.V1.i,null);assert.equal(result.readings.B1.i,null);
 close(result.readings.R1.i,2);
 close(result.readings.B1.v,6)
});

test('ideal parallel ammeters do not invalidate the total current',()=>{
 const result=solve([source,resistor('R1',10),part('A1','ammeter'),part('A2','ammeter')],
  [...series('V1','R1','A1'),...parallel('A1','A2')]);
 assert.equal(result.error,'indeterminate');
 assert.equal(result.readings.A1.i,null);assert.equal(result.readings.A2.i,null);
 close(result.readings.V1.i,-.6);close(result.readings.R1.i,.6)
});

test('constant current source, open return path and opposing current sources',()=>{
 const current=part('I1','current',.2);
 let r=check(solve([current,resistor('R1',50)],parallel('I1','R1')),1);
 close(r.I1.i,.2);close(r.I1.v,-10);close(r.R1.i,-.2);
 assert.equal(solve([current],[]).error,'open-current');
 r=check(solve([current,part('I2','current',-.2)],parallel('I1','I2')),0);
 assert.equal(r.I1.v,null);assert.equal(r.I2.v,null)
});

test('diode polarity, threshold, piecewise slope, back-to-back isolation and current drive',()=>{
 const d=part('D1','diode',.7),led=part('D2','led',2);
 let r=check(solve([source,d,resistor('R1',90)],series('V1','R1','D1')),1);
 close(r.D1.i,.053);close(r.D1.v,1.23);
 r=check(solve([source,d],[['V1:0','D1:1'],['V1:1','D1:0']]),0);
 close(r.D1.i,0);close(r.D1.v,-6);
 r=check(solve([{...source,value:2},led],parallel('V1','D2')),0);
 close(r.D2.i,0);close(r.D2.v,2);
 r=check(solve([source,led,d],[['V1:0','D1:0'],['D1:1','D2:1'],['V1:1','D2:0']]),0);
 close(r.D1.i,0);close(r.D2.i,0);assert.equal(r.D1.v,null);
 r=check(solve([part('I1','current',-.02),led],parallel('I1','D2')),1);
 close(r.D2.i,.02);close(r.D2.v,2.2);
 assert.equal(solve([part('I1','current',.02),led],parallel('I1','D2')).error,'open-current')
});

test('potentiometer two sections, endpoint ratios and loaded wiper KCL',()=>{
 const pot=part('P1','potentiometer',100,{ratio:.25});
 for(const ratio of [0,.25,.5,1]){
  const r=check(solve([source,{...pot,ratio},part('M1','voltmeter')],
   [...parallel('V1','P1'),['M1:0','P1:2'],['M1:1','P1:1']]),1);
  close(r.P1.i,.06);close(r.P1.v,6);close(r.P1.currents[2],0);
  close(r.M1.v,6*(1-ratio));close(r.P1.voltages[0],6*ratio)
 }
 const loaded=check(solve([source,pot,resistor('R1',75)],
  [...parallel('V1','P1'),['R1:0','P1:2'],['R1:1','P1:1']]),2);
 close(loaded.P1.i,.096);close(loaded.P1.currents[2],-.048);close(loaded.R1.v,3.6)
});

test('equivalent loads, malformed data and unknown connections',()=>{
 for(const type of ['rheostat','lamp','heater','motor','thermistor','ldr']){
  const r=check(solve([source,part('L1',type,120)],parallel('V1','L1')),1);
  close(r.L1.i,.05)
 }
 for(const invalid of [[source,source],[resistor('R1',-1)],[resistor('R1',Infinity)],[part('X1','unknown')]]){
  assert.equal(solve(invalid,[]).error,'invalid')
 }
 assert.equal(solve([source],[['V1:0','Z1:1']]).error,'invalid')
});
