import test from 'node:test';
import assert from 'node:assert/strict';
import {approachPose,roomOverviewPose} from './book-pov.js';
import * as THREE from 'three';

test('room overview keeps the entire table in frame on desktop and phone',()=>{
 for(const aspect of [1422/800,390/844]){
  const pose=roomOverviewPose(aspect),camera=new THREE.PerspectiveCamera(pose.fov,aspect,.1,200);camera.position.fromArray(pose.position);camera.lookAt(new THREE.Vector3(...pose.target));camera.updateMatrixWorld();
  for(const x of [-15.5,12.5])for(const y of [-15,-.075])for(const z of [-9.5,9.5]){
   const corner=new THREE.Vector3(x,y,z).project(camera);assert.ok(Math.abs(corner.x)<1,`table width clipped at aspect ${aspect}`);assert.ok(Math.abs(corner.y)<1,`table height clipped at aspect ${aspect}`);
  }
  for(const y of [6.4,11.8])for(const z of [-5.9,12.9]){
   const polaroid=new THREE.Vector3(-23.86,y,z).project(camera);assert.ok(Math.abs(polaroid.x)<.99,`polaroid wire clipped at aspect ${aspect}`);assert.ok(Math.abs(polaroid.y)<.99,`polaroid wire clipped at aspect ${aspect}`);
  }
  const end=approachPose(1,[0,12,9],[0,.25,0],pose.position,pose.target);assert.deepEqual(end,{position:[0,12,9],target:[0,.25,0]});
 }
});

test('POV walks toward the fixed desk and finishes exactly at the reading camera',()=>{
 for(const destination of [[0,10,9],[-2.24,13,8],[0,17,12]]){
  const target=[destination[0],.25,0];
  assert.deepEqual(approachPose(0,destination,target).position,[2.4,18,42]);
  assert.deepEqual(approachPose(1,destination,target),{position:destination,target});
  let previous=42;
  for(let step=0;step<=100;step++){
   const pose=approachPose(step/100,destination,target);
   assert.ok(pose.position.every(Number.isFinite));assert.ok(pose.position[1]>8);
   assert.ok(pose.position[2]<=previous+1e-10);assert.ok(pose.position[2]>=destination[2]);previous=pose.position[2];
  }
 }
});
