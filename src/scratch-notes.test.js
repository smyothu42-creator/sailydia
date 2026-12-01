import test from 'node:test';
import assert from 'node:assert/strict';
import {SCRATCH_TOPICS} from './scratch-notes.js';

test('scratch topics are distinct, clearly drafted and readable on one card',()=>{
 assert.ok(SCRATCH_TOPICS.length>=4);
 const ids=new Set(SCRATCH_TOPICS.map(topic=>topic.id)),labels=new Set(SCRATCH_TOPICS.map(topic=>topic.label));
 assert.equal(ids.size,SCRATCH_TOPICS.length);
 assert.equal(labels.size,SCRATCH_TOPICS.length);
 for(const topic of SCRATCH_TOPICS){
  assert.ok(topic.label.trim().length>0);
  assert.equal(topic.draft,true);
  assert.ok(topic.body.trim().length>=40,`${topic.id} must be a real note`);
  assert.ok(topic.body.length<=220,`${topic.id} must stay short enough to scratch open`);
  assert.ok(!/TODO|placeholder|မူကြမ်းထည့်ရန်/i.test(topic.body));
 }
});
