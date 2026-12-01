import {useEffect,useRef,useState} from 'react';
import {Icon} from './components.jsx';
import {dateLabelMm} from './story-data.js';
import './envelope-letter.css';

const SIZE_KEY='little-world:reader-size:v1',SIZES=[17,19,21];
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export function EnvelopeLetter({letter,onClose}){
 const [reduced]=useState(reducedMotion);
 const [phase,setPhase]=useState(()=>reducedMotion()?'reading':'sealed');
 const [size,setSize]=useState(()=>{try{const value=Number(localStorage.getItem(SIZE_KEY));return SIZES.includes(value)?value:19;}catch{return 19;}});
 const root=useRef(null),timer=useRef(0),closing=useRef(0);
 useEffect(()=>{
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  return ()=>{document.body.style.overflow=previous;clearTimeout(timer.current);clearTimeout(closing.current);};
 },[]);
 useEffect(()=>{
  clearTimeout(timer.current);
  if(reduced)return;
  if(phase==='sealed')timer.current=setTimeout(()=>setPhase('opening'),1250);
  else if(phase==='opening')timer.current=setTimeout(()=>setPhase('reading'),1500);
  return ()=>clearTimeout(timer.current);
 },[phase,reduced]);
 useEffect(()=>{if(phase==='sealed'||phase==='reading')root.current?.focus({preventScroll:true});},[phase]);
 function advance(){if(phase==='sealed')setPhase('opening');else if(phase==='opening')setPhase('reading');}
 function close(){if(phase==='closing')return;setPhase('closing');clearTimeout(timer.current);closing.current=setTimeout(onClose,reduced?0:420);}
 function changeSize(step){const value=SIZES[Math.max(0,Math.min(SIZES.length-1,SIZES.indexOf(size)+step))];setSize(value);try{localStorage.setItem(SIZE_KEY,String(value));}catch{}}
 function onKeyDown(event){
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();return;}
  if(event.key!=='Tab')return;
  const nodes=[...root.current.querySelectorAll('button:not([disabled]),[tabindex="0"]')].filter(node=>node.getClientRects().length);
  if(!nodes.length)return;
  const first=nodes[0],last=nodes.at(-1);
  if(event.shiftKey&&(document.activeElement===first||document.activeElement===root.current)){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 }
 if(!letter)return null;
 const reading=phase==='reading';
 return <div className="envelope-letter" data-phase={phase} ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="လေးနှစ်ပြည့်နေ့ စာ" onKeyDown={onKeyDown} onPointerDown={event=>{if(event.target.closest('button,a,input,textarea,.desk-letter-sheet,.desk-letter-envelope'))return;close();}}>
  <div className="envelope-letter-wash" aria-hidden="true"/>
  <div className="envelope-letter-bar">
   <p className="envelope-letter-look">{reading?'ဘေးက လွတ်တဲ့နေရာကို နှိပ်ရင် ပြန်ပိတ်ပါတယ်':'စာအိတ်လေးကို နှိပ်ပြီး ဖွင့်ပါ'}</p>
   <div className="envelope-letter-size" role="group" aria-label="စာလုံးအရွယ်" aria-hidden={!reading}>
    <button type="button" aria-label="စာလုံးသေးချင်း" disabled={size===SIZES[0]} tabIndex={reading?0:-1} onClick={()=>changeSize(-1)}>A−</button>
    <button type="button" aria-label="စာလုံးကြီးချင်း" disabled={size===SIZES.at(-1)} tabIndex={reading?0:-1} onClick={()=>changeSize(1)}>A+</button>
   </div>
  </div>
  <p className="envelope-letter-status" role="status">{reading?'စာကို ဖတ်နေပါတယ်။':'စာအုပ်လေး ပွင့်နေပါတယ်…'}</p>
  <div className="envelope-letter-stage">
   <button type="button" className="desk-letter-envelope" onClick={advance} disabled={reading||phase==='closing'} tabIndex={reading||phase==='closing'?-1:0} aria-label="စာအိတ်လေး ဖွင့်ဖတ်မယ်">
    <span className="desk-letter-env-back" aria-hidden="true"/>
    <span className="desk-letter-env-front" aria-hidden="true"><span>{letter.to} အတွက်</span><small>လေးနှစ်ပြည့်နေ့</small></span>
    <span className="desk-letter-flap" aria-hidden="true"/>
    <span className="desk-letter-seal" aria-hidden="true"><Icon name="heart" size={18}/></span>
    <span className="desk-letter-tap" aria-hidden="true">နှိပ်ပြီး ဖွင့်ပါ</span>
   </button>
   <article className="desk-letter-sheet" tabIndex={reading?0:-1} style={{'--desk-letter-size':`${size}px`}} aria-label="လေးနှစ်ပြည့်နေ့ စာ အပြည့်">
    <div className="desk-letter-flyleaf" aria-hidden="true"><span>လေးနှစ်ပြည့်နေ့</span><small>မောင်တို့နှစ်ယောက်ရဲ့ စာ</small></div>
    <div className="desk-letter-page" tabIndex={reading?0:-1}>
     {reading?<div className="desk-letter-content">
      
      <h2 className="desk-letter-title" id="desk-letter-title">{letter.title||`${letter.from} ဆီက စာ`}</h2>
      <p className="desk-letter-date">{dateLabelMm(letter.date)||'မောင်တို့နှစ်ယောက်ရဲ့ စာတစ်စောင်'}</p>
      <p className="desk-letter-to">{letter.to} အတွက်၊</p>
      <div className="desk-letter-text preserve-text">{letter.text}</div>
      {letter.review?<p className="desk-letter-review">မူရင်းပုံမှာ စာအချို့ မရှင်းလင်းလို့ ပြန်စစ်ရန် ကျန်ပါသေးတယ်။</p>:null}
      <p className="desk-letter-sign">{letter.from}</p>
     </div>:null}
    </div>
    <div className="desk-letter-inside" aria-hidden="true">
     <img className="desk-letter-inside-art" src="/illustrations/sprig-blush-cut.webp" alt="" loading="lazy"/>
     <p>ဒီစာလေးကို ဖွင့်ဖတ်လိုက်တာ<br/>မောင်တို့နှစ်ယောက်ရဲ့ နေ့တွေထဲက တစ်နေ့ပါ။</p>
     <small>{dateLabelMm(letter.date)}</small>
    </div>
    <div className="desk-letter-cover" aria-hidden="true">
     <div className="desk-letter-cover-face">
      <span className="desk-letter-cover-border"/>
      <small className="desk-letter-cover-kicker">လေးနှစ်ပြည့်နေ့</small>
      <span className="desk-letter-cover-name">{letter.to} အတွက်</span>
      <span className="desk-letter-cover-ornament"><Icon name="heart" size={15}/></span>
      <small className="desk-letter-cover-from">{letter.from} ဆီက<br/>{dateLabelMm(letter.date)}</small>
     </div>
    </div>
   </article>
  </div>
 </div>;
}

export function DeskLetterCover({letter,onPointerDown,onPointerMove,onPointerUp,onPointerCancel}){
 return <button type="button" className="desk-letter-cover-face" aria-label="စာအုပ်လေးကို ဆွဲဖွင့်မယ်" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}>
  <span className="desk-letter-cover-border"/>
  <small className="desk-letter-cover-kicker">လေးနှစ်ပြည့်နေ့</small>
  <span className="desk-letter-cover-name">{letter.to} အတွက်</span>
  <span className="desk-letter-cover-ornament"><Icon name="heart" size={15}/></span>
  <small className="desk-letter-cover-from">{letter.from} ဆီက<br/>{dateLabelMm(letter.date)}</small>
  <span className="desk-letter-cover-open">ဆွဲပြီး ဖွင့်ပါ</span>
 </button>;
}

export function DeskLetterInside({letter}){
 return <div className="desk-letter-inside">
  <img className="desk-letter-inside-art" src="/illustrations/sprig-blush-cut.webp" alt="" loading="lazy"/>
  <p>ဒီစာလေးကို ဖွင့်ဖတ်လိုက်တာ<br/>မောင်တို့နှစ်ယောက်ရဲ့ နေ့တွေထဲက တစ်နေ့ပါ။</p>
  <small>{dateLabelMm(letter.date)}</small>
 </div>;
}

export function DeskLetterPage({letter,size=19}){
 return <article className="desk-letter-page" tabIndex={0} style={{'--letter-size':size/19}} aria-label="လေးနှစ်ပြည့်နေ့ စာ အပြည့်">
  <div className="book-page-content desk-letter-content">
   
   <h2 className="desk-letter-title">{letter.title||`${letter.from} ဆီက စာ`}</h2>
   <p className="desk-letter-date">{dateLabelMm(letter.date)||'မောင်တို့နှစ်ယောက်ရဲ့ စာတစ်စောင်'}</p>
   <p className="desk-letter-to">{letter.to} အတွက်၊</p>
   <div className="desk-letter-text preserve-text">{letter.text}</div>
   {letter.review?<p className="desk-letter-review">မူရင်းပုံမှာ စာအချို့ မရှင်းလင်းလို့ ပြန်စစ်ရန် ကျန်ပါသေးတယ်။</p>:null}
   <p className="desk-letter-sign">{letter.from}</p>
  </div>
 </article>;
}
