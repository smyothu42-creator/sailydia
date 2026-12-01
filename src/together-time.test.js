import test from 'node:test';
import assert from 'node:assert/strict';
import {togetherTime} from './together-time.js';
test('anniversary clock counts actual calendar days, months and years in Yangon',()=>{
 const t=togetherTime('2022-12-01',new Date('2026-11-30T18:30:00Z'));
 assert.deepEqual(t,{days:1461,months:48,years:4,extraMonths:0,extraDays:0,time:'01:00:00'});
 assert.equal(togetherTime('2022-12-01',new Date('2026-11-30T16:00:00Z')).months,47);
});
test('month-end calendar clock clamps leap-month anniversaries',()=>{
 const t=togetherTime('2024-01-31',new Date('2024-02-29T06:00:00Z'));
 assert.equal(t.months,1);assert.equal(t.extraDays,0);
 assert.equal(togetherTime('2026-12-01',new Date('2025-01-01')).days,0);
});
