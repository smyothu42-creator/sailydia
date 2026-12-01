import {useEffect,useRef,useState} from 'react';
import {Dialog,Icon} from './components.jsx';
import {dateLabelMm} from './story-data.js';

const SIZE_KEY='little-world:reader-size:v1',SIZES=[17,19,21];
export function LetterReader({letters,letterId,onSelect,onClose,returnLabel='စာအုပ်ဆီ ပြန်သွားမယ်'}){
 const index=letters.findIndex(letter=>letter.id===letterId),letter=letters[index],paper=useRef(null);
 const [size,setSize]=useState(()=>{try{const value=Number(localStorage.getItem(SIZE_KEY));return SIZES.includes(value)?value:19;}catch{return 19;}});
 useEffect(()=>{paper.current?.scrollTo(0,0);paper.current?.focus({preventScroll:true});},[letterId]);
 function changeSize(step){const value=SIZES[Math.max(0,Math.min(SIZES.length-1,SIZES.indexOf(size)+step))];setSize(value);try{localStorage.setItem(SIZE_KEY,String(value));}catch{}}
 if(!letter)return null;
 return <Dialog title={letter.title||`${letter.from} ဆီက စာ`} subtitle={dateLabelMm(letter.date)||'မောင်တို့နှစ်ယောက်ရဲ့ စာတစ်စောင်'} onClose={onClose} wide>
  <div className="letter-reader">
   <article className="letter-reader-paper" ref={paper} tabIndex={-1} style={{'--reader-size':`${size}px`}} aria-label={`${letter.from} ဆီက စာအပြည့်`}>
    
    <p className="letter-reader-to">{letter.to} အတွက်၊</p>
    <div className="letter-reader-text preserve-text">{letter.text}</div>
    {letter.review?<p className="book-review-note">မူရင်းပုံမှာ စာအချို့ မရှင်းလင်းလို့ ပြန်စစ်ရန် ကျန်ပါသေးတယ်။</p>:null}
    <p className="letter-reader-sign">{letter.from}</p>
   </article>
   <nav className="letter-reader-nav" aria-label="Letter reading controls">
    <button type="button" disabled={index===0} onClick={()=>onSelect(letters[index-1].id)}><Icon name="arrow" size={17} className="reverse-arrow"/> ရှေ့စာ</button>
    <div className="letter-reader-size" role="group" aria-label="စာလုံးအရွယ်"><button type="button" aria-label="စာလုံးသေးချင်း" disabled={size===SIZES[0]} onClick={()=>changeSize(-1)}>A−</button><button type="button" aria-label="စာလုံးကြီးချင်း" disabled={size===SIZES.at(-1)} onClick={()=>changeSize(1)}>A+</button></div>
    <span>{index+1} / {letters.length}</span>
    <button type="button" disabled={index===letters.length-1} onClick={()=>onSelect(letters[index+1].id)}>နောက်စာ <Icon name="arrow" size={17}/></button>
   </nav>
   <button type="button" className="letter-reader-return" onClick={onClose}>{returnLabel}</button>
  </div>
 </Dialog>;
}
