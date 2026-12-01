import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,validateDraft,relationshipDates,validDate,loadDraft} from './data.js';
test('backup round-trip preserves complete draft and drops unknown properties',()=>{
 const d=structuredClone(defaults); d.to='Test recipient'; d.untrusted='ignored';
 const restored=validateDraft(JSON.parse(JSON.stringify(d)));
 assert.equal(restored.to,'Test recipient');assert.equal(restored.untrusted,undefined);assert.deepEqual(restored.memories,defaults.memories);
});
test('imports reject executable URLs, invalid answers and duplicate plan IDs',()=>{
 const d=structuredClone(defaults);d.memories[0].image='javascript:alert(1)';assert.throws(()=>validateDraft(d));
 d.memories[0].image='';d.questions[0].answer=9;assert.throws(()=>validateDraft(d));
 d.questions[0].answer=0;d.plans.push({...d.plans[0]});assert.throws(()=>validateDraft(d));
});
test('calendar validation and leap-day anniversary stay valid',()=>{
 assert.equal(validDate('2025-02-29'),false);assert.equal(validDate('2024-02-29'),true);
 assert.deepEqual(relationshipDates('2024-02-29',new Date(2025,1,28,12)),{days:365,until:0});
 assert.deepEqual(relationshipDates('2024-02-29',new Date(2025,2,1,12)),{days:366,until:364});
 assert.equal(relationshipDates('2030-01-01',new Date(2026,1,1)),null);
});
test('day arithmetic stays whole across DST boundaries and today is zero',()=>{
 assert.deepEqual(relationshipDates('2026-03-07',new Date(2026,2,9,12)),{days:2,until:363});
 assert.deepEqual(relationshipDates('2026-11-29',new Date(2026,10,29,23)),{days:0,until:0});
});
test('damaged local drafts recover with a visible warning',()=>{
 globalThis.localStorage={getItem:()=>'{broken'};
 const result=loadDraft();assert.equal(result.data.version,1);assert.ok(result.warning);
 delete globalThis.localStorage;
});
