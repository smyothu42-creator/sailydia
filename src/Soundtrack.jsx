import {TRACKS} from './soundtrack.js';

export function SoundtrackLibrary({library,active,hasLocalAudio}){
 const {tracks,selected,setSelected,error,busy,add,remove}=library;
 const current=TRACKS.find(track=>track.id===selected);
 return <div className="soundtrack-library" aria-busy={busy}>
  <p className="reading-text">သီချင်းရွေးပြီး အောက်က YouTube player မှာ Play နှိပ်ပါ။ ဒီ app ထဲမှာပဲ နားထောင်နိုင်ပါတယ်။</p>
  <div role="group" aria-label="Our soundtrack">{TRACKS.filter(track=>track.id!=='another-song'||tracks.some(saved=>saved.id===track.id)).map(track=>{const saved=tracks.find(t=>t.id===track.id);return <div className="soundtrack-track" key={track.id}>
   <button type="button" className="soundtrack-select" disabled={!saved&&!track.videoId} aria-pressed={selected===track.id} onClick={()=>setSelected(track.id)}><span>{track.title}</span><small>{saved?saved.name:track.artist}</small></button>
  </div>;})}</div>
  {active&&!hasLocalAudio&&current?.videoId?<div className="soundtrack-preview">
   <iframe key={current.videoId} title={`${current.title} — YouTube player`} src={`https://www.youtube.com/embed/${current.videoId}?playsinline=1&rel=0`} allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>
   <p className="fixture-note">Internet လိုပါတယ်။ YouTube က video ကို ဒီ network / region မှာ ဖွင့်ခွင့်ပေးမှ နားထောင်နိုင်ပါမယ်။</p>
  </div>:null}
  <details className="soundtrack-local"><summary>ကိုယ့် audio ဖိုင်ကို သုံးချင်ရင်</summary>
  {TRACKS.map(track=>{const saved=tracks.find(t=>t.id===track.id);return <div className="soundtrack-track" key={track.id}>
   <span>{track.title}</span>
   <label className="soundtrack-upload">{saved?'Replace audio':'Add audio'}<input type="file" accept="audio/*,.mp3,.m4a,.wav" disabled={busy} aria-label={`Add audio for ${track.title}`} onChange={event=>{add(track.id,event.target.files[0]);event.target.value='';}}/></label>
   {saved?<button type="button" className="quiet" disabled={busy} onClick={()=>remove(track.id)} aria-label={`Remove audio for ${track.title}`}>Remove</button>:null}
  </div>;})}
  {error?<p className="error" role="alert">{error}</p>:null}
  <p className="fixture-note">MP3 / M4A / WAV · တစ်ပုဒ် 30 MB အထိ။ ဒီ browser မှာပဲ သိမ်းထားပါတယ်။ သီချင်းမူရင်းဖိုင်ကို သိမ်းထားပါ။ JSON backup ထဲ မပါဝင်ပါ။</p>
  </details>
 </div>;
}
