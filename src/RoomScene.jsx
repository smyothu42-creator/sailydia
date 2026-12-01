import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {ROOM_STOPS,ROOM_HOME} from './room-config.js';
import {Icon} from './components.jsx';

function buildRoom(host, pins, callbacks) {
  let renderer;
  try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'}); }
  catch {throw new Error('ဒီ browser မှာ 3D room ဖွင့်မရပါ။ အောက်က နေရာရွေးခလုတ်တွေကနေ ဆက်ကြည့်နိုင်ပါတယ်။');}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','3D memory room. Drag to look around. Arrow keys rotate. Home resets the view.');
  host.appendChild(canvas);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#172820');
  const camera=new THREE.PerspectiveCamera(53,1,.1,65);
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;controls.enableDamping=false;
  controls.minDistance=2.3;controls.maxDistance=12;
  controls.minPolarAngle=.85;controls.maxPolarAngle=1.55;
  controls.minAzimuthAngle=-.58;controls.maxAzimuthAngle=.58;
  controls.rotateSpeed=.35;controls.zoomSpeed=.45;
  let raf=0,last=0,tween=null,playing=false,disposed=false,active='room';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const resourceTextures=new Set();
  const hitObjects=[];const photoMaterials=[];
  const materialCache=new Map();
  const mat=(color,extras={})=>{const key=JSON.stringify([color,extras]);if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color,roughness:.85,...extras}));return materialCache.get(key);};
  const group=(parent=scene)=>{const g=new THREE.Group();parent.add(g);return g;};
  const box=(parent,position,scale,color,radius=0,extras={})=>{const geom=radius?new RoundedBoxGeometry(...scale,2,radius):new THREE.BoxGeometry(...scale);const mesh=new THREE.Mesh(geom,typeof color==='string'?mat(color,extras):color);mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;};
  const cylinder=(parent,pos,r1,r2,h,color,segments=24)=>{const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),typeof color==='string'?mat(color):color);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;};
  const sphere=(parent,pos,r,color,scale=[1,1,1])=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),typeof color==='string'?mat(color):color);mesh.position.set(...pos);mesh.scale.set(...scale);mesh.castShadow=true;parent.add(mesh);return mesh;};
  const rod=(parent,a,b,r,color)=>{const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);const mesh=cylinder(parent,start.clone().add(end).multiplyScalar(.5).toArray(),r,r,delta.length(),color,12);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return mesh;};
  const mark=(object,id)=>{object.userData.stop=id;object.traverse(o=>{if(o.isMesh){o.userData.stop=id;hitObjects.push(o);}});return object;};
  let seed=73;const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
  function texture(w,h,draw) {const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());resourceTextures.add(t);return t;}
  const wood=texture(256,1024,(ctx,w,h)=>{ctx.fillStyle='#805737';ctx.fillRect(0,0,w,h);for(let i=0;i<1000;i++){ctx.strokeStyle=`rgba(${random()>.5?'35,18,8':'205,156,92'},${.03+random()*.12})`;ctx.lineWidth=.4+random()*2;const x=random()*w;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+random()*12,300,x-random()*15,750,x+random()*9,h);ctx.stroke();}for(let i=0;i<20;i++){const x=random()*w,y=random()*h;ctx.strokeStyle='#40291830';ctx.beginPath();ctx.ellipse(x,y,2+random()*3,10+random()*20,0,0,Math.PI*2);ctx.stroke();}});
  const woodMat=new THREE.MeshStandardMaterial({color:'#a68768',map:wood,roughness:.72});
  const darkWood=new THREE.MeshStandardMaterial({color:'#614430',map:wood,roughness:.74});
  const weave=texture(256,256,(ctx,w,h)=>{ctx.fillStyle='#ab6744';ctx.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){for(let x=0;x<w;x+=4){ctx.fillStyle=(x+y)%3?'#d18c5b50':'#402d2f60';ctx.fillRect(x,y,3,1.5);}}});
  weave.wrapS=weave.wrapT=THREE.RepeatWrapping;weave.repeat.set(8,6);
  const cloth=texture(128,128,(ctx,w,h)=>{ctx.fillStyle='#95a185';ctx.fillRect(0,0,w,h);for(let i=0;i<8000;i++){ctx.fillStyle=random()>.5?'#efdfc520':'#162e2420';ctx.fillRect(random()*w,random()*h,1,2);}});
  cloth.wrapS=cloth.wrapT=THREE.RepeatWrapping;cloth.repeat.set(4,4);
  const velvet=new THREE.MeshStandardMaterial({color:'#71856c',map:cloth,roughness:1});
  const brass=mat('#b68b4c',{metalness:.65,roughness:.3});
  // The room surrounds the viewer; object positions are the navigation structure.
  box(scene,[0,-.12,1.5],[10,.24,13],darkWood);
  for(let row=0;row<18;row++){for(let col=0;col<4;col++){const z=-4+row*.65;const x=-4.9+col*2.5+(row%2?.5:0);box(scene,[x+1.15,.005,z],[2.47,.025,.635],new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.075,.26,.27+random()*.09),map:wood,roughness:.8}));}}
  const wall=mat('#33483a');
  box(scene,[0,2.8,-3.2],[10,5.6,.18],wall);
  box(scene,[-5,2.8,1.2],[.18,5.6,8.8],mat('#2d4437'));
  box(scene,[5,2.8,1.2],[.18,5.6,8.8],mat('#2b4034'));
  box(scene,[0,.13,-3.05],[10,.26,.12],darkWood);
  box(scene,[-4.85,.13,1.2],[.12,.26,8.7],darkWood);
  box(scene,[4.85,.13,1.2],[.12,.26,8.7],darkWood);
  for(let x=-4.5;x<5;x+=1.05)box(scene,[x,1,-3.09],[.022,1.7,.03],mat('#213a30'));
  box(scene,[0,1.64,-3.08],[10,.045,.04],darkWood);
  const rug=box(scene,[0,.04,1.15],[6.9,.05,4.1],new THREE.MeshStandardMaterial({map:weave,color:'#b38261',roughness:1}),.025);rug.castShadow=false;
  for(let i=0;i<65;i++){const x=-3.4+i*.105;rod(scene,[x,.07,-.94],[x+.04,.07,-1.08],.009,'#c99c71');rod(scene,[x,.07,3.2],[x-.04,.07,3.36],.009,'#c99c71');}
  // Moonlit landscape is authored canvas scenery, not a personal photograph.
  const night=texture(768,768,(ctx,w,h)=>{ctx.fillStyle='#102d48';ctx.fillRect(0,0,w,h);for(let i=0;i<100;i++){ctx.fillStyle=`rgba(247,232,189,${.25+random()*.65})`;ctx.beginPath();ctx.arc(random()*w,random()*h*.65,.8+random()*1.3,0,7);ctx.fill();}ctx.fillStyle='#f2dba3';ctx.beginPath();ctx.arc(w*.72,h*.22,33,0,7);ctx.fill();for(let layer=0;layer<4;layer++){ctx.fillStyle=['#203e50','#1b3947','#19353e','#172e32'][layer];ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w;x+=30)ctx.lineTo(x,h*(.55+layer*.1)-Math.sin(x*.008+layer*2)*40-Math.sin(x*.017+layer)*20);ctx.lineTo(w,h);ctx.fill();}for(let i=0;i<15;i++){ctx.fillStyle='#e2b36c99';ctx.fillRect(random()*w,h*.73+random()*h*.16,2,2);}});
  const windowGroup=mark(group(),'next');windowGroup.position.set(1.1,2.35,-3.04);
  const glass=new THREE.MeshBasicMaterial({map:night});
  box(windowGroup,[0,0,-.015],[3.15,2.65,.035],glass);
  for(const x of [-1.66,1.66])box(windowGroup,[x,0,.06],[.16,2.95,.18],darkWood,.025);
  for(const y of [-1.43,1.43])box(windowGroup,[0,y,.06],[3.45,.17,.21],darkWood,.025);
  box(windowGroup,[0,0,.12],[.095,2.65,.15],darkWood,.01);
  box(windowGroup,[0,-.12,.13],[3.15,.075,.13],darkWood,.01);
  box(windowGroup,[0,-1.5,.22],[3.65,.15,.48],woodMat,.025);
  rod(scene,[-.9,3.94,-2.8],[3.15,3.94,-2.8],.035,brass);
  for(const side of [-.85,3.05]){for(let i=0;i<7;i++){const x=side+(i-3)*.067;const curtain=cylinder(scene,[x,2.35,-2.73+Math.sin(i*.9)*.07],.09,.075,2.9,velvet,12);curtain.castShadow=false;}rod(scene,[side-.22,1.9,-2.54],[side+.22,1.9,-2.54],.025,brass);}
  const lampLight=new THREE.PointLight('#ffd194',13,8,2);lampLight.position.set(-3.7,2.05,-1.45);lampLight.castShadow=true;lampLight.shadow.mapSize.set(1024,1024);lampLight.shadow.bias=-.001;lampLight.shadow.normalBias=.035;scene.add(lampLight);
  scene.add(new THREE.HemisphereLight('#c6d5df','#665037',2.2));
  const warm=new THREE.DirectionalLight('#ffe0b3',2.1);warm.position.set(2,6,6);scene.add(warm);
  const moonLight=new THREE.PointLight('#81a9d4',5,9,2);moonLight.position.set(1.1,3,-1.9);scene.add(moonLight);
  // Writing desk, drawers, brass reading lamp, cup and letter.
  const desk=group();desk.position.set(-2.6,0,-1.4);
  box(desk,[0,1.18,0],[3.35,.16,1.25],woodMat,.045);
  for(const x of [-1.48,1.48])for(const z of [-.43,.43]){const leg=box(desk,[x,.55,z],[.11,1.1,.12],darkWood,.015);leg.rotation.z=x<0?-.035:.035;}
  box(desk,[.8,.94,0],[1.3,.34,1.08],darkWood,.02);
  box(desk,[.8,.97,.56],[1.18,.25,.055],woodMat,.02);sphere(desk,[.8,.96,.615],.045,brass,[1.6,.65,.5]);
  cylinder(desk,[-1.13,1.3,-.12],.22,.24,.055,brass);
  rod(desk,[-1.13,1.32,-.12],[-1.13,2.0,-.12],.035,brass);
  rod(desk,[-1.13,2,-.12],[-.86,2.26,-.12],.032,brass);
  const shade=cylinder(desk,[-.8,2.18,-.12],.13,.32,.27,brass);shade.rotation.z=-.15;
  cylinder(desk,[-.8,2.03,-.12],.27,.27,.015,mat('#ffdda2',{emissive:'#ffb960',emissiveIntensity:1.1}));
  cylinder(desk,[-.65,1.39,.23],.12,.1,.3,'#d8cab1');
  const handle=new THREE.Mesh(new THREE.TorusGeometry(.085,.019,8,18),mat('#d8cab1'));handle.position.set(-.49,1.4,.23);handle.rotation.y=Math.PI/2;desk.add(handle);
  const envelope=mark(group(desk),'letter');envelope.position.set(.14,1.292,.16);
  box(envelope,[0,0,0],[.76,.027,.46],'#f2e6c9',.008);
  const lineMat=new THREE.LineBasicMaterial({color:'#bfae8e'});
  const fold=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.37,.016,-.225),new THREE.Vector3(0,.016,.04),new THREE.Vector3(.37,.016,-.225)]),lineMat);envelope.add(fold);
  cylinder(envelope,[0,.025,.045],.055,.055,.015,'#9f5143',20);
  for(let i=0;i<3;i++)box(desk,[-1.35,1.29+i*.07,-.36],[.4,.055,.32],['#52685b','#b59361','#765044'][i],.008);
  const penCup=cylinder(desk,[1.33,1.38,-.28],.09,.08,.27,brass);
  for(let i=0;i<4;i++)rod(desk,[1.28+i*.035,1.4,-.28],[1.25+i*.045,1.73+random()*.08,-.24],.012,'#3e3930');
  const chair=group();chair.position.set(-2.6,0,.2);chair.rotation.y=.15;
  box(chair,[0,.67,0],[.88,.13,.83],darkWood,.04);box(chair,[0,.76,0],[.76,.12,.72],velvet,.07);
  for(const x of [-.37,.37])for(const z of [-.32,.32])box(chair,[x,.33,z],[.075,.66,.075],darkWood,.015);
  for(const x of [-.37,.37])box(chair,[x,1.06,.34],[.07,.8,.07],darkWood,.015);
  box(chair,[0,1.27,.34],[.83,.33,.08],woodMat,.035);
  // Five independent framed memories on the wall.
  const loader=new THREE.TextureLoader();
  const photoGroup=mark(group(),'memories');
  const photoSpecs=[[-3.15,2.7,1.03,.77],[-2.03,2.94,.73,.57],[-1.98,2.24,.64,.54],[-3.42,1.93,.62,.49],[-3.97,2.72,.45,.7]];
  photoSpecs.forEach(([x,y,w,h],i)=>{box(photoGroup,[x,y,-3.0],[w+.12,h+.12,.08],darkWood,.015);box(photoGroup,[x,y,-2.95],[w+.04,h+.04,.025],'#dfd2b5');const m=new THREE.MeshBasicMaterial({color:'#b9c7ad'});const mesh=box(photoGroup,[x,y,-2.928],[w,h,.012],m);mesh.castShadow=false;photoMaterials.push(m);});
  function updatePhotos(images=[]) {photoMaterials.forEach((m,i)=>{loader.load(images[i]||'/sample-landscape.png',t=>{if(disposed){t.dispose();return;}t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const aspect=t.image.width/t.image.height;const targetAspect=photoSpecs[i][2]/photoSpecs[i][3];if(aspect>targetAspect){t.repeat.x=targetAspect/aspect;t.offset.x=(1-t.repeat.x)*((i%3)/2);}else{t.repeat.y=aspect/targetAspect;t.offset.y=(1-t.repeat.y)/2;}if(m.map){resourceTextures.delete(m.map);m.map.dispose();}m.map=t;m.color.set('#ffffff');resourceTextures.add(t);m.needsUpdate=true;invalidate();},undefined,()=>{callbacks.onNotice?.('နမူနာပုံတချို့ ဖွင့်မရပါ။ Memories မှာ ပြန်ကြည့်နိုင်ပါတယ်။');});});}
  // Three sealed envelopes on their own narrow shelf.
  box(scene,[-4.24,1.62,-2.78],[1.3,.1,.5],woodMat,.02);
  const notes=mark(group(),'letters');
  for(let i=0;i<3;i++){const note=box(notes,[-4.65+i*.4,1.93,-2.78],[.33,.45,.045],'#e4d6b8',.012);note.rotation.z=(i-1)*-.08;sphere(notes,[-4.65+i*.4,1.94,-2.742],.028,'#a87347',[1,1,.25]);}
  // A soft chair creates an inhabited center rather than an empty showroom.
  const lounge=group();lounge.position.set(1.04,0,-1.25);lounge.rotation.y=-.12;
  for(const x of [-.5,.5])for(const z of [-.4,.4])cylinder(lounge,[x,.22,z],.045,.065,.4,darkWood,12);
  box(lounge,[0,.57,0],[1.46,.45,1.33],velvet,.17);
  box(lounge,[0,1.04,-.45],[1.43,1.05,.36],velvet,.18);
  box(lounge,[0,.85,.08],[1.04,.21,1.01],velvet,.1);
  for(const x of [-.65,.65])box(lounge,[x,.94,.02],[.29,.55,1.15],velvet,.14);
  const pillow=box(lounge,[.13,1.13,-.16],[.7,.65,.2],mat('#c6b799',{map:cloth}),.1);pillow.rotation.z=-.16;pillow.rotation.x=-.18;
  const blanket=box(lounge,[.5,.96,.48],[.38,.055,.7],mat('#aaad91',{map:cloth}),.025);blanket.rotation.x=.55;
  // Turntable and speaker cabinet, with an actually rotating vinyl.
  const music=mark(group(),'music');music.position.set(3.58,0,-.65);music.rotation.y=-.1;
  box(music,[0,.66,0],[2.25,1.03,1.1],darkWood,.04);box(music,[0,1.23,0],[2.38,.12,1.2],woodMat,.03);
  for(const x of [-.56,.56]){box(music,[x,.67,.567],[1.04,.86,.055],woodMat,.02);cylinder(music,[x,.68,.61],.025,.025,.025,brass,12).rotation.x=Math.PI/2;}
  for(const x of [-.95,.95])for(const z of [-.4,.4])cylinder(music,[x,.12,z],.045,.055,.22,darkWood,12);
  const player=group(music);player.position.set(-.18,1.35,-.03);
  box(player,[0,.035,0],[1.3,.13,.83],woodMat,.025);box(player,[0,.107,0],[1.19,.025,.72],mat('#292c29'),.01);
  const record=group(player);record.position.set(-.12,.13,0);
  cylinder(record,[0,0,0],.32,.32,.018,'#141b1b',48);cylinder(record,[0,.012,0],.095,.095,.006,'#bd8e55',32);cylinder(record,[0,.02,0],.014,.014,.02,brass,12);
  for(let i=0;i<7;i++){const groove=new THREE.Mesh(new THREE.TorusGeometry(.14+i*.024,.0017,4,48),mat('#424642'));groove.rotation.x=Math.PI/2;groove.position.y=.011;record.add(groove);}
  const lid=box(player,[0,.43,-.36],[1.3,.66,.025],new THREE.MeshPhysicalMaterial({color:'#b5c2b2',transparent:true,opacity:.13,roughness:.1,metalness:0,depthWrite:false}),.01);lid.rotation.x=-.15;lid.castShadow=false;
  rod(player,[.43,.17,-.22],[.43,.2,.03],.018,brass);rod(player,[.43,.2,.03],[.22,.18,.22],.016,brass);box(player,[.2,.17,.24],[.07,.04,.06],'#aca783',.005);
  for(let i=0;i<3;i++)box(music,[-.8,1.34+i*.07,-.29],[.38,.055,.43],['#6b7351','#af9367','#784b3f'][i],.01);
  // Plants, books and a physical game box.
  function plant(x,y,z,scale=1) {const g=group();g.position.set(x,y,z);g.scale.setScalar(scale);cylinder(g,[0,.16,0],.16,.12,.32,'#b28f65');cylinder(g,[0,.325,0],.145,.145,.014,'#352e24');for(let i=0;i<8;i++){const a=i*2.4;const end=[Math.cos(a)*.24,.55+random()*.3,Math.sin(a)*.22];rod(g,[0,.29,0],end,.008,'#3c5a36');const leaf=sphere(g,end,.15,['#526c3f','#6d8045','#829454'][i%3],[.5,1.5,.5]);leaf.rotation.z=Math.cos(a)*.6;}}
  plant(4.39,1.3,-.84,1.2);plant(-4.35,2.95,-2.6,.85);
  box(scene,[-4.3,2.94,-2.8],[1.25,.09,.5],woodMat,.02);
  for(let i=0;i<5;i++){const book=box(scene,[-4.65+i*.12,3.16,-2.82],[.09,.39+random()*.1,.26],['#5b6048','#856d48','#473c32','#775743','#a1936d'][i],.007);book.rotation.z=i===4?-.14:0;}
  const game=mark(group(),'play');game.position.set(.1,.15,1.65);game.rotation.y=.22;
  box(game,[0,.05,0],[.9,.16,.7],mat('#475e51'),.025);box(game,[0,.155,0],[.93,.07,.73],mat('#6f8269'),.02);
  for(let i=0;i<3;i++){const card=box(game,[.2+i*.08,.2+i*.015,.09-i*.04],[.28,.008,.38],'#ede1c6',.005);card.rotation.y=i*.2;}
  const dice=box(game,[-.23,.29,.12],[.17,.17,.17],'#eadfca',.018);for(const x of [-.27,-.2])sphere(game,[x,.38,.12],.012,'#4f5144',[1,.1,1]);
  // Resolve IDs after construction so later-added children are selectable too.
  hitObjects.length=0;
  scene.traverse(object=>{if(!object.isMesh)return;let owner=object;while(owner&&!owner.userData.stop)owner=owner.parent;if(owner?.userData.stop){object.userData.stop=owner.userData.stop;hitObjects.push(object);}});
  const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let down=null;
  const pointerDown=e=>{down={x:e.clientX,y:e.clientY};tween=null;};
  const getHit=e=>{const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(hitObjects,false)[0]?.object.userData.stop;};
  const pointerUp=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7){const id=getHit(e);if(id)callbacks.onObject(id);}down=null;};
  const pointerMove=e=>{canvas.style.cursor=down?'grabbing':getHit(e)?'pointer':'grab';};
  const contextLost=e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;playing=false;callbacks.onError('3D display connection ပြတ်သွားပါတယ်။ နေရာရွေးခလုတ်တွေကနေ ဆက်ကြည့်နိုင်ပါတယ်။');};
  canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('webglcontextlost',contextLost);
  function updatePins() {const width=host.clientWidth,height=host.clientHeight;for(const stop of ROOM_STOPS){const el=pins[stop.id];if(!el)continue;const p=new THREE.Vector3(...stop.anchor).project(camera);const x=(p.x*.5+.5)*width,y=(-p.y*.5+.5)*height;const visible=active==='room'&&p.z<1&&x>65&&x<width-65&&y>115&&y<height-130;el.style.visibility=visible?'visible':'hidden';el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;el.tabIndex=visible?0:-1;}}
  function frame(time) {raf=0;if(disposed||document.hidden)return;const dt=Math.min((time-last)/1000,.05);last=time;let animate=false;if(tween){const p=Math.min((time-tween.start)/tween.duration,1);const ease=1-(1-p)**3;camera.position.lerpVectors(tween.from,tween.to,ease);controls.target.lerpVectors(tween.lookFrom,tween.lookTo,ease);controls.update();if(p===1)tween=null;else animate=true;}if(playing&&!reduced.matches){record.rotation.y-=dt*.8;animate=true;}renderer.render(scene,camera);updatePins();if(animate)invalidate();}
  function invalidate(){if(!disposed&&!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
  const setView=(id,instant=false)=>{active=id;const pose=ROOM_STOPS.find(s=>s.id===id)||ROOM_HOME;const mobile=host.clientWidth<600;const position=new THREE.Vector3(...pose.camera);if(mobile&&id==='room')position.set(.1,2.1,5.5);const target=new THREE.Vector3(...pose.target);controls.minAzimuthAngle=id==='room'?-.58:-.8;controls.maxAzimuthAngle=id==='room'?.58:.8;if(instant||reduced.matches){tween=null;camera.position.copy(position);controls.target.copy(target);controls.update();}else tween={start:performance.now(),duration:850,from:camera.position.clone(),to:position,lookFrom:controls.target.clone(),lookTo:target};invalidate();};
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.fov=w<600?52:53;camera.updateProjectionMatrix();if(active==='room')setView('room',true);invalidate();};
  const observer=new ResizeObserver(resize);observer.observe(host);controls.addEventListener('change',invalidate);controls.addEventListener('start',()=>{tween=null;});
  const keydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')setView('room');else{tween=null;const offset=camera.position.clone().sub(controls.target);const spherical=new THREE.Spherical().setFromVector3(offset);spherical.theta+=e.key==='ArrowLeft'?-.08:.08;camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));controls.update();invalidate();}}};canvas.addEventListener('keydown',keydown);
  const visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else{last=performance.now();invalidate();}};document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',invalidate);resize();setView('room',true);callbacks.onReady();
  return {setView,updatePhotos,setPlaying:value=>{playing=value;last=performance.now();invalidate();},dispose:()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();controls.dispose();canvas.removeEventListener('keydown',keydown);canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('webglcontextlost',contextLost);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',invalidate);const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());resourceTextures.forEach(t=>t.dispose());renderer.dispose();canvas.remove();}};
}
export default function RoomScene({active,playing,images,onObject,onReady,onError,onNotice}) {
  const host=useRef(null),engine=useRef(null),pins=useRef({}),latest=useRef({onObject,onReady,onError,onNotice});
  latest.current={onObject,onReady,onError,onNotice};
  const [failed,setFailed]=useState(false);
  useEffect(()=>{try{engine.current=buildRoom(host.current,pins.current,{onObject:id=>latest.current.onObject(id),onReady:()=>latest.current.onReady(),onError:message=>{setFailed(true);latest.current.onError(message);},onNotice:message=>latest.current.onNotice(message)});}catch(e){setFailed(true);latest.current.onError(e.message);}return()=>engine.current?.dispose();},[]);
  useEffect(()=>engine.current?.setView(active),[active]);
  useEffect(()=>engine.current?.setPlaying(playing),[playing]);
  useEffect(()=>engine.current?.updatePhotos(images),[images]);
  return <><div ref={host} className="room-canvas"/><div className="room-object-labels" aria-label="Objects in the room">{ROOM_STOPS.map(stop=><button key={stop.id} className="object-label" ref={el=>pins.current[stop.id]=el} onClick={()=>onObject(stop.id)}><span className="object-dot"/><Icon name={stop.icon} size={16}/>{stop.label}</button>)}</div>{failed?<div className="room-unavailable"><h2>The room needs a moment.</h2><p>3D ကို ဖွင့်မရပါ။ အောက်က နေရာရွေးခလုတ်တွေကနေ စာ၊ memories နဲ့ အခြားအရာတွေကို ဆက်ကြည့်နိုင်ပါတယ်။</p></div>:null}</>;
}
