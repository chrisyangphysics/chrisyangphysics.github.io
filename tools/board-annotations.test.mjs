import test from 'node:test';
import assert from 'node:assert/strict';
import notes from '../board-notes.js';

test('notations and manual arrows survive a drawing round trip without live SVG data',()=>{
 const items=[
  {kind:'text',ink:0,text:notes.subscript('I1 + I_2 + V10'),points:[[30,30]]},
  {kind:'arrow',ink:1,points:[[80,80],[80,30]]},
  {kind:'pen',ink:2,points:[[10,40],[45,25],[70,15]]}
 ];
 assert.deepEqual(notes.validate(JSON.parse(JSON.stringify(items))),items);
 const svg=notes.markup(items,'white');
 assert.match(svg,/I₁ \+ I₂ \+ V₁₀/);
 assert.match(svg,/rotate\(-90\)/);
 assert.match(svg,/M10,40 L45,25 L70,15/);
 assert.doesNotMatch(svg,/data-note|transparent/);
 assert.match(notes.markup(items,'black',true),/data-note="2"/)
});

test('untrusted note files cannot inject text, attributes, coordinates or excessive strokes',()=>{
 const item={kind:'text',text:'<script> & </script>',points:[[0,2]],ink:0};
 const svg=notes.markup(notes.validate([item]),'white');
 assert.ok(!svg.includes('<script>')&&svg.includes('&lt;script&gt; &amp;'));
 for(const bad of [{kind:'x'},{points:[[Infinity,0]]},{points:[['1" x="1',2]]},{ink:4},{text:'a'.repeat(33)},
   {points:[[0,841]]},{kind:'arrow'},{kind:'pen',points:Array(401).fill([1,1])}])
  assert.throws(()=>notes.validate([{...item,...bad}]));
 assert.deepEqual(notes.validate(undefined),[]);
 assert.throws(()=>notes.validate(Array(101).fill(item)))
});

test('moving ink stays inside the sheet and a diagonal annotation leaves the corners free',()=>{
 const arrow={kind:'arrow',ink:0,points:[[0,0],[260,260]]};
 const boxes=notes.obstacles([arrow]);
 assert.ok(boxes.length>1&&boxes.every(b=>b.bottom-b.top<50));
 const moved=notes.move(arrow,2000,-2000);
 assert.deepEqual(moved.points,[[990,-270],[1250,-10]]);
 assert.deepEqual(notes.validate([moved]),[moved]);
 assert.deepEqual(arrow.points,[[0,0],[260,260]])
});
