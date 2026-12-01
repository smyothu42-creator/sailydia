import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {CSS3DObject} from 'three/addons/renderers/CSS3DRenderer.js';
import {DESK_TOP} from './book-room.js';

// The same desk envelope. Its flap lifts, folds flat behind the envelope and the letter slides out over it; it never becomes a book.
const PLACE={x:6.2,y:0,z:4.05,yaw:-.18};
const SHEET_W=3.85,SHEET_L=4.7,SHEET_Y=DESK_TOP+.18;
const MOUTH=-1.53,SHEET_START=.82,SHEET_SLIDE=4.9;
const FLAP_LEN=1.95,FLAP_HALF=2.28,FLAP_Y=DESK_TOP+.1525,FLAP_DROP=.055;
const FACE_Y=DESK_TOP+.148,FACE_W=4.56,FACE_L=2.94;
const CANVAS_H=660,FLAP_APEX_PX=424;
const easeInOutCubic=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function grainTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#f5ecdb';ctx.fillRect(0,0,256,256);
 let seed=71;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<5200;i++){ctx.fillStyle=i%4?'#b49a7422':'#fffdf433';ctx.fillRect(random()*256,random()*256,1,1);}
 for(let i=0;i<120;i++){ctx.strokeStyle='#a68b6522';ctx.lineWidth=.5;const x=random()*256,y=random()*256;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+8,y-3,x+16,y+4,x+26,y);ctx.stroke();}
 const value=new THREE.CanvasTexture(canvas);value.colorSpace=THREE.SRGBColorSpace;value.wrapS=value.wrapT=THREE.RepeatWrapping;value.repeat.set(2.4,1.7);
 return value;
}
function sealTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');const wash=ctx.createRadialGradient(120,104,16,128,128,132);
 wash.addColorStop(0,'#9a5b66');wash.addColorStop(.62,'#824c58');wash.addColorStop(1,'#6c3b47');
 ctx.fillStyle=wash;ctx.fillRect(0,0,256,256);
 for(let i=0;i<40;i++){const angle=i/40*Math.PI*2,radius=74+(i%5)*9;ctx.fillStyle=i%2?'#f4d6c40f':'#3f1f2b1c';ctx.beginPath();ctx.arc(128+Math.cos(angle)*radius*.55,128+Math.sin(angle)*radius*.55,10+(i%3)*4,0,Math.PI*2);ctx.fill();}
 const heart=()=>{ctx.beginPath();ctx.moveTo(0,50);ctx.bezierCurveTo(-29,25,-50,10,-50,-13);ctx.bezierCurveTo(-50,-38,-19,-46,0,-21);ctx.bezierCurveTo(19,-46,50,-38,50,-13);ctx.bezierCurveTo(50,10,29,25,0,50);ctx.closePath();};
 ctx.save();ctx.translate(128,130);ctx.scale(1.18,1.18);
 ctx.save();ctx.translate(-4,-4);ctx.strokeStyle='#4d2431';ctx.lineWidth=11;heart();ctx.stroke();ctx.restore();
 ctx.strokeStyle='#c08d92b8';ctx.lineWidth=4.5;heart();ctx.stroke();
 ctx.restore();
 const value=new THREE.CanvasTexture(canvas);value.colorSpace=THREE.SRGBColorSpace;
 return value;
}

function paperShadowTexture(){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=320;
 const ctx=canvas.getContext('2d');
 const round=(x,y,w,h,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();};
 ctx.shadowColor='rgba(67,50,31,.5)';ctx.shadowBlur=20;ctx.shadowOffsetY=5;
 ctx.fillStyle='#000';round(34,34,188,252,10);ctx.fill();
 ctx.shadowColor='transparent';ctx.globalCompositeOperation='destination-out';round(46,48,164,224,8);ctx.fill();
 const value=new THREE.CanvasTexture(canvas);value.colorSpace=THREE.SRGBColorSpace;
 return value;
}
// Once the flap folds back, the panel under it must be plain envelope paper with the lower print, never the flap drawing.
function openFaceTexture(source){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=660;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#e9d7b6';ctx.fillRect(0,0,1024,660);
 let seed=97;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<14000;i++){ctx.fillStyle=i%2?'#ffffff12':'#8a6d4410';ctx.fillRect(random()*1024,random()*660,1,1);}
 if(source?.image)ctx.drawImage(source.image,0,470,1024,190,0,470,1024,190);
 const mouth=ctx.createLinearGradient(0,0,0,64);mouth.addColorStop(0,'#6d57371f');mouth.addColorStop(1,'#6d573700');
 ctx.fillStyle=mouth;ctx.fillRect(0,0,1024,64);
 ctx.strokeStyle='#8a6d4424';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(1024,3);ctx.stroke();
 const value=new THREE.CanvasTexture(canvas);value.colorSpace=THREE.SRGBColorSpace;
 return value;
}

export function createDeskLetterBook({scene,domScene,domLayer,paper,faceTexture}){
 const root=new THREE.Group(),dom=new THREE.Group(),geometries=[],owned=[],textures=[];
 root.position.set(PLACE.x,PLACE.y,PLACE.z);root.rotation.y=PLACE.yaw;
 dom.position.copy(root.position);dom.rotation.copy(root.rotation);
 root.visible=false;dom.visible=false;scene.add(root);domScene.add(dom);
 const grain=grainTexture();textures.push(grain);
 const kraft=new THREE.MeshStandardMaterial({color:'#e6d2ae',map:grain,roughness:.92,side:THREE.DoubleSide});
 const pocket=new THREE.MeshStandardMaterial({color:'#c6ae86',map:grain,roughness:.96});
 const wax=new THREE.MeshStandardMaterial({color:'#7d4954',roughness:.42});
 const sealFaceTex=sealTexture();textures.push(sealFaceTex);
 const waxFace=new THREE.MeshStandardMaterial({map:sealFaceTex,roughness:.38,metalness:.03});
 const waxRing=new THREE.MeshStandardMaterial({color:'#a06a73',roughness:.5,metalness:.06});
 owned.push(kraft,pocket,wax,waxFace,waxRing);
 function track(geometry){geometries.push(geometry);return geometry;}
 function mesh(geometry,material,x,y,z){const value=new THREE.Mesh(geometry,material);value.position.set(x,y,z);value.castShadow=true;value.receiveShadow=true;root.add(value);return value;}
 mesh(track(new RoundedBoxGeometry(4.74,.1,3.06,3,.02)),kraft,0,DESK_TOP+.07,0);
 mesh(track(new THREE.PlaneGeometry(4.35,2.55)),pocket,0,DESK_TOP+.125,.15).rotation.x=-Math.PI/2;

 // The printed face of the room envelope is reused so the sealed envelope never changes as the camera arrives.
 const flap=new THREE.Group();flap.position.set(0,FLAP_Y,-1.53);root.add(flap);
 const shape=new THREE.Shape();shape.moveTo(-FLAP_HALF,0);shape.lineTo(FLAP_HALF,0);shape.lineTo(0,FLAP_LEN);shape.closePath();
 const flapGeo=track(new THREE.ShapeGeometry(shape));
 const uv=flapGeo.attributes.uv,position=flapGeo.attributes.position;
 for(let i=0;i<uv.count;i++){const x=position.getX(i),y=position.getY(i);uv.setXY(i,(x+FLAP_HALF)/(FLAP_HALF*2),1-(y/FLAP_LEN)*(FLAP_APEX_PX/CANVAS_H));}
 uv.needsUpdate=true;flapGeo.rotateX(Math.PI/2);
 const flapMesh=new THREE.Mesh(flapGeo,kraft);flapMesh.castShadow=true;flapMesh.receiveShadow=true;flap.add(flapMesh);
 if(faceTexture){
  const flapPrint=faceTexture.clone();flapPrint.needsUpdate=true;textures.push(flapPrint);
  const print=new THREE.Mesh(flapGeo,new THREE.MeshBasicMaterial({map:flapPrint,side:THREE.DoubleSide}));
  print.position.y=.0015;flap.add(print);owned.push(print.material);
  const facePrint=openFaceTexture(faceTexture);textures.push(facePrint);
  const face=new THREE.Mesh(track(new THREE.PlaneGeometry(FACE_W,FACE_L)),new THREE.MeshBasicMaterial({map:facePrint}));
  face.rotation.x=-Math.PI/2;face.position.set(0,FACE_Y,0);face.receiveShadow=true;root.add(face);owned.push(face.material);
 }
 const seal=new THREE.Mesh(track(new THREE.CylinderGeometry(.29,.31,.11,26)),[wax,waxFace,wax]);
 seal.position.set(0,DESK_TOP+.209,.42);seal.castShadow=true;root.add(seal);
 const sealRing=new THREE.Mesh(track(new THREE.TorusGeometry(.2,.022,8,26)),waxRing);
 sealRing.rotation.x=Math.PI/2;sealRing.position.set(0,DESK_TOP+.275,.42);root.add(sealRing);

 // The letter only shows beyond the envelope mouth, so the blank sheet never spills into the scene.
 root.updateWorldMatrix(true,false);
 const mouthWorld=root.localToWorld(new THREE.Vector3(0,0,MOUTH));
 const mouthNormal=new THREE.Vector3(0,0,1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())).negate();
 const sheetClip=new THREE.Plane(mouthNormal,-mouthNormal.dot(mouthWorld));
 const sheetPaper=paper.clone();sheetPaper.clippingPlanes=[sheetClip];sheetPaper.clipShadows=true;owned.push(sheetPaper);
 const sheet=mesh(track(new THREE.PlaneGeometry(SHEET_W,SHEET_L)),sheetPaper,0,SHEET_Y,SHEET_START);
 sheet.rotation.x=-Math.PI/2;sheet.renderOrder=2;
 const shadowMap=paperShadowTexture();textures.push(shadowMap);
 const shadowMaterial=new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:0,depthWrite:false});
 owned.push(shadowMaterial);
 const sheetShadow=new THREE.Mesh(track(new THREE.PlaneGeometry(5.1,5.9)),shadowMaterial);
 sheetShadow.rotation.x=-Math.PI/2;sheetShadow.position.set(0,DESK_TOP+.006,SHEET_START);sheetShadow.renderOrder=1;root.add(sheetShadow);
 const element=document.createElement('div');
 element.className='book-dom-surface surface-letter surface-letter-right';
 element.style.transformOrigin='0 0';element.style.left=element.style.top='0';
 domLayer.append(element);
 const object=new CSS3DObject(element);dom.add(object);
 const slots={right:{element,object},cover:{element,object},left:{element,object}};
 function place(){root.scale.set(1,1,1);dom.scale.set(1,1,1);dom.position.copy(root.position);dom.rotation.copy(root.rotation);}
 function setRise(){place();}
 function setVisible(value){root.visible=dom.visible=value;if(!value)object.visible=false;}
 function layout(density){
  place();
  element.style.width=`${SHEET_W*density}px`;element.style.height=`${SHEET_L*density}px`;
  object.scale.set(1/density,1/density,1/density);
 }
 function apply(amount){
  const value=THREE.MathUtils.clamp(amount,0,1);
  const flapT=THREE.MathUtils.clamp(value/.62,0,1),flapEase=easeInOutCubic(flapT);
  flap.rotation.x=-Math.PI*flapEase;
  flap.position.y=FLAP_Y-FLAP_DROP*THREE.MathUtils.smootherstep(flapT,.55,1);
  const slide=THREE.MathUtils.smootherstep(value,.5,1);
  sheet.position.set(0,SHEET_Y,SHEET_START-slide*SHEET_SLIDE);
  sheetShadow.position.set(0,DESK_TOP+.006,sheet.position.z);
  shadowMaterial.opacity=.42*THREE.MathUtils.smootherstep(slide,.04,.35);
  object.position.copy(sheet.position);
  object.rotation.set(-Math.PI/2,0,0);
  object.visible=true;
  const zMax=sheet.position.z+SHEET_L/2,hidden=THREE.MathUtils.clamp((zMax-MOUTH)/SHEET_L,0,1);
  element.style.setProperty('--letter-cut',`${hidden*100}%`);
  element.style.setProperty('--letter-cut-opacity',String(THREE.MathUtils.smootherstep(hidden,.004,.07)));
  element.style.clipPath=hidden<.997?`inset(0 0 ${hidden*100}% 0)`:'inset(0 0 100% 0)';
  element.style.opacity=String(THREE.MathUtils.smootherstep(slide,.02,.18));
  element.inert=slide<.2;
 }
 function cameraPose(amount,_singlePage,aspect){
  root.updateWorldMatrix(true,false);
  const tan=Math.tan(THREE.MathUtils.degToRad(16)),safeAspect=Math.max(.4,aspect);
  const narrow=THREE.MathUtils.clamp((1-safeAspect)/.5,0,1);
  const target=root.localToWorld(new THREE.Vector3(.62*narrow,.2,-.15-3.65*amount));
  const direction=new THREE.Vector3(.18,1.36,.6).normalize();
  const wideDistance=Math.max(6.2/(2*tan*safeAspect*.48),(3.4+3.75*amount)/(2*tan*.52),6.5);
  const narrowDistance=Math.max(5.7/(2*tan*safeAspect),6.5);
  const distance=THREE.MathUtils.lerp(wideDistance,narrowDistance,narrow);
  return {target,position:target.clone().addScaledVector(direction,distance),fov:32};
 }
 function objects(){return [object];}
 function hit(raycaster){return root.visible&&raycaster.intersectObject(root,true).length>0;}
 function isVisible(){return root.visible;}
 function dispose(){setVisible(false);element.remove();geometries.forEach(geometry=>geometry.dispose());owned.forEach(material=>material.dispose());textures.forEach(texture=>texture.dispose());root.removeFromParent();dom.removeFromParent();}
 place();
 return {slots,layout,apply,setRise,setVisible,cameraPose,objects,hit,isVisible,dispose};
}
