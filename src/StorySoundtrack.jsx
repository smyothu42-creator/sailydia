import {useState} from 'react';
import {MELODIES} from './melodies.js';

const SONGS=[
 {title:'Just the Two of Us',videoId:'KYwA5k00p2I'},
 {title:'Perfect',videoId:'2Vv-BfVoq4g'},
];

function youtubePreviewSrc(videoId){
 return `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`;
}

export function StorySoundtrack({initial=0}){
 const [track,setTrack]=useState(()=>Math.min(MELODIES.length-1,Math.max(0,initial)));
 const [selected,setSelected]=useState(()=>Math.min(SONGS.length-1,Math.max(0,initial)));
 const melody=MELODIES[track]||MELODIES[0];
 const song=SONGS[selected]||SONGS[0];
 return <>
  <p className="story-small">ဝင်လာကတည်းက YouTube preview ပွင့်ပြီး စတင်ပါတယ်။ တစ်ပုဒ်ကို နှိပ်ရင် အဲ့သီချင်း preview ကို ပြောင်းပြီး ဖွင့်ပါတယ်။ Internet လိုပါတယ်။</p>
  <div className="story-choice-row" role="group" aria-label="Choose soundtrack">{SONGS.map((item,index)=><button type="button" key={item.videoId} aria-pressed={selected===index} onClick={()=>setSelected(index)}>{item.title}</button>)}</div>
  <iframe className="story-youtube" key={song.videoId} title={`${song.title} YouTube preview`} src={youtubePreviewSrc(song.videoId)} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>
  <p className="story-small">YouTube က video ကို ဖွင့်ခွင့်မပေးတဲ့ network / region မှာ playback မရနိုင်ပါ။</p>
  <p className="story-small">ဓာတ်စက်က ထွက်တဲ့ တီးလုံး — အော့ဖ်လိုင်း နားထောင်နိုင်ပါတယ်။ ကိုယ်တိုင် Play နှိပ်မှ စပါမယ်။</p>
  <div className="story-choice-row" role="group" aria-label="Choose bundled melody">{MELODIES.map((item,index)=><button type="button" key={item.id} aria-pressed={track===index} onClick={()=>setTrack(index)}>{item.title}</button>)}</div>
  <audio key={melody.src} className="story-audio" controls loop preload="none" src={melody.src}>သင့် browser က ဒီတီးလုံးကို ဖွင့်နိုင်ခြင်း မရှိပါ။</audio>
 </>;
}
