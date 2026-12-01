import * as THREE from 'three';
import {createRoomNature} from './room-nature.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {togetherTime,togetherTimeLabel} from './together-time.js';
import {watercolorizePixels} from './watercolor.js';
import {BOOK_SONGS} from './book-songs.js';

// The book's lower board is y=-.07, immediately above the painted tabletop.
export const DESK_TOP=-.075;

export function createBookRoom(scene,onChange,{puzzlePhoto,polaroidPhotos}={}){
 const room=new THREE.Group(),geometries=new Set(),materials=new Set(),textures=new Set();scene.add(room);let disposed=false,seed=72;
 const interactives=[];
 const clickable=(mesh,action)=>{mesh.userData.roomAction=action;interactives.push(mesh);return mesh;};
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const material=options=>{const value=new THREE.MeshStandardMaterial({roughness:1,...options});materials.add(value);return value;};
 const ink=new THREE.LineBasicMaterial({color:'#625544',transparent:true,opacity:.28});materials.add(ink);
 function box(x,y,z,w,h,d,mat,radius=.03,outlined=false){
  const geometry=new RoundedBoxGeometry(w,h,d,2,radius);geometries.add(geometry);const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;room.add(mesh);
  if(outlined){
   const corners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>new THREE.Vector3(x+a*w/2+(random()-.5)*.025,y+b*h/2+(random()-.5)*.018,z+c*d/2+(random()-.5)*.025));
   const pairs=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]],points=[];
   for(const [a,b] of pairs){const midpoint=corners[a].clone().lerp(corners[b],.5);midpoint.y+=(random()-.5)*.025;points.push(corners[a],midpoint,midpoint,corners[b]);}
   const edges=new THREE.BufferGeometry().setFromPoints(points);geometries.add(edges);room.add(new THREE.LineSegments(edges,ink));
  }
  return mesh;
 }
 function paintTexture(base,pigments,wood=false){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,1024,768);
  // Uneven translucent washes with darker pigment pooled at the rim, like a drying watercolour.
  for(let i=0;i<115;i++){
   const x=random()*1024,y=random()*768,rx=wood?55+random()*200:38+random()*220,ry=wood?12+random()*45:28+random()*170;
   const blob=()=>{ctx.beginPath();for(let j=0;j<21;j++){const angle=j/20*Math.PI*2,r=1+(random()-.5)*.22,px=x+Math.cos(angle)*rx*r,py=y+Math.sin(angle)*ry*r;if(!j)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();};
   blob();ctx.globalAlpha=.06+random()*.10;ctx.fillStyle=pigments[i%pigments.length];ctx.fill();
   blob();ctx.globalAlpha=.02+random()*.03;ctx.strokeStyle=pigments[(i+1)%pigments.length];ctx.lineWidth=2+random()*5;ctx.stroke();
  }
  ctx.globalAlpha=1;
  // Soft central bloom instead of a directional gradient, so the texture still tiles without seams.
  const tone=ctx.createRadialGradient(470,320,40,470,320,780);tone.addColorStop(0,'#fffaf028');tone.addColorStop(.55,'#fffaf000');tone.addColorStop(1,'#4e3c2a0e');ctx.fillStyle=tone;ctx.fillRect(0,0,1024,768);
  if(wood){
   for(let i=0;i<760;i++){const y=random()*768;ctx.strokeStyle=i%4?'#6b563c12':'#fff6df1f';ctx.lineWidth=.25+random()*1.1;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(330,y+random()*17-8,720,y+random()*13-6,1024,y+random()*9-4);ctx.stroke();}
   for(let i=0;i<4;i++){const x=random()*1024,y=random()*768;for(let ring=0;ring<4;ring++){ctx.strokeStyle=`#5f4a3410`;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,y,3+ring*2.4,9+ring*5.5,0,0,Math.PI*2);ctx.stroke();}}
  }
  // Granulation: tiny pigment specks settle into the paper tooth.
  for(let i=0;i<42000;i++){ctx.fillStyle=i%4?'#6e65470e':'#fffef033';ctx.fillRect(random()*1024,random()*768,.4+random()*1.3,.4+random()*1.3);}
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;textures.add(texture);return texture;
 }
 const wood=paintTexture('#b39672',['#8a6b4c','#a09a7d','#cdb491','#7d6248'],true);wood.repeat.set(2,2);
 const plaster=paintTexture('#eee5ce',['#b0ba9c','#cdb6a7','#e4cfaa','#c9c8ab']);
 const floorWash=paintTexture('#cfc0a2',['#a9b193','#b39b7d','#ded2b8']);floorWash.repeat.set(3,3);
 const top=material({color:'#c7ab85',map:wood}),frame=material({color:'#ac9272',map:wood}),leg=material({color:'#a99072',map:wood});
 // A tailored writing desk: a slim top over a drawer apron, on gently tapered legs.
 const apronTop=DESK_TOP-.24,apronBottom=-1.5,apronMid=(apronTop+apronBottom)/2,apronH=apronTop-apronBottom;
 box(-1.5,DESK_TOP-.12,0,27.6,.24,18.6,top,.07,true);
 box(-1.5,apronMid,8.95,26.2,apronH,.32,frame,.03,true);box(-1.5,apronMid,-8.95,26.2,apronH,.32,frame,.03);
 for(const x of [-13.5,10.5])box(x,apronMid,0,.32,apronH,15.6,frame,.03);
 const drawer=material({color:'#b9a081',map:wood}),knobMat=material({color:'#a69576'});
 const knobGeometry=new THREE.SphereGeometry(.1,14,10);geometries.add(knobGeometry);
 for(const x of [-9.85,-1.5,6.85]){
  box(x,apronMid,9.13,8,.78,.16,drawer,.03,true);
  const knob=new THREE.Mesh(knobGeometry,knobMat);knob.position.set(x,apronMid,9.24);knob.castShadow=true;room.add(knob);
 }
 const legGeometry=new THREE.CylinderGeometry(.44,.3,13.63,4);geometries.add(legGeometry);
 for(const x of [-13.5,10.5])for(const z of [-7.9,7.9]){const mesh=new THREE.Mesh(legGeometry,leg);mesh.rotation.y=Math.PI/4;mesh.position.set(x,-8.31,z);mesh.castShadow=true;mesh.receiveShadow=true;room.add(mesh);}
 const floorMat=material({color:'#efe3cb',map:floorWash});
 const wallMat=material({color:'#f6eedb',map:plaster});
 function wall(x,y,z,w,h,mat,ry=0,rx=0){const geometry=new THREE.PlaneGeometry(w,h);geometries.add(geometry);const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);mesh.receiveShadow=true;room.add(mesh);}
 box(0,-15.25,0,160,.25,160,floorMat,.01).castShadow=false;
 wall(0,4.75,-25,48,40,wallMat);
 const leftWall=material({color:'#eee1c8',map:plaster}),rightWall=material({color:'#e3e7d2',map:plaster}),ceiling=material({color:'#f7f0df',map:plaster});
 wall(-24,4.75,7.5,65,40,leftWall,Math.PI/2);
 wall(24,4.75,7.5,65,40,rightWall,-Math.PI/2);
 wall(0,25,7.5,48,65,ceiling,0,Math.PI/2);
 const skirting=material({color:'#b3a58a'});box(0,-14.5,-24.7,48,.65,.16,skirting,.02,true);box(-23.7,-14.5,7.5,.16,.65,65,skirting,.02,true);box(23.7,-14.5,7.5,.16,.65,65,skirting,.02,true);
 const seam=material({color:'#b7a68c'}),seamGeometry=new THREE.BoxGeometry(.018,.008,100);geometries.add(seamGeometry);const seams=new THREE.InstancedMesh(seamGeometry,seam,30),matrix=new THREE.Matrix4();for(let i=0;i<30;i++){matrix.makeTranslation(-50+i*3.4,-15.115,5);seams.setMatrixAt(i,matrix);}room.add(seams);
 // Reuse the locally bundled watercolor garden as the view through the window.
 const garden=new THREE.TextureLoader().load('/illustrations/garden-gate.webp',texture=>{
  if(disposed)return;texture.colorSpace=THREE.SRGBColorSpace;const aspect=texture.image.width/texture.image.height;texture.repeat.x=Math.min(1,(12/15)/aspect);texture.offset.x=(1-texture.repeat.x)/2;texture.needsUpdate=true;onChange?.();
 });textures.add(garden);
 const windowLight=new THREE.MeshBasicMaterial({color:'#fffdf1',map:garden});materials.add(windowLight);
 const trim=material({color:'#e5dcc5',map:plaster});
 const gardenView=box(-6,5,-24.75,12,15,.08,windowLight,.03);gardenView.castShadow=false;clickable(gardenView,'window');
 for(const x of [-12,0])box(x,5,-24.6,.19,15.4,.22,trim,.02).castShadow=false;
 for(const y of [-2.5,12.5])box(-6,y,-24.6,12.4,.19,.22,trim,.02).castShadow=false;
 // Each glazed sash turns inward on its outer hinge; the garden stays behind it.
 const windowGlass=new THREE.MeshBasicMaterial({color:'#e2efe9',transparent:true,opacity:.075,depthWrite:false,side:THREE.DoubleSide});materials.add(windowGlass);
 const windowSashes=[-12,0].map((hinge,index)=>{
  const sash=new THREE.Group();sash.position.set(hinge,5,-24.42);room.add(sash);
  const direction=index===0?1:-1,center=direction*3;
  const rail=(x,y,w,h)=>{const mesh=box(hinge+x,5+y,-24.42,w,h,.16,trim,.025);sash.attach(mesh);clickable(mesh,'window');};
  for(const x of [direction*.12,direction*5.88])rail(x,0,.15,14.9);
  for(const y of [-7.37,0,7.37])rail(center,y,5.85,.15);
  const geometry=new THREE.PlaneGeometry(5.65,14.5);geometries.add(geometry);
  const pane=new THREE.Mesh(geometry,windowGlass);pane.position.set(center,0,0);sash.add(pane);clickable(pane,'window');
  rail(direction*5.55,-.55,.12,.7);
  return sash;
 });
 let windowFrame=0,windowAmount=0,windowTarget=0;
 const windowMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function drawWindow(amount){windowAmount=amount;windowSashes[0].rotation.y=-amount*Math.PI*.39;windowSashes[1].rotation.y=amount*Math.PI*.39;onChange?.();}
 function settleWindow(){if(windowMotion.matches){cancelAnimationFrame(windowFrame);drawWindow(windowTarget);}}
 windowMotion.addEventListener('change',settleWindow);
 function setWindowOpen(open){
  if(windowTarget===(open?1:0))return;
  cancelAnimationFrame(windowFrame);windowTarget=open?1:0;
  if(windowMotion.matches){drawWindow(windowTarget);return;}
  const from=windowAmount,start=performance.now(),duration=850*Math.abs(windowTarget-from);
  if(!duration)return;
  const tick=now=>{if(disposed)return;const t=Math.min(1,(now-start)/duration),ease=t*t*(3-2*t);drawWindow(from+(windowTarget-from)*ease);if(t<1)windowFrame=requestAnimationFrame(tick);};
  windowFrame=requestAnimationFrame(tick);
 }
 // Cream linen curtains frame the garden window and gather onto a brass rod.
 const brass=material({color:'#a69576'});
 const curtainMaterial=material({color:'#e8dcc4',map:plaster,side:THREE.DoubleSide});
 const rodGeometry=new THREE.CylinderGeometry(.075,.075,16.4,14);geometries.add(rodGeometry);
 const rod=new THREE.Mesh(rodGeometry,brass);rod.rotation.z=Math.PI/2;rod.position.set(-6,13.45,-24.15);rod.castShadow=true;room.add(rod);
 const finialGeometry=new THREE.SphereGeometry(.16,14,10);geometries.add(finialGeometry);
 for(const x of [-14.2,2.2]){const finial=new THREE.Mesh(finialGeometry,brass);finial.position.set(x,13.45,-24.15);room.add(finial);}
 function curtain(x,w){
  const geometry=new THREE.PlaneGeometry(w,16.9,30,1);geometries.add(geometry);const positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){const u=(positions.getX(i)+w/2)/w,v=(positions.getY(i)+8.45)/16.9;positions.setZ(i,(Math.sin(u*Math.PI*9)*.20+Math.sin(u*Math.PI*3+.7)*.10)*(.72+.28*v));}
  geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,curtainMaterial);mesh.position.set(x,4.98,-24.38);mesh.receiveShadow=true;room.add(mesh);
 }
 curtain(-10.7,3.5);curtain(-1.3,3.5);
 function illustratedTexture(path,onLoad){const texture=new THREE.TextureLoader().load(path,value=>{if(disposed)return;value.colorSpace=THREE.SRGBColorSpace;onLoad?.(value);value.needsUpdate=true;onChange?.();});textures.add(texture);return texture;}
 function picture(path,x,y,w,h){
  box(x,y,-24.6,w+.45,h+.45,.35,frame,.03,true);box(x,y,-24.36,w,h,.1,trim,.01);
  const geometry=new THREE.PlaneGeometry(1,1);geometries.add(geometry);const mat=new THREE.MeshBasicMaterial({color:'#fffdf4'});materials.add(mat);const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,-24.28);mesh.scale.set(w-.3,h-.3,1);room.add(mesh);
  mat.map=illustratedTexture(path,texture=>{const aspect=texture.image.width/texture.image.height,iw=w-.3,ih=h-.3;mesh.scale.set(Math.min(iw,ih*aspect),Math.min(ih,iw/aspect),1);mat.needsUpdate=true;});
 }
 picture('/illustrations/cafe-corner.webp',18,7,8,10);
 // A small cabinet, pottery and a locally illustrated bouquet.
 box(16,-7,-19,8,9,4,frame,.06,true);box(16,-2.35,-19,8.4,.3,4.4,top,.05,true);
 for(const x of [12.8,19.2])for(const z of [-20.5,-17.5])box(x,-13.3,z,.45,3.2,.45,leg,.03);
 for(const x of [14,18])box(x,-7,-16.94,3.7,8.2,.14,top,.02,true);
 function lathe(points,x,y,z,mat,segments=20){const geometry=new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),segments);geometries.add(geometry);const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;room.add(mesh);return mesh;}
 const ceramic=material({color:'#c8b4b0',map:plaster}),terracotta=material({color:'#b79d80',map:plaster});
 lathe([[.5,0],[1.05,.12],[1.3,1],[1.1,2.1],[.6,2.8],[.65,3.4]],16,-2.18,-19,ceramic);
 const flowerMaterial=new THREE.SpriteMaterial({map:illustratedTexture('/illustrations/sprig-daisy-cut.webp'),transparent:true,depthWrite:false,alphaTest:.04});materials.add(flowerMaterial);const flowers=new THREE.Sprite(flowerMaterial);flowers.position.set(16,3,-19);flowers.scale.set(5,7,1);room.add(flowers);
 // A quiet bookshelf with anonymous, unlabelled volumes.
 for(const x of [-22,-14])box(x,-4,-20,.35,22,4,frame,.04,true);
 for(const y of [-14.8,-8.5,-2.2,4.1,7])box(-18,y,-20,8.4,.3,4.2,top,.03,true);
 const bookGeometry=new THREE.BoxGeometry(1,1,1);geometries.add(bookGeometry);const bookMaterial=material({color:'#ffffff',map:plaster}),books=new THREE.InstancedMesh(bookGeometry,bookMaterial,24),bookMatrix=new THREE.Matrix4(),bookColor=new THREE.Color();
 const spineColors=['#9aa988','#bda3a0','#d4bf95','#91a4a4','#a58d75','#c8bdab'];let n=0;
 for(const y of [-14.6,-8.3,-2])for(let i=0;i<8;i++){const height=3.2+random()*1.8;bookMatrix.compose(new THREE.Vector3(-21.35+i*.91,y+height/2,-19.6),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),(random()-.5)*.08),new THREE.Vector3(.65+random()*.16,height,2.7));books.setMatrixAt(n,bookMatrix);books.setColorAt(n,bookColor.set(spineColors[n%spineColors.length]));n++;}books.castShadow=true;books.receiveShadow=true;room.add(books);
 // A reading chair pulled up in front of the desk, with a rug and leafy planter completing the room.
 const chairX=-9,chairZ=10;
 const upholstery=material({color:'#a8b69d',map:plaster});box(chairX,-10,chairZ,7,1.5,7,upholstery,.35,true);box(chairX,-5.8,chairZ+3,7,8,1.3,upholstery,.35,true);
 for(const x of [chairX-3.3,chairX+3.3])box(x,-8.3,chairZ,1,4,6.5,upholstery,.25);
 for(const x of [chairX-2.7,chairX+2.7])for(const z of [chairZ-2.8,chairZ+2.5])box(x,-12.7,z,.5,4.2,.5,leg,.03);
 lathe([[1.3,0],[1.9,.2],[1.6,3.2],[1.9,3.5]],-19,-15,3,terracotta);
 const foliage=material({color:'#879c73',map:plaster});
 const stemCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-19,-12,3),new THREE.Vector3(-18.5,-8,3),new THREE.Vector3(-19,-4,3)]),stemGeometry=new THREE.TubeGeometry(stemCurve,12,.065,5,false);geometries.add(stemGeometry);room.add(new THREE.Mesh(stemGeometry,foliage));
 const leafGeometry=new THREE.SphereGeometry(1,10,5);geometries.add(leafGeometry);for(let i=0;i<9;i++){const angle=i*2.4,leaf=new THREE.Mesh(leafGeometry,foliage);leaf.position.set(-18.8+Math.cos(angle)*1.2,-11+i*.8,3+Math.sin(angle)*1.1);leaf.scale.set(1.7,.12,.7);leaf.rotation.set(.15,angle,.18);room.add(leaf);}
 const cardCanvas=document.createElement('canvas');cardCanvas.width=448;cardCanvas.height=576;
 (()=>{const ctx=cardCanvas.getContext('2d');
  ctx.fillStyle='#f3e8d6';ctx.fillRect(0,0,448,576);
  for(let i=0;i<900;i++){ctx.fillStyle=i%2?'#8a6f5411':'#fffdf322';ctx.fillRect(random()*448,random()*576,1+random()*2,1+random()*2);}
  ctx.strokeStyle='#a68a6d26';ctx.lineWidth=1.4;
  for(let y=-40;y<620;y+=7){ctx.beginPath();ctx.moveTo(-30,y);ctx.lineTo(478,y-26);ctx.stroke();}
  ctx.strokeStyle='#96775b';ctx.lineWidth=6;ctx.strokeRect(14,14,420,548);ctx.lineWidth=2;ctx.strokeRect(28,28,392,520);
  ctx.textAlign='center';ctx.fillStyle='#59412f';ctx.font='600 26px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';
  ctx.fillText('လွမ်းတဲ့အချိန်အတွက်',224,132);
  ctx.fillStyle='#b06e6a';ctx.beginPath();ctx.moveTo(224,214);ctx.bezierCurveTo(224,196,196,190,196,214);ctx.bezierCurveTo(196,236,214,248,224,260);ctx.bezierCurveTo(234,248,252,236,252,214);ctx.bezierCurveTo(252,190,224,196,224,214);ctx.fill();
  ctx.fillStyle='#75433e';ctx.font='700 62px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText('ခဲနဲ့ ခြစ်ပါ',224,316);
  ctx.fillStyle='#624735';ctx.font='600 24px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText('ဖြည်းဖြည်းလေး …',224,360);
  ctx.strokeStyle='#b06e6a88';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(148,386);ctx.lineTo(300,377);ctx.stroke();
  ctx.fillStyle='#624735';ctx.font='600 20px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText('အခန်းထဲက အမှတ်တရလေး',224,524);
 })();
 const cardTexture=new THREE.CanvasTexture(cardCanvas);cardTexture.colorSpace=THREE.SRGBColorSpace;textures.add(cardTexture);
 const cardMaterial=new THREE.MeshBasicMaterial({map:cardTexture,toneMapped:false});materials.add(cardMaterial);
 const cardBackMaterial=material({color:'#e8d9c2',map:plaster});
 const cardGroup=new THREE.Group();cardGroup.position.set(-18,9.62,-20.55);cardGroup.rotation.set(-.2,.05,0);cardGroup.scale.set(1.3,1.3,1.3);room.add(cardGroup);
 const cardBacking=box(0,0,-.06,2.98,3.81,.08,cardBackMaterial,.02);cardGroup.add(cardBacking);clickable(cardBacking,'scratch');
 const cardGeometry=new THREE.PlaneGeometry(2.9,3.73);geometries.add(cardGeometry);
 const cardFace=new THREE.Mesh(cardGeometry,cardMaterial);cardGroup.add(cardFace);clickable(cardFace,'scratch');
 // A roomy invisible target so the small shelf card stays easy to tap on a phone.
 const cardHitGeometry=new THREE.BoxGeometry(4.2,5.2,.6);geometries.add(cardHitGeometry);
 const cardHit=new THREE.Mesh(cardHitGeometry,new THREE.MeshBasicMaterial({visible:false}));materials.add(cardHit.material);cardHit.position.z=-.02;cardGroup.add(cardHit);clickable(cardHit,'scratch');
 const pencilMaterial=material({color:'#c99d5a'}),pencilTip=material({color:'#d9c7a8'});
 const pencil=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.4,7),pencilMaterial);geometries.add(pencil.geometry);pencil.rotation.z=Math.PI/2;pencil.position.set(-18.45,7.24,-18.9);pencil.castShadow=true;room.add(pencil);
 const pencilPoint=new THREE.Mesh(new THREE.ConeGeometry(.07,.26,7),pencilTip);geometries.add(pencilPoint.geometry);pencilPoint.rotation.z=Math.PI/2;pencilPoint.position.set(-19.78,7.24,-18.9);room.add(pencilPoint);
 // Two flat volumes lean the card up just behind the pencil.
 box(-18,7.31,-21.6,3.3,.3,2.2,frame,.02,true);box(-18,7.6,-21.58,3.1,.28,2.1,top,.02,true).rotation.y=.06;
 const puzzleCanvas=document.createElement('canvas');puzzleCanvas.width=768;puzzleCanvas.height=960;
 const puzzleContext=puzzleCanvas.getContext('2d');
 const puzzleTexture=new THREE.CanvasTexture(puzzleCanvas);puzzleTexture.colorSpace=THREE.SRGBColorSpace;textures.add(puzzleTexture);
 function puzzleBase(){const ctx=puzzleContext;ctx.fillStyle='#f7f0e2';ctx.fillRect(0,0,768,960);ctx.strokeStyle='#d8c9b2';ctx.lineWidth=6;ctx.strokeRect(12,12,744,936);}
 function puzzleSeams(x,y,w,h,cols){
  const ctx=puzzleContext;ctx.save();ctx.strokeStyle='#fffaf0';ctx.fillStyle='#fffaf0';ctx.globalAlpha=.8;ctx.lineWidth=5;
  for(let i=1;i<cols;i++){const sx=x+w*i/cols;ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(sx,y+h);ctx.stroke();const hy=y+h*(i%2?.5:.34);ctx.beginPath();ctx.arc(sx+(i%2?1:-1)*w*.013,hy,w*.015,0,Math.PI*2);ctx.fill();}
  for(let j=1;j<cols;j++){const sy=y+h*j/cols;ctx.beginPath();ctx.moveTo(x,sy);ctx.lineTo(x+w,sy);ctx.stroke();const vx=x+w*(j%2?.5:.34);ctx.beginPath();ctx.arc(vx,sy+(j%2?1:-1)*h*.013,w*.015,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 }
 let puzzleSrc='',puzzleRequest=0;
 function drawPuzzle(image){
  const ctx=puzzleContext,w=768,h=960,columns=4,padding=58,iw=w-padding*2,ih=h-padding*2,scale=Math.min(iw/image.width,ih/image.height),dw=image.width*scale,dh=image.height*scale,x=(w-dw)/2,y=(h-dh)/2;
  puzzleBase();
  // The wall piece is a painting, so the photo is washed into pigment before it is mounted.
  const painted=document.createElement('canvas'),pw=360,ph=Math.max(1,Math.round(pw*image.height/image.width));painted.width=pw;painted.height=ph;
  const paint=painted.getContext('2d');paint.imageSmoothingEnabled=true;paint.imageSmoothingQuality='high';paint.drawImage(image,0,0,pw,ph);
  try{const pixels=paint.getImageData(0,0,pw,ph);watercolorizePixels(pixels.data,pw,ph);paint.putImageData(pixels,0,0);}catch{}
  paint.globalAlpha=.12;paint.fillStyle='#f7f0e2';paint.fillRect(0,0,pw,ph);paint.globalAlpha=1;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(painted,x,y,dw,dh);ctx.restore();
  ctx.strokeStyle='#f7f0e2';ctx.lineWidth=14;ctx.strokeRect(x,y,dw,dh);
  ctx.fillStyle='#f7f0e2';ctx.globalAlpha=.74;ctx.fillRect(x+dw*(columns-1)/columns,y,dw/columns,dh/columns);ctx.globalAlpha=1;
  puzzleSeams(x,y,dw,dh,columns);
  ctx.fillStyle='#8a7260';ctx.font='17px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.textAlign='center';
  ctx.fillText('တစ်စစီ ပြန်ဆက်ရမယ့် ပန်းချီကား',w/2,h-26);
  puzzleTexture.needsUpdate=true;
 }
 function setPuzzlePhoto(src){
  if(!src||src===puzzleSrc)return;puzzleSrc=src;puzzleBase();puzzleTexture.needsUpdate=true;
  const request=++puzzleRequest,image=new Image();
  image.onload=()=>{if(disposed||request!==puzzleRequest)return;drawPuzzle(image);onChange?.();};
  image.onerror=()=>{if(request===puzzleRequest)puzzleBase();};
  image.src=src;
 }
 puzzleBase();
 const puzzleFrame=box(7,7.1,-24.6,8.5,10.4,.35,frame,.03,true);clickable(puzzleFrame,'puzzle');box(7,7.1,-24.36,8.05,9.95,.1,trim,.01);
 const puzzleGeometry=new THREE.PlaneGeometry(7.65,9.55);geometries.add(puzzleGeometry);
 const puzzleMaterial=new THREE.MeshBasicMaterial({map:puzzleTexture});materials.add(puzzleMaterial);
 const puzzlePainting=new THREE.Mesh(puzzleGeometry,puzzleMaterial);puzzlePainting.position.set(7,7.1,-24.28);room.add(puzzlePainting);clickable(puzzlePainting,'puzzle');
 // Four supplied photographs hang from a gently sagging brass wire along the left wall.
 const wireX=-23.6,wireY=11.56,wireStart=-9,wireEnd=13.5,wireSag=.22;
 const lineHeight=z=>{const t=(z-wireStart)/(wireEnd-wireStart);return wireY-wireSag*4*t*(1-t);};
 const lineCurve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(wireX,wireY,wireStart),new THREE.Vector3(wireX,wireY-wireSag*2,(wireStart+wireEnd)/2),new THREE.Vector3(wireX,wireY,wireEnd));
 const lineGeometry=new THREE.TubeGeometry(lineCurve,72,.026,6,false);geometries.add(lineGeometry);
 room.add(new THREE.Mesh(lineGeometry,material({color:'#8f7b5e',roughness:.8})));
 // Small wall pins where the wire is tied off.
 const pinGeometry=new THREE.CylinderGeometry(.055,.07,.54,12);geometries.add(pinGeometry);
 for(const z of [wireStart,wireEnd]){const pin=new THREE.Mesh(pinGeometry,brass);pin.rotation.z=Math.PI/2;pin.position.set(-23.77,wireY,z);pin.castShadow=true;room.add(pin);}
 const polaroidBacking=material({color:'#f7f1e2',map:plaster,roughness:.95});
 const ringGeometry=new THREE.TorusGeometry(.085,.024,8,18);geometries.add(ringGeometry);
 const clipGeometry=new RoundedBoxGeometry(.06,.6,.36,2,.016);geometries.add(clipGeometry);
 const polaroidLoader=new THREE.TextureLoader(),polaroidSlots=[];
 for(const [index,z] of [-4,1,6,11].entries()){
  const group=new THREE.Group();group.position.set(-23.8,lineHeight(z)-.28-2.2,z);group.rotation.set(0,Math.PI/2,index%2?-.03:.025);room.add(group);
  const backingGeometry=new RoundedBoxGeometry(3.8,4.4,.12,2,.02);geometries.add(backingGeometry);
  const backing=new THREE.Mesh(backingGeometry,polaroidBacking);backing.receiveShadow=true;group.add(backing);clickable(backing,`polaroid-${index}`);
  const photoGeometry=new THREE.PlaneGeometry(1,1);geometries.add(photoGeometry);
  const photoMaterial=new THREE.MeshBasicMaterial({color:'#efe7d6'});materials.add(photoMaterial);
  const photo=new THREE.Mesh(photoGeometry,photoMaterial);photo.position.set(0,.25,.075);photo.visible=false;group.add(photo);clickable(photo,`polaroid-${index}`);
  polaroidSlots.push({mesh:photo,material:photoMaterial,texture:null,request:0});
  // A brass ring threaded onto the wire with a flat clip gripping the photo's top edge.
  const ring=new THREE.Mesh(ringGeometry,brass);ring.position.set(wireX,lineHeight(z),z);ring.castShadow=true;room.add(ring);
  const clip=new THREE.Mesh(clipGeometry,brass);clip.position.set(-23.7,lineHeight(z)-.34,z);clip.castShadow=true;room.add(clip);
 }
 let polaroidKey='';
 function setPolaroids(items){
  const list=(Array.isArray(items)?items:[]).filter(item=>item&&item.src).slice(0,polaroidSlots.length);
  const key=list.map(item=>item.src).join('|');if(key===polaroidKey)return;polaroidKey=key;
  polaroidSlots.forEach((slot,index)=>{
   const item=list[index];slot.request+=1;const request=slot.request;
   if(!item){slot.mesh.visible=false;return;}
   polaroidLoader.load(item.src,value=>{
    if(disposed||request!==slot.request)return;
    value.colorSpace=THREE.SRGBColorSpace;textures.add(value);
    if(slot.texture)slot.texture.dispose();
    slot.texture=value;slot.material.map=value;slot.material.needsUpdate=true;
    const aspect=Math.max(.2,value.image.width/value.image.height);let w=3.15,h=w/aspect;if(h>3.25){h=3.25;w=h*aspect;}
    slot.mesh.scale.set(w,h,1);slot.mesh.visible=true;onChange?.();
   });
  });
 }
 // A round side table carries a wind-up gramophone; the persistent soundtrack player reports real playback state.
 const musicX=16,musicZ=5;
 const cylinder=(x,y,z,rTop,rBottom,height,mat,segments=26)=>{const geometry=new THREE.CylinderGeometry(rTop,rBottom,height,segments);geometries.add(geometry);const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;room.add(mesh);return mesh;};
 const musicTableTop=cylinder(musicX,-8.25,musicZ,2.75,2.75,.34,top);clickable(musicTableTop,'music');
 cylinder(musicX,-11.5,musicZ,.3,.42,6.4,leg);cylinder(musicX,-14.98,musicZ,1.5,1.5,.24,leg);
 const velvetMaterial=material({color:'#b9858a'});
 const gramBase=box(musicX,-7.5,musicZ,2.8,1.15,2.3,frame,.06,true);clickable(gramBase,'music');
 const recordCanvas=document.createElement('canvas');recordCanvas.width=recordCanvas.height=512;
 (()=>{const ctx=recordCanvas.getContext('2d');ctx.fillStyle='#3a3432';ctx.beginPath();ctx.arc(256,256,250,0,Math.PI*2);ctx.fill();
  for(let r=250;r>94;r-=4){ctx.strokeStyle=r%12?'#50494a55':'#1f1b1b88';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(256,256,r,0,Math.PI*2);ctx.stroke();}
  ctx.fillStyle='#b9858a';ctx.beginPath();ctx.arc(256,256,86,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#f4dfd2aa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(256,256,68,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#f4dfd2';ctx.font='italic 24px Georgia';ctx.fillText('for you',217,238);
  ctx.fillStyle='#3a3432';ctx.beginPath();ctx.arc(256,256,9,0,Math.PI*2);ctx.fill();})();
 const recordTexture=new THREE.CanvasTexture(recordCanvas);recordTexture.colorSpace=THREE.SRGBColorSpace;textures.add(recordTexture);
 const recordMaterial=material({map:recordTexture,roughness:.55,metalness:.12});
 const platter=cylinder(musicX,-6.82,musicZ,1.42,1.42,.1,recordMaterial);clickable(platter,'music');
 const spindle=cylinder(musicX,-6.62,musicZ,.05,.05,.32,brass,12);clickable(spindle,'music');
 // Bent brass tone arm and pivot.
 const armCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(musicX+1.06,-6.86,musicZ-.86),new THREE.Vector3(musicX+1.02,-6.12,musicZ-.72),new THREE.Vector3(musicX+.58,-5.98,musicZ-.22),new THREE.Vector3(musicX+.14,-6.58,musicZ-.02)]);
 const armGeometry=new THREE.TubeGeometry(armCurve,24,.055,6,false);geometries.add(armGeometry);
 const toneArm=new THREE.Mesh(armGeometry,brass);toneArm.castShadow=true;room.add(toneArm);clickable(toneArm,'music');
 const armPivot=cylinder(musicX+1.06,-6.5,musicZ-.86,.16,.2,.9,brass,12);clickable(armPivot,'music');
 // The flared horn is the gramophone's unmistakable silhouette.
 const hornGroup=new THREE.Group();hornGroup.position.set(musicX-.55,-6.9,musicZ-.6);hornGroup.rotation.set(.36,0,-.18);room.add(hornGroup);
 const hornGeometry=new THREE.LatheGeometry([[.18,0],[.22,.5],[.3,1.15],[.52,1.95],[.95,2.75],[1.5,3.35],[2.02,3.8],[2.2,3.95]].map(([r,h])=>new THREE.Vector2(r,h)),40);geometries.add(hornGeometry);
 const hornMaterial=material({color:'#b79c6e',map:plaster,metalness:.38,roughness:.44,side:THREE.DoubleSide});
 const horn=new THREE.Mesh(hornGeometry,hornMaterial);horn.castShadow=true;horn.receiveShadow=true;hornGroup.add(horn);clickable(horn,'music');
 const hornRimGeometry=new THREE.TorusGeometry(2.2,.075,10,48);geometries.add(hornRimGeometry);
 const hornRim=new THREE.Mesh(hornRimGeometry,brass);hornRim.rotation.x=Math.PI/2;hornRim.position.y=3.95;hornRim.castShadow=true;hornGroup.add(hornRim);clickable(hornRim,'music');
 // Camera-facing ink notes drift from the horn only during audible playback.
 const noteOrigin=hornGroup.localToWorld(new THREE.Vector3(0,4.15,0));
 const musicNotes=['♪','♫','♪','♫','♪'].map((glyph,index)=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.font='96px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=index%2?'#755a42':'#8a6854';ctx.fillText(glyph,64,66);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);
  const mat=new THREE.SpriteMaterial({map:texture,transparent:true,opacity:0,depthWrite:false});materials.add(mat);
  const sprite=new THREE.Sprite(mat);sprite.visible=false;sprite.scale.setScalar(.9);room.add(sprite);return sprite;
 });
 let noteTime=0;
 function updateMusicNotes(elapsed){
  noteTime+=elapsed/1000;
  musicNotes.forEach((note,index)=>{
   const progress=(noteTime/3.8+index/musicNotes.length)%1;
   note.position.copy(noteOrigin).add(new THREE.Vector3(-.65+Math.sin(progress*3.5+index)*.6,progress*5.5,.7+progress*1.4));
   note.material.opacity=Math.sin(progress*Math.PI)*.8;note.material.rotation=Math.sin(progress*4+index)*.18;
   note.scale.setScalar(.7+progress*.45);
  });
 }
 const crank=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.5,8),brass);geometries.add(crank.geometry);crank.rotation.z=Math.PI/2;crank.position.set(musicX+1.45,-7.42,musicZ+.42);room.add(crank);clickable(crank,'music');
 box(musicX+1.7,-7.42,musicZ+.42,.1,.4,.1,brass,.01);
 // The requested soundtrack sleeve stands in a low crate beside the gramophone.
 const sleeveWood=material({color:'#b7a184',map:wood}),sleeveCover=material({color:'#e9ddc7',map:plaster});
 const crateX=20.0,crateZ=3.1;
 box(crateX,-14.95,crateZ,4.7,.35,9.4,sleeveWood,.04,true);
 for(const x of [crateX-2.2,crateX+2.2])box(x,-14.23,crateZ,.18,1.1,9.4,sleeveWood,.02,true);
 for(const z of [crateZ-4.65,crateZ+4.65])box(crateX,-14.23,z,4.7,1.1,.18,sleeveWood,.02,true);
 function sleeveLabel(melody){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=704;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#efe4cf';ctx.fillRect(0,0,512,704);
  for(let i=0;i<3200;i++){ctx.fillStyle=i%2?'#8a6f5410':'#fffdf325';ctx.fillRect(random()*512,random()*704,1.6,1.6);}
  ctx.save();ctx.globalAlpha=.42;ctx.fillStyle=melody.tone;ctx.beginPath();ctx.ellipse(388,146,210,230,-.35,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.fillStyle='#38312f';ctx.beginPath();ctx.arc(256,232,152,0,Math.PI*2);ctx.fill();
  for(let r=149;r>62;r-=5){ctx.strokeStyle=r%10?'#57505055':'#1f1b1b88';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(256,232,r,0,Math.PI*2);ctx.stroke();}
  ctx.fillStyle=melody.tone;ctx.beginPath();ctx.arc(256,232,54,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#f4dfd2aa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(256,232,42,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#38312f';ctx.beginPath();ctx.arc(256,232,6,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#00000018';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(64,444);ctx.lineTo(448,444);ctx.stroke();
  ctx.textAlign='center';ctx.fillStyle=melody.ink;ctx.font='600 36px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText(melody.title,256,455,450);
  ctx.fillStyle='#6d5c49';ctx.font='22px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText('မောင်တို့ရဲ့ သီချင်း',256,500);
  ctx.strokeStyle=melody.ink;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(256,540);ctx.bezierCurveTo(256,525,233,519,233,540);ctx.bezierCurveTo(233,557,247,567,256,576);ctx.bezierCurveTo(265,567,279,557,279,540);ctx.bezierCurveTo(279,519,256,525,256,540);ctx.stroke();
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);return texture;
 }
 const sleeveHitMaterial=new THREE.MeshBasicMaterial({visible:false});materials.add(sleeveHitMaterial);
 BOOK_SONGS.forEach((melody,index)=>{
  const group=new THREE.Group();group.position.set(crateX,-12.55,crateZ-3+index*3);group.rotation.y=(index-1)*.05;room.add(group);
  const backingGeometry=new RoundedBoxGeometry(3.2,4.4,.5,2,.03);geometries.add(backingGeometry);
  const backing=new THREE.Mesh(backingGeometry,sleeveCover);backing.castShadow=true;backing.receiveShadow=true;group.add(backing);clickable(backing,`music-${index}`);
  const faceGeometry=new THREE.PlaneGeometry(3.06,4.24);geometries.add(faceGeometry);
  const faceMaterial=new THREE.MeshStandardMaterial({map:sleeveLabel(melody),roughness:.92});materials.add(faceMaterial);
  const face=new THREE.Mesh(faceGeometry,faceMaterial);face.position.z=.255;group.add(face);clickable(face,`music-${index}`);
  const hitGeometry=new THREE.BoxGeometry(3.7,4.8,1.05);geometries.add(hitGeometry);
  const hit=new THREE.Mesh(hitGeometry,sleeveHitMaterial);hit.position.z=.1;group.add(hit);clickable(hit,`music-${index}`);
 });
 // Warm coffee in the free left-hand corner, clear of the opened album.
 const coffeeX=-11.1,coffeeZ=2.1,coffeeBase=DESK_TOP+.14;
 // Smooth glazed porcelain: the wall plaster texture made the cup look chipped.
 const cupGlaze=new THREE.MeshPhysicalMaterial({color:'#f1e8d6',roughness:.24,clearcoat:.65,clearcoatRoughness:.18});materials.add(cupGlaze);
 const coffeeMaterial=material({color:'#30180e',roughness:.17,metalness:0});
 const porcelain=(points,x,y,z)=>{
  const profile=new THREE.SplineCurve(points.map(([r,h])=>new THREE.Vector2(r,h))).getPoints(120);
  return lathe(profile.map(p=>[Math.max(0,p.x),p.y]),x,y,z,cupGlaze,96);
 };
 const saucer=porcelain([[0,0],[.5,0],[.72,.015],[1.05,.055],[1.3,.13],[1.37,.17],[1.38,.20],[1.35,.225],[1.26,.22],[1.02,.15],[.77,.115],[.6,.105],[0,.105]],coffeeX,DESK_TOP+.02,coffeeZ);saucer.name='Porcelain saucer';
 // One continuous cross-section includes the foot, outside, rounded lip and inside.
 const cup=porcelain([[0,0],[.44,0],[.51,.015],[.54,.06],[.56,.15],[.62,.38],[.69,.72],[.75,1.04],[.755,1.115],[.74,1.15],[.715,1.155],[.69,1.13],[.685,1.07],[.62,.74],[.55,.4],[.49,.23],[.43,.19],[0,.19]],coffeeX,coffeeBase,coffeeZ);cup.name='Porcelain coffee cup';
 const coffeeSurface=cylinder(coffeeX,coffeeBase+1.035,coffeeZ,.675,.675,.012,coffeeMaterial,96);coffeeSurface.name='Coffee surface';
 const meniscusGeometry=new THREE.TorusGeometry(.666,.012,12,96);geometries.add(meniscusGeometry);
 const meniscus=new THREE.Mesh(meniscusGeometry,coffeeMaterial);meniscus.rotation.x=Math.PI/2;meniscus.position.set(coffeeX,coffeeBase+1.04,coffeeZ);room.add(meniscus);
 // Both ends bury into the cup wall; the old open torus left two broken stubs.
 const handlePath=new THREE.CurvePath();
 handlePath.add(new THREE.CubicBezierCurve3(new THREE.Vector3(-.68,.96,0),new THREE.Vector3(-1.38,1.10,0),new THREE.Vector3(-1.4,.35,0),new THREE.Vector3(-.57,.30,0)));
 const handleGeometry=new THREE.TubeGeometry(handlePath,64,.095,16,false);geometries.add(handleGeometry);
 const coffeeHandle=new THREE.Mesh(handleGeometry,cupGlaze);coffeeHandle.name='Attached porcelain handle';coffeeHandle.position.set(coffeeX,coffeeBase,coffeeZ);coffeeHandle.castShadow=true;coffeeHandle.receiveShadow=true;room.add(coffeeHandle);
 // Three soft, camera-facing wisps rise and dissolve without touching personal assets.
 const steamCanvas=document.createElement('canvas');steamCanvas.width=128;steamCanvas.height=256;
 const steamContext=steamCanvas.getContext('2d');steamContext.lineCap='round';
 for(const [width,alpha,blur] of [[22,.09,9],[10,.2,5],[3,.25,2]]){
  steamContext.filter=`blur(${blur}px)`;steamContext.strokeStyle=`rgba(255,250,238,${alpha})`;steamContext.lineWidth=width;
  steamContext.beginPath();steamContext.moveTo(62,246);steamContext.bezierCurveTo(12,183,112,153,66,95);steamContext.bezierCurveTo(32,51,70,29,78,8);steamContext.stroke();
 }
 const steamTexture=new THREE.CanvasTexture(steamCanvas);steamTexture.colorSpace=THREE.SRGBColorSpace;textures.add(steamTexture);
 const coffeeSteam=Array.from({length:3},(_,index)=>{
  const mat=new THREE.SpriteMaterial({map:steamTexture,transparent:true,opacity:.6,depthWrite:false});materials.add(mat);
  const wisp=new THREE.Sprite(mat);wisp.name=`Coffee steam ${index+1}`;room.add(wisp);return wisp;
 });
 let steamFrame=0,lastSteamTime=0,steamTime=0;
 const steamMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function drawSteam(){
  coffeeSteam.forEach((wisp,index)=>{
   const phase=(steamTime/4.8+index/3)%1;
   wisp.position.set(coffeeX+(index-1)*.28+Math.sin(phase*4+index)*.15,coffeeBase+1.65+phase*1.55,coffeeZ);
   wisp.scale.set(.66+phase*.45,1.5+phase*.9,1);wisp.material.opacity=.72*Math.sin(Math.PI*phase);
  });
 }
 function driftSteam(now){
  if(disposed||steamMotion.matches)return;
  if(now-lastSteamTime>=50){if(!document.hidden){steamTime+=Math.min(100,now-lastSteamTime)/1000;drawSteam();onChange?.();}lastSteamTime=now;}
  steamFrame=requestAnimationFrame(driftSteam);
 }
 function syncSteam(){cancelAnimationFrame(steamFrame);steamTime=1;drawSteam();onChange?.();if(!steamMotion.matches){lastSteamTime=performance.now();steamFrame=requestAnimationFrame(driftSteam);}}
 steamMotion.addEventListener('change',syncSteam);syncSteam();
 // A small sage-and-brass desk lamp sits opposite the clock, on the same tabletop.
 const lampX=-10,lampZ=-5;
 const lampBase=lathe([[0,0],[1.25,0],[1.45,.12],[1.4,.26],[.8,.38],[0,.38]],lampX,DESK_TOP+.012,lampZ,brass);clickable(lampBase,'lamp');
 const lampStem=lathe([[.12,0],[.12,3.7]],lampX,.25,lampZ,brass);clickable(lampStem,'lamp');
 const shadeMaterial=material({color:'#9faa89',map:plaster,side:THREE.DoubleSide,emissive:'#ffcb79',emissiveIntensity:0});
 const shade=lathe([[2.05,0],[2.08,.10],[1.12,2],[1.08,2.08]],lampX,3.05,lampZ,shadeMaterial);clickable(shade,'lamp');
 const rimGeometry=new THREE.TorusGeometry(2.065,.055,8,40);geometries.add(rimGeometry);
 const lampRim=new THREE.Mesh(rimGeometry,brass);lampRim.rotation.x=Math.PI/2;lampRim.position.set(lampX,3.1,lampZ);room.add(lampRim);clickable(lampRim,'lamp');
 const bulbGeometry=new THREE.SphereGeometry(.36,16,12);geometries.add(bulbGeometry);
 const bulbMaterial=material({color:'#eee5cc',emissive:'#ffcf83',emissiveIntensity:0});
 const bulb=new THREE.Mesh(bulbGeometry,bulbMaterial);bulb.position.set(lampX,3.5,lampZ);room.add(bulb);clickable(bulb,'lamp');
 const lampSwitch=box(lampX+.8,.39,lampZ+.55,.36,.16,.52,shadeMaterial,.05);clickable(lampSwitch,'lamp');
 const lampLight=new THREE.PointLight('#ffcf86',0,25,2);lampLight.position.set(lampX,3.1,lampZ);room.add(lampLight);
 const lampPoolCanvas=document.createElement('canvas');lampPoolCanvas.width=lampPoolCanvas.height=128;
 const poolCtx=lampPoolCanvas.getContext('2d'),poolGradient=poolCtx.createRadialGradient(64,64,2,64,64,64);poolGradient.addColorStop(0,'#ffe6acb0');poolGradient.addColorStop(.4,'#ffd58355');poolGradient.addColorStop(1,'#ffcf7b00');poolCtx.fillStyle=poolGradient;poolCtx.fillRect(0,0,128,128);
 const lampPoolTexture=new THREE.CanvasTexture(lampPoolCanvas);lampPoolTexture.colorSpace=THREE.SRGBColorSpace;textures.add(lampPoolTexture);
 const lampPoolMaterial=new THREE.MeshBasicMaterial({map:lampPoolTexture,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending});materials.add(lampPoolMaterial);
 const poolGeometry=new THREE.PlaneGeometry(10,10);geometries.add(poolGeometry);
 const lampPool=new THREE.Mesh(poolGeometry,lampPoolMaterial);lampPool.rotation.x=-Math.PI/2;lampPool.position.set(lampX,DESK_TOP+.018,lampZ);lampPool.visible=false;room.add(lampPool);
 function setLamp(on){lampLight.intensity=on?125:0;shadeMaterial.emissiveIntensity=on ? .32 : 0;bulbMaterial.emissiveIntensity=on?3:0;lampPool.visible=on;lampSwitch.rotation.x=on?-.2:.2;onChange?.();}
 // A tabletop keepsake clock, grounded on two brass feet beside the book.
 const clockCanvas=document.createElement('canvas');clockCanvas.width=1000;clockCanvas.height=600;
 const clockTexture=new THREE.CanvasTexture(clockCanvas);clockTexture.colorSpace=THREE.SRGBColorSpace;textures.add(clockTexture);
 const clockMat=new THREE.MeshBasicMaterial({map:clockTexture});materials.add(clockMat);
 const clockBody=box(7,1.9,-5,6.6,3.9,1.25,frame,.28,true);clickable(clockBody,'clock');
 for(const x of [4.7,9.3])box(x,.04,-5,.65,.24,1.35,brass,.08);
 const clockGeometry=new THREE.PlaneGeometry(6.1,3.48);geometries.add(clockGeometry);
 const clockFace=new THREE.Mesh(clockGeometry,clockMat);clockFace.position.set(7,1.95,-4.36);room.add(clockFace);clickable(clockFace,'clock');
 let clockStart='2022-12-01',clockUnit='days';
 function drawClock(){
  const ctx=clockCanvas.getContext('2d'),label=togetherTimeLabel(togetherTime(clockStart),clockUnit);
  ctx.fillStyle='#e5e8cf';ctx.fillRect(0,0,1000,600);ctx.strokeStyle='#9ba587';ctx.lineWidth=8;ctx.strokeRect(12,12,976,576);
  ctx.textAlign='center';ctx.fillStyle='#58644c';ctx.font='34px "Myanmar MN","Myanmar Text",serif';ctx.fillText('မောင်တို့နှစ်ယောက် အတူရှိခဲ့တာ',500,85);
  ctx.font='600 110px "Myanmar MN","Myanmar Text",serif';ctx.fillText(label.main,500,260);
  ctx.font='44px "Myanmar MN","Myanmar Text",serif';ctx.fillText(label.detail,500,355);
  ctx.font='26px "Myanmar MN","Myanmar Text",serif';ctx.fillText(clockStart+' ကတည်းက',500,422);
  ctx.strokeStyle='#9ba587';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(110,465);ctx.lineTo(890,465);ctx.stroke();
  ctx.font='32px "Myanmar MN","Myanmar Text",serif';ctx.fillText('ရက်  /  လ  /  နှစ် · နှိပ်ကြည့်ပါ',500,540);
  clockTexture.needsUpdate=true;
 }
 drawClock();const clockTimer=setInterval(()=>{if(!disposed){drawClock();onChange?.();}},1000);
 // A sealed envelope on the desk holds the anniversary letter; tapping it opens the letter scene.
 const letterEnvelopePaper=material({color:'#dcc8a4',map:plaster,roughness:.9,metalness:.02});
 const letterEnvelopeSeal=material({color:'#7d4954',roughness:.42,metalness:.08});
 const letterEnvelopeRing=material({color:'#a06a73',roughness:.5,metalness:.06});
 const letterEnvelopeCanvas=document.createElement('canvas');letterEnvelopeCanvas.width=1024;letterEnvelopeCanvas.height=660;
 (()=>{const ctx=letterEnvelopeCanvas.getContext('2d');
  ctx.fillStyle='#e9d7b6';ctx.fillRect(0,0,1024,660);
  for(let i=0;i<14000;i++){ctx.fillStyle=i%2?'#ffffff12':'#8a6d4410';ctx.fillRect(random()*1024,random()*660,1,1);}
  const shadow=ctx.createLinearGradient(0,0,0,470);shadow.addColorStop(0,'#8f744a2e');shadow.addColorStop(1,'#8f744a00');ctx.fillStyle=shadow;ctx.fillRect(0,0,1024,470);
  ctx.fillStyle='#f1e3c8';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(512,424);ctx.lineTo(1024,0);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#b79a6c66';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(512,424);ctx.lineTo(1024,0);ctx.stroke();
  ctx.strokeStyle='#b79a6c3d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(4,656);ctx.lineTo(512,424);ctx.lineTo(1020,656);ctx.stroke();
  ctx.strokeStyle='#b79a6c2e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(6,6);ctx.lineTo(210,336);ctx.moveTo(1018,6);ctx.lineTo(814,336);ctx.stroke();
  // Postage corner with a small heart.
  ctx.save();ctx.translate(876,548);ctx.rotate(-.09);
  ctx.fillStyle='#f6ecd6';ctx.strokeStyle='#9d7f65';ctx.lineWidth=3;ctx.setLineDash([7,9]);ctx.fillRect(-52,-64,104,128);ctx.strokeRect(-52,-64,104,128);ctx.setLineDash([]);
  ctx.fillStyle='#8a5a63';ctx.font='600 40px Georgia,serif';ctx.textAlign='center';ctx.fillText('4',0,-8);
  ctx.strokeStyle='#8a5a63';ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(0,44);ctx.bezierCurveTo(-20,24,-32,14,-32,2);ctx.bezierCurveTo(-32,-16,-8,-18,0,-2);ctx.bezierCurveTo(8,-18,32,-16,32,2);ctx.bezierCurveTo(32,14,20,24,0,44);ctx.stroke();
  ctx.restore();
  ctx.textAlign='center';
  ctx.fillStyle='#8a5a63';ctx.font='23px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText('လေးနှစ်ပြည့်နေ့',512,516);
  ctx.fillStyle='#5f4038';ctx.font='600 50px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText('Anni အတွက်',512,574);
  ctx.fillStyle='#8a7057';ctx.font='22px "Myanmar MN","Myanmar Text","Noto Sans Myanmar",serif';ctx.fillText('ဖွင့်ဖတ်ဖို့ စာလေးပါ',512,618);
 })();
 const letterEnvelopeTexture=new THREE.CanvasTexture(letterEnvelopeCanvas);letterEnvelopeTexture.colorSpace=THREE.SRGBColorSpace;textures.add(letterEnvelopeTexture);
 const letterEnvelopeFaceMaterial=new THREE.MeshBasicMaterial({map:letterEnvelopeTexture});materials.add(letterEnvelopeFaceMaterial);
 const letterEnvelopeHitMaterial=new THREE.MeshBasicMaterial({visible:false});materials.add(letterEnvelopeHitMaterial);
 const letterEnvelopeGroup=new THREE.Group();letterEnvelopeGroup.position.set(6.2,0,4.05);letterEnvelopeGroup.rotation.y=-.18;room.add(letterEnvelopeGroup);
 const letterEnvelopeBodyGeometry=new RoundedBoxGeometry(4.74,.12,3.06,3,.016);geometries.add(letterEnvelopeBodyGeometry);
 const letterEnvelopeBody=new THREE.Mesh(letterEnvelopeBodyGeometry,letterEnvelopePaper);letterEnvelopeBody.position.y=DESK_TOP+.086;letterEnvelopeBody.castShadow=true;letterEnvelopeBody.receiveShadow=true;letterEnvelopeGroup.add(letterEnvelopeBody);clickable(letterEnvelopeBody,'anniversary');
 const letterEnvelopeFaceGeometry=new THREE.PlaneGeometry(4.56,2.94);geometries.add(letterEnvelopeFaceGeometry);
 const letterEnvelopeFace=new THREE.Mesh(letterEnvelopeFaceGeometry,letterEnvelopeFaceMaterial);letterEnvelopeFace.rotation.x=-Math.PI/2;letterEnvelopeFace.position.y=DESK_TOP+.148;letterEnvelopeGroup.add(letterEnvelopeFace);clickable(letterEnvelopeFace,'anniversary');
 const letterSealGeometry=new THREE.CylinderGeometry(.29,.31,.11,26);geometries.add(letterSealGeometry);
 const letterSeal=new THREE.Mesh(letterSealGeometry,letterEnvelopeSeal);letterSeal.position.set(0,DESK_TOP+.2,.42);letterSeal.castShadow=true;letterEnvelopeGroup.add(letterSeal);clickable(letterSeal,'anniversary');
 const letterSealRingGeometry=new THREE.TorusGeometry(.2,.022,8,26);geometries.add(letterSealRingGeometry);
 const letterSealRing=new THREE.Mesh(letterSealRingGeometry,letterEnvelopeRing);letterSealRing.rotation.x=Math.PI/2;letterSealRing.position.set(0,DESK_TOP+.257,.42);letterEnvelopeGroup.add(letterSealRing);
 const letterEnvelopeHitGeometry=new THREE.BoxGeometry(5.1,1,3.5);geometries.add(letterEnvelopeHitGeometry);
 const letterEnvelopeHit=new THREE.Mesh(letterEnvelopeHitGeometry,letterEnvelopeHitMaterial);letterEnvelopeHit.position.y=DESK_TOP+.38;letterEnvelopeGroup.add(letterEnvelopeHit);clickable(letterEnvelopeHit,'anniversary');
 if(puzzlePhoto)setPuzzlePhoto(puzzlePhoto);
 if(polaroidPhotos?.length)setPolaroids(polaroidPhotos);
 const rugMat=material({color:'#a4ad8c',map:floorWash});box(-1,-15.105,0,35,.025,28,rugMat,.01,true).castShadow=false;
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const shadowCtx=shadowCanvas.getContext('2d'),gradient=shadowCtx.createRadialGradient(64,64,8,64,64,64);gradient.addColorStop(0,'#57472f99');gradient.addColorStop(.7,'#57472f33');gradient.addColorStop(1,'#57472f00');shadowCtx.fillStyle=gradient;shadowCtx.fillRect(0,0,128,128);
 const contactMap=new THREE.CanvasTexture(shadowCanvas);textures.add(contactMap);const contactMaterial=new THREE.MeshBasicMaterial({map:contactMap,transparent:true,opacity:.30,depthWrite:false});materials.add(contactMaterial);
 const contactGeometry=new THREE.PlaneGeometry(5.7,7.4);geometries.add(contactGeometry);const contact=new THREE.Mesh(contactGeometry,contactMaterial);contact.rotation.x=-Math.PI/2;contact.position.set(0,DESK_TOP+.002,0);room.add(contact);
 // Soft pigment shadows ground every piece of furniture on the painted floor.
 const floorGeometry=new THREE.PlaneGeometry(1,1);geometries.add(floorGeometry);
 function floorShadow(x,z,w,d,opacity){
  const value=new THREE.MeshBasicMaterial({map:contactMap,transparent:true,opacity,depthWrite:false,color:'#33281c'});materials.add(value);
  const mesh=new THREE.Mesh(floorGeometry,value);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,-15.088,z);mesh.scale.set(w,d,1);room.add(mesh);return mesh;
 }
 floorShadow(-1.5,.6,33,23,.14);floorShadow(-18,-19.4,11,6.4,.20);floorShadow(16,-18.8,9.6,5.4,.18);
 floorShadow(chairX,chairZ,8.4,8,.20);floorShadow(musicX,musicZ,4.6,4.6,.18);floorShadow(-19,3,3.4,3.4,.16);floorShadow(crateX,crateZ,6.4,10.8,.16);
 const nature=createRoomNature(room,{material,lathe,box,plaster,frame,geometries,materials,clickable,onChange});
 scene.background=new THREE.Color('#eee6d3');scene.fog=new THREE.Fog('#eee6d3',140,260);
 // A moonlit wash replaces the daytime view through the same window.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=480;skyCanvas.height=600;
 {const ctx=skyCanvas.getContext('2d'),wash=ctx.createLinearGradient(0,0,0,600);wash.addColorStop(0,'#162744dd');wash.addColorStop(.65,'#20355370');wash.addColorStop(1,'#152a4330');ctx.fillStyle=wash;ctx.fillRect(0,0,480,600);
 ctx.fillStyle='#fff1cb';ctx.beginPath();ctx.arc(345,94,30,0,Math.PI*2);ctx.fill();ctx.fillStyle='#21314e';ctx.beginPath();ctx.arc(356,85,27,0,Math.PI*2);ctx.fill();
 for(let i=0;i<28;i++){const x=30+(i*137)%420,y=25+(i*53)%210;ctx.fillStyle=i%3?'#e3e9f4a0':'#fff5d6d0';ctx.beginPath();ctx.arc(x,y,i%4?1.2:2,0,Math.PI*2);ctx.fill();}}
 const skyTexture=new THREE.CanvasTexture(skyCanvas);skyTexture.colorSpace=THREE.SRGBColorSpace;textures.add(skyTexture);
 const skyMaterial=new THREE.MeshBasicMaterial({map:skyTexture,transparent:true,opacity:0,depthWrite:false});materials.add(skyMaterial);
 const skyGeometry=new THREE.PlaneGeometry(12,15);geometries.add(skyGeometry);const sky=new THREE.Mesh(skyGeometry,skyMaterial);sky.position.set(-6,5,-24.69);room.add(sky);
 // At night the unlit surfaces (garden glass, framed paintings, photos, clock face) are tinted down so nothing glows.
 const nightTints=[
  {value:windowLight,base:new THREE.Color('#fffdf1'),depth:.8},
  {value:puzzleMaterial,base:new THREE.Color('#ffffff'),depth:.62},
  {value:clockMat,base:new THREE.Color('#ffffff'),depth:.5},
  {value:flowerMaterial,base:new THREE.Color('#ffffff'),depth:.62},
  ...polaroidSlots.map(slot=>({value:slot.material,base:new THREE.Color('#efe7d6'),depth:.58}))
 ];
 const tinted=new Set(nightTints.map(item=>item.value));
 for(const value of materials){if(value.isMeshBasicMaterial&&!value.transparent&&!tinted.has(value))nightTints.push({value,base:value.color.clone(),depth:.62});}
 function setNight(amount){
  const t=Math.max(0,Math.min(1,amount));skyMaterial.opacity=t;
  for(const {value,base,depth} of nightTints){const r=1-depth*t,g=1-depth*.96*t,b=1-depth*.7*t;value.color.setRGB(base.r*r,base.g*g,base.b*b);}
  onChange?.();
 }
 function setEnvelopeVisible(visible){letterEnvelopeGroup.visible=visible;}
 let recordFrame=0,recordPlaying=false,lastRecordTime=0;
 const recordMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const updateRecordMotion=()=>setMusicPlaying(recordPlaying);recordMotion.addEventListener('change',updateRecordMotion);
 function spinRecord(now){if(disposed||!recordPlaying)return;const elapsed=now-lastRecordTime;if(elapsed>=42){lastRecordTime=now;platter.rotation.y+=Math.min(100,elapsed)*.00349;updateMusicNotes(Math.min(100,elapsed));onChange?.();}recordFrame=requestAnimationFrame(spinRecord);}
 function setMusicPlaying(playing){recordPlaying=playing;cancelAnimationFrame(recordFrame);const animate=playing&&!recordMotion.matches;musicNotes.forEach(note=>{note.visible=animate;});if(animate){updateMusicNotes(0);lastRecordTime=performance.now();recordFrame=requestAnimationFrame(spinRecord);}onChange?.();}
 return {scratchCard:cardGroup,setScratchFaceVisible:visible=>{cardFace.visible=visible;},interactives,setWindowOpen,setMusicPlaying,envelopeFaceTexture:letterEnvelopeTexture,plantGrowth:()=>nature.bloom,setRain:on=>nature.setRain(on),waterPlant:()=>nature.water(),setPuzzlePhoto,setPolaroids,setLamp,setNight,setEnvelopeVisible,setClock(start,unit){clockStart=start;clockUnit=unit;drawClock();onChange?.();},setBookFootprint(amount,single,depth){nature.setBookFootprint(amount,single,depth);contact.position.x=single?0:-2.24*amount;contact.scale.set(single?1:1+amount,depth,1);},dispose(){disposed=true;cancelAnimationFrame(windowFrame);windowMotion.removeEventListener('change',settleWindow);steamMotion.removeEventListener('change',syncSteam);cancelAnimationFrame(steamFrame);recordMotion.removeEventListener('change',updateRecordMotion);cancelAnimationFrame(recordFrame);nature.dispose();clearInterval(clockTimer);room.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
