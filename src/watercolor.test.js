import test from 'node:test';
import assert from 'node:assert/strict';
import {boxBlur,watercolorizePixels} from './watercolor.js';

function sample(width,height){
 const data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++){
  for(let x=0;x<width;x++){
   const index=(y*width+x)*4,dark=Math.abs(x-y*2)<4;
   data[index]=dark?40:60+x*4;data[index+1]=dark?48:90+y*2;data[index+2]=dark?52:120;data[index+3]=255;
  }
 }
 return data;
}

test('watercolor pass is deterministic, opaque and flattens the photo into washes',()=>{
 const width=48,height=32,source=sample(width,height),first=watercolorizePixels(new Uint8ClampedArray(source),width,height),second=watercolorizePixels(new Uint8ClampedArray(source),width,height);
 assert.deepEqual(first,second);
 assert.notDeepEqual(first,source);
 assert.equal(first.length,source.length);
 for(let index=0;index<first.length;index+=4){assert.equal(first[index+3],255);}
 const smoothed=boxBlur(source,width,height,3,2);
 assert.notDeepEqual(smoothed,source);
 assert.equal(smoothed[3],255);
});
