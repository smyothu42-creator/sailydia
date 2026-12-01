import * as THREE from 'three';

// Local scene props and a demand-driven animation loop; no personal assets leave the app.
export function createRoomNature(room,{material,lathe,box,plaster,frame,geometries,materials,clickable,onChange}){
 let disposed=false,frameId=0,raining=false,last=0;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const rainPositions=new Float32Array(84*6),drops=Array.from({length:84},(_,i)=>({x:-11.75+(i*1.713)%11.5,y:-2.1+(i*2.391)%14.3,speed:4+(i%5)*.7}));
 const rainGeometry=new THREE.BufferGeometry();rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));geometries.add(rainGeometry);
 const rainMaterial=new THREE.LineBasicMaterial({color:'#bad4e3',transparent:true,opacity:.65,depthWrite:false});materials.add(rainMaterial);
 const rain=new THREE.LineSegments(rainGeometry,rainMaterial);rain.visible=false;room.add(rain);
 function drawDrops(seconds){drops.forEach((drop,i)=>{const y=12.2-((12.2-drop.y+seconds*drop.speed)%14.3),x=drop.x;rainPositions.set([x,y,-24.44,x+.07,Math.min(12.3,y+.42),-24.44],i*6);});rainGeometry.attributes.position.needsUpdate=true;}
 drawDrops(0);
 // Keep the windowsill clear; the potted plant was removed.
 box(-6,-2.68,-23.8,12.7,.28,2.3,frame,.06);
 const leafGeo=new THREE.SphereGeometry(1,12,8);geometries.add(leafGeo);
 const hitMat=new THREE.MeshBasicMaterial({visible:false});materials.add(hitMat);
 function tick(now){frameId=0;if(disposed)return;const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(raining&&!reduced()){rain.userData.time=(rain.userData.time||0)+dt;drawDrops(rain.userData.time);}
  onChange?.();if(raining&&!reduced())frameId=requestAnimationFrame(tick);
 }
 function animate(){if(!frameId){last=performance.now();frameId=requestAnimationFrame(tick);}}
 const pressed=new THREE.Group();pressed.visible=false;room.add(pressed);
 const dryStemMat=material({color:'#8e9169'}),dryPetalMat=material({color:'#b89791'});
 const dryStemGeo=new THREE.CylinderGeometry(.025,.025,1.25,6);geometries.add(dryStemGeo);const dryStem=new THREE.Mesh(dryStemGeo,dryStemMat);dryStem.rotation.x=Math.PI/2;pressed.add(dryStem);clickable(dryStem,'flower');
 for(let i=0;i<6;i++){const petal=new THREE.Mesh(leafGeo,dryPetalMat),angle=i*Math.PI/3;petal.position.set(Math.cos(angle)*.21,.02,-.6+Math.sin(angle)*.21);petal.scale.set(.25,.025,.12);petal.rotation.y=-angle;pressed.add(petal);clickable(petal,'flower');}
 const pressedHitGeo=new THREE.BoxGeometry(.95,.14,1.8);geometries.add(pressedHitGeo);const pressedHit=new THREE.Mesh(pressedHitGeo,hitMat);pressed.add(pressedHit);clickable(pressedHit,'flower');pressed.position.set(1.2,.66,2.65);
 return {setBookFootprint(amount,single,depth){pressed.visible=amount>.98;pressed.children.forEach(piece=>piece.layers.set(pressed.visible?0:1));pressed.position.set(single?1.2:1.2-3.44*amount,.66,2.65*depth);},setRain(on){raining=on;rain.visible=on;if(on&&!reduced())animate();else {cancelAnimationFrame(frameId);frameId=0;}onChange?.();},water(){},dispose(){disposed=true;cancelAnimationFrame(frameId);},get bloom(){return 0;}};
}
