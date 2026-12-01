import test from 'node:test';
import assert from 'node:assert/strict';
import {PRIZE_LIBRARY,PRIZE_NAMES,CHALLENGE_SECONDS,prizeArt,challengeRemaining,canWinChallenge,choosePrize} from './puzzle-challenge.js';
test('prize library keeps four labelled watercolor rewards',()=>{
 assert.equal(PRIZE_LIBRARY.length,4);
 assert.equal(new Set(PRIZE_NAMES).size,4);
 for(const item of PRIZE_LIBRARY){
  assert.equal(item.art,`/illustrations/prize-${item.id}.webp`);
  assert.equal(prizeArt(item.label),item.art);
 }
 assert.equal(prizeArt('မရှိတဲ့ဆု'),'');
 assert.ok(Number.isInteger(CHALLENGE_SECONDS)&&CHALLENGE_SECONDS>0);
});
test('deadline remains authoritative when a background timer ticks late',()=>{
 assert.equal(challengeRemaining(10000,9999),1);assert.equal(challengeRemaining(10000,11000),0);
 const attempt={phase:'running',complete:true,deadline:10000};
 assert.equal(canWinChallenge({...attempt,now:9999}),true);
 for(const now of [10000,11000])assert.equal(canWinChallenge({...attempt,now}),false);
 assert.equal(canWinChallenge({...attempt,now:9999,usedAnswer:true}),false);
 for(const phase of ['ready','won','expired','answer'])assert.equal(canWinChallenge({...attempt,phase,now:9000}),false);
});
test('a random prize is drawn only from the offered rewards',()=>{
 assert.equal(choosePrize(['A','B'],()=>0),'A');assert.equal(choosePrize(['A','B'],()=>.999),'B');assert.equal(choosePrize([]),null);
 assert.ok(PRIZE_NAMES.includes(choosePrize(PRIZE_NAMES,()=>.4)));
});
