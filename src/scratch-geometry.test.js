import test from 'node:test';
import assert from 'node:assert/strict';
import {coveredSamples,erasedFraction} from './scratch-geometry.js';

test('transparent space around the heart never counts as scratched coating',()=>{
 const data=new Uint8ClampedArray(32*32*4);
 for(let y=8;y<24;y++)for(let x=8;x<24;x++)data[(y*32+x)*4+3]=255;
 const samples=coveredSamples(data,32,32);assert.ok(samples.length>0);assert.equal(erasedFraction(data,samples),0);
 samples.slice(0,samples.length/2).forEach(index=>data[index]=0);assert.equal(erasedFraction(data,samples),.5);
 samples.forEach(index=>data[index]=0);assert.equal(erasedFraction(data,samples),1);
});
