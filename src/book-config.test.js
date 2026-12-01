import test from 'node:test';
import assert from 'node:assert/strict';
import {createStory} from './story-data.js';
import {bookSpreads,letterIndex,readBookRoute} from './book-config.js';

function letterMonths(story){return story.months.filter(month=>month.messageA||month.messageB);}

test('the reading path is a four-year photo album, then a pause, a two-spread letters index and the closing',()=>{
 const story=createStory(),spreads=bookSpreads(story);
 assert.deepEqual(spreads.map(item=>item.kind),['opening','year','year','year','year','pause','letters','letters','closing']);
 assert.equal(spreads.some(item=>item.kind==='month'),false);
 assert.equal(readBookRoute('#book/year-3',spreads),'year-3');
 assert.equal(readBookRoute('#book/letters-1',spreads),'letters-1');
 assert.equal(readBookRoute('#book/letters-2',spreads),'letters-2');
 assert.equal(readBookRoute('#book/letters',spreads),'cover');
 assert.equal(readBookRoute('#book/closing',spreads),'closing');
 assert.equal(readBookRoute('',spreads),'cover');
 assert.equal(readBookRoute('#',spreads),'cover');
 assert.equal(readBookRoute('#book/cover',spreads),'cover');
 assert.equal(readBookRoute('#book/not-a-page',spreads),'cover');
 assert.equal(readBookRoute('#book/puzzle',spreads),'cover');
 assert.equal(readBookRoute('#book/anniversary',spreads),'cover');
 assert.equal(readBookRoute('#book/month-6',spreads),'cover');
 let lastYear=-1;
 for(const year of spreads.filter(item=>item.kind==='year')){
  assert.equal(year.index,lastYear+1);lastYear=year.index;
  assert.equal('months' in year,false);
 }
});
test('the letters index keeps every supplied month letter exactly once',()=>{
 const story=createStory(),groups=letterIndex(story);
 assert.deepEqual(groups.map(group=>group.number),[1,2,3,4]);
 const months=groups.flatMap(group=>group.months);
 const supplied=letterMonths(story).map(month=>month.number);
 assert.deepEqual(months,supplied);
 assert.equal(new Set(months).size,months.length);
 assert.equal(months.length,32);
});
test('a newly supplied early letter joins its year index',()=>{
 const story=createStory();story.months[0].messageA='A new supplied letter';
 const groups=letterIndex(story);
 assert.deepEqual(groups[0].months,[1,6,7,10,11]);
 assert.equal(readBookRoute('#book/month-1',bookSpreads(story)),'cover');
});
