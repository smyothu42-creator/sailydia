import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BackgroundSoundtrack} from '/src/BackgroundSoundtrack.jsx';
import * as THREE from 'three';
import {createBookRoom} from '/src/book-room.js';
import '/src/story.css';
function Check(){const [expanded,setExpanded]=useState(false);return <div className="story-app"><BackgroundSoundtrack expanded={expanded} onExpanded={setExpanded} onPlaying={v=>document.body.dataset.playing=String(v)}/></div>}
createRoot(document.getElementById('root')).render(<Check/>);
window.testRoom=()=>{const scene=new THREE.Scene();const room=createBookRoom(scene,()=>{},{});const platter=[];scene.traverse(o=>{if(o.geometry?.parameters?.radiusTop===1.42)platter.push(o)});window.roomCheck={room,platter:platter[0]};return platter.length;};
