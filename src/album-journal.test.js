import test from 'node:test';
import assert from 'node:assert/strict';
import story from './story-content.json' with {type:'json'};
import {albumJournalNotes,journalExcerpt,journalPrints} from './album-journal.js';
test('album captions retain the supplied year and letter source without inventing photo dates',()=>{
 for(let year=0;year<4;year++){
  const notes=albumJournalNotes(story,year);assert.ok(notes.length>0&&notes.length<=3);
  for(const note of notes){assert.ok(note.number>year*12&&note.number<=(year+1)*12);const month=story.months[note.number-1];assert.ok(!month[note.side?'reviewB':'reviewA']);assert.ok(month[note.side?'messageB':'messageA'].replace(/\s+/g,' ').includes(note.text));assert.ok(note.text.includes(journalExcerpt(note.text,44).replace(/^…|…$/g,'')));}
 }
 assert.equal(journalExcerpt('တူတူ',20),'တူတူ');
});

test('journal side prints take five photos and prefer landscape ones without duplicating or cropping the hero',()=>{const images=[{id:'hero',width:600,height:900},{id:'portrait',width:400,height:600},{id:'landscape',width:900,height:600},{id:'wide',width:1000,height:600},{id:'square',width:600,height:600},{id:'tall',width:500,height:800},{id:'extra',width:700,height:500}];const result=journalPrints(images);assert.equal(result.hero.id,'hero');assert.equal(result.prints.length,5);assert.deepEqual(result.prints.map(photo=>photo.id),['landscape','extra','wide','portrait','square']);assert.deepEqual(journalPrints([]),{hero:undefined,prints:[]});});
