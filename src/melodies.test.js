import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {MELODIES} from './melodies.js';
test('each bundled melody is a distinct local WAV with a title',()=>{
 assert.equal(MELODIES.length,3);
 const sources=new Set(MELODIES.map(melody=>melody.src));
 assert.equal(sources.size,3);
 for(const melody of MELODIES){
  assert.match(melody.src,/^\/[a-z-]+\.wav$/);
  assert.ok(melody.title.trim().length>0);
  const file=`public${melody.src}`;
  assert.ok(existsSync(file),`${file} is missing`);
  assert.ok(statSync(file).size>300000,`${file} is too small to be a melody`);
 }
});
