import test from 'node:test';
import assert from 'node:assert/strict';
import {quadMatrix,unprojectPoint} from './book-projection.js';
test('printed page corners coincide with the mesh for affine and perspective views',()=>{
 for(const points of [[{x:20,y:30},{x:420,y:30},{x:420,y:630},{x:20,y:630}],[{x:120,y:50},{x:420,y:80},{x:500,y:650},{x:40,y:620}]]){
  const m=quadMatrix(points,400,600);
  [[0,0],[400,0],[400,600],[0,600]].forEach(([x,y],index)=>{const w=m[3]*x+m[7]*y+1;assert.ok(Math.abs((m[0]*x+m[4]*y+m[12])/w-points[index].x)<1e-7);assert.ok(Math.abs((m[1]*x+m[5]*y+m[13])/w-points[index].y)<1e-7);});
 }
});
test('scratch pointer coordinates return to the same printed point on a tilted page',()=>{
 const matrix=quadMatrix([{x:120,y:50},{x:420,y:80},{x:500,y:650},{x:40,y:620}],400,600);
 for(const [x,y] of [[0,0],[80,130],[200,300],[370,550]]){
  const w=matrix[3]*x+matrix[7]*y+1,screenX=(matrix[0]*x+matrix[4]*y+matrix[12])/w,screenY=(matrix[1]*x+matrix[5]*y+matrix[13])/w;
  const point=unprojectPoint(matrix,screenX,screenY);assert.ok(Math.abs(point.x-x)<1e-7);assert.ok(Math.abs(point.y-y)<1e-7);
 }
});
