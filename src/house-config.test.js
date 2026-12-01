import test from 'node:test';
import assert from 'node:assert/strict';
import {PLACES,ROOM_IDS,readHouseRoute,houseHash,activityRoute} from './house-config.js';
test('the entrance and all four rooms are reachable through reversible hall doors',()=>{
 const seen=new Set(['home']),queue=['home'];
 while(queue.length){const id=queue.shift();for(const next of PLACES[id].neighbors){assert.ok(PLACES[next].neighbors.includes(id));if(!seen.has(next)){seen.add(next);queue.push(next);}}}
 assert.equal(seen.size,6);for(const room of ROOM_IDS)assert.ok(seen.has(room));
});
test('activity routes retain a supporting current room and migrate old links',()=>{
 assert.deepEqual(activityRoute('train','memories'),{place:'train',activity:'memories'});
 assert.deepEqual(activityRoute('cafe','music'),{place:'cabin',activity:'music'});
 assert.deepEqual(readHouseRoute('#music'),{place:'cabin',activity:'music'});
 assert.deepEqual(readHouseRoute('#room'),{place:'home',activity:null});
});
test('invalid rooms and incompatible activity links recover to valid destinations',()=>{
 assert.deepEqual(readHouseRoute('#observatory/music'),{place:'observatory',activity:null});
 assert.equal(houseHash('cabin','letters'),'#cabin/letters');
 assert.equal(houseHash('not-a-room','letter'),'#home');
 assert.equal(houseHash('train','music'),'#train');
});
