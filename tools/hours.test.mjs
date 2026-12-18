import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const ctx={};
runInNewContext(readFileSync(new URL('../hourly.js',import.meta.url),'utf8'),ctx);
const day='2026-12-19';
const buckets=(points,hour)=>Array.from(ctx.hourBuckets(points,day,hour));
test('local midnight, empty hours and future hours stay distinct',()=>{
 assert.deepEqual(buckets([],0),[0,...Array(23).fill(null)]);
 assert.deepEqual(buckets([{x:day+'T01:00:00Z',y:2},{x:day+' 03:00:00',y:1}],3),[0,2,0,1,...Array(20).fill(null)]);
 assert.deepEqual(buckets([],23),Array(24).fill(0));
});
test('reject wrong dates, future counts and missing data',()=>{
 for(const points of [null,[{x:'2026-12-18T23:00:00Z',y:2}],[{x:day+'T10:00:00Z',y:2}],[{x:day+'T05:00:00Z',y:-1}]])
  assert.throws(()=>buckets(points,9));
});
