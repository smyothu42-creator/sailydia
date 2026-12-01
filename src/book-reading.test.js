import test from 'node:test';
import assert from 'node:assert/strict';
import {createStory,monthDate} from './story-data.js';
import {letterExcerpt,readingLetters} from './book-reading.js';

test('quiet reader preserves all 64 real messages, their exact text and all five uncertainty flags',()=>{
 const story=createStory(),before=JSON.stringify(story),letters=readingLetters(story),historical=letters.filter(letter=>letter.id!=='anniversary');
 assert.equal(historical.length,64);assert.equal(historical.filter(letter=>letter.review).length,5);
 for(const letter of historical){const number=Number(letter.spreadId.split('-')[1]),month=story.months[number-1];assert.equal(letter.text,month[letter.side===0?'messageA':'messageB']);assert.equal(letter.date,monthDate(story.startDate,number));assert.equal(letter.from,letter.side===0?story.nameA:story.nameB);assert.equal(letter.draft,false);}
 assert.equal(JSON.stringify(story),before);
 assert.equal(letters.at(-1).text,story.anniversaryMessage);assert.equal(letters.at(-1).draft,true);
 assert.equal(new Set(letters.map(letter=>letter.id)).size,65);
});
test('keepsake cards and shelves show a verbatim opening instead of the whole letter',()=>{
 assert.equal(letterExcerpt(''),'');
 assert.equal(letterExcerpt('ခဏလေးပဲ။'),'ခဏလေးပဲ။');
 const source='မင်းကို သတိရတယ်။ '.repeat(20);
 const excerpt=letterExcerpt(source,60);
 assert.ok(excerpt.endsWith('…'));
 assert.ok(excerpt.length<=61);
 assert.ok(source.startsWith(excerpt.slice(0,-1).trimEnd()));
 const emoji='က'.repeat(59)+'😀'.repeat(4);
 const safe=letterExcerpt(emoji,60);
 const last=safe.charCodeAt(safe.length-2);
 assert.ok(!(last>=0xd800&&last<=0xdbff),'excerpt must not end on half an emoji');
});
test('reader handles missing messages and an empty anniversary without inventing replacement letters',()=>{
 const story=createStory();story.months=story.months.map(month=>({...month,messageA:'',messageB:''}));story.anniversaryMessage='';assert.deepEqual(readingLetters(story),[]);
 story.months[0].messageB='မူရင်းစာ\n\nအသစ်မဖန်တီးပါ။';const [letter]=readingLetters(story);assert.equal(letter.id,'month-1-1');assert.equal(letter.from,story.nameB);assert.equal(letter.text,story.months[0].messageB);
});
