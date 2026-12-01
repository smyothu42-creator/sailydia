import {useEffect,useRef,useState} from 'react';
import {BOOK_SONGS as SONGS} from './book-songs.js';
import './background-soundtrack.css';

// YouTube can retain a muted or zero-volume setting from an earlier session.
function restoreSound(target,volume=70){
 target?.setVolume(volume);
 target?.unMute();
}

let apiPromise;
function loadPlayerAPI(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(!apiPromise)apiPromise=new Promise((resolve,reject)=>{
  const previous=window.onYouTubeIframeAPIReady;
  const script=document.createElement('script');
  const timeout=setTimeout(fail,15000);
  function fail(){clearTimeout(timeout);script.remove();apiPromise=null;reject(new Error('YouTube unavailable'));}
  window.onYouTubeIframeAPIReady=()=>{previous?.();clearTimeout(timeout);resolve(window.YT);};
  script.src='https://www.youtube.com/iframe_api';script.onerror=fail;document.head.append(script);
 });
 return apiPromise;
}

export function BackgroundSoundtrack({expanded,onExpanded,selection,onPlaying}){
 const mount=useRef(null),player=useRef(null),wanted=useRef(true),retryGesture=useRef(true),songRef=useRef(0),volumeRef=useRef(70);
 const [ready,setReady]=useState(false),[playing,setPlaying]=useState(false),[status,setStatus]=useState('loading'),[song,setSong]=useState(0),[attempt,setAttempt]=useState(0),[errorCode,setErrorCode]=useState(null);
 const [volume,setVolume]=useState(70),[muted,setMuted]=useState(false);
 const report=useRef(onPlaying);report.current=onPlaying;
 function playback(value){setPlaying(value);report.current?.(value);}
 function blocked(){retryGesture.current=true;playback(false);setStatus('blocked');}
 useEffect(()=>{
  let alive=true,instance;
  const timeout=setTimeout(()=>{if(alive){playback(false);setStatus('error');}},20000);
  loadPlayerAPI().then(YT=>{
   if(!alive)return;
   const target=document.createElement('iframe');target.title=SONGS[songRef.current].title+' — YouTube';target.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';target.referrerPolicy='strict-origin-when-cross-origin';target.src=`https://www.youtube.com/embed/${SONGS[songRef.current].videoId}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}`;mount.current.append(target);
   instance=new YT.Player(target,{width:240,height:200,videoId:SONGS[songRef.current].videoId,playerVars:{autoplay:1,playsinline:1,rel:0,origin:location.origin},events:{
    onReady:event=>{if(!alive)return;clearTimeout(timeout);player.current=event.target;setReady(true);if(wanted.current){restoreSound(event.target,volumeRef.current||70);event.target.loadVideoById(SONGS[songRef.current].videoId);}else event.target.pauseVideo();},
    onStateChange:event=>{if(!alive)return;playback(event.data===1);if(event.data===1){retryGesture.current=false;setStatus('playing');}else if(event.data===0){if(wanted.current){event.target.seekTo(0);event.target.playVideo();}}else if(event.data===2)setStatus('paused');else if(event.data===3)setStatus('loading');},
    onAutoplayBlocked:()=>{if(alive)blocked();},
    onError:event=>{if(alive){clearTimeout(timeout);setErrorCode(event.data);playback(false);setStatus('error');}}
   }});
  }).catch(()=>{clearTimeout(timeout);if(alive){playback(false);setStatus('error');}});
  return()=>{alive=false;clearTimeout(timeout);instance?.destroy();mount.current?.replaceChildren();player.current=null;report.current?.(false);};
 },[attempt]);
 useEffect(()=>{
  const resume=event=>{if(!event.isTrusted||!wanted.current||!retryGesture.current)return;restoreSound(player.current,volumeRef.current||70);if(player.current?.getPlayerState?.()!==1)player.current?.playVideo();};
  window.addEventListener('pointerdown',resume);window.addEventListener('keydown',resume);
  return()=>{window.removeEventListener('pointerdown',resume);window.removeEventListener('keydown',resume);};
 },[]);
 // Playback can continue silently after the embedded player is muted. Read both signals.
 useEffect(()=>{
  const timer=setInterval(()=>{
   const current=player.current;if(!current)return;
   const level=current.getVolume(),silent=current.isMuted();
   setVolume(level);setMuted(silent);volumeRef.current=level;
   const active=current.getPlayerState()===1;
   playback(active&&!silent&&level>0);
   if(active)setStatus(silent||level===0?'silent':'playing');
  },500);
  return()=>clearInterval(timer);
 },[]);
 function changeVolume(value){
  volumeRef.current=value;setVolume(value);setMuted(false);
  restoreSound(player.current,value);
 }
 function enableSound(){
  wanted.current=true;retryGesture.current=true;changeVolume(70);
  if(status==='error'||!ready)chooseSong(songRef.current);
  else player.current?.playVideo();
 }
 function chooseSong(index){songRef.current=index;setSong(index);wanted.current=true;retryGesture.current=true;playback(false);setStatus('loading');setErrorCode(null);if(player.current){restoreSound(player.current,volumeRef.current||70);player.current.loadVideoById(SONGS[index].videoId);}else{setReady(false);setAttempt(value=>value+1);}}
 useEffect(()=>{if(!selection)return;chooseSong(selection.track%SONGS.length);onExpanded(true);},[selection]);
 function toggle(){
  if(playing){wanted.current=false;player.current?.pauseVideo();playback(false);setStatus('paused');return;}
  wanted.current=true;retryGesture.current=true;
  if(status==='error'||!ready)chooseSong(songRef.current);
  else{restoreSound(player.current,volumeRef.current||70);player.current?.playVideo();}
 }
 const needsHelp=status==='error'||status==='blocked'||status==='silent';
 return <aside className={`background-soundtrack ${expanded?'is-expanded':''}`} aria-label="နောက်ခံသီချင်း" data-youtube-error={errorCode} data-playback={playing?'playing':status}>
  <div className="background-soundtrack-bar"><button type="button" onClick={toggle} aria-label={playing?'သီချင်း ခဏရပ်မယ်':'သီချင်း ဖွင့်မယ်'}>{playing?'Ⅱ':'▶'}</button><button type="button" aria-expanded={expanded} aria-controls="background-soundtrack-panel" onClick={()=>onExpanded(!expanded)}><span className={playing?'soundtrack-disc spinning':'soundtrack-disc'} aria-hidden="true">♫</span><span>{SONGS[song].title}</span><span aria-hidden="true">{expanded?'⌄':'⌃'}</span></button></div>
  {needsHelp&&!expanded?<p className="background-soundtrack-notice" role="status">{status==='silent'?'အသံပိတ်နေပါတယ်။ Player ကို ဖွင့်ပြီး အသံပြန်ဖွင့်ပါ။':status==='blocked'?'အသံစဖို့ ▶ ကို နှိပ်ပါ။':'YouTube ဖွင့်မရသေးပါ။ ▶ နဲ့ ပြန်ကြိုးစားပါ။'}</p>:null}
  <div id="background-soundtrack-panel" className="background-soundtrack-panel" inert={!expanded}>
   <div ref={mount} className="background-youtube"/>
   <div className="background-song-choices">{SONGS.map((item,index)=><button key={item.videoId} type="button" aria-pressed={song===index} onClick={()=>chooseSong(index)}>{item.title}</button>)}</div>
   <label className="soundtrack-volume">အသံအဆင့် · {muted?'ပိတ်ထားသည်':`${volume}%`}<input type="range" min="0" max="100" step="1" value={volume} aria-label="သီချင်း အသံအဆင့်" onChange={event=>changeVolume(Number(event.target.value))}/></label>
   <button type="button" className="soundtrack-enable-sound" onClick={enableSound}>အသံ ပြန်ဖွင့်မယ်</button>
   <p role="status">{status==='silent'?'YouTube အသံပိတ်နေပါတယ်။ အသံ ပြန်ဖွင့်မယ် ကို နှိပ်ပါ။':status==='error'?'YouTube သီချင်းကို ဖွင့်မရသေးပါ။ ▶ နဲ့ ပြန်ကြိုးစားပါ၊ ဒါမှမဟုတ် YouTube မှာ ဖွင့်ပါ။':status==='blocked'?'အသံစဖို့ ▶ ကို နှိပ်ပေးပါ။':playing?'သီချင်းလေး လာနေပါတယ်။':status==='loading'?'သီချင်း ချိတ်ဆက်နေပါတယ်…':'▶ နှိပ်ပြီး ဆက်နားထောင်မယ်။'}</p>
   <a href={`https://www.youtube.com/watch?v=${SONGS[song].videoId}`} target="_blank" rel="noopener noreferrer">{SONGS[song].title} ကို YouTube မှာ ဖွင့်မယ် ↗</a>
  </div>
 </aside>;
}
