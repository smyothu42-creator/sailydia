import test from 'node:test';
import assert from 'node:assert/strict';
import {createStory,validateStory,monthDate,assignPhoto,shuffledTiles,swapTiles,dateLabelMm,togetherClock} from './story-data.js';
test('Burmese date labels and the keepsake clock stay on confirmed dates',()=>{
 assert.equal(dateLabelMm('2022-12-01'),'၁ ဒီဇင်ဘာ ၂၀၂၂');
 assert.equal(dateLabelMm(''),'');
 const before=togetherClock('2022-12-01','2026-12-01',new Date(2026,10,30,12));
 assert.deepEqual(before,{elapsed:1460,today:false,next:'2026-12-01',remaining:1});
 const on=togetherClock('2022-12-01','2026-12-01',new Date(2026,11,1,9));
 assert.equal(on.elapsed,1461);assert.equal(on.today,true);assert.equal(on.remaining,0);
 const after=togetherClock('2022-12-01','2026-12-01',new Date(2026,11,2,9));
 assert.equal(after.today,false);assert.equal(after.next,'2027-12-01');assert.equal(after.remaining,364);
 assert.equal(togetherClock('','',new Date()),null);
});
test('48 monthly dates retain original day and fourth anniversary, including leap years',()=>{
 assert.equal(monthDate('2023-01-31',1),'2023-02-28');
 assert.equal(monthDate('2023-01-31',2),'2023-03-31');
 assert.equal(monthDate('2024-02-29',12),'2025-02-28');
 assert.equal(monthDate('2024-02-29',48),'2028-02-29');
 assert.equal(monthDate('2022-12-31',2),'2023-02-28');
 assert.equal(monthDate('',1),'');
 assert.equal(monthDate('2023-02-29',1),'');
});
test('story backup preserves 96 messages and year assignments without importing unsafe fields',()=>{
 const story=createStory();story.years.forEach(year=>year.photoIds=[]);assert.equal(story.months.length,48);
 story.months[47].messageA='A real supplied message';story.months[47].messageB='A reply';
 const assigned=assignPhoto(story,'photo-001',1);assigned.untrusted='ignored';
 const saved=validateStory(JSON.parse(JSON.stringify(assigned)));
 assert.equal(saved.untrusted,undefined);assert.deepEqual(saved.months,story.months);
 assert.deepEqual(saved.years[0].photoIds,['photo-001']);
 assert.deepEqual(validateStory(assignPhoto(saved,'photo-001',4)).years.map(year=>year.photoIds),[[],[],[],['photo-001']]);
 assert.throws(()=>validateStory({...saved,coverId:'https://example.com/personal.jpg'}));
 const duplicate=structuredClone(saved);duplicate.years[1].photoIds=['photo-001'];assert.throws(()=>validateStory(duplicate));
 assert.throws(()=>validateStory({...saved,months:saved.months.slice(1)}));
});
test('swap puzzle shuffles a complete permutation and reverses a pair of moves',()=>{
 for(const size of [3,4]){const tiles=shuffledTiles(size,()=>0.5);assert.equal(new Set(tiles).size,size*size);assert.notDeepEqual(tiles,Array.from({length:size*size},(_,index)=>index));assert.deepEqual(swapTiles(swapTiles(tiles,0,1),0,1),tiles);}
});
test('supplied story uses confirmed dates, all photos and only available source letters',()=>{
 const story=validateStory(createStory());
 assert.equal(story.startDate,'2022-12-01');assert.equal(story.anniversaryDate,'2026-12-01');
 assert.equal(story.months.filter(month=>month.messageA&&month.messageB).length,32);
 assert.equal(story.months.filter(month=>month.messageA).length+story.months.filter(month=>month.messageB).length,64);
 const assigned=story.years.flatMap(year=>year.photoIds);assert.equal(assigned.length,193);assert.equal(new Set(assigned).size,193);
 assert.equal(story.photoOrderProvisional,true);assert.equal(story.anniversaryDraft,true);
});
