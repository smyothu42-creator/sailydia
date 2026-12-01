import {useEffect,useMemo,useState} from 'react';
import {Dialog,Icon} from './components.jsx';
import {dateLabelMm,togetherClock} from './story-data.js';
import {letterExcerpt} from './book-reading.js';

const DAY=86400000,BURMESE_DIGITS='၀၁၂၃၄၅၆၇၈၉';
const mm=value=>String(value).replace(/\d/g,digit=>BURMESE_DIGITS[Number(digit)]);
const pad=value=>String(value).padStart(2,'0');
function localToday(now){return `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;}
function dayIndex(value){const [year,month,day]=value.split('-').map(Number);return Math.floor(Date.UTC(year,month-1,day)/DAY);}

export function KeepsakeDeck({story,letters,onClose,onOpenLetter}){
 const [now,setNow]=useState(()=>new Date()),[offset,setOffset]=useState(0);
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),60000);return()=>clearInterval(timer);},[]);
 const info=togetherClock(story.startDate,story.anniversaryDate,now);
 const start=useMemo(()=>letters.length?dayIndex(localToday(new Date()))%letters.length:0,[letters.length]);
 const card=letters.length?letters[(start+offset)%letters.length]:null;
 return <Dialog title="လွမ်းတဲ့အခါ" subtitle="ဒီကနေ ပြန်ဖတ်လို့ရတယ်" onClose={onClose}>
  <div className="keepsake-deck">
   <img className="keepsake-art" src="/illustrations/sprig-daisy-cut.webp" alt="" aria-hidden="true" loading="lazy"/>
   {info?<section className="keepsake-timer" aria-label="အတူ ဖြတ်သန်းခဲ့တဲ့ အချိန်">
    <p className="keepsake-timer-label">{dateLabelMm(story.startDate)} ကတည်းက</p>
    <p className="keepsake-timer-days">{mm(info.elapsed)} <span>ရက်</span></p>
    <p className="keepsake-timer-next">{info.today?'ဒီနေ့ နှစ်ပတ်လည်နေ့။':`နောက်နှစ်ပတ်လည်အထိ ${mm(info.remaining)} ရက် ကျန်`}</p>
   </section>:null}
   {card?<section className="keepsake-card" aria-live="polite">
    <p className="keepsake-card-meta">{card.title||`${dateLabelMm(card.date)} · ${card.from} ဆီက`}</p>
    <blockquote className="keepsake-card-text preserve-text">{letterExcerpt(card.text,150)}</blockquote>
    <p className="keepsake-card-from">— {card.from}</p>
    <div className="keepsake-card-actions">
     <button type="button" onClick={()=>setOffset(value=>value+1)}><Icon name="arrow" size={16}/> နောက်တစ်ခု</button>
     <button type="button" className="keepsake-card-full" onClick={()=>onOpenLetter(card.id)}>အပြည့်အစုံ ဖတ်မယ်</button>
    </div>
   </section>:<p className="keepsake-empty">စာတွေ မထည့်ရသေးပါ။</p>}
   <p className="keepsake-foot">ဒီစာအုပ်လေးက ဒီနေ့တစ်နေ့အတွက်မဟုတ်ပဲ၊ ဘယ်နေ့ဖွင့်ဖွင့် ဒီအတိုင်းပဲ။</p>
  </div>
 </Dialog>;
}
