import test from 'node:test';
import assert from 'node:assert/strict';
import parts from '../board-parts.js';
import signals from '../board-signals.js';
import solver from '../board-solver.js';
import equations from '../board-equations.js';

function sample(sheet,phase=.25,select=()=>true){
 const solution=signals.analyse(sheet.parts,sheet.wires).at(phase);
 const loop=solver.loopChoices(solution).choices.find(select);
 assert.ok(loop);
 return (reverse=false)=>{
  const terms=reverse?loop.terms.slice().reverse().map(t=>({...t,sign:-t.sign,v:-t.v})):loop.terms;
  return equations.kvl(terms,sheet.parts,solution.readings)
 }
}

test('KVL keeps emf left and loads right in either direction, omitting ideal links',()=>{
 const eq=sample(parts.example('series'));
 assert.deepEqual(eq(),{
  formula:'ε<sub>B1</sub> = V<sub>R1</sub> + V<sub>R2</sub>',numeric:'6 = 2 + 4'
 });
 assert.deepEqual(eq(true),{
  formula:'−ε<sub>B1</sub> = −V<sub>R2</sub> − V<sub>R1</sub>',numeric:'−6 = −4 − 2'
 })
});

test('source-free loops retain opposite signs for the parallel loads',()=>{
 const eq=sample(parts.example('mixed'),0,l=>l.terms.some(t=>t.id==='L2')&&l.terms.some(t=>t.id==='R1'));
 const {formula,numeric}=eq();
 assert.ok(formula.startsWith('0 = '));
 assert.ok(formula.includes('V<sub>R1</sub>')&&formula.includes('V<sub>L2</sub>'));
 assert.match(numeric,/^0 = (?:2 − 2|−2 \+ 2)$/)
});

test('a stored drawing with a load wired backwards retains its original voltage reference',()=>{
 const sheet=parts.example('series');
 sheet.wires=sheet.wires.map(w=>w.map(t=>t==='R2:0'?'R2:1':t==='R2:1'?'R2:0':t));
 const eq=sample(sheet);
 assert.deepEqual(eq(),{
  formula:'ε<sub>B1</sub> = V<sub>R1</sub> − V<sub>R2</sub>',numeric:'6 = 2 − (−4)'
 })
});

test('opposing batteries keep signed emfs, a potentiometer has separate sections',()=>{
 const two=sample(parts.example('two'),0,l=>l.terms.filter(t=>t.id.startsWith('B')).length===2);
 assert.equal(two().formula,'−ε<sub>B1</sub> + ε<sub>B2</sub> = V<sub>R2</sub> − V<sub>R1</sub>');
 assert.equal(two().numeric,'−9 + 6 = 2 − 5');
 const divider=sample(parts.example('divider'));
 assert.equal(divider().formula,'ε<sub>B1</sub> = V<sub>P1a</sub> + V<sub>P1b</sub>')
});

test('internal voltage loss is counted separately from the emf',()=>{
 const eq=sample(parts.example('internal'));
 assert.deepEqual(eq(),{
  formula:'ε<sub>E1</sub> = V<sub>RV1</sub> + V<sub>r,E1</sub>',numeric:'1.5 = 1.25 + 0.25'
 });
 assert.equal(eq(true).numeric,'−1.5 = −1.25 − 0.25')
});

test('AC uses instantaneous voltages and distinguishes rounded results',()=>{
 const ac=parts.example('ac');
 const positive=sample(ac,.25),negative=sample(ac,.75);
 assert.equal(sample(ac,0)().numeric,'0 = 0');
 assert.equal(positive().numeric,'−8.485 = −8.485');
 assert.equal(negative().numeric,'−(−8.485) = −(−8.485)');
 ac.parts.find(p=>p.type==='ac').r=10;
 assert.equal(sample(ac,.25)(true).numeric,'8.485 = 6.364 + 2.121');
 assert.match(sample(parts.example('fullwave'))().numeric,/≈/)
});

test('a current source contributes terminal voltage, unavailable values stay unknown',()=>{
 const loads=[{type:'current',id:'I1'},{type:'lamp',id:'L1'}];
 const terms=[{id:'I1',partId:'I1',sign:-1,v:-3},{id:'L1',partId:'L1',sign:1,v:3}];
 assert.equal(equations.kvl(terms,loads,{}).formula,'V<sub>I1</sub> = V<sub>L1</sub>');
 terms[1].v=null;
 assert.equal(equations.kvl(terms,loads,{}).numeric,'—')
});
