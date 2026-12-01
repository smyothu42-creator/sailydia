import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {CSS3DObject} from 'three/addons/renderers/CSS3DRenderer.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {quadMatrix} from './book-projection.js';
import {createBookRoom} from './book-room.js';
import {createDeskLetterBook} from './desk-letter-book.js';
import {PressedFlower,RoomNatureControls} from './RoomNatureControls.jsx';
import {ScratchCard} from './ScratchCard.jsx';
import {DeskClock} from './DeskClock.jsx';
import {approachPose,roomOverviewPose} from './book-pov.js';
import {DeskLetterPage} from './EnvelopeLetter.jsx';

function makeBookScene(host,{onCoverMotion,onViewChange,onApproachState,onApproachEnd,onRoomObject,onLetterOpen,onLetterClosing,onDeskLetterClosed,onScratchReady,puzzlePhoto,polaroidPhotos}){
 host.dataset.perspective='reading';host.dataset.coverMotion='idle';
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;renderer.localClippingEnabled=true;
 renderer.domElement.className='book-webgl-canvas';renderer.domElement.setAttribute('aria-hidden','true');
 const atmosphere=document.createElement('div');atmosphere.className='book-room-atmosphere';atmosphere.setAttribute('aria-hidden','true');
 const domLayer=document.createElement('div');domLayer.className='book-css3d-layer';host.append(renderer.domElement,atmosphere,domLayer);
 const scene=new THREE.Scene(),domScene=new THREE.Scene(),model=new THREE.Group(),domRoot=new THREE.Group(),camera=new THREE.PerspectiveCamera(32,1,.1,200);
 scene.add(model);domScene.add(domRoot);
 const pmrem=new THREE.PMREMGenerator(renderer);const environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environment=environment;scene.environmentIntensity=.26;
 const hemisphere=new THREE.HemisphereLight('#fff6e3','#9c8a6e',1.65);scene.add(hemisphere);
 const key=new THREE.DirectionalLight('#fff0d0',2.5);key.position.set(-12,20,-8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-20;key.shadow.camera.right=20;key.shadow.camera.top=20;key.shadow.camera.bottom=-20;key.shadow.camera.far=75;key.shadow.normalBias=.01;key.shadow.bias=-.0001;key.shadow.radius=5;scene.add(key);
 const fill=new THREE.DirectionalLight('#c9d8ee',.6);fill.position.set(5,6,-4);scene.add(fill);
 let roomReady=false;
 const room=createBookRoom(scene,()=>{if(roomReady)render();},{puzzlePhoto,polaroidPhotos});
 let roomPuzzlePhoto=puzzlePhoto||'',roomPolaroids=JSON.stringify((polaroidPhotos||[]).map(item=>item.src));
 const textures=new Set(),materials=new Set(),baseGeometry=new Set();let seed=51;
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 function texture(width,height,draw){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;draw(canvas.getContext('2d'),width,height);const value=new THREE.CanvasTexture(canvas);value.colorSpace=THREE.SRGBColorSpace;value.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);textures.add(value);return value;}
 const leather=texture(512,512,(ctx,w,h)=>{ctx.fillStyle='#bdadb1';ctx.fillRect(0,0,w,h);for(let i=0;i<50000;i++){const shade=random()>.5?'#ffffff18':'#25101820';ctx.fillStyle=shade;ctx.fillRect(random()*w,random()*h,random()*2+.3,random()*2+.3);}for(let i=0;i<650;i++){ctx.strokeStyle='#3020280a';ctx.lineWidth=.3;const y=random()*h;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(w*.3,y-9,w*.7,y+6,w,y);ctx.stroke();}});leather.wrapS=leather.wrapT=THREE.RepeatWrapping;leather.repeat.set(2,3);
 const paperGrain=texture(512,512,(ctx,w,h)=>{ctx.fillStyle='#f7f0de';ctx.fillRect(0,0,w,h);for(let i=0;i<14000;i++){ctx.fillStyle=i%3?'#8f795505':'#ffffff35';ctx.fillRect(random()*w,random()*h,1,1);}for(let i=0;i<1000;i++){ctx.strokeStyle='#95846305';ctx.beginPath();const x=random()*w,y=random()*h;ctx.moveTo(x,y);ctx.lineTo(x+random()*4,y+random()*9);ctx.stroke();}});
 const edgeMap=texture(512,256,(ctx,w,h)=>{ctx.fillStyle='#e6dcc5';ctx.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){ctx.fillStyle=y%6?'#a18e6c30':'#fff8e477';ctx.fillRect(0,y,w,.6+random()*.6);}for(let i=0;i<15000;i++){ctx.fillStyle='#63533b08';ctx.fillRect(random()*w,random()*h,1,1);}});
 const material=(options)=>{const value=new THREE.MeshStandardMaterial(options);materials.add(value);return value;};
 const coverMaterial=new THREE.MeshPhysicalMaterial({color:'#643d49',map:leather,bumpMap:leather,bumpScale:.025,roughness:.65,metalness:.02,clearcoat:.16,clearcoatRoughness:.65});materials.add(coverMaterial);
 const lining=material({color:'#77525b',roughness:.95}),paper=material({color:'#fff7e7',map:paperGrain,roughness:.98}),edges=material({color:'#efe4cb',map:edgeMap,bumpMap:edgeMap,bumpScale:.007,roughness:1}),gold=material({color:'#baa078',metalness:.7,roughness:.45}),ribbonMaterial=material({color:'#ae815d',roughness:.8,side:THREE.DoubleSide});
 const letterBook=createDeskLetterBook({scene,domScene,domLayer,paper,faceTexture:room.envelopeFaceTexture});
 const scratchElement=document.createElement('div');scratchElement.className='book-dom-surface room-scratch-surface';
 scratchElement.style.cssText='width:520px;height:669px;transform-origin:0 0;left:0;top:0;';domLayer.append(scratchElement);
 const scratchObject=new CSS3DObject(scratchElement);scratchObject.visible=false;
 scratchObject.position.copy(room.scratchCard.position);scratchObject.quaternion.copy(room.scratchCard.quaternion);
 scratchObject.position.add(new THREE.Vector3(0,0,.015).applyQuaternion(scratchObject.quaternion));
 scratchObject.scale.setScalar(2.9*1.3/520);domScene.add(scratchObject);
 let scratchFrame=0,scratchSession=null;
 const slots={};
 const faceNormal=new THREE.Vector3(),facePosition=new THREE.Vector3(),cameraPosition=new THREE.Vector3(),faceQuaternion=new THREE.Quaternion();
 const underFill=new THREE.DirectionalLight('#d4b9a0',1.4);underFill.position.set(3,-7,4);scene.add(underFill);
 for(const name of ['cover','left','right']){const element=document.createElement('div');element.className=`book-dom-surface surface-${name}`;element.style.transformOrigin='0 0';element.style.left=element.style.top='0';domLayer.append(element);const object=new CSS3DObject(element);object.rotation.x=-Math.PI/2;domRoot.add(object);slots[name]={element,object};}
 let mode='',state={open:false,singlePage:false,mobileSide:0,inspect:false},disposed=false,frame=0,turning=null,frontCover=null,coverFrame=0,coverMotion=null,fitDistance=12;
 let letterSession=null,letterAmount=0,letterFrame=0,letterDrag=null;
 let rightAssembly,leftAssembly,bindingMesh,bookAmount=0,customView=false,inertiaFrame=0,readingDensity=1,introMotion=null,approachFrame=0,reveal=null,revealFrame=0,lastClosedPose=null;
 const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function rounded(parent,x,y,z,w,t,h,mat,r=.04){const geometry=new RoundedBoxGeometry(w,t,h,3,r);const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function clearModel(){const owned=new Set();model.traverse(object=>{if(object.geometry)owned.add(object.geometry);});owned.forEach(geometry=>geometry.dispose());model.clear();}
 function pageSurface(parent,x,w,h,side){
  const geometry=new THREE.PlaneGeometry(w,h,48,4);geometry.rotateX(-Math.PI/2);const positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){const u=(positions.getX(i)+w/2)/w,spine=side<0?u:1-u;const lift=.038*Math.pow(spine,9)+.014*Math.sin(u*Math.PI);positions.setY(i,.43+lift);}
  geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,paper);mesh.position.x=x;mesh.receiveShadow=true;parent.add(mesh);
 }
 function pageStack(parent,x,w,h){
  rounded(parent,x,.22,0,w,.34,h,edges,.025);
  const geometry=new THREE.BoxGeometry(w,.003,.013),lines=new THREE.InstancedMesh(geometry,edges,44);const matrix=new THREE.Matrix4();for(let i=0;i<44;i++){matrix.makeTranslation(x,.06+i*.0076,h/2+.002);lines.setMatrixAt(i,matrix);}lines.castShadow=false;parent.add(lines);
 }
 function binding(){const geometry=new THREE.CylinderGeometry(.12,.17,6.11,28,1,false);bindingMesh=new THREE.Mesh(geometry,coverMaterial);bindingMesh.rotation.x=Math.PI/2;bindingMesh.position.y=.14;bindingMesh.castShadow=true;model.add(bindingMesh);}
 function build(){
  clearModel();model.rotation.y=domRoot.rotation.y=0;
  rightAssembly=new THREE.Group();leftAssembly=new THREE.Group();model.add(rightAssembly,leftAssembly);
  rounded(rightAssembly,0,0,0,4.67,.14,6.42,coverMaterial,.055);rounded(rightAssembly,0,.09,0,4.55,.045,6.30,lining,.02);
  pageStack(rightAssembly,.03,4.37,6.10);pageSurface(rightAssembly,.03,4.37,6.10,1);
  pageStack(leftAssembly,-2.24,4.34,6.10);pageSurface(leftAssembly,-2.24,4.34,6.10,-1);binding();
  frontCover=new THREE.Group();model.add(frontCover);rounded(frontCover,2.20,0,0,4.67,.15,6.41,coverMaterial,.065);rounded(frontCover,2.20,-.082,0,4.50,.012,6.24,paper,.03);
  const linePoints=[[.16,.085,-2.93],[4.28,.085,-2.93],[4.28,.085,2.93],[.16,.085,2.93]].map(point=>new THREE.Vector3(...point));const borderMaterial=new THREE.LineBasicMaterial({color:'#b59b72',transparent:true,opacity:.65});materials.add(borderMaterial);frontCover.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(linePoints),borderMaterial));
  const ribbonGeometry=new THREE.PlaneGeometry(.11,1.3,1,8),positions=ribbonGeometry.attributes.position;for(let i=0;i<positions.count;i++)positions.setZ(i,Math.sin((positions.getY(i)+.65)*2)*.045);ribbonGeometry.rotateX(-Math.PI/2);const ribbon=new THREE.Mesh(ribbonGeometry,ribbonMaterial);ribbon.position.set(-2.10,-.006,3.30);ribbon.castShadow=true;rightAssembly.add(ribbon);
  applyCoverPose(state.open?1:0);
  resize();
 }
 function applyCoverPose(amount){
  bookAmount=amount;const center=0,hinge=-2.24;
  rightAssembly.position.x=center;bindingMesh.position.x=hinge;
  frontCover.position.set(hinge,.49*(1-amount),0);frontCover.rotation.z=Math.PI*amount;frontCover.visible=!state.singlePage||amount<.999;
  leftAssembly.position.set(hinge,0,0);leftAssembly.rotation.z=-(1-amount)*Math.PI;
  const reveal=THREE.MathUtils.smootherstep(amount,.5,1);leftAssembly.scale.y=Math.max(.015,reveal);leftAssembly.visible=!state.singlePage&&amount>.5;
  const coverSlot=slots.cover;coverSlot.object.visible=amount<.5;coverSlot.element.inert=Boolean(coverMotion)||Boolean(introMotion)||state.inspect;
  coverSlot.object.position.set(hinge+2.21*Math.cos(Math.PI*amount)-.095*Math.sin(Math.PI*amount),frontCover.position.y+2.21*Math.sin(Math.PI*amount)+.095*Math.cos(Math.PI*amount),0);
  coverSlot.object.rotation.set(-Math.PI/2,0,0);coverSlot.object.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.PI*amount));
  for(const name of ['left','right']){
   const slot=slots[name],left=name==='left'&&!state.singlePage;
   slot.object.visible=amount>.5&&(!state.singlePage||(name==='left'?state.mobileSide===0:state.mobileSide===1));
   slot.element.style.opacity=String(THREE.MathUtils.smootherstep(amount,left ? .6 : .5,1));slot.element.inert=Boolean(coverMotion)||Boolean(introMotion)||state.inspect;
   const angle=left?leftAssembly.rotation.z:0;slot.object.rotation.set(-Math.PI/2,0,0);slot.object.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angle));
   slot.object.position.set(left?hinge-2.24*Math.cos(angle):center+.03,.455+(left?-2.24*Math.sin(angle):0),0);
  }
  host.dataset.coverProgress=amount.toFixed(4);
  room.setBookFootprint(amount,state.singlePage,model.scale.z);
 }
 function letterDensity(){const distance=Math.max(.1,camera.position.distanceTo(controls.target)),tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));return Math.max(1,host.clientHeight/(2*distance*tan));}
 function render(){if(disposed)return;if(letterBook.isVisible()){letterBook.layout(letterDensity());letterBook.apply(letterAmount,state.singlePage);}scene.updateMatrixWorld();domScene.updateMatrixWorld();camera.updateMatrixWorld();camera.getWorldPosition(cameraPosition);const viewWidth=host.clientWidth,viewHeight=host.clientHeight;for(const object of [...Object.values(slots).map(slot=>slot.object),...(turning?.dom?[turning.dom]:[]),...(turning?.back?[turning.back]:[]),...(turning?.hold?[turning.hold]:[]),...letterBook.objects(),scratchObject]){object.element.style.display=object.visible?'block':'none';if(!object.visible)continue;object.getWorldPosition(facePosition);object.getWorldQuaternion(faceQuaternion);faceNormal.set(0,0,1).applyQuaternion(faceQuaternion);const visible=faceNormal.dot(facePosition.sub(cameraPosition).negate())>.001;object.element.style.visibility=visible?'visible':'hidden';if(!visible)continue;const width=parseFloat(object.element.style.width),height=parseFloat(object.element.style.height);const points=[[-width/2,height/2],[width/2,height/2],[width/2,-height/2],[-width/2,-height/2]].map(([x,y])=>{const point=object.localToWorld(new THREE.Vector3(x,y,0)).project(camera);return {x:(point.x+1)*viewWidth/2,y:(1-point.y)*viewHeight/2};});object.element.style.transform=`matrix3d(${quadMatrix(points,width,height).join(',')})`;}renderer.render(scene,camera);host.dataset.plantGrowth=String(room.plantGrowth?.()??0);host.dataset.renderer='threejs-webgl';host.dataset.triangles=String(renderer.info.render.triangles);host.dataset.drawCalls=String(renderer.info.render.calls);}
 function resize(draw=true,preserveView=state.inspect||customView||Boolean(coverMotion)||Boolean(introMotion)||Boolean(letterSession)){
  if(disposed)return;const savedFov=camera.fov,savedDepth=model.scale.z,savedPosition=preserveView?camera.position.clone():null,savedTarget=preserveView?controls.target.clone():null;camera.fov=32;const width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight);renderer.setSize(width,height);domLayer.style.width=`${width}px`;domLayer.style.height=`${height}px`;
  // A taller single sheet uses phone space without stretching its live text.
  const pageDepth=state.singlePage?THREE.MathUtils.clamp(height/width*.70,1,1.4):1;
  model.scale.z=domRoot.scale.z=pageDepth;
  // Read almost straight down onto the paper; retain a slight angle for its depth.
  const center=state.open&&!state.singlePage?-2.24:0;
  const target=new THREE.Vector3(center,.25,0),direction=new THREE.Vector3(0,state.open?16:13,state.open?8:12).normalize();camera.position.copy(target).addScaledVector(direction,12);camera.lookAt(target);camera.updateMatrixWorld(true);camera.aspect=width/height;camera.updateProjectionMatrix();
  const halfWidth=state.open&&!state.singlePage?4.625:2.4;
  const bounds=new THREE.Box3(new THREE.Vector3(center-halfWidth,-.07,-3.21*pageDepth),new THREE.Vector3(center+halfWidth,.59,3.25*pageDepth));
  const inverse=camera.quaternion.clone().invert(),tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));let distance=5;
  const framing=state.open ? .90 : .78;
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const point=new THREE.Vector3(x,y,z).sub(target).applyQuaternion(inverse);distance=Math.max(distance,Math.abs(point.x)/(tan*camera.aspect*framing)+point.z,Math.abs(point.y)/(tan*framing)+point.z);}
  fitDistance=distance;camera.position.copy(target).addScaledVector(direction,distance);
  if(!state.open){const lift=.72;target.y-=lift*.73;target.z+=lift*.68;camera.position.copy(target).addScaledVector(direction,distance);camera.lookAt(target);}
  if(!state.open)lastClosedPose={position:camera.position.clone(),target:target.clone(),fov:camera.fov};
  camera.updateMatrixWorld(true);const density=height/(2*distance*tan);readingDensity=density;
  for(const [name,slot] of Object.entries(slots)){
   const isCover=name==='cover';
   const w=isCover?4.30:4.18,h=isCover?6.02:5.95;
   slot.element.style.width=`${w*density}px`;slot.element.style.height=`${h*density*pageDepth}px`;slot.object.scale.set(1/density,1/(density*pageDepth),1/density);slot.object.position.set(isCover?-.03:state.singlePage ? .03 : name==='left'?-2.24:2.24,isCover ? .585 : .455,0);
  }
  if(reveal){const widthCss=Math.max(1,host.clientWidth),heightCss=Math.max(1,host.clientHeight);if(widthCss!==reveal.widthCss||heightCss!==reveal.heightCss){reveal.widthCss=widthCss;reveal.heightCss=heightCss;reveal.paper=washPaper(widthCss,heightCss,reveal.dpr);reveal.overlay.width=reveal.paper.width;reveal.overlay.height=reveal.paper.height;}const pose=roomOverviewPose(width/height);reveal.toPosition.fromArray(pose.position);reveal.toTarget.fromArray(pose.target);reveal.toFov=pose.fov;}
  if(coverMotion){coverMotion.toCamera.copy(camera.position);coverMotion.toTarget.copy(target);coverMotion.toDepth=pageDepth;setPageDepth(savedDepth);}
  if(introMotion){introMotion.destination.copy(camera.position);introMotion.target.copy(target);camera.fov=savedFov;camera.updateProjectionMatrix();}
  applyCoverPose(coverMotion?bookAmount:state.open?1:0);
  controls.target.copy(savedTarget||target);if(savedPosition)camera.position.copy(savedPosition);if(letterSession&&savedPosition){camera.fov=savedFov;camera.updateProjectionMatrix();}controls.minDistance=distance*.85;controls.maxDistance=Math.max(distance*1.65,customView?camera.position.distanceTo(controls.target)*1.1:0);if(!introMotion&&!coverMotion&&!letterSession)controls.update();else camera.lookAt(controls.target);refreshContent();if(draw!==false)render();
  if(introMotion?.phase==='clock')frameClock();
  if(introMotion?.phase==='scratch'&&scratchSession&&!scratchElement.inert){const pose=scratchPose();camera.position.copy(pose.position);controls.target.copy(pose.target);camera.fov=pose.fov;camera.updateProjectionMatrix();camera.lookAt(controls.target);if(draw!==false)render();}
  if(introMotion?.phase==='overview'&&!reveal){const pose=roomOverviewPose(camera.aspect);introMotion.origin=pose.position;introMotion.originTarget=pose.target;camera.position.fromArray(pose.position);controls.target.fromArray(pose.target);camera.fov=pose.fov;camera.updateProjectionMatrix();camera.lookAt(controls.target);setRoomControls();if(draw!==false)render();}
 }
 function setPageDepth(depth){
  model.scale.z=domRoot.scale.z=depth;
  for(const [name,slot] of Object.entries(slots)){slot.element.style.height=`${(name==='cover'?6.02:5.95)*readingDensity*depth}px`;slot.object.scale.y=1/(readingDensity*depth);}
 }
 function refreshContent(){
  for(const slot of Object.values(slots)){const content=slot.element.querySelector('.book-page-content');if(content)content.classList.toggle('is-scrollable',content.scrollHeight>content.clientHeight+2);}
 }
 function finishTurn(){if(!turning)return;turning.mesh.geometry.dispose();turning.mesh.material.dispose();materials.delete(turning.mesh.material);model.remove(turning.mesh);if(turning.dom){domRoot.remove(turning.dom);turning.dom.element.remove();}if(turning.back){domRoot.remove(turning.back);turning.backElement.remove();}if(turning.hold){domRoot.remove(turning.hold);turning.hold.element.remove();}turning=null;render();}
 function startTurn(direction,manual=false){
  if(disposed||!state.open||state.inspect||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  if(turning?.manual&&turning.forward===(direction==='forward')&&!manual){animateTurn(1);return true;}finishTurn();
  const forward=direction==='forward',w=4.34,h=6.10,startX=state.singlePage?(forward?-2.14:2.20):-2.24,geometry=new THREE.PlaneGeometry(w,h,42,12),positions=geometry.attributes.position,original=new Float32Array(positions.array),mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#fbf4e4',map:paperGrain,roughness:1,side:THREE.DoubleSide}));materials.add(mesh.material);mesh.castShadow=true;mesh.receiveShadow=true;model.add(mesh);
  const visibleSlot=state.singlePage?(state.mobileSide===0?slots.left:slots.right):(forward?slots.right:slots.left),originalPage=visibleSlot.element.querySelector('.book-page');
  const destSlot=state.singlePage?(forward?slots.right:slots.left):(forward?slots.left:slots.right),destHTML=destSlot.element.querySelector('.book-page')?.textContent||'';
  const paintSheet=(element,side='front')=>{const back=side==='back',edge=back?(forward?'left':'right'):(forward?'right':'left');element.style.backgroundColor=back?'#fbf5e6':'#f0ece1';element.style.backgroundImage=`linear-gradient(to ${edge},rgba(112,92,70,.13),rgba(112,92,70,0) 46px)`;};
  let hold=null;
  if(!state.singlePage){const old=destSlot.element.querySelector('.book-page');if(old){const element=document.createElement('div');element.className='book-dom-surface book-turn-copy';element.style.width=destSlot.element.style.width;element.style.height=destSlot.element.style.height;element.style.left=element.style.top='0';element.style.transformOrigin='0 0';element.style.backgroundColor='#f7f0de';element.append(old.cloneNode(true));element.inert=true;element.setAttribute('aria-hidden','true');hold=new CSS3DObject(element);hold.position.copy(destSlot.object.position);hold.position.y+=.003;hold.quaternion.copy(destSlot.object.quaternion);hold.scale.copy(destSlot.object.scale);domRoot.add(hold);domLayer.append(element);}}
  let dom=null;
  if(originalPage){const copy=document.createElement('div');copy.className='book-dom-surface book-turn-copy';copy.style.width=visibleSlot.element.style.width;copy.style.height=visibleSlot.element.style.height;copy.style.left=copy.style.top='0';copy.style.transformOrigin='0 0';paintSheet(copy);copy.append(originalPage.cloneNode(true));copy.inert=true;copy.setAttribute('aria-hidden','true');dom=new CSS3DObject(copy);dom.scale.copy(visibleSlot.object.scale);domRoot.add(dom);domLayer.append(copy);}
  turning={mesh,dom,back:null,backElement:null,hold,original,forward,w,h,startX,manual,progress:0,destSlot,destHTML};cancelAnimationFrame(frame);
  const faceFlip=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);
  turning.draw=eased=>{
   if(!turning||disposed)return;turning.progress=eased;const angle=(forward?1:-1)*eased*Math.PI,sourceSign=forward?1:-1;
   for(let i=0;i<positions.count;i++){const u=original[i*3]+w/2,z=-original[i*3+1],bend=Math.sin(u/w*Math.PI)*Math.sin(eased*Math.PI)*.16,localAngle=angle+(forward?1:-1)*bend*.5;positions.setXYZ(i,startX+sourceSign*u*Math.cos(localAngle),.46+sourceSign*u*Math.sin(localAngle)+bend,z);}
   geometry.computeVertexNormals();positions.needsUpdate=true;
   if(dom){dom.position.set(startX+sourceSign*w/2*Math.cos(angle),.475+sourceSign*w/2*Math.sin(angle),0);dom.rotation.set(-Math.PI/2,0,0);dom.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angle));}
   if(!turning.back&&turning.destSlot){const fresh=turning.destSlot.element.querySelector('.book-page'),swapped=fresh&&fresh.textContent!==turning.destHTML;if(fresh&&(swapped||eased>.5)){const backCopy=document.createElement('div');backCopy.className='book-dom-surface book-turn-copy';backCopy.style.width=visibleSlot.element.style.width;backCopy.style.height=visibleSlot.element.style.height;backCopy.style.left=backCopy.style.top='0';backCopy.style.transformOrigin='0 0';paintSheet(backCopy,'back');backCopy.append(fresh.cloneNode(true));backCopy.inert=true;backCopy.setAttribute('aria-hidden','true');const back=new CSS3DObject(backCopy);back.scale.copy(visibleSlot.object.scale);domRoot.add(back);domLayer.append(backCopy);turning.back=back;turning.backElement=backCopy;}}
   if(dom&&turning.back){turning.back.position.copy(dom.position);turning.back.quaternion.copy(dom.quaternion).multiply(faceFlip);}
   render();
  };turning.draw(0);if(!manual)animateTurn(1);return true;
 }
 function animateTurn(target){if(!turning)return;cancelAnimationFrame(frame);const start=performance.now(),from=turning.progress,duration=Math.max(100,420*Math.abs(target-from));const tick=now=>{if(!turning||disposed)return;const t=Math.min(1,(now-start)/duration),eased=t*t*(3-2*t);turning.draw(from+(target-from)*eased);if(t<1)frame=requestAnimationFrame(tick);else finishTurn();};frame=requestAnimationFrame(tick);}
 function animateCover(from,fromCamera,fromTarget,fromDepth){
  cancelAnimationFrame(coverFrame);cancelAnimationFrame(inertiaFrame);
  const to=state.open?1:0;
  if(reducedMotion()){coverMotion=null;host.dataset.coverMotion='idle';applyCoverPose(to);render();onCoverMotion?.('');return;}
  coverMotion={from,to,fromCamera,fromTarget,fromDepth,toDepth:model.scale.z,toCamera:camera.position.clone(),toTarget:controls.target.clone()};
  const motion=coverMotion,start=performance.now(),duration=Math.max(300,(to?1100:1000)*Math.abs(to-from));
  controls.enabled=false;host.dataset.coverMotion=to?'opening':'closing';onCoverMotion?.(host.dataset.coverMotion);
  const tick=now=>{
   if(disposed||coverMotion!==motion)return;
   const t=Math.min(1,(now-start)/duration),eased=THREE.MathUtils.smootherstep(t,0,1);
   setPageDepth(THREE.MathUtils.lerp(motion.fromDepth,motion.toDepth,eased));applyCoverPose(from+(to-from)*eased);
   controls.target.lerpVectors(motion.fromTarget,motion.toTarget,eased);
   camera.position.lerpVectors(motion.fromCamera,motion.toCamera,eased);
   const offset=camera.position.clone().sub(controls.target);camera.lookAt(controls.target);
   // Fit the raised cover itself, including the moment when it stands upright.
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(rightAssembly);
   if(frontCover.visible)bounds.union(new THREE.Box3().setFromObject(frontCover));
   if(leftAssembly.visible)bounds.union(new THREE.Box3().setFromObject(leftAssembly));
   bounds.max.z=Math.min(bounds.max.z,3.25*model.scale.z);
   const inverse=camera.quaternion.clone().invert(),tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),framing=THREE.MathUtils.lerp(.90,to ? .90 : .83,eased**4);let distance=camera.position.distanceTo(controls.target);
   for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const point=new THREE.Vector3(x,y,z).sub(controls.target).applyQuaternion(inverse);distance=Math.max(distance,Math.abs(point.y)/(tan*framing)+point.z,state.singlePage?0:Math.abs(point.x)/(tan*camera.aspect*framing)+point.z);}
   camera.position.copy(controls.target).add(offset.setLength(distance));camera.lookAt(controls.target);render();
   if(t<1)coverFrame=requestAnimationFrame(tick);
   else{coverMotion=null;host.dataset.coverMotion='idle';applyCoverPose(to);controls.enabled=state.inspect;controls.update();refreshContent();render();onCoverMotion?.('');}
  };
  setPageDepth(fromDepth);applyCoverPose(from);camera.position.copy(fromCamera);controls.target.copy(fromTarget);camera.lookAt(fromTarget);render();coverFrame=requestAnimationFrame(tick);
 }
 function finishApproach(enterBook=true){
  if(!introMotion)return;const motion=introMotion;introMotion=null;cancelAnimationFrame(approachFrame);
  camera.position.copy(motion.destination);controls.target.copy(motion.target);camera.fov=32;camera.updateProjectionMatrix();camera.lookAt(controls.target);setReadingControls();host.dataset.approach='complete';host.dataset.approachProgress='1';applyCoverPose(bookAmount);render();onApproachState?.(false);if(enterBook)onApproachEnd?.();
 }
 function showRoom(){
  if(disposed||coverMotion||reveal)return;cancelAnimationFrame(approachFrame);cancelAnimationFrame(inertiaFrame);finishTurn();introMotion=null;setCustomView(false);resize(false,false);
  renderer.domElement.style.cursor='';
  const pose=roomOverviewPose(camera.aspect);introMotion={phase:'overview',destination:camera.position.clone(),target:controls.target.clone(),origin:pose.position,originTarget:pose.target};
  camera.position.fromArray(pose.position);controls.target.fromArray(pose.target);camera.fov=pose.fov;camera.updateProjectionMatrix();camera.lookAt(controls.target);setRoomControls();host.dataset.approach='overview';host.dataset.approachProgress='0';applyCoverPose(bookAmount);onApproachState?.('overview');render();
 }
 // Ease back from the current reading angle; keep the current spread for reopening.
 function leaveBook(){
  if(disposed||coverMotion||reveal||introMotion||letterSession||turning)return;
  cancelAnimationFrame(inertiaFrame);pointers.clear();drag=null;host.classList.remove('is-dragging');
  if(reducedMotion()){showRoom();return;}
  const fromPosition=camera.position.clone(),fromTarget=controls.target.clone(),fromFov=camera.fov,start=performance.now();
  const motion={phase:'leaving',destination:fromPosition.clone(),target:fromTarget.clone()};introMotion=motion;
  controls.enabled=false;renderer.domElement.style.cursor='';host.dataset.approach='leaving';host.dataset.approachProgress='0';onApproachState?.('leaving');applyCoverPose(bookAmount);
  const tick=now=>{
   if(disposed||introMotion!==motion)return;
   const progress=Math.min(1,(now-start)/1900),eased=THREE.MathUtils.smootherstep(progress,0,1),pose=roomOverviewPose(camera.aspect);
   camera.position.lerpVectors(fromPosition,new THREE.Vector3().fromArray(pose.position),eased);
   controls.target.lerpVectors(fromTarget,new THREE.Vector3().fromArray(pose.target),eased);
   camera.fov=THREE.MathUtils.lerp(fromFov,pose.fov,eased);camera.updateProjectionMatrix();camera.lookAt(controls.target);
   host.dataset.approachProgress=progress.toFixed(4);render();
   if(progress<1)approachFrame=requestAnimationFrame(tick);else showRoom();
  };
  approachFrame=requestAnimationFrame(tick);
 }
 // The room opens as a blank watercolour sheet: the closed book is cleared first,
 // then the furniture washes in one piece at a time as the camera steps back.
 const WASH_BLOBS=[
  {p:[0,-.2,0],r:6.4,at:0,dur:1000,s:0},
  {p:[-1.5,-1.6,0],r:15,at:260,dur:1200,s:1},
  {p:[7,2,-5],r:5.4,at:720,dur:820,s:2},
  {p:[-10,2,-5],r:6,at:880,dur:880,s:0},
  {p:[-18,8,-20],r:11,at:1080,dur:1000,s:1},
  {p:[-6,5.5,-24],r:12,at:1280,dur:1050,s:2},
  {p:[7,7,-24.2],r:9,at:1520,dur:900,s:0},
  {p:[18,7,-24.2],r:7.2,at:1680,dur:850,s:1},
  {p:[-9,-8,10],r:9,at:1880,dur:940,s:2},
  {p:[-23.7,9,3],r:10,at:2080,dur:980,s:0},
  {p:[16,-6,5],r:9.4,at:2280,dur:940,s:1},
  {p:[20,-12.6,3],r:7,at:2480,dur:860,s:2},
  {p:[-19,-9,3],r:8,at:2620,dur:900,s:0},
  {p:[16,-1,-19],r:9.4,at:2780,dur:940,s:1},
  {p:[-19,12,-10],r:26,at:3000,dur:1150,s:2},
  {p:[20,12,-6],r:26,at:3150,dur:1150,s:0},
  {p:[-2,-14,16],r:30,at:3300,dur:1150,s:1}
 ];
 const REVEAL_CAMERA_MS=4100,REVEAL_FADE_AT=3900,REVEAL_FADE_MS=750,REVEAL_TOTAL=4650;
 const washStep=(value,inner,outer)=>{const t=Math.min(1,Math.max(0,(value-inner)/(outer-inner)));return t*t*(3-2*t);};
 function washSprite(seed){
  const size=240,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size),data=image.data;
  const grid=6,field=new Float32Array((grid+1)*(grid+1));let state=seed>>>0;
  const rand=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  for(let i=0;i<field.length;i++)field[i]=rand();
  const sample=(x,y)=>{const gx=x*grid,gy=y*grid,x0=Math.floor(gx),y0=Math.floor(gy),fx=gx-x0,fy=gy-y0,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),at=(a,b)=>field[Math.min(grid,Math.max(0,b))*(grid+1)+Math.min(grid,Math.max(0,a))];const top=at(x0,y0)*(1-sx)+at(x0+1,y0)*sx,bottom=at(x0,y0+1)*(1-sx)+at(x0+1,y0+1)*sx;return top*(1-sy)+bottom*sy;};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const nx=(x+.5)/size*2-1,ny=(y+.5)/size*2-1,d=Math.sqrt(nx*nx+ny*ny);
   const grain=sample(x/size*5,y/size*5)*.6+sample(x/size*13+3.7,y/size*13+9.1)*.4;
   const edge=.80+(grain-.5)*.34;
   const alpha=(1-washStep(d,edge-.24,edge+.05))*(.95+.05*sample(x/size*9+2.2,y/size*9+5.4));
   const index=(y*size+x)*4;data[index]=data[index+1]=data[index+2]=255;data[index+3]=Math.round(255*Math.min(1,Math.max(0,alpha)));
  }
  ctx.putImageData(image,0,0);return canvas;
 }
 function washPaper(width,height,dpr){
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
  const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#eee6d3';ctx.fillRect(0,0,width,height);
  let state=173;const rand=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  const pigments=['#d3c9a8','#c3c9ad','#dcd0b6','#c9bda3'];
  for(let i=0;i<22;i++){const x=rand()*width,y=rand()*height,r=Math.max(width,height)*(.18+rand()*.32),gradient=ctx.createRadialGradient(x,y,r*.08,x,y,r);gradient.addColorStop(0,pigments[i%pigments.length]+'26');gradient.addColorStop(1,'#00000000');ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2);}
  for(let i=0;i<width*height*.015;i++){ctx.fillStyle=i%3?'#8f7f6510':'#fffdf236';ctx.fillRect(rand()*width,rand()*height,1.1,1.1);}
  return canvas;
 }
 function drawWash(elapsed){
  const {overlay,paper,sprites,dpr,widthCss,heightCss,vector}=reveal;
  const ctx=overlay.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,overlay.width,overlay.height);ctx.drawImage(paper,0,0);
  ctx.globalCompositeOperation='destination-out';
  const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  for(const blob of WASH_BLOBS){
   const progress=(elapsed-blob.at)/blob.dur;if(progress<=0)continue;
   const grow=1-Math.pow(1-Math.min(1,progress),3);
   vector.set(blob.p[0],blob.p[1],blob.p[2]);
   const distance=camera.position.distanceTo(vector);
   const radiusCss=Math.min(blob.r*(heightCss/2)/(tan*Math.max(1,distance)),Math.min(widthCss,heightCss)*.3);
   const point=vector.project(camera);
   const x=(point.x+1)*widthCss/2*dpr,y=(1-point.y)*heightCss/2*dpr,size=radiusCss*dpr*2.52*(.42+.58*grow);
   ctx.drawImage(sprites[blob.s],x-size/2,y-size/2,size,size);
  }
  ctx.globalCompositeOperation='source-over';
 }
 function revealTick(now){
  if(!reveal||disposed)return;
  const elapsed=now-reveal.start,progress=Math.min(1,elapsed/REVEAL_CAMERA_MS),eased=progress*progress*(3-2*progress);
  camera.position.lerpVectors(reveal.from.position,reveal.toPosition,eased);
  controls.target.lerpVectors(reveal.from.target,reveal.toTarget,eased);
  camera.fov=THREE.MathUtils.lerp(reveal.from.fov,reveal.toFov,eased);
  camera.updateProjectionMatrix();camera.lookAt(controls.target);camera.updateMatrixWorld();
  drawWash(elapsed);
  const veil=washStep(elapsed,0,900)*washStep(REVEAL_FADE_AT+REVEAL_FADE_MS-elapsed,0,REVEAL_FADE_MS);
  reveal.overlay.style.opacity=String(veil);
  render();
  if(elapsed<REVEAL_TOTAL)revealFrame=requestAnimationFrame(revealTick);else finishRoomReveal();
 }
 function finishRoomReveal(){
  if(!reveal)return;
  const {overlay,toPosition,toTarget,toFov}=reveal;
  reveal=null;cancelAnimationFrame(revealFrame);
  camera.position.copy(toPosition);controls.target.copy(toTarget);camera.fov=toFov;camera.updateProjectionMatrix();camera.lookAt(controls.target);
  overlay.remove();host.dataset.roomReveal='done';setRoomControls();applyCoverPose(bookAmount);render();
 }
 function beginRoomReveal(){
  if(disposed||reveal||state.open)return;
  if(reducedMotion()){host.dataset.roomReveal='done';return;}
  if(introMotion?.phase!=='overview')showRoom();
  if(!lastClosedPose){host.dataset.roomReveal='done';return;}
  cancelAnimationFrame(revealFrame);
  const overlay=document.createElement('canvas');overlay.className='book-room-wash';overlay.setAttribute('aria-hidden','true');
  host.append(overlay);overlay.style.opacity='0';
  const pose=roomOverviewPose(camera.aspect),dpr=Math.min(devicePixelRatio||1,2),width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight),paper=washPaper(width,height,dpr);
  overlay.width=paper.width;overlay.height=paper.height;
  reveal={overlay,paper,sprites:[washSprite(7),washSprite(41),washSprite(93)],dpr,widthCss:width,heightCss:height,start:performance.now(),from:lastClosedPose,toPosition:new THREE.Vector3().fromArray(pose.position),toTarget:new THREE.Vector3().fromArray(pose.target),toFov:pose.fov,vector:new THREE.Vector3()};
  camera.position.copy(lastClosedPose.position);controls.target.copy(lastClosedPose.target);camera.fov=lastClosedPose.fov;camera.updateProjectionMatrix();camera.lookAt(controls.target);
  controls.enabled=false;host.dataset.roomReveal='running';render();
  revealFrame=requestAnimationFrame(revealTick);
 }
 let nightFrame=0,nightAmount=0;
 function setNight(night){
  cancelAnimationFrame(nightFrame);const from=nightAmount,to=night?1:0,start=performance.now();host.dataset.time=night?'night':'day';
  const dayBackground=new THREE.Color('#eee6d3'),nightBackground=new THREE.Color('#142239');
  const draw=t=>{nightAmount=t;hemisphere.intensity=THREE.MathUtils.lerp(1.65,.32,t);hemisphere.color.set('#fff6e3').lerp(new THREE.Color('#8ea9da'),t);key.intensity=THREE.MathUtils.lerp(2.5,.17,t);key.color.set('#fff0d0').lerp(new THREE.Color('#91ade0'),t);fill.intensity=THREE.MathUtils.lerp(.6,.24,t);scene.environmentIntensity=THREE.MathUtils.lerp(.26,.07,t);scene.background.copy(dayBackground).lerp(nightBackground,t);scene.fog.color.copy(scene.background);room.setNight(t);};
  if(reducedMotion()){draw(to);return;}
  const tick=now=>{if(disposed)return;const progress=Math.min(1,(now-start)/900),eased=progress*progress*(3-2*progress);draw(THREE.MathUtils.lerp(from,to,eased));if(progress<1)nightFrame=requestAnimationFrame(tick);};nightFrame=requestAnimationFrame(tick);
 }
 function frameClock(){
  const target=new THREE.Vector3(7,1.95,-4.36),distance=Math.max(12,6.6/(2*Math.tan(Math.PI*32/360)*camera.aspect*.88));
  camera.fov=32;camera.updateProjectionMatrix();controls.target.copy(target);camera.position.copy(target).add(new THREE.Vector3(0,1.2,distance));camera.lookAt(target);render();
 }
 function scratchPose(){
  const target=room.scratchCard.position.clone(),normal=new THREE.Vector3(0,0,1).applyQuaternion(room.scratchCard.quaternion);
  const distance=Math.max(4.85/.78,3.77/(camera.aspect*.88))/(2*Math.tan(32*Math.PI/360));
  return {target,position:target.clone().addScaledVector(normal,distance),fov:32};
 }
 function animateScratch(to,closing=false){
  cancelAnimationFrame(scratchFrame);const from={position:camera.position.clone(),target:controls.target.clone(),fov:camera.fov},start=performance.now();
  controls.enabled=false;scratchElement.inert=true;onScratchReady?.(false);
  const finish=()=>{
   if(closing){scratchObject.visible=false;room.setScratchFaceVisible(true);scratchSession=null;showRoom();host.focus({preventScroll:true});}
   else {room.setScratchFaceVisible(false);scratchObject.visible=true;scratchElement.inert=false;onScratchReady?.(true);render();scratchElement.querySelector('button')?.focus({preventScroll:true});}
  };
  const tick=now=>{if(disposed)return;const t=reducedMotion()?1:Math.min(1,(now-start)/(closing?1600:1900)),e=THREE.MathUtils.smootherstep(t,0,1);
   camera.position.lerpVectors(from.position,to.position,e);controls.target.lerpVectors(from.target,to.target,e);camera.fov=THREE.MathUtils.lerp(from.fov,to.fov,e);camera.updateProjectionMatrix();camera.lookAt(controls.target);render();
   if(t<1)scratchFrame=requestAnimationFrame(tick);else finish();
  };tick(start);
 }
 function focusScratch(){
  if(reveal||scratchSession||letterSession)return;
  if(introMotion?.phase!=='overview')showRoom();
  scratchSession={position:camera.position.clone(),target:controls.target.clone(),fov:camera.fov};
  introMotion.phase='scratch';host.dataset.approach='scratch';onApproachState?.('scratch');animateScratch(scratchPose());
 }
 function closeScratch(){if(!scratchSession||scratchElement.inert)return;animateScratch(scratchSession,true);}
 function focusClock(){
  if(!introMotion)showRoom();cancelAnimationFrame(approachFrame);introMotion.phase='clock';controls.enabled=false;onApproachState?.('clock');host.dataset.approach='clock';frameClock();
 }
 function startApproach(){
  if(disposed||reveal||(introMotion?.phase==='walking'||introMotion?.phase==='leaving'))return;if(!introMotion)showRoom();
  renderer.domElement.style.cursor='';
  introMotion.origin=camera.position.toArray();introMotion.originTarget=controls.target.toArray();introMotion.originFov=camera.fov;introMotion.phase='walking';controls.enabled=false;onApproachState?.('walking');host.dataset.approach='walking';
  const start=performance.now(),motion=introMotion;
  if(reducedMotion()){finishApproach();return;}
  const draw=progress=>{const pose=approachPose(progress,motion.destination.toArray(),motion.target.toArray(),motion.origin,motion.originTarget);camera.position.fromArray(pose.position);controls.target.fromArray(pose.target);camera.fov=THREE.MathUtils.lerp(motion.originFov,32,THREE.MathUtils.smootherstep(progress,0,1));camera.updateProjectionMatrix();camera.lookAt(controls.target);host.dataset.approachProgress=progress.toFixed(4);applyCoverPose(state.open?1:0);render();};
  const tick=now=>{if(disposed||introMotion!==motion)return;const progress=Math.max(0,Math.min(1,(now-start)/3000));draw(progress);if(progress<1)approachFrame=requestAnimationFrame(tick);else finishApproach();};
  draw(0);approachFrame=requestAnimationFrame(tick);
 }
 const controls=new OrbitControls(camera,renderer.domElement);controls.enabled=false;controls.enablePan=false;controls.enableDamping=false;controls.minPolarAngle=.18;controls.maxPolarAngle=1.15;controls.minAzimuthAngle=-.35;controls.maxAzimuthAngle=.35;
 function setRoomControls(){controls.enabled=true;controls.enablePan=true;controls.minPolarAngle=.18;controls.maxPolarAngle=1.40;controls.minAzimuthAngle=-Infinity;controls.maxAzimuthAngle=Infinity;controls.minDistance=22;controls.maxDistance=145;controls.update();}
 function setReadingControls(){controls.enabled=state.inspect;controls.enablePan=false;controls.minPolarAngle=.18;controls.maxPolarAngle=1.15;controls.minAzimuthAngle=-.35;controls.maxAzimuthAngle=.35;controls.minDistance=fitDistance*.85;controls.maxDistance=fitDistance*1.65;controls.update();}
 function controlChange(){
  if(introMotion?.phase==='overview'){
   const before=controls.target.clone();controls.target.clamp(new THREE.Vector3(-16,-8,-16),new THREE.Vector3(16,7,18));camera.position.add(controls.target.clone().sub(before));
   introMotion.origin=camera.position.toArray();introMotion.originTarget=controls.target.toArray();host.dataset.roomCamera=camera.position.toArray().map(value=>value.toFixed(2)).join(',');
  }
  render();
 }
 controls.addEventListener('change',controlChange);
 function adjustView(action){
  if(reveal)return;
  if(introMotion?.phase==='overview'){
   if(action==='reset'){showRoom();return;}
   const offset=camera.position.clone().sub(controls.target),spherical=new THREE.Spherical().setFromVector3(offset),step=Math.PI/24;
   if(action==='in'||action==='out')spherical.radius=THREE.MathUtils.clamp(spherical.radius*(action==='in'?.85:1/.85),controls.minDistance,controls.maxDistance);
   else{spherical.theta+=action==='left'?-step:action==='right'?step:0;spherical.phi=THREE.MathUtils.clamp(spherical.phi+(action==='up'?-step:action==='down'?step:0),controls.minPolarAngle,controls.maxPolarAngle);}
   camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));controls.update();render();return;
  }
  if(coverMotion||introMotion)return;
  if(action==='reset'){resetView();return;}
  const offset=camera.position.clone().sub(controls.target);
  if(action==='in'||action==='out'){offset.setLength(THREE.MathUtils.clamp(offset.length()*(action==='in'?.85:1/.85),controls.minDistance,controls.maxDistance));}
  else{const spherical=new THREE.Spherical().setFromVector3(offset),step=Math.PI/32;spherical.theta=THREE.MathUtils.clamp(spherical.theta+(action==='left'?-step:action==='right'?step:0),-.35,.35);spherical.phi=THREE.MathUtils.clamp(spherical.phi+(action==='up'?-step:action==='down'?step:0),controls.minPolarAngle,controls.maxPolarAngle);offset.setFromSpherical(spherical);}
  camera.position.copy(controls.target).add(offset);setCustomView(true);controls.update();render();
 }
 function setCustomView(value){customView=value;host.dataset.perspective=value?'custom':'reading';onViewChange?.(value);}
 function resetView(){cancelAnimationFrame(inertiaFrame);setCustomView(false);resize(true,false);}
 // Ordinary reading supports direct manipulation; interactive keepsakes and scrolling keep their gestures.
 const pointers=new Map();let drag=null,suppressClickUntil=0,overviewTap=null;
 const raycaster=new THREE.Raycaster(),pointerNdc=new THREE.Vector2();
 function bookUnderPointer(event){
  const rect=renderer.domElement.getBoundingClientRect();
  if(!rect.width||!rect.height)return false;
  pointerNdc.set(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1);
  raycaster.setFromCamera(pointerNdc,camera);
  return raycaster.intersectObject(model,true).length>0;
 }
 function letterUnderPointer(event){
  const rect=renderer.domElement.getBoundingClientRect();
  if(!rect.width||!rect.height||!letterBook.isVisible())return false;
  pointerNdc.set(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1);
  raycaster.setFromCamera(pointerNdc,camera);
  return letterBook.hit(raycaster);
 }
 function roomActionUnderPointer(event){
  if(reveal||introMotion?.phase!=='overview')return '';
  const rect=renderer.domElement.getBoundingClientRect();
  if(!rect.width||!rect.height)return '';
  pointerNdc.set(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1);
  raycaster.setFromCamera(pointerNdc,camera);
  return raycaster.intersectObjects(room.interactives,false)[0]?.object.userData.roomAction||'';
 }
 function pointerDown(event){
  suppressClickUntil=0;cancelAnimationFrame(inertiaFrame);
  if(reveal||letterSession?.phase==='arriving'||letterSession?.phase==='leaving'||letterSession?.phase==='opening')return;
  if(letterSession){
   if(event.button!==0)return;
   if(event.target.closest('.desk-letter-cover-face'))return;
   if(event.target.closest('button,a,input,textarea,select'))return;
   const scroller=event.target.closest('.book-page-content');
   if(event.pointerType==='touch'&&scroller&&scroller.scrollHeight>scroller.clientHeight+2)return;
   pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
   if(!drag)drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,moved:false,vx:0,vy:0,time:performance.now()};
   if(pointers.size===2){const [a,b]=[...pointers.values()];drag.pinch=Math.hypot(a.x-b.x,a.y-b.y);drag.radius=camera.position.distanceTo(controls.target);}
   return;
  }
  if(pointers.has(event.pointerId)){pointers.delete(event.pointerId);drag=null;}
  if(introMotion?.phase==='overview'&&event.button===0&&!event.target.closest('button,a'))overviewTap={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  if(state.inspect||coverMotion||introMotion||turning||event.button!==0)return;
  if(event.target.closest('button,a,input,textarea,select,canvas:not(.book-webgl-canvas),[role=grid],.keepsake-tab')&&!event.target.closest('.book-cover'))return;
  const scroller=event.target.closest('.book-page-content');
  if(event.pointerType==='touch'&&scroller&&scroller.scrollHeight>scroller.clientHeight+2)return;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(!drag)drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,moved:false,outsideBook:!event.target.closest('.book-page,.book-cover-shell,.book-direct-tools')&&!bookUnderPointer(event),vx:0,vy:0,time:performance.now()};
  if(pointers.size===2){const [a,b]=[...pointers.values()];drag.pinch=Math.hypot(a.x-b.x,a.y-b.y);drag.radius=camera.position.distanceTo(controls.target);}
 }
 function rotateBy(dx,dy){
  if(letterSession){letterOrbit(dx,dy);return;}
  const spherical=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  spherical.theta=THREE.MathUtils.clamp(spherical.theta-dx*.002,-.35,.35);
  spherical.phi=THREE.MathUtils.clamp(spherical.phi-dy*.002,.18,1.15);
  const offset=new THREE.Vector3().setFromSpherical(spherical);
  camera.position.copy(controls.target).add(offset);camera.lookAt(controls.target);camera.updateMatrixWorld(true);
  // Keep every board corner in frame as the viewing angle changes.
  const inverse=camera.quaternion.clone().invert(),tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),halfWidth=state.open&&!state.singlePage?4.625:2.4;
  let distance=offset.length();
  const center=state.open&&!state.singlePage?-2.24:0;
  for(const x of [center-halfWidth,center+halfWidth])for(const y of [-.07,.59])for(const z of [-3.21,3.25]){const point=new THREE.Vector3(x,y,z*model.scale.z).sub(controls.target).applyQuaternion(inverse);distance=Math.max(distance,Math.abs(point.x)/(tan*camera.aspect*.90)+point.z,Math.abs(point.y)/(tan*.90)+point.z);}
  camera.position.copy(controls.target).add(offset.setLength(distance));camera.lookAt(controls.target);render();
 }
 function pointerMove(event){
  if(overviewTap&&event.pointerId===overviewTap.id&&Math.hypot(event.clientX-overviewTap.x,event.clientY-overviewTap.y)>7)overviewTap.moved=true;
  if(introMotion?.phase==='overview'&&!reveal){
   const action=roomActionUnderPointer(event),overBook=!action&&bookUnderPointer(event);
   renderer.domElement.style.cursor=(action||overBook)?'pointer':'';
  }
  if(!drag||!pointers.has(event.pointerId))return;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointers.size===2){const [a,b]=[...pointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y);const offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(drag.radius*drag.pinch/Math.max(1,distance),controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(offset);drag.moved=true;setCustomView(true);render();event.preventDefault();return;}
  if(event.pointerId!==drag.id)return;
  if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<7)return;
  if(!drag.moved){drag.moved=true;host.setPointerCapture(event.pointerId);host.classList.add('is-dragging');setCustomView(true);}
  event.preventDefault();const now=performance.now(),dt=Math.max(8,now-drag.time),dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  drag.vx=dx/dt;drag.vy=dy/dt;drag.time=now;drag.x=event.clientX;drag.y=event.clientY;rotateBy(dx,dy);
 }
 function pointerEnd(event){
  if(overviewTap&&event.pointerId===overviewTap.id){const tap=overviewTap;overviewTap=null;if(!tap.moved&&introMotion?.phase==='overview'){const action=roomActionUnderPointer(event);if(action==='book')startApproach();else if(action)onRoomObject?.(action);else if(bookUnderPointer(event))startApproach();}}
  pointers.delete(event.pointerId);if(!drag)return;
  if(host.hasPointerCapture(event.pointerId))host.releasePointerCapture(event.pointerId);
  if(pointers.size){const [id,point]=[...pointers.entries()][0];drag.id=id;drag.x=point.x;drag.y=point.y;drag.pinch=null;return;}
  const released=drag;drag=null;host.classList.remove('is-dragging');
  if(!released.moved&&letterSession?.phase==='ready'&&event.type!=='pointercancel'){
   const onLetter=event.target.closest?.('.desk-letter-page,.desk-letter-content,.surface-letter,button,a,input,textarea,select');
   if(!onLetter&&!letterUnderPointer(event))closeDeskLetter();
  }
  if(!released.moved&&released.outsideBook&&!state.inspect&&!introMotion&&!letterSession&&!coverMotion&&!turning&&event.type==='pointerup'&&!bookUnderPointer(event)){
   suppressClickUntil=performance.now()+400;leaveBook();return;
  }
  if(!released.moved)return;suppressClickUntil=performance.now()+400;
  if(event.type==='pointercancel'||reducedMotion()||performance.now()-released.time>100)return;
  let vx=released.vx,vy=released.vy,last=performance.now();
  const settle=now=>{if(disposed||drag||coverMotion)return;const dt=Math.min(32,now-last);last=now;const decay=Math.exp(-dt/75);vx*=decay;vy*=decay;rotateBy(vx*dt,vy*dt);if(Math.hypot(vx,vy)>.012)inertiaFrame=requestAnimationFrame(settle);};
  inertiaFrame=requestAnimationFrame(settle);
 }
 function pointerLeave(){renderer.domElement.style.cursor='';}
 function suppressDragClick(event){if(performance.now()<suppressClickUntil){event.preventDefault();event.stopPropagation();}}
 host.addEventListener('pointerdown',pointerDown);host.addEventListener('pointermove',pointerMove);host.addEventListener('pointerup',pointerEnd);host.addEventListener('pointercancel',pointerEnd);host.addEventListener('pointerleave',pointerLeave);host.addEventListener('click',suppressDragClick,true);
 function letterOrbit(dx,dy){
  const home=letterBook.cameraPose(letterAmount,state.singlePage,camera.aspect);
  const homeSpherical=new THREE.Spherical().setFromVector3(home.position.clone().sub(home.target));
  const spherical=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  spherical.theta=THREE.MathUtils.clamp(spherical.theta-dx*.004,homeSpherical.theta-1.15,homeSpherical.theta+1.15);
  spherical.phi=THREE.MathUtils.clamp(spherical.phi-dy*.0035,.26,1.28);
  spherical.radius=THREE.MathUtils.clamp(spherical.radius,homeSpherical.radius*.62,homeSpherical.radius*2.6);
  camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));camera.lookAt(controls.target);render();
 }
 function settleLetterCamera(pose){const home=pose.position.distanceTo(pose.target);controls.minDistance=home*.62;controls.maxDistance=home*2.6;}
 function animateLetterCover(target){
  if(!letterSession)return;
  cancelAnimationFrame(letterFrame);letterDrag=null;const from=letterAmount,fromPos=camera.position.clone(),fromTarget=controls.target.clone(),start=performance.now();
  letterSession.phase='opening';
  if(reducedMotion()){letterAmount=target;const pose=letterBook.cameraPose(target,state.singlePage,camera.aspect);camera.position.copy(pose.position);controls.target.copy(pose.target);camera.fov=pose.fov;camera.updateProjectionMatrix();camera.lookAt(controls.target);settleLetterCamera(pose);onLetterOpen?.(target>.9);letterSession.phase='ready';render();return;}
  const tick=now=>{
   if(!letterSession||letterSession.phase!=='opening')return;
   const t=Math.min(1,(now-start)/1500),e=THREE.MathUtils.smootherstep(t,0,1);
   letterAmount=from+(target-from)*e;
   const pose=letterBook.cameraPose(letterAmount,state.singlePage,camera.aspect);
   controls.target.lerpVectors(fromTarget,pose.target,e);camera.position.lerpVectors(fromPos,pose.position,e);camera.lookAt(controls.target);render();
   if(t<1)letterFrame=requestAnimationFrame(tick);
   else{settleLetterCamera(pose);onLetterOpen?.(target>.9);letterSession.phase='ready';}
  };
  letterFrame=requestAnimationFrame(tick);
 }
 function openDeskLetter(){
  if(disposed||letterSession||reveal||introMotion?.phase==='walking')return false;
  cancelAnimationFrame(approachFrame);cancelAnimationFrame(inertiaFrame);cancelAnimationFrame(coverFrame);coverMotion=null;
  const overview=host.dataset.approach==='overview'||host.dataset.approach==='clock'||introMotion?.phase==='overview'||introMotion?.phase==='clock';
  const saved={position:camera.position.clone(),target:controls.target.clone(),fov:camera.fov,overview};
  introMotion=null;controls.enabled=false;for(const slot of Object.values(slots))slot.element.style.pointerEvents='none';
  letterAmount=reducedMotion()?1:0;
  room.setEnvelopeVisible(false);letterBook.setVisible(true);letterBook.apply(letterAmount,state.singlePage);
  const pose=letterBook.cameraPose(letterAmount,state.singlePage,camera.aspect);
  letterSession={saved,phase:'arriving'};host.dataset.approach='letter';onApproachState?.('letter');
  if(reducedMotion()){camera.position.copy(pose.position);controls.target.copy(pose.target);camera.fov=pose.fov;camera.updateProjectionMatrix();camera.lookAt(controls.target);settleLetterCamera(pose);letterSession.phase='ready';onLetterOpen?.(true);render();return true;}
  const fromPos=camera.position.clone(),fromTarget=controls.target.clone(),fromFov=camera.fov,start=performance.now();
  const tick=now=>{
   if(!letterSession||letterSession.phase!=='arriving')return;
   const t=Math.min(1,(now-start)/1250),e=THREE.MathUtils.smootherstep(t,0,1);
   letterBook.setRise(e);
   camera.position.lerpVectors(fromPos,pose.position,e);controls.target.lerpVectors(fromTarget,pose.target,e);
   camera.fov=THREE.MathUtils.lerp(fromFov,pose.fov,e);camera.updateProjectionMatrix();camera.lookAt(controls.target);render();
   if(t<1)letterFrame=requestAnimationFrame(tick);
   else{letterBook.apply(0,state.singlePage);animateLetterCover(1);}
  };
  letterFrame=requestAnimationFrame(tick);return true;
 }
 function closeDeskLetter(){
  if(!letterSession||letterSession.phase==='leaving')return;
  const session=letterSession;session.phase='leaving';cancelAnimationFrame(letterFrame);letterDrag=null;onLetterOpen?.(false);onLetterClosing?.(true);
  const fromPos=camera.position.clone(),fromTarget=controls.target.clone(),fromFov=camera.fov,fromAmount=letterAmount,start=performance.now();
  const finish=()=>{
   if(letterSession!==session)return;
   letterBook.setVisible(false);letterBook.setRise(1);room.setEnvelopeVisible(true);letterAmount=0;onLetterClosing?.(false);for(const slot of Object.values(slots))slot.element.style.pointerEvents='';
   camera.position.copy(session.saved.position);controls.target.copy(session.saved.target);camera.fov=session.saved.fov;camera.updateProjectionMatrix();camera.lookAt(controls.target);
   letterSession=null;
   if(session.saved.overview){introMotion={phase:'overview',destination:session.saved.position.clone(),target:session.saved.target.clone(),origin:session.saved.position.toArray(),originTarget:session.saved.target.toArray()};setRoomControls();host.dataset.approach='overview';onApproachState?.('overview');}
   else{setReadingControls();host.dataset.approach='complete';onApproachState?.(false);}
   render();onDeskLetterClosed?.();
  };
  if(reducedMotion()){finish();return;}
  // The letter slips back into the envelope first, then the flap folds shut while the camera eases home.
  const fold=Math.min(.5,fromAmount),slideShare=.45;
  const total=fromAmount>fold?2050:1450;
  const tick=now=>{
   if(letterSession!==session)return;
   const t=Math.min(1,(now-start)/total);
   letterAmount=fromAmount>fold&&t<slideShare
    ?fromAmount+(fold-fromAmount)*THREE.MathUtils.smootherstep(t/slideShare,0,1)
    :fold*(1-THREE.MathUtils.smootherstep((t-slideShare)/(1-slideShare),0,1));
   letterBook.apply(letterAmount,state.singlePage);
   const camE=THREE.MathUtils.smootherstep(THREE.MathUtils.clamp((t-.36)/.64,0,1),0,1);
   camera.position.lerpVectors(fromPos,session.saved.position,camE);controls.target.lerpVectors(fromTarget,session.saved.target,camE);
   camera.fov=THREE.MathUtils.lerp(fromFov,session.saved.fov,camE);camera.updateProjectionMatrix();camera.lookAt(controls.target);render();
   if(t<1)letterFrame=requestAnimationFrame(tick);else finish();
  };
  letterFrame=requestAnimationFrame(tick);
 }
 function nudgeLetter(action){
  if(!letterSession||letterSession.phase!=='ready')return;
  if(action==='reset'){const pose=letterBook.cameraPose(letterAmount,state.singlePage,camera.aspect);camera.position.copy(pose.position);controls.target.copy(pose.target);camera.lookAt(controls.target);render();return;}
  if(action==='in'||action==='out'){const pose=letterBook.cameraPose(letterAmount,state.singlePage,camera.aspect),home=pose.position.distanceTo(pose.target),offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()*(action==='in'?.86:1.16),home*.62,home*2.6));camera.position.copy(controls.target).add(offset);camera.lookAt(controls.target);render();return;}
  letterOrbit(action==='left'?36:action==='right'?-36:0,action==='up'?28:action==='down'?-28:0);
 }
 const observer=new ResizeObserver(()=>resize());observer.observe(host);
 roomReady=true;
 return {
  slots,scratchElement,focusScratch,closeScratch,letterSlots:letterBook.slots,
  configure(next){
   if(next.puzzlePhoto&&next.puzzlePhoto!==roomPuzzlePhoto){roomPuzzlePhoto=next.puzzlePhoto;room.setPuzzlePhoto(next.puzzlePhoto);}
   const polaroidKey=JSON.stringify((next.polaroidPhotos||[]).map(item=>item.src));if(polaroidKey!==roomPolaroids){roomPolaroids=polaroidKey;room.setPolaroids(next.polaroidPhotos);}
   const initialized=Boolean(mode),wasOpen=state.open,wasInspect=state.inspect,from=bookAmount,fromCamera=camera.position.clone(),fromTarget=controls.target.clone(),fromDepth=model.scale.z;
   const changedOpen=initialized&&wasOpen!==next.open;
   if(changedOpen&&introMotion){cancelAnimationFrame(approachFrame);introMotion=null;onApproachState?.(false);host.dataset.approach='complete';}
   if(changedOpen){cancelAnimationFrame(coverFrame);coverMotion=null;cancelAnimationFrame(inertiaFrame);setCustomView(false);}
   state=next;if(!letterSession)controls.enabled=next.inspect&&!coverMotion;
   const nextMode=String(next.singlePage);
   if(nextMode!==mode){finishTurn();mode=nextMode;build();}else resize(false,Boolean(letterSession)||(changedOpen?false:customView||(next.inspect&&wasInspect)||Boolean(coverMotion)||Boolean(introMotion)));
   if(changedOpen&&!letterSession)animateCover(from,fromCamera,fromTarget,fromDepth);else render();
  },
  showRoom,leaveBook,beginRoomReveal,focusClock,setWindowOpen:open=>room.setWindowOpen(open),setMusicPlaying:playing=>{host.dataset.music=playing?'playing':'paused';room.setMusicPlaying(playing);},setRain:on=>{host.dataset.rain=on?'on':'off';room.setRain(on);},waterPlant:()=>{host.dataset.plant='blooming';room.waterPlant();},setNight,setLamp:on=>{host.dataset.lamp=on?'on':'off';room.setLamp(on);},setClock:(start,unit)=>room.setClock(start,unit),startApproach,skipApproach:()=>introMotion?.phase==='leaving'?showRoom():finishApproach(),refreshContent,startTurn,beginDrag:direction=>startTurn(direction,true),dragProgress:value=>{cancelAnimationFrame(frame);turning?.draw(Math.max(0,Math.min(.97,value)));},cancelDrag:()=>animateTurn(0),resetView,adjustView,
  openDeskLetter,closeDeskLetter,nudgeLetter,toggleLetter:()=>animateLetterCover(letterAmount>.5?0:1),
  beginLetterDrag(x){if(!letterSession||(letterSession.phase!=='ready'&&letterSession.phase!=='dragging'))return false;cancelAnimationFrame(letterFrame);letterDrag={x,amount:letterAmount};letterSession.phase='dragging';return true;},
  moveLetterDrag(x){if(!letterDrag)return;letterAmount=THREE.MathUtils.clamp(letterDrag.amount+(letterDrag.x-x)/340,0,1);render();},
  endLetterDrag(moved){if(!letterDrag)return;const open=!moved?letterAmount<=.5:letterAmount>.32;animateLetterCover(open?1:0);},
  viewPreset(preset){if(coverMotion||introMotion||letterSession)return;const target=controls.target.clone(),offset=preset==='edge'?new THREE.Vector3(0,.65,1):new THREE.Vector3(0,1,.24);camera.position.copy(target).addScaledVector(offset.normalize(),fitDistance);setCustomView(true);controls.update();render();},
  dispose(){
   disposed=true;cancelAnimationFrame(scratchFrame);cancelAnimationFrame(nightFrame);cancelAnimationFrame(frame);cancelAnimationFrame(coverFrame);cancelAnimationFrame(inertiaFrame);cancelAnimationFrame(approachFrame);cancelAnimationFrame(revealFrame);cancelAnimationFrame(letterFrame);reveal?.overlay.remove();reveal=null;observer.disconnect();
   host.removeEventListener('pointerdown',pointerDown);host.removeEventListener('pointermove',pointerMove);host.removeEventListener('pointerup',pointerEnd);host.removeEventListener('pointercancel',pointerEnd);host.removeEventListener('pointerleave',pointerLeave);host.removeEventListener('click',suppressDragClick,true);
   controls.removeEventListener('change',controlChange);controls.dispose();if(turning){turning.mesh.geometry.dispose();turning.mesh.material.dispose();materials.delete(turning.mesh.material);turning.dom?.element.remove();turning.back?.element.remove();}letterBook.dispose();clearModel();room.dispose();materials.forEach(value=>value.dispose());textures.forEach(value=>value.dispose());baseGeometry.forEach(value=>value.dispose());environment.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove();atmosphere.remove();domLayer.remove();
  }
 };
}

function PageCorner({direction,controller,onNavigate,disabled}){
 const gesture=useRef(null),suppress=useRef(false);
 return <button type="button" className={`book-page-corner corner-${direction}`} aria-label={direction==='forward'?'Drag or click to turn the next page':'Drag or click to turn the previous page'} disabled={disabled} onPointerDown={event=>{if(event.button!==0||disabled)return;const accepted=controller.current?.beginDrag(direction);if(!accepted)return;event.currentTarget.setPointerCapture(event.pointerId);gesture.current={x:event.clientX,width:event.currentTarget.parentElement.getBoundingClientRect().width,progress:0,moved:false};suppress.current=false;}} onPointerMove={event=>{const value=gesture.current;if(!value)return;const delta=(event.clientX-value.x)*(direction==='forward'?-1:1);value.moved=value.moved||Math.abs(delta)>8;value.progress=Math.max(0,Math.min(.97,delta/Math.max(90,value.width*.8)));controller.current?.dragProgress(value.progress);}} onPointerUp={event=>{const value=gesture.current;if(!value)return;gesture.current=null;if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);suppress.current=value.moved;if(value.moved&&value.progress>.22)onNavigate();else controller.current?.cancelDrag();}} onPointerCancel={()=>{gesture.current=null;suppress.current=true;controller.current?.cancelDrag();}} onClick={()=>{if(suppress.current){suppress.current=false;return;}onNavigate();}}><span aria-hidden="true"/></button>;
}

export const ThreeBookView=forwardRef(function ThreeBookView({scratchStory,musicPlaying=false,open,singlePage,mobileSide,inspect=false,turning=false,cover,left,right,onReady,onForward,onBack,onCoverMotion,intro=false,revealRoom=false,onApproachEnd,onRoomObject,puzzlePhoto,polaroidPhotos,startDate='2022-12-01',deskLetter=null,deskLetterReturn='အခန်းဆီ ပြန်မယ်',onDeskLetterClose},ref){
 const [windowOpen,setWindowOpen]=useState(false),[clockUnit,setClockUnit]=useState('days'),[lampOn,setLampOn]=useState(false),[night,setNight]=useState(false),[timeMessage,setTimeMessage]=useState(0),[raining,setRaining]=useState(false),[flowerOpen,setFlowerOpen]=useState(false),[watered,setWatered]=useState(false),[letterReading,setLetterReading]=useState(false),[letterClosing,setLetterClosing]=useState(false),[letterSize,setLetterSize]=useState(()=>{try{const value=Number(localStorage.getItem('little-world:reader-size:v1'));return [17,19,21].includes(value)?value:19;}catch{return 19;}});
 function waterPlant(){engine.current?.waterPlant();setWatered(true);}
 function changeLetterSize(step){const sizes=[17,19,21];const value=sizes[Math.max(0,Math.min(sizes.length-1,sizes.indexOf(letterSize)+step))];setLetterSize(value);try{localStorage.setItem('little-world:reader-size:v1',String(value));}catch{}}
 const messageTimer=useRef(null);
 function toggleTime(){setNight(value=>!value);setTimeMessage(value=>value+1);clearTimeout(messageTimer.current);messageTimer.current=setTimeout(()=>setTimeMessage(0),3600);}
 useEffect(()=>()=>clearTimeout(messageTimer.current),[]);
 const lastPages=useRef({left,right});if(open)lastPages.current={left,right};
 const host=useRef(null),engine=useRef(null),[scratchReady,setScratchReady]=useState(false),[scratchSlot,setScratchSlot]=useState(null),[slots,setSlots]=useState(null),[letterSlots,setLetterSlots]=useState(null),[failed,setFailed]=useState(false),[viewChanged,setViewChanged]=useState(false),[approaching,setApproaching]=useState(false);
 const callbacks=useRef({});callbacks.current={onCoverMotion,onApproachEnd,onRoomObject,onDeskLetterClose};
 useImperativeHandle(ref,()=>({focusScratch:()=>engine.current?.focusScratch(),turn:direction=>engine.current?.startTurn(direction),enterReading:()=>engine.current?.skipApproach(),resetView:()=>engine.current?.resetView(),adjustView:action=>engine.current?.adjustView(action),viewPreset:preset=>engine.current?.viewPreset(preset)}),[]);
 useEffect(()=>{try{const value=makeBookScene(host.current,{onCoverMotion:value=>callbacks.current.onCoverMotion?.(value),onViewChange:setViewChanged,onApproachState:setApproaching,onApproachEnd:()=>callbacks.current.onApproachEnd?.(),onScratchReady:setScratchReady,onLetterOpen:setLetterReading,onLetterClosing:setLetterClosing,onDeskLetterClosed:()=>callbacks.current.onDeskLetterClose?.(),onRoomObject:action=>{if(action==='clock')engine.current?.focusClock();else if(action==='window')setWindowOpen(value=>!value);else if(action==='lamp')setLampOn(on=>!on);else if(action==='water')waterPlant();else if(action==='flower')setFlowerOpen(true);else callbacks.current.onRoomObject?.(action);},puzzlePhoto,polaroidPhotos});engine.current=value;value.configure({open,singlePage,mobileSide,inspect,puzzlePhoto,polaroidPhotos});if(intro)value.showRoom();setScratchSlot(value.scratchElement);setSlots(value.slots);setLetterSlots(value.letterSlots);onReady?.(true);return()=>{value.dispose();engine.current=null;};}catch(error){console.error('book scene failed',error);setFailed(true);onReady?.(false);onCoverMotion?.('');}},[]);
 useEffect(()=>engine.current?.configure({open,singlePage,mobileSide,inspect,puzzlePhoto,polaroidPhotos}),[open,singlePage,mobileSide,inspect,puzzlePhoto,polaroidPhotos]);
 const revealed=useRef(false);
 useEffect(()=>{if(!revealRoom){revealed.current=false;return;}if(revealed.current||!slots)return;revealed.current=true;if(!open)engine.current?.beginRoomReveal();},[revealRoom,open,slots]);
 useEffect(()=>engine.current?.setMusicPlaying(musicPlaying),[musicPlaying,slots]);
 useEffect(()=>engine.current?.setRain(raining),[raining,slots]);
 useEffect(()=>engine.current?.setNight(night),[night,slots]);
 useEffect(()=>engine.current?.setLamp(lampOn),[lampOn,slots]);
 useEffect(()=>engine.current?.setWindowOpen(windowOpen),[windowOpen,slots]);
 useEffect(()=>engine.current?.setClock(startDate,clockUnit),[startDate,clockUnit,slots]);
 useEffect(()=>{if(approaching==='clock')host.current?.querySelector('.desk-clock-controls button')?.focus({preventScroll:true});if(approaching==='letter'){const timer=setTimeout(()=>host.current?.querySelector('.desk-letter-cover-face, .desk-letter-page')?.focus({preventScroll:true}),matchMedia('(prefers-reduced-motion: reduce)').matches?0:1150);return ()=>clearTimeout(timer);}},[approaching]);
 useEffect(()=>{if(approaching!=='letter'||!letterReading)return;const timer=setTimeout(()=>host.current?.querySelector('.desk-letter-page')?.focus({preventScroll:true}),80);return ()=>clearTimeout(timer);},[approaching,letterReading]);
 useEffect(()=>{if(!letterSlots)return;if(deskLetter)engine.current?.openDeskLetter();},[deskLetter,letterSlots]);
 useEffect(()=>engine.current?.refreshContent());
 useEffect(()=>{if(!approaching&&open)slots?.[singlePage&&mobileSide===1?'right':'left']?.element.querySelector('.book-page')?.focus({preventScroll:true});},[approaching]);
 useEffect(()=>{if(failed)onCoverMotion?.('');},[open,failed]);
 if(failed)return open?<div className={`book-volume ${mobileSide===1?'show-right':'show-left'}`}>{left}{right}<span className="book-gutter" aria-hidden="true"/></div>:cover;
 return <div className={`three-book-view ${open?'is-open':'is-closed'} ${singlePage?'single-page':''} ${inspect?'is-inspecting':''} ${approaching?'is-approaching':''}`} ref={host} tabIndex={0} role="region" aria-label="Book perspective controls" aria-describedby={inspect?'book-perspective-help':'book-direct-drag-help'} onKeyDown={event=>{if(approaching==='scratch'){if(event.key==='Escape'){event.preventDefault();event.stopPropagation();engine.current?.closeScratch();}return;}if(approaching==='letter'){if(event.key==='Escape'){event.preventDefault();event.stopPropagation();engine.current?.closeDeskLetter();return;}if(event.target.closest('.desk-letter-page'))return;if(event.target.closest('button,a,input,textarea'))return;const letterAction={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out','0':'reset'}[event.key];if(letterAction){event.preventDefault();engine.current?.nudgeLetter(letterAction);}else if(event.key==='Enter'||event.key===' '){event.preventDefault();engine.current?.toggleLetter();}return;}if(event.target.closest('dialog'))return;if(!approaching&&!inspect&&event.key==='Escape'){event.preventDefault();event.stopPropagation();engine.current?.leaveBook();host.current?.focus({preventScroll:true});return;}if(approaching==='clock'){if(event.key==='Escape'){event.preventDefault();engine.current?.showRoom();}return;}if(approaching){const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out','0':'reset'}[event.key];if(event.key==='Escape'){event.preventDefault();event.stopPropagation();engine.current?.skipApproach();}else if(action){event.preventDefault();event.stopPropagation();engine.current?.adjustView(action);}return;}if(event.target!==event.currentTarget)return;const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out','0':'reset'}[event.key];if(action){event.preventDefault();event.stopPropagation();engine.current?.adjustView(action);}}}>{scratchSlot&&scratchStory?createPortal(<section className="room-scratch-paper" aria-label="စာအုပ်စင်က ခဲခြစ်ကတ်"><h2>ခဲခြစ်ကတ်လေး</h2><ScratchCard story={scratchStory}/><button type="button" disabled={!scratchReady} onClick={()=>engine.current?.closeScratch()}>အခန်းဆီ ပြန်မယ်</button></section>,scratchSlot):null}{slots?Object.entries(slots).map(([name,slot])=>createPortal(name==='cover'?cover:<>{name==='left'?lastPages.current.left:lastPages.current.right}{name==='left'&&open&&!turning?<PressedFlower onClick={()=>setFlowerOpen(true)}/>:null}<PageCorner direction="back" controller={engine} onNavigate={onBack} disabled={inspect||turning}/><PageCorner direction="forward" controller={engine} onNavigate={onForward} disabled={inspect||turning}/></>,slot.element,name)):null}{letterSlots&&deskLetter?createPortal(<DeskLetterPage letter={deskLetter} size={letterSize}/>,letterSlots.right.element):null}{approaching==='letter'?<div className="desk-letter-toolbar" role="region" aria-label="စားပွဲပေါ်က စာအိတ်"><p className="desk-letter-look">{letterClosing?'စာလေးကို စာအိတ်ထဲ ပြန်ထည့်နေပါတယ်':letterReading?'စာကို ဖတ်နေပါတယ် · ဘေးက လွတ်တဲ့နေရာကို နှိပ်ရင် ပြန်ပိတ်ပါတယ်':'စာအိတ်ထဲက စာလေး ထွက်လာနေပါတယ်'}</p><div className="envelope-letter-size" role="group" aria-label="စာလုံးအရွယ်" hidden={!letterReading}><button type="button" aria-label="စာလုံးသေးချင်း" disabled={letterSize===17} onClick={()=>changeLetterSize(-1)}>A−</button><button type="button" aria-label="စာလုံးကြီးချင်း" disabled={letterSize===21} onClick={()=>changeLetterSize(1)}>A+</button></div></div>:null}<RoomNatureControls raining={raining} onRain={()=>setRaining(value=>!value)} flowerOpen={flowerOpen} onFlowerClose={()=>setFlowerOpen(false)}><button type="button" className="room-time-switch" aria-pressed={night} onClick={toggleTime}>{night?'☀ နေ့အဖြစ် ပြောင်းမယ်':'☾ ညအဖြစ် ပြောင်းမယ်'}</button></RoomNatureControls>{timeMessage?<p key={timeMessage} className="room-time-message" role="status">နေ့ဖြစ်ဖြစ် ညဖြစ်ဖြစ်<br/><span>Lydia ကိုချစ်ပါတယ်</span></p>:null}<p id="book-direct-drag-help" className="book-accessible-title">စားပွဲနားက မြင်ကွင်းကို ဆွဲပြီး အနည်းငယ် ပြောင်းကြည့်နိုင်ပါတယ်။ ဒီမြင်ကွင်းကို focus လုပ်ထားရင် Arrow keys နဲ့လှည့်ပါ၊ + / − နဲ့ zoom၊ 0 နဲ့ ပြန်တည့်ပါ။ စာအုပ်ဘေးကို နှိပ်ပါ၊ ဒါမှမဟုတ် Escape နှိပ်ရင် အခန်းဆီ ပြန်ရောက်ပါတယ်။</p>{approaching==='clock'?<DeskClock startDate={startDate} unit={clockUnit} onUnit={setClockUnit} onClose={()=>engine.current?.showRoom()}/>:null}{approaching&&approaching!=='clock'&&approaching!=='letter'&&approaching!=='scratch'?<div className="book-arrival-controls"><p className={approaching==='overview'?'book-accessible-title':'book-arrival-status'} role="status">{approaching==='overview'?'ရေဆေးအခန်းလေး':approaching==='leaving'?'အခန်းလေးဆီ ပြန်သွားနေပါတယ်…':'စာအုပ်လေးဆီ…'}</p>{approaching==='overview'?<><p className="book-room-drag-help">ဆွဲပြီး လှည့်ကြည့်ပါ · စာအုပ်၊ စာအိတ်နဲ့ အမှတ်တရလေးတွေကို တိုက်ရိုက် နှိပ်ကြည့်ပါ</p><div className="book-room-objects" role="group" aria-label="အခန်းထဲက နေရာတွေ" aria-describedby="book-room-keyboard-help"><span id="book-room-keyboard-help" className="book-accessible-title">Keyboard နဲ့ ရွေးချင်ရင် Tab နှိပ်ပြီး Enter နဲ့ ဖွင့်ပါ။ Escape နဲ့ တိုက်ရိုက် ဖတ်နိုင်ပါတယ်။</span><button type="button" onClick={()=>callbacks.current.onRoomObject?.('scratch')}>စာအုပ်စင်က ခဲခြစ်ကတ်</button><button type="button" onClick={()=>callbacks.current.onRoomObject?.('puzzle')}>နံရံက ပဟေဠိ</button>{polaroidPhotos?.map((photo,index)=><button type="button" key={photo.id||photo.src} onClick={()=>callbacks.current.onRoomObject?.(`polaroid-${index}`)}>ကြိုးပေါ်က ပုံ {index+1} ကို အကျယ်ချဲ့ကြည့်မယ်</button>)}<button type="button" onClick={()=>callbacks.current.onRoomObject?.('music')}>စားပွဲက ဓာတ်စက်</button><button type="button" onClick={()=>engine.current?.focusClock()}>စားပွဲပေါ်က နာရီ</button><button type="button" onClick={()=>callbacks.current.onRoomObject?.('anniversary')}>စားပွဲပေါ်က စာအိတ်</button><button type="button" aria-pressed={lampOn} onClick={()=>setLampOn(on=>!on)}>{lampOn?'စားပွဲမီး ပိတ်မယ်':'စားပွဲမီး ဖွင့်မယ်'}</button><button type="button" aria-pressed={windowOpen} onClick={()=>setWindowOpen(value=>!value)}>{windowOpen?'ပြတင်းပေါက် ပိတ်မယ်':'ပြတင်းပေါက် ဖွင့်မယ်'}</button>{open?<button type="button" onClick={()=>setFlowerOpen(true)}>စာအုပ်ကြားက ပန်းခြောက်</button>:null}<button type="button" onClick={()=>engine.current?.startApproach()}>စာအုပ်ဆီ သွားမယ်</button></div></>:null}</div>:null}{!inspect&&!approaching?<div className="book-direct-tools">{viewChanged?<button type="button" className="book-view-reset" onClick={()=>engine.current?.resetView()}>စာဖတ်မြင်ကွင်း ပြန်ထားမယ်</button>:<span className="book-drag-hint">ဆွဲပြီး မြင်ကွင်းပြောင်းကြည့်ပါ · ဘေးက လွတ်တဲ့နေရာကို နှိပ်ရင် အခန်းဆီ ပြန်ရောက်မယ်</span>}</div>:null}</div>;
});
