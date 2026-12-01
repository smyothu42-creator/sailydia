import {useEffect,useRef,useState} from 'react';
import {Dialog} from './components.jsx';
export function PressedFlower({onClick}){
 return <button type="button" className="book-pressed-flower" aria-label="စာအုပ်ကြားက ပန်းခြောက်စာတို" onClick={onClick}><svg viewBox="0 0 44 82" aria-hidden="true"><path d="M12 76Q29 45 25 22M20 56Q2 48 12 39Q24 41 20 56M25 42Q42 38 36 29Q24 31 25 42" fill="#9a9b74" stroke="#7d845f" strokeWidth="1.3"/>{[0,60,120,180,240,300].map(angle=><ellipse key={angle} cx="25" cy="13" rx="5" ry="10" transform={`rotate(${angle} 25 22)`} fill="#c9a29b" stroke="#a78783" strokeWidth=".6"/>)}<circle cx="25" cy="22" r="4" fill="#c1ab69"/></svg></button>;
}
function makeRain(ctx){
 const buffer=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),data=buffer.getChannelData(0);let brown=0;
 for(let i=0;i<data.length;i++){brown=(brown+Math.random()*.04-.02)/1.02;data[i]=brown*3.2+(Math.random()*2-1)*.12;}
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=2600;gain.gain.value=.3;
 source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start();
}
export function RoomNatureControls({raining,onRain,flowerOpen,onFlowerClose,children}){
 const audio=useRef(null),[error,setError]=useState('');
 useEffect(()=>()=>{audio.current?.close();},[]);
 async function stopSound(){const current=audio.current;audio.current=null;if(current)await current.close();}
 async function startSound(){
  if(audio.current)return;
  try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)throw new Error();
   const ctx=new AudioCtx();audio.current=ctx;const ready=ctx.resume();makeRain(ctx);await ready;
   if(audio.current===ctx)setError('');
  }catch{audio.current?.close();audio.current=null;setError('မိုးသံဖွင့်မရသေးပါ။ မိုးခလုပ်ကို ထပ်နှိပ်ကြည့်ပါ။');}
 }
 async function toggleRain(){onRain();if(raining){await stopSound();return;}await startSound();}
 return <><div className="room-side-controls"><button type="button" aria-pressed={raining} onClick={toggleRain}>{raining?'မိုး ပိတ်မယ်':'မိုး ရွာမယ်'}</button>{children}{error?<p className="room-nature-status" role="status">{error}</p>:null}</div>{flowerOpen?<Dialog title="ပန်းခြောက်ကြားက စာတို" subtitle="အသစ်ရေးထားသော မူကြမ်း" onClose={onFlowerClose}><div className="pressed-flower-note"><PressedFlower onClick={onFlowerClose}/><p>စာမျက်နှာတွေကြားမှာ ပန်းလေးကို သိမ်းထားသလို၊<br/>သာမန်နေ့ရက်လေးတွေထဲမှာလည်း Lydia ကို ချစ်တဲ့စိတ်ကို သိမ်းထားတယ်။</p></div></Dialog>:null}</>;
}
