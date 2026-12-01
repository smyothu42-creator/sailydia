import {useEffect,useState} from 'react';
import {togetherTime,togetherTimeLabel} from './together-time.js';
export function DeskClock({startDate,unit,onUnit,onClose}){
 const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(timer);},[]);
 const label=togetherTimeLabel(togetherTime(startDate,now),unit);
 return <div className="desk-clock-controls" role="group" aria-label="အတူရှိခဲ့တဲ့အချိန် နာရီ"><p className="book-accessible-title">အတူရှိခဲ့တဲ့အချိန် {label.main} {label.detail}</p><div>{[['days','ရက်'],['months','လ'],['years','နှစ်']].map(([id,name])=><button key={id} type="button" aria-pressed={unit===id} onClick={()=>onUnit(id)}>{name}</button>)}</div><button type="button" onClick={onClose}>အခန်းပြန်ကြည့်မယ်</button></div>;
}
