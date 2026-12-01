import * as THREE from 'three';
import {PLACES} from './house-config.js';

export function buildSpace(id,k){
 const {group,box,cylinder,sphere,rod,mat,wood,darkWood,brass,cloth,makeTexture,photo,scenery}=k;
 const root=group();root.name=`space-${id}`;
 const pins=[],views={},animations=[],records=[],hinges={};
 const mark=(o,action)=>{o.userData.action=action;return o;};
 const pin=(action,label,icon,anchor,camera,target)=>{pins.push({id:action,label,icon,anchor});if(camera)views[action]={camera,target};};
 const colors={cafe:'#9da993',train:'#8b786b',cabin:'#bbb49c',observatory:'#26364c',hall:'#415344'};
 function shell(w=9,d=7,color=colors[id]){box(root,[0,-.12,.5],[w,.24,d+4],darkWood);for(let i=0;i<13;i++){const plank=box(root,[0,.012,-d/2+.35+i*.62],[w-.03,.025,.6],wood);if(i%2)plank.material=darkWood;}box(root,[0,2.7,-d/2],[w,5.4,.15],color);box(root,[-w/2,2.7,.5],[.14,5.4,d+4],color);box(root,[w/2,2.7,.5],[.14,5.4,d+4],color);box(root,[0,.14,-d/2+.12],[w,.28,.1],darkWood);box(root,[0,1.3,-d/2+.12],[w,.05,.08],darkWood);}
 function rug(pos=[0,.045,1],size=[5.5,.045,3.4],color='#976948'){return box(root,pos,size,mat(color,{map:cloth,roughness:1}),.02);}
 function plant(parent,x,y,z,scale=1){const g=group(parent);g.position.set(x,y,z);g.scale.setScalar(scale);cylinder(g,[0,.16,0],.18,.13,.32,'#b59a75');cylinder(g,[0,.325,0],.16,.16,.01,'#38362c');for(let i=0;i<7;i++){const a=i*2.4;const end=[Math.cos(a)*.25,.6+(i%3)*.07,Math.sin(a)*.23];rod(g,[0,.3,0],end,.009,'#4a6448');const leaf=sphere(g,end,.16,'#72835c',[.55,1.45,.5]);leaf.rotation.z=Math.cos(a)*.8;}return g;}
 function book(parent,pos,size=[.38,.07,.45],color='#7d6f4b'){return box(parent,pos,size,color,.012);}
 function letter(parent,pos,action='letter',scale=1){const g=mark(group(parent),action);g.position.set(...pos);g.scale.setScalar(scale);box(g,[0,0,0],[.72,.025,.44],'#eee1bf',.008);rod(g,[-.35,.015,-.21],[0,.015,.05],.003,'#b8a87d');rod(g,[0,.015,.05],[.35,.015,-.21],.003,'#b8a87d');cylinder(g,[0,.026,.035],.048,.048,.012,'#a5664d');return g;}
 function cup(parent,x,y,z){cylinder(parent,[x,y+.14,z],.115,.09,.27,'#d8c8a5');cylinder(parent,[x,y+.277,z],.1,.1,.006,'#4f3827');const handle=new THREE.Mesh(new THREE.TorusGeometry(.08,.018,8,18),mat('#d8c8a5'));handle.rotation.y=Math.PI/2;handle.position.set(x+.14,y+.14,z);parent.add(handle);cylinder(parent,[x,y+.006,z],.18,.18,.018,'#b6a682');}
 function lamp(parent,x,y,z,scale=1){const g=group(parent);g.position.set(x,y,z);g.scale.setScalar(scale);cylinder(g,[0,.03,0],.2,.23,.06,brass);rod(g,[0,.06,0],[0,.7,0],.025,brass);const shade=cylinder(g,[0,.77,0],.1,.29,.28,brass);cylinder(g,[0,.63,0],.24,.24,.008,mat('#ffe2a1',{emissive:'#ffba68',emissiveIntensity:1.3}));const l=new THREE.PointLight('#ffd499',4,5,2);l.position.set(0,.6,.05);g.add(l);return g;}
 function windowAt(parent,pos,w,h,mode='night'){const g=group(parent);g.position.set(...pos);const image=new THREE.MeshBasicMaterial({map:scenery(mode)});const pane=box(g,[0,0,0],[w,h,.035],image);pane.castShadow=false;for(const x of [-w/2-.07,w/2+.07])box(g,[x,0,.06],[.14,h+.3,.16],darkWood,.02);for(const y of [-h/2-.08,h/2+.08])box(g,[0,y,.07],[w+.28,.14,.2],darkWood,.02);box(g,[0,0,.1],[.06,h,.11],darkWood);box(g,[0,-h/2-.2,.15],[w+.45,.13,.42],wood,.02);return {group:g,pane,map:image.map};}
 function curtain(parent,x,y,z,h=2.8){for(let i=0;i<6;i++){const m=cylinder(parent,[x+(i-2.5)*.075,y,z+Math.sin(i)*.04],.09,.075,h,mat('#68745b',{map:cloth}),12);m.castShadow=false;}rod(parent,[x-.22,y-.35,z+.13],[x+.22,y-.35,z+.13],.025,brass);}
 function chair(parent,pos,rotation=0,color='#74836b'){const g=group(parent);g.position.set(...pos);g.rotation.y=rotation;const fabric=mat(color,{map:cloth,roughness:1});for(const x of [-.5,.5])for(const z of [-.4,.4])cylinder(g,[x,.2,z],.045,.06,.4,darkWood,12);box(g,[0,.62,0],[1.4,.45,1.25],fabric,.16);box(g,[0,1.13,-.43],[1.4,1.05,.35],fabric,.16);box(g,[0,.88,.08],[1.05,.2,1.03],fabric,.09);for(const x of [-.65,.65])box(g,[x,1,.02],[.27,.5,1.1],fabric,.11);const pillow=box(g,[.15,1.15,-.15],[.64,.6,.19],mat('#c7b99a',{map:cloth}),.1);pillow.rotation.z=-.13;return g;}
 function door(parent,pos,destination,label,color='#66503a',rotation=0){const g=group(parent);g.position.set(...pos);g.rotation.y=rotation;for(const x of [-.62,.62])box(g,[x,1.3,0],[.12,2.6,.2],wood,.02);box(g,[0,2.62,0],[1.4,.15,.23],wood,.02);const pivot=mark(group(g),`place:${destination}`);pivot.position.set(-.55,0,0);box(pivot,[.55,1.27,.045],[1.1,2.5,.13],color,.035);for(const y of [.62,1.62])box(pivot,[.55,y,.125],[.82,.73,.035],mat(color),.025);sphere(pivot,[.95,1.16,.17],.055,brass,[.65,1,1]);const t=makeTexture(256,80,ctx=>{ctx.fillStyle='#e1c38a';ctx.font='28px Georgia';ctx.textAlign='center';ctx.fillText(label,128,49);});box(pivot,[.55,2.12,.14],[.96,.3,.012],new THREE.MeshBasicMaterial({map:t}));hinges[`place:${destination}`]=pivot;return g;}
 function roomReturn(pos=[3.85,0,-2.7]){door(root,pos,'hall','Hallway','#4c604b');pin('place:hall','Back to the hallway','home',[pos[0],2.85,pos[2]+.2]);}
 function pendant(parent,pos){rod(parent,[pos[0],4.9,pos[2]],[pos[0],pos[1]+.15,pos[2]],.014,'#352f28');cylinder(parent,pos,.12,.43,.3,brass);cylinder(parent,[pos[0],pos[1]-.155,pos[2]],.37,.37,.015,mat('#ffe5ad',{emissive:'#f8bb67',emissiveIntensity:1.3}));const l=new THREE.PointLight('#ffd598',6,7,2);l.position.set(pos[0],pos[1]-.3,pos[2]);parent.add(l);}
 function pine(parent,x,z,size=1){const g=group(parent);g.position.set(x,0,z);g.scale.setScalar(size);rod(g,[0,0,0],[.08,2.8,0],.075,'#716e50');for(let i=0;i<11;i++){const a=i*2.399,r=.3+(i%3)*.22;const end=[Math.cos(a)*r,1.65+(i%4)*.39,Math.sin(a)*r];rod(g,[.03,1.2,0],end,.025,'#716e50');sphere(g,end,.53,['#93a478','#a5b588','#7e946c','#b9c591'][i%4],[1.25,.95,.8]);}return g;}
 function flowers(parent,x,z){for(let i=0;i<7;i++){const a=i*2.4,px=x+Math.cos(a)*.3,pz=z+Math.sin(a)*.3,y=.38+(i%3)*.13;rod(parent,[px,.06,pz],[px,y,pz],.012,'#6f865e');sphere(parent,[px,y-.12,pz],.09,'#829468',[1.6,.45,.7]);for(let j=0;j<5;j++){const a=j*1.257;sphere(parent,[px+Math.cos(a)*.07,y+Math.sin(a)*.055,pz],.065,i%2?'#d8a9a3':'#f4e9ce',[1,1,.5]);}sphere(parent,[px,y,pz+.045],.035,'#c2a360');}}
 function telescope(parent,pos,scale=1){const g=mark(group(parent),'next');g.position.set(...pos);g.scale.setScalar(scale);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;rod(g,[0,1.15,0],[Math.cos(a)*.58,.08,Math.sin(a)*.58],.035,brass);}const tube=group(g);tube.position.y=1.45;tube.rotation.z=-.5;const body=cylinder(tube,[0,.18,0],.13,.13,1.25,brass,24);cylinder(tube,[0,.82,0],.18,.18,.13,'#6a6049');cylinder(tube,[0,.89,0],.14,.14,.01,mat('#233d4a',{metalness:.5,roughness:.12}));cylinder(tube,[0,-.52,0],.055,.055,.25,'#594f3a');return g;}
 if(id==='home'){
  const ground=box(root,[0,-.18,0],[48,.25,45],mat('#a7b48a'));ground.receiveShadow=true;
  const lake=box(root,[-12,-.16,-5],[15,.035,36],mat('#a1b7b4',{metalness:.35,roughness:.35}));lake.castShadow=false;
  for(let i=0;i<9;i++){const m=sphere(root,[-10-i*.8,-.09,-8+i*1.9],.5,'#53717b',[2,.025,.15]);m.castShadow=false;}
  for(let i=0;i<8;i++){const rock=sphere(root,[Math.sin(i*.8)*.25,.01,2.5+i*.85],.52,'#787b6b',[1.8,.16,1]);rock.rotation.y=i*.4;}
  for(const x of [-3.6,3.6])for(let z=2;z<9;z+=1.5){sphere(root,[x,.13,z],.35,'#4b674c',[1.4,.5,1]);flowers(root,x,z);}
  const cottage=group(root);
  box(cottage,[0,1.7,-.65],[8.7,3.4,4.2],'#e7ddbd',.05);
  box(cottage,[0,.4,1.57],[8.8,.8,.16],mat('#73715f'),.03);
  for(let x=-4.3;x<4.4;x+=1.08)box(cottage,[x,2,1.5],[.055,2.5,.035],darkWood);
  const shape=new THREE.Shape();shape.moveTo(-4.9,0);shape.lineTo(0,2.7);shape.lineTo(4.9,0);shape.closePath();const roofGeometry=new THREE.ExtrudeGeometry(shape,{depth:5.2,bevelEnabled:false});const roof=new THREE.Mesh(roofGeometry,mat('#71846c',{roughness:.85}));roof.position.set(0,3.15,-3.25);cottage.add(roof);
  for(let i=0;i<11;i++){const z=-3.3+i*.52;rod(cottage,[-4.9,3.18,z],[0,5.91,z],.025,'#535d4a');rod(cottage,[0,5.91,z],[4.9,3.18,z],.025,'#535d4a');}
  box(cottage,[0,.48,2.05],[3.2,.2,1.4],wood,.035);for(let i=0;i<3;i++)box(cottage,[0,.1+i*.12,2.95-i*.25],[3.5,.16,.5],mat('#7d7a65'),.03);
  door(cottage,[0,.6,1.58],'hall','Welcome home','#6f8975');
  for(const x of [-2.7,2.7]){const pane=windowAt(cottage,[x,2.05,1.59],1.7,1.65,'warm');pane.pane.material.color.set('#e9c48f');box(cottage,[x,3.04,1.65],[2.12,.13,.3],darkWood,.02);plant(cottage,x,.64,2.1,1.4);}
  for(const x of [-1.1,1.1]){box(cottage,[x,2.05,1.85],[.17,.36,.2],brass,.025);box(cottage,[x,2.05,1.98],[.11,.22,.04],mat('#ffe2a0',{emissive:'#ffc66f',emissiveIntensity:1.8}));const l=new THREE.PointLight('#ffd090',8,7,2);l.position.set(x,2,2.3);cottage.add(l);}
  cylinder(cottage,[3.1,3.95,-.9],1.32,1.32,.75,darkWood,32);const dome=new THREE.Mesh(new THREE.SphereGeometry(1.4,28,14,0,Math.PI*2,0,Math.PI/2),mat('#354b56',{metalness:.3,roughness:.6}));dome.position.set(3.1,4.3,-.9);cottage.add(dome);for(let i=0;i<8;i++){const a=i*Math.PI/4;rod(cottage,[3.1,5.7,-.9],[3.1+Math.cos(a)*1.4,4.3,-.9+Math.sin(a)*1.4],.025,brass);}telescope(cottage,[3.1,3.95,-.55],.55);
  for(const [x,z,s] of [[-7,-1,2],[7,-2,2.2],[-8,-6,2.6],[8,-7,2.7],[-6,-10,2.3],[5,-11,2.5]])pine(root,x,z,s);
  for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(8+i,5+i,5),mat(['#acbab0','#b9c4b7','#c5cabc'][i%3]));m.position.set(-20+i*11,1,-21-i%2*4);root.add(m);}
  const moon=sphere(root,[-8,9,-15],.65,new THREE.MeshBasicMaterial({color:'#fff2d2'}));moon.castShadow=false;
  pin('place:hall','Open the front door','home',[0,2.1,2]);
  return finish('#e9e5d3');
 }
 if(id==='hall'){
  shell(11,7,'#bbc1a6');rug([0,.04,1],[5,.04,3.6],'#947852');
  const placements=[[-3.9,'cafe','#385a51'],[-1.3,'train','#65442f'],[1.3,'cabin','#6a7053'],[3.9,'observatory','#3b4d65']];
  placements.forEach(([x,destination,color])=>{door(root,[x,0,-3.3],destination,PLACES[destination].name,color);pin(`place:${destination}`,PLACES[destination].name,PLACES[destination].icon,[x,2.9,-3]);});
  pendant(root,[0,3.7,.4]);box(root,[-4.7,.7,.5],[.7,1.3,1.3],wood,.04);plant(root,-4.7,1.4,.5,1.2);box(root,[4.7,.48,.5],[.6,.8,1.8],wood,.04);book(root,[4.7,.94,.5],[.45,.08,.7],'#8c7752');
  door(root,[5.2,0,1.5],'home','Garden','#4c604b',-Math.PI/2);pin('place:home','Back to the garden','home',[4.8,2.8,1.3]);
  return finish('#273b30');
 }
 if(id==='cafe'){
  shell(9,7,'#a9b59d');rug([0,.04,1],[5.3,.04,3.3],'#8a634b');
  const back=windowAt(root,[-1.2,2.45,-3.36],5.7,2.8,'rain');
  // Rain stays within the window. Motion can be paused without affecting navigation.
  const rainGeometry=new THREE.BufferGeometry(),positions=[];
  for(let i=0;i<80;i++){const x=-3.95+(i*1.618%5.5),y=1.15+(i*.719%2.5);positions.push(x,y,-3.25,x-.018,y-.14,-3.25);}rainGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const rain=new THREE.LineSegments(rainGeometry,new THREE.LineBasicMaterial({color:'#acc9d5',transparent:true,opacity:.55}));root.add(rain);animations.push(dt=>{const a=rainGeometry.attributes.position;for(let i=0;i<a.count;i+=2){let y=a.getY(i)-dt*.65;if(y<1.13)y=3.7;a.setY(i,y);a.setY(i+1,y-.14);}a.needsUpdate=true;});
  const table=mark(group(root),'letter');table.position.set(-.55,0,.05);cylinder(table,[0,1.05,0],1.12,1.12,.14,wood,48);cylinder(table,[0,.5,0],.09,.17,.95,darkWood);cylinder(table,[0,.04,0],.45,.5,.08,darkWood);cup(table,-.48,1.13,-.3);cup(table,.48,1.13,-.08);letter(table,[.04,1.14,.37]);plant(table,.15,1.14,-.55,.48);
  chair(root,[-1.9,0,.35],.9,'#71816b');chair(root,[.95,0,.35],-.9,'#71816b');pendant(root,[-.55,3.2,.05]);
  const board=mark(group(root),'memories');box(board,[3,2.55,-3.15],[2.1,1.6,.13],darkWood,.025);box(board,[3,2.55,-3.06],[1.94,1.43,.04],'#a3865d');[[2.5,2.8],[3.45,2.84],[2.65,2.2],[3.5,2.24]].forEach(([x,y],i)=>photo(board,[x,y,-3.015],[.65,.43],i));
  box(root,[-3.8,1,-2],[1.2,.12,.65],wood,.03);plant(root,-3.8,1.1,-2,.8);roomReturn([3.75,0,-1.2]);
  pin('memories','The memory board','image',[3,3.55,-2.95],[2.5,2.8,1.7],[3,2.5,-3]);pin('letter','A letter over coffee','mail',[-.55,1.7,.3],[-.3,2.5,3.3],[-.5,1.1,0]);
  return finish('#203d40');
 }
 if(id==='train'){
  shell(8.8,7,'#60432f');rug([0,.04,1],[4.5,.04,3.8],'#7b4b3c');
  const w=windowAt(root,[0,2.5,-3.33],5.4,2.5,'train');curtain(root,-2.95,2.3,-3.1,2.9);curtain(root,2.95,2.3,-3.1,2.9);animations.push(dt=>{w.map.offset.x=(w.map.offset.x+dt*.018)%1;});
  function bench(x,rotation){const g=group(root);g.position.set(x,0,-.8);g.rotation.y=rotation;const seat=mat('#476658',{map:cloth});box(g,[0,.58,0],[2.5,.38,1.16],darkWood,.08);box(g,[0,.85,0],[2.45,.25,1.12],seat,.11);box(g,[0,1.32,-.46],[2.45,1.17,.3],seat,.12);for(let i=0;i<5;i++)box(g,[-.95+i*.48,1.4,-.285],[.025,.85,.018],'#3b574a');for(const x of [-1.13,1.13])box(g,[x,.98,.12],[.18,.25,1.1],wood,.06);return g;}
  bench(-2.25,Math.PI/2);bench(2.25,-Math.PI/2);
  box(root,[0,1.05,-.55],[1.65,.12,1.15],wood,.055);cylinder(root,[0,.54,-.55],.055,.13,1,darkWood);lamp(root,0,1.12,-.8,.7);letter(root,[-.3,1.14,-.2]);
  const luggage=mark(group(root),'play');luggage.position.set(.1,0,1.45);box(luggage,[0,.28,0],[1.45,.55,.9],'#70523d',.08);box(luggage,[0,.58,0],[1.45,.1,.92],'#97704d',.025);for(const x of [-.52,.52])box(luggage,[x,.31,.46],[.11,.46,.025],brass,.01);rod(luggage,[-.16,.68,0],[.16,.68,0],.035,brass);const ticket=box(luggage,[.25,.65,.05],[.52,.014,.27],'#e3cf9d',.008);ticket.rotation.y=.2;
  const memories=mark(group(root),'memories');photo(memories,[-3.6,2.5,-3.24],[.8,.6],0);photo(memories,[3.6,2.5,-3.24],[.8,.6],1);
  for(const x of [-3.2,3.2]){rod(root,[x,3.45,-2.8],[x,3.45,2],.024,brass);for(let z=-2.7;z<2;z+=.4)rod(root,[x,3.45,z],[x+(x<0?-.8:.8),3.45,z],.018,brass);}
  roomReturn([3.55,0,1.4]);pin('play','Tickets for a little quest','play',[.15,1.12,1.45],[.2,2.5,4.2],[0,.6,1.2]);pin('memories','Postcards from us','image',[-3.45,3.1,-3],[0,2.5,2],[-2.7,2.4,-3]);
  return finish('#263741');
 }
 if(id==='cabin'){
  shell(10,7,'#c5bba1');rug([0,.04,1],[6.7,.04,3.6],'#8c7854');
  windowAt(root,[-.8,2.6,-3.35],6.5,3.5,'lake');curtain(root,-4.23,2.45,-3.05,3.6);curtain(root,2.65,2.45,-3.05,3.6);
  for(const z of [-3.2,-.9,1.4]){box(root,[0,4.6,z],[10,.22,.22],darkWood,.02);for(const x of [-4.5,4.5])box(root,[x,2.3,z],[.19,4.6,.2],darkWood,.02);}
  chair(root,[.2,0,-1.1],-.12,'#b5b39a');box(root,[-1.65,.65,-.5],[1.15,.12,.85],wood,.035);for(const x of [-2.1,-1.2])for(const z of [-.8,-.2])box(root,[x,.3,z],[.07,.6,.07],darkWood);letter(root,[-1.6,.73,-.4]);cup(root,-1.95,.73,-.7);
  const music=mark(group(root),'music');music.position.set(3,0,-1.3);box(music,[0,.65,0],[2.1,1.2,1.1],darkWood,.035);box(music,[0,1.31,0],[2.22,.12,1.2],wood,.025);for(const x of [-.52,.52])box(music,[x,.67,.57],[.96,1.03,.06],wood,.015);box(music,[0,1.45,0],[1.35,.14,.85],wood,.025);box(music,[0,1.53,0],[1.22,.025,.74],'#283830',.01);const record=group(music);record.position.set(-.12,1.56,.03);cylinder(record,[0,0,0],.32,.32,.018,'#141e1a',48);cylinder(record,[0,.012,0],.09,.09,.008,'#b99861');for(let i=0;i<6;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.13+i*.029,.002,4,48),mat('#44534a'));ring.rotation.x=Math.PI/2;ring.position.y=.01;record.add(ring);}records.push(record);rod(music,[.45,1.61,-.25],[.45,1.62,.08],.017,brass);rod(music,[.45,1.62,.08],[.2,1.59,.24],.017,brass);plant(music,.76,1.38,-.24,.9);
  const shelf=mark(group(root),'letters');for(const y of [1.25,1.95,2.65])box(shelf,[-3.83,y,-2.85],[1.8,.1,.68],wood,.015);for(const x of [-4.65,-3.02])box(shelf,[x,1.97,-3.1],[.1,1.7,.1],darkWood);for(let i=0;i<3;i++){const e=letter(shelf,[-4.35+i*.5,2.0,-2.7],'letters',.58);e.rotation.x=-Math.PI/2;e.position.y=2.15;}for(let i=0;i<5;i++)book(shelf,[-4.4+i*.23,2.86,-2.94],[.16,.34,.3],['#6f7652','#9a7750','#514937'][i%3]);lamp(root,-2.8,0,0,1.8);plant(root,-4.1,0,.3,1.5);
  roomReturn([4.1,0,1]);pin('music','Put a record on','music',[3,2,-.9],[2.7,2.7,3.1],[3,1.4,-1.2]);pin('letters','Letters for another day','mail',[-3.8,3.15,-2.7],[-2.8,2.7,1.6],[-3.8,2.1,-2.7]);pin('letter','The letter on the table','mail',[-1.65,1.15,-.3],[-1.4,2.25,2.7],[-1.6,.8,-.5]);
  return finish('#45606a');
 }
 if(id==='observatory'){
  box(root,[0,-.1,0],[11,.2,12],darkWood);rug([0,.04,.6],[5.5,.04,4],'#344754');
  const domeMat=mat('#253d52',{side:THREE.DoubleSide});const dome=new THREE.Mesh(new THREE.SphereGeometry(5.2,40,20,Math.PI,Math.PI,0,Math.PI/2),domeMat);dome.position.y=1.3;root.add(dome);const skirting=new THREE.Mesh(new THREE.CylinderGeometry(5.2,5.2,1.3,48,1,true,Math.PI/2,Math.PI),mat('#614b37',{side:THREE.DoubleSide}));skirting.position.y=.62;root.add(skirting);
  for(let i=5;i<=10;i++){const a=i*Math.PI/5;rod(root,[Math.cos(a)*5.12,1.3,Math.sin(a)*5.12],[0,6.42,0],.035,brass);}
  // A broad sky opening is a physical framed surface under the dome.
  const sky=windowAt(root,[0,3,-3.6],5.25,4.1,'stars');for(let i=0;i<7;i++)box(root,[-2.7+i*.9,1,-3.45],[.06,1.2,.06],brass);
  telescope(root,[.85,0,-.65],1.4);
  const desk=mark(group(root),'next');desk.position.set(-2.1,0,.2);box(desk,[0,1.02,0],[2.45,.14,1.4],wood,.05);for(const x of [-1.02,1.02])for(const z of [-.5,.5])box(desk,[x,.5,z],[.08,1,.08],darkWood);
  const starMap=makeTexture(512,320,ctx=>{ctx.fillStyle='#273f53';ctx.fillRect(0,0,512,320);ctx.strokeStyle='#d3ba78';ctx.lineWidth=1.5;for(let r=50;r<160;r+=35){ctx.beginPath();ctx.arc(256,160,r,0,7);ctx.stroke();}const pts=[[100,110],[180,180],[260,105],[330,210],[415,160]];ctx.beginPath();pts.forEach(([x,y],i)=>{i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();for(const[x,y]of pts){ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fillStyle='#eddaa3';ctx.fill();}});
  const map=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.83),new THREE.MeshBasicMaterial({map:starMap}));map.rotation.x=-Math.PI/2;map.position.set(0,1.1,0);desk.add(map);book(desk,[.78,1.15,.05],[.48,.06,.6],'#b99c65');lamp(desk,-.88,1.1,-.35,.65);letter(desk,[-.5,1.12,.38]);
  const note=mark(group(root),'letter');photo(note,[-3.75,2.4,-2.15],[.75,.58],4);roomReturn([3.7,0,1.2]);pin('next','Write our next chapter','star',[-1.8,1.7,.35],[-1.65,2.8,3.6],[-2,1.1,.2]);pin('letter','A letter under the stars','mail',[-3.65,3,-2.1],[-2.8,2.6,1],[-3.7,2.3,-2.1]);
  return finish('#142b40');
 }
 function finish(background){const outlined=[];root.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.isMeshStandardMaterial&&!m.map){m.map=k.pigment;m.roughness=Math.max(m.roughness,.85);m.needsUpdate=true;}const p=o.geometry.parameters;if(o.geometry.type==='BoxGeometry'&&p.width>.65&&p.height>.12&&p.depth>.04)outlined.push(o);});for(const mesh of outlined){const edges=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,35),k.ink);edges.raycast=()=>{};mesh.add(edges);}return {id,root,pins,views,animations,records,hinges,background,home:PLACES[id]};}
}
