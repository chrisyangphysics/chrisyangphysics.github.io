import {test} from 'node:test';
import assert from 'node:assert/strict';
import board from '../board-parts.js';
import signals from '../board-signals.js';

const close=(a,b,tol=1e-8)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<tol,a+' ≠ '+b);
const from=({parts,wires})=>signals.analyse(parts,wires);
const wire=(a,b)=>[[a+':0',b+':0'],[a+':1',b+':1']];
const element=(type,id,value)=>board.make(type,id,200,200,0,value);
function conservation(m){
 for(const t of [0,.01,.125,.25,.5,.55,.75,.99]){
  const s=m.at(t);
  assert.equal(s.error,null);
  for(const node of s.nodes)close(node.terms.reduce((a,b)=>a+b.i,0),0);
  for(const loop of s.loops)close(loop.terms.reduce((a,b)=>a+b.v,0),0)
 }
}
test('50 Hz CRO, open switch, reversal and meter RMS',()=>{
 const sheet=board.example('ac'),m=from(sheet),r=m.traces;
 conservation(m);close(m.frequency,50);close(r.Y1.v.rms,6);
 close(r.Y1.v.peak,6*Math.SQRT2);close(r.Y1.v.at(.75),-6*Math.SQRT2);
 close(r.Y1.i.rms,0);close(r.A1.i.rms,.2);close(r.AC1.power,-1.2);
 close(m.at(0).readings.A1.i,0);close(m.at(.25).readings.A1.i,.2*Math.SQRT2);
 sheet.parts.find(p=>p.type==='switch').closed=false;
 close(from(sheet).traces.A1.i.rms,0);
 sheet.wires=sheet.wires.map(w=>w.map(t=>t.startsWith('Y1:')?'Y1:'+(1-Number(t[3])):t));
 close(from(sheet).traces.Y1.v.at(.25),-6*Math.SQRT2);
 sheet.wires=sheet.wires.filter(w=>!w.includes('Y1:0'));
 assert.equal(from(sheet).traces.Y1.v,null)
});
test('series RC and RL gain, phase and conservation at multiple frequencies',()=>{
 for(const key of ['rc','rl'])for(const frequency of [10,50,5000]){
  const sheet=board.example(key);
  sheet.parts[0].frequency=frequency;
  const m=from(sheet),r=m.traces,omega=2*Math.PI*frequency;
  const x=key==='rc'?-1/(omega*.0001):omega*.1;
  close(r.Y2.v.rms,6*Math.abs(x)/Math.hypot(30,x));
  close(r.Y2.v.phase,Math.atan(30/x)*180/Math.PI);
  close(r.AC1.power+r.R1.power,0);close((r.C1||r.L1).power,0);conservation(m)
 }
});
test('a CRO does not load a DC circuit and does not connect floating nodes',()=>{
 const sheet=board.example('series');
 sheet.parts.push(element('cro','Y1'));
 assert.equal(from(sheet).traces.Y1.v,null);
 sheet.wires.push(...wire('Y1','R1'));
 const r=from(sheet).traces;close(r.Y1.v.at(.25),2);close(r.Y1.v.rms,2);close(r.A1.i.rms,.1);
 for(const [key,amps] of [['rc',0],['rl',.2]]){
  const dc=board.example(key);dc.parts[0]=element('supply','AC1',6);
  close(from(dc).traces.R1.i.rms,amps)
 }
});
test('AC plus DC offset and two phase-shifted sources',()=>{
 const parts=[element('ac','AC1',3),element('battery','B1',4),element('resistor','R1',10)];
 const wires=[['AC1:1','B1:0'],['R1:1','B1:1'],['AC1:0','R1:0']];
 const m=signals.analyse(parts,wires),r=m.traces.R1;
 close(r.v.mean,4);close(r.v.rms,5);close(r.power,2.5);close(r.v.at(.25),4+3*Math.SQRT2);conservation(m);
 parts[1]={...element('ac','B1',4),phase:90};
 const phase=signals.analyse(parts,wires);
 close(phase.traces.R1.v.rms,5);close(phase.traces.R1.v.at(0),4*Math.SQRT2);conservation(phase)
});
test('signed instantaneous currents at the tap of a loaded divider',()=>{
 const sheet=board.example('divider');
 sheet.parts[0]=element('ac','B1',6);
 sheet.parts.push(element('resistor','R1',50));sheet.wires.push(...wire('V1','R1'));
 const m=from(sheet);conservation(m);close(m.traces.V1.v.rms,2)
});
test('half-wave rectifier passes the forward half only and warns for smoothing',()=>{
 const sheet=board.example('halfwave'),m=from(sheet);
 assert.equal(m.traces.Y1.v.repeats,1);assert.equal(m.traces.Y2.v.repeats,1);
 close(m.traces.Y2.v.at(.25),(6*Math.SQRT2-.7)*100/110);
 close(m.traces.Y2.v.at(.75),0);close(m.traces.Y2.v.min,0);conservation(m);
 const reverse=sheet.wires.map(w=>w.map(t=>t==='D1:0'?'D1:1':t==='D1:1'?'D1:0':t));
 const inverted=from({...sheet,wires:reverse}).traces.Y2.v;
 close(inverted.max,0);close(inverted.at(.75),-m.traces.Y2.v.max);
 sheet.parts.push(element('capacitor','C1',.0001));sheet.wires.push(...wire('Y2','C1'));
 assert.equal(from(sheet).at(0).error,'nonlinear')
});
test('a full-wave bridge alternates pairs of diodes and keeps the load polarity',()=>{
 const sheet=board.example('fullwave'),m=from(sheet),r=m.traces;
 conservation(m);
 close(m.frequency*r.Y1.v.repeats,50);close(m.frequency*r.Y2.v.repeats,100);
 const current=(6*Math.SQRT2-2*.7)/(100+2*10);
 for(const [t,pair] of [[.25,['D1','D4']],[.75,['D2','D3']]]){
  const {readings}=m.at(t);
  for(const id of ['D1','D2','D3','D4'])close(readings[id].i,pair.includes(id)?current:0);
  close(readings.R1.i,current);close(r.Y2.v.at(t),current*100)
 }
 close(r.Y2.v.at(0),0);close(r.Y2.v.at(.5),0);close(r.Y2.v.min,0);
 const d=sheet.parts.find(p=>p.id==='D1');
 d.value=.5;
 assert.equal(from(sheet).traces.Y2.v.repeats,1);
 d.value=.7;
 sheet.parts.find(p=>p.id==='R1').value=50;
 const peak=(6*Math.SQRT2-1.4)*50/70;
 close(from(sheet).traces.Y2.v.max,peak);
 sheet.wires=sheet.wires.filter(w=>!w.includes('D1:0'));
 const broken=from(sheet);conservation(broken);
 close(broken.traces.Y2.v.at(.25),0);close(broken.traces.Y2.v.at(.75),peak);
 assert.equal(broken.traces.Y2.v.repeats,1)
});
test('short circuits are detected even at a zero crossing',()=>{
 const sheet=board.example('ac');
 sheet.wires.push(['AC1:0','AC1:1']);
 assert.equal(from(sheet).at(0).error,'short');
 sheet.parts[0].r=3;
 const r=from(sheet);assert.equal(r.at(0).readings.AC1.shorted,true);close(r.traces.AC1.i.rms,2)
});
