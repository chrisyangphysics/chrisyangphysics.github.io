import test from 'node:test';
import assert from 'node:assert/strict';
import board from '../board-parts.js';
import signals from '../board-signals.js';
import measurements from '../board-measurements.js';
import flow from '../board-flow.js';

function close(actual,expected,where){
 assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<1e-12,
  where+' expected '+expected+' A, got '+actual+' A')
}
const part=(type,id,value)=>board.make(type,id,0,0,0,value);
const route=(net,amp,...pts)=>({net,amp,points:pts.map(([x,y])=>({x,y}))});

test('shared leads add signed currents only over their common span',()=>{
 const result=flow.spans([
  route('A',.2,[0,0],[100,0]),route('A',.1,[60,0],[0,0]),route('A',.2,[100,0],[80,0])
 ]);
 assert.equal(result.ambiguous,false);
 assert.deepEqual(result.runs.map(r=>[r.a[0],r.b[0],r.amp]),[[0,60,.1],[60,80,.2]]);
 const crossing=flow.spans([route('A',1,[0,2],[10,2]),route('B',-2,[4,0],[4,4])]);
 assert.equal(crossing.ambiguous,false);
 assert.equal(flow.trails(crossing.runs).length,2)
});

test('overlaid different nets suppress just the ambiguous span, even with a zero-current lead',()=>{
 const result=flow.spans([route(1,-1,[4,50],[4,0]),route(2,0,[4,15],[4,30])]);
 assert.equal(result.ambiguous,true);
 assert.deepEqual(flow.trails(result.runs),[{d:'M4,0L4,15',amp:1},{d:'M4,30L4,50',amp:1}])
});

test('dashes follow a continuous path around elbows and change direction with the current',()=>{
 for(const sign of [1,-1]){
  const {runs}=flow.spans([route('node',sign,[40,0],[0,0],[0,100],[20,100])]);
  assert.deepEqual(flow.trails(runs),[{d:'M20,100L0,100L0,0L40,0',amp:-sign}])
 }
});

test('an ideal voltmeter lead stays still beside large opposing currents',()=>{
 const sheet={parts:[part('battery','B1',6000),part('resistor','R1',.001),part('resistor','R2',99999),part('voltmeter','V1')],
  wires:[['V1:0','B1:0'],['B1:1','V1:1'],['B1:0','R1:0'],['B1:0','R2:0'],['B1:1','R1:1'],['B1:1','R2:1']]};
 const model=signals.analyse(sheet.parts,sheet.wires);
 const solution=model.at(0);
 assert.equal(solution.error,null);
 for(const dir of [1,-1]){
  if(dir<0)sheet.wires.forEach(w=>w.reverse());
  const {wireFlow}=measurements.analyse(sheet,solution);
  assert.equal(wireFlow(0),0);assert.equal(wireFlow(1),0);
  close(wireFlow(3),dir*6000/99999,'small branch')
 }
});
function sample(sheet){
 const model=signals.analyse(sheet.parts,sheet.wires);
 return (phase=0,error=null)=>{
  const solution=model.at(phase);
  assert.equal(solution.error,error);
  const {wireFlow}=measurements.analyse(sheet,solution);
  const incoming=new Map(),flows=new Map();
  sheet.wires.forEach(([a,b],i)=>{
   const amps=wireFlow(i);
   incoming.set(a,(incoming.get(a)??0)-amps);
   incoming.set(b,(incoming.get(b)??0)+amps);
   flows.set(a+' '+b,amps);flows.set(b+' '+a,-amps)
  });
  // Verify every physical terminal, including junctions and the wiper, before
  // comparing individual wires with analytical values from the circuit.
  if(!error)for(const p of sheet.parts){
   const r=solution.readings[p.id];
   const values=p.type==='junction'?[0]:r.currents??[r.i,-r.i];
   values.forEach((v,k)=>{
    const id=p.id+':'+k;
    close(incoming.get(id)??0,v,sheet.key+' '+phase+' '+id)
   })
  }
  return (from,to,amps)=>close(flows.get(from+' '+to),amps,from+' → '+to+' at '+phase)
 }
}

test('a three-branch circuit preserves current after splitting a wire and stops when opened',()=>{
 const sheet=board.example('mixed');
 const index=sheet.wires.findIndex(([a,b])=>a==='J1:0'&&b==='J3:0');
 sheet.parts.push(part('junction','J5'));
 sheet.wires.splice(index,1,['J1:0','J5:0'],['J5:0','J3:0']);
 for(const [reversed,closed] of [[false,true],[true,true],[false,false]]){
  if(reversed)sheet.wires.forEach(w=>w.reverse());
  sheet.parts.find(p=>p.id==='S1').closed=closed;
  const check=sample(sheet)(),v=closed?2:0; // 20 Ω series with 10 Ω equivalent
  check('A1:1','J1:0',v/10);
  check('J1:0','L2:0',v/20);
  check('J1:0','J5:0',v/20);
  check('J5:0','J3:0',v/20);
  check('J3:0','A2:0',v/30);
  check('J3:0','A3:0',v/60);
  check('J2:0','L1:0',v/10)
 }
});

test('a weaker source can absorb current while the shared load stays forward biased',()=>{
 const sheet=board.example('two');
 for(const emf of [6,1]){
  sheet.parts.find(p=>p.id==='B2').value=emf;
  const v=(9/30+emf/60)/(1/30+1/60+1/20),check=sample(sheet)();
  check('B1:0','R1:0',(9-v)/30);
  check('B2:0','R2:0',(emf-v)/60);
  check('J1:0','R2:1',(v-emf)/60);
  check('J1:0','R3:0',v/20)
 }
});

test('both galvanometer leads reverse across the bridge balance point',()=>{
 const sheet=board.example('bridge');
 for(const resistance of [50,100,200]){
  sheet.parts.find(p=>p.id==='RV1').value=resistance;
  const v=6*(1/30+1/50)/(1/30+1/50+1/60+1/resistance);
  const amps=(6-v)/30-v/60,check=sample(sheet)();
  check('J3:0','G1:0',amps);check('G1:1','J4:0',amps);
  check('B1:0','J1:0',(6-v)*(1/30+1/50))
 }
});

test('a loaded potentiometer divides the incoming current between its end and tap',()=>{
 const sheet=board.example('divider');
 sheet.parts.push(part('resistor','R1',50));
 sheet.wires.push(['P1:2','R1:0'],['R1:1','J1:0']);
 for(const [ratio,input,tap] of [[0,.18,.12],[.5,.08,.04],[1,.06,0]]){
  sheet.parts.find(p=>p.id==='P1').ratio=ratio;
  const check=sample(sheet)();
  check('S1:1','P1:0',input);check('P1:1','J1:0',input-tap);
  check('P1:2','R1:0',tap);check('P1:2','V1:0',0)
 }
});

test('undetermined parallel paths leave the incoming and outgoing current intact',()=>{
 const sheet={
  parts:[part('battery','B1'),part('resistor','R1'),part('junction','J1'),part('junction','J2'),
   part('ammeter','A1'),part('ammeter','A2')],
  wires:[['B1:0','J1:0'],['J1:0','A1:0'],['J1:0','A2:0'],['A1:1','J2:0'],['A2:1','J2:0'],
   ['J2:0','R1:0'],['R1:1','B1:1']]
 };
 for(const reversed of [false,true]){
  if(reversed)sheet.wires.forEach(w=>w.reverse());
  const check=sample(sheet)(0,'indeterminate');
  const solve=signals.analyse(sheet.parts,sheet.wires).at(0);
  const {wireCurrent}=measurements.analyse(sheet,solve);
  assert.equal(wireCurrent(1),null);
  assert.equal(wireCurrent(2),null);
  close(wireCurrent(0),reversed?-.2:.2,'common wire');
  check('B1:0','J1:0',.2);check('J2:0','R1:0',.2);
  for(const id of ['A1','A2']){
   check('J1:0',id+':0',0);check(id+':1','J2:0',0)
  }
 }
});

test('a loop of bare wires carries no invented split and an isolated circuit is independent',()=>{
 const sheet=board.example('parallel');
 sheet.parts.push(part('junction','J3'),part('junction','J4'),part('cell','E1'),part('resistor','R3'));
 sheet.wires.push(['J1:0','J3:0'],['J3:0','J4:0'],['J4:0','J1:0'],['E1:0','R3:0'],['E1:1','R3:1']);
 const check=sample(sheet)();
 check('A1:1','J1:0',.3);check('J1:0','A2:0',.2);check('J1:0','A3:0',.1);
 check('J1:0','J3:0',0);check('J3:0','J4:0',0);check('J4:0','J1:0',0);
 check('E1:0','R3:0',.05)
});

test('RC and RL wire direction follows phase-shifted current through voltage zero',()=>{
 const omega=2*Math.PI*50;
 for(const [key,x] of [['rc',-1/(omega*.0001)],['rl',omega*.1]]){
  const at=sample(board.example(key));
  for(let degree=0;degree<360;degree+=5){
   const t=degree*Math.PI/180,check=at(degree/360);
   const amps=6*Math.SQRT2*(30*Math.sin(t)-x*Math.cos(t))/(30**2+x**2);
   check('AC1:0','J1:0',amps);check('J4:0','J2:0',amps);check('J3:0','Y2:0',0)
  }
 }
});

test('rectifier wires switch diode paths at the threshold and preserve load polarity',()=>{
 const half=sample(board.example('halfwave')),full=sample(board.example('fullwave'));
 for(let degree=0;degree<360;degree++){
  const v=6*Math.SQRT2*Math.sin(degree*Math.PI/180);
  const a=half(degree/360),b=full(degree/360);
  const halfLoad=Math.max(0,(v-.7)/110),load=Math.max(0,(Math.abs(v)-1.4)/120);
  a('AC1:0','J1:0',halfLoad);a('J3:0','R1:0',halfLoad);
  b('AC1:0','J5:0',Math.sign(v)*load);b('J4:0','R1:0',load);
  b('J1:0','D1:0',v>0?load:0);b('J3:0','D4:0',v>0?load:0);
  b('J2:0','D2:0',v<0?load:0);b('J3:0','D3:0',v<0?load:0);
  b('R1:0','Y2:0',0);b('J5:0','Y1:0',0)
 }
});
