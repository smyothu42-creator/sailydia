import {useEffect,useRef,useState} from 'react';
import {Icon} from './components.jsx';
import {dateLabelMm} from './story-data.js';
import './gift-intro.css';

export function GiftIntro({story,photos,days,sceneReady,onEnter,onExitStart}){
 const [stage,setStage]=useState('sealed');
 const host=useRef(null),openButton=useRef(null),letterHeading=useRef(null);
 const entering=stage==='waiting'||stage==='leaving';
 useEffect(()=>{if(stage==='sealed')openButton.current?.focus({preventScroll:true});if(stage==='revealed')letterHeading.current?.focus({preventScroll:true});},[stage]);
 useEffect(()=>{if(stage!=='opening')return;const timer=setTimeout(()=>setStage('revealed'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:1050);return()=>clearTimeout(timer);},[stage]);
 useEffect(()=>{if(stage!=='waiting')return;if(sceneReady){setStage('leaving');return;}const timer=setTimeout(()=>setStage('leaving'),2500);return()=>clearTimeout(timer);},[stage,sceneReady]);
 const exitStart=useRef(onExitStart);exitStart.current=onExitStart;
 useEffect(()=>{if(stage!=='leaving')return;exitStart.current?.();const timer=setTimeout(onEnter,matchMedia('(prefers-reduced-motion: reduce)').matches?0:850);return()=>clearTimeout(timer);},[stage,onEnter]);
 function enter(){setStage('waiting');}
 function keyboard(event){
  if(event.key==='Escape'){event.preventDefault();enter();return;}
  if(event.key!=='Tab')return;
  const buttons=[...host.current.querySelectorAll('button:not(:disabled)')].filter(element=>!element.closest('[inert]'));
  if(!buttons.length){event.preventDefault();return;}
  const first=buttons[0],last=buttons[buttons.length-1];
  if(event.shiftKey&&(document.activeElement===first||document.activeElement===letterHeading.current)){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 }
 return <section className="gift-intro" data-stage={stage} ref={host} role="dialog" aria-modal="true" aria-labelledby={stage==='sealed'||stage==='opening'?'gift-intro-title':'gift-reveal-title'} onKeyDown={keyboard}>
  <div className="gift-paper-grain" aria-hidden="true"/>
  <button type="button" className="gift-intro-skip" disabled={entering} onClick={enter}>အခန်းထဲ တန်းဝင်မယ်</button>
  <div className="gift-intro-sealed" inert={stage!=='sealed'} aria-hidden={stage!=='sealed'}>
   <p className="gift-intro-occasion">{dateLabelMm(story.anniversaryDate)} · လေးနှစ်ပြည့်အတွက်</p>
   <h2 id="gift-intro-title">{story.nameB} အတွက်၊<br/>လက်ဆောင်လေးတစ်ခု။</h2>
   <div className="gift-envelope" aria-hidden="true"><div className="gift-envelope-back"/><div className="gift-envelope-letter"><span>{story.nameB}</span><small>{story.nameA} ဆီက</small></div><div className="gift-envelope-fold"/><div className="gift-envelope-flap"/></div>
   <button ref={openButton} type="button" className="gift-open-seal" disabled={stage!=='sealed'} onClick={()=>setStage('opening')} aria-label="လက်ဆောင်လေး ဖွင့်မယ်"><Icon name="heart" size={27}/><span>ဖွင့်ကြည့်ပါ</span></button>
   <p className="gift-intro-whisper">Lydia အတွက် အချိန်ယူပြီး ပြင်ထားတာလေး။</p>
  </div>
  <article className="gift-intro-reveal" inert={stage!=='revealed'&&!entering} aria-hidden={stage!=='revealed'&&!entering}>
   <div className="gift-photo-scatter" aria-label="မောင်တို့ရဲ့ ပုံရိပ်လေးတွေ">{photos.slice(0,3).map((photo,index)=><figure key={photo.id} className={`gift-polaroid gift-polaroid-${index}`}><img src={photo.src} alt={index===1?'မောင်တို့ရဲ့ အမှတ်တရပုံ':'အမှတ်တရပုံလေး'} width={photo.width} height={photo.height}/><figcaption>{index===1?`${story.nameA} နဲ့ ${story.nameB}`:index===0?'မောင်တို့နှစ်ယောက်':'သိမ်းထားချင်တဲ့ ပုံရိပ်လေး'}</figcaption></figure>)}<span className="gift-photo-heart" aria-hidden="true"><Icon name="heart" size={24}/></span></div>
   <p className="gift-reveal-for">Lydia အတွက်ပဲ။</p>
   <h2 id="gift-reveal-title" ref={letterHeading} tabIndex={-1}>ဒီလေးနှစ်၊<br/>မောင်တို့နှစ်ယောက်။</h2>
   {Number.isFinite(days)?<p className="gift-together-count">အတူရှိခဲ့တာ <strong>{new Intl.NumberFormat('my-MM',{numberingSystem:'mymr'}).format(days)} ရက်</strong><span>{dateLabelMm(story.startDate)} ကတည်းက</span></p>:null}
   <p className="gift-reveal-note">မောင်တို့ရဲ့ ပုံရိပ်တွေ၊ ရေးပို့ခဲ့တဲ့ စာတွေကို<br/>ဒီနေရာလေးထဲမှာ သိမ်းပေးထားတယ်။<br/>Lydia အချိန်ယူပြီး ဖြည်းဖြည်းကြည့်ဖို့။</p>
   <p className="gift-reveal-signature">ချစ်ခြင်းများစွာနဲ့၊ {story.nameA}</p>
   <div className="gift-reveal-actions"><button type="button" className="gift-enter-room" disabled={entering} onClick={enter}>{stage==='waiting'?'အခန်းလေး ပြင်ဆင်နေပါတယ်…':'လက်ဆောင်ထဲ ဝင်ကြည့်မယ်'}<Icon name="arrow" size={18}/></button></div>
  </article>
  {stage==='opening'?<p className="gift-opening-status" role="status">Lydia အတွက် သိမ်းထားတဲ့ ပုံရိပ်လေးတွေ…</p>:null}
 </section>;
}
