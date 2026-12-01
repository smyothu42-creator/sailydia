import {useEffect,useId,useRef,useState} from 'react';
import {usePuzzleChallenge} from './PuzzleChallenge.jsx';
import {Icon} from './components.jsx';
import {shuffledTiles} from './story-data.js';

const PIECE_PATH='M0 0 H36 C36 14 64 14 64 0 H100 V36 C114 36 114 64 100 64 V100 H64 C64 114 36 114 36 100 H0 V64 C14 64 14 36 0 36 Z';
const HEARTS=[{left:'2%',top:'2%',size:15,delay:'0s'},{left:'96%',top:'6%',size:18,delay:'1.4s'},{left:'97%',top:'90%',size:13,delay:'2.6s'},{left:'1%',top:'93%',size:19,delay:'3.4s'}];

function PieceArt({piece,size,src,uid}){
 const row=Math.floor(piece/size),col=piece%size,clip=`jig-${uid}-${piece}`;
 return <svg className="jigsaw-svg" viewBox="-12 -12 124 124" aria-hidden="true" focusable="false">
  <defs><clipPath id={clip}><path d={PIECE_PATH}/></clipPath></defs>
  <image href={src} x={-col*100} y={-row*100} width={size*100} height={size*100} preserveAspectRatio="none" clipPath={`url(#${clip})`}/>
  <path d={PIECE_PATH} fill="none" stroke="#fff8f2" strokeWidth="2.4" strokeLinejoin="round"/>
 </svg>;
}

export function JigsawPuzzle({photo,size,onContinue,continueLabel='အခန်းဆီ ပြန်မယ်',photoPicker}){
 const uid=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const [tray,setTray]=useState(()=>shuffledTiles(size)),[placed,setPlaced]=useState(()=>Array(size*size).fill(false)),[selected,setSelected]=useState(null),[message,setMessage]=useState('အပိုင်းတစ်ခုကို ရွေးပြီး အကွက်ပေါ် ချပါ။');
 const [squareSource,setSquareSource]=useState(''),[imageError,setImageError]=useState(false),[ghost,setGhost]=useState(null);
 const drag=useRef(null),suppressClick=useRef(false),slotRefs=useRef([]),solvedRef=useRef(false);
 const solved=placed.every(Boolean);
 const challenge=usePuzzleChallenge({photo,size,resetBoard});
 const playing=!solved&&challenge.phase==='running';
 useEffect(()=>{let alive=true;const image=new Image();image.onload=()=>{if(!alive)return;const canvas=document.createElement('canvas');canvas.width=canvas.height=768;const context=canvas.getContext('2d');context.fillStyle='#f7ece9';context.fillRect(0,0,768,768);const scale=Math.min(768/image.width,768/image.height),width=image.width*scale,height=image.height*scale;context.drawImage(image,(768-width)/2,(768-height)/2,width,height);setSquareSource(canvas.toDataURL('image/webp',.9));};image.onerror=()=>{if(alive)setImageError(true);};image.src=photo.src;return()=>{alive=false;};},[photo.src]);
 useEffect(()=>{if(!solved||solvedRef.current)return;solvedRef.current=true;setMessage('ပြန်စီပြီးပါပြီ။');},[solved]);
 function select(piece){
  if(solved||!challenge.mayPlay())return;
  if(selected===piece){setSelected(null);setMessage('ရွေးတာ ပယ်လိုက်တယ်။');return;}
  setSelected(piece);setMessage('အလွတ်အကွက်တစ်ခုကို နှိပ်ပါ။');
 }
 function attempt(piece,index){
  if(!challenge.mayPlay())return;
  if(piece===undefined||piece===null||placed[index])return;
  if(piece!==index){setMessage('ဒီနေရာမှာ မဟုတ်ဘူး။');return;}
  const next=[...placed];next[index]=true;
  setPlaced(next);setTray(list=>list.filter(value=>value!==piece));setSelected(null);
  if(next.every(Boolean))challenge.finish();
  setMessage(next.every(Boolean)?'ပြန်စီပြီးပါပြီ။':`${next.filter(value=>!value).length} ကွက် ကျန်တယ်။`);
 }
 function pickSlot(index){
  if(solved||placed[index]||!challenge.mayPlay())return;
  if(selected===null){setMessage('အပိုင်းတစ်ခု အရင်ရွေးပါ။');return;}
  attempt(selected,index);
 }
 function startDrag(event,piece){
  if(!challenge.mayPlay()||solved||(event.button!==undefined&&event.button!==0))return;
  drag.current={id:event.pointerId,piece,x:event.clientX,y:event.clientY,moved:false};
 }
 function moveDrag(event){
  const value=drag.current;
  if(!value||value.id!==event.pointerId)return;
  if(!value.moved){if(Math.hypot(event.clientX-value.x,event.clientY-value.y)<8)return;value.moved=true;event.currentTarget.setPointerCapture?.(event.pointerId);}
  setGhost({piece:value.piece,x:event.clientX,y:event.clientY});event.preventDefault();
 }
 function endDrag(event){
  const value=drag.current;
  if(!value||value.id!==event.pointerId)return;
  drag.current=null;setGhost(null);
  if(!value.moved)return;
  suppressClick.current=true;
  const slot=document.elementFromPoint(event.clientX,event.clientY)?.closest?.('[data-slot]');
  if(slot)attempt(value.piece,Number(slot.dataset.slot));
  else setMessage('ပုံဘောင်ပေါ် ချပါ။');
 }
 function cancelDrag(){drag.current=null;setGhost(null);}
 function pieceClick(piece){
  if(suppressClick.current){suppressClick.current=false;return;}
  select(piece);
 }
 function slotKey(event,index){
  const col=index%size;let target=-1,step=1;
  if(event.key==='ArrowLeft'&&col>0){target=index-1;step=-1;}
  else if(event.key==='ArrowRight'&&col<size-1){target=index+1;}
  else if(event.key==='ArrowUp'&&index>=size){target=index-size;step=-size;}
  else if(event.key==='ArrowDown'&&index<size*size-size){target=index+size;step=size;}
  else return;
  event.preventDefault();
  for(let cursor=target;cursor>=0&&cursor<size*size;cursor+=step){if(slotRefs.current[cursor]&&!slotRefs.current[cursor].disabled){slotRefs.current[cursor].focus();return;}}
 }
 function trayKey(event){
  if(event.key==='ArrowUp'){event.preventDefault();slotRefs.current.find(button=>button&&!button.disabled)?.focus();return;}
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight'&&event.key!=='ArrowDown')return;
  event.preventDefault();
  const buttons=[...event.currentTarget.parentElement.querySelectorAll('.jigsaw-piece')],at=buttons.indexOf(event.currentTarget);
  buttons[(at+(event.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length]?.focus();
 }
 function resetBoard(){
  setTray(shuffledTiles(size));setPlaced(Array(size*size).fill(false));setSelected(null);solvedRef.current=false;
  setMessage('ပုံအသစ်အတွက် အပိုင်းတစ်ခု ရွေးပါ။');
 }
 function reveal(){
  challenge.answer();
  setPlaced(Array(size*size).fill(true));setTray([]);setSelected(null);setMessage('အဖြေကို ပြထားတယ်။');
 }
 if(imageError)return <p className="story-error" role="alert">ပုံဖွင့်မရပါ။ Editor ထဲက puzzle ဓာတ်ပုံကို ပြန်စစ်ပါ။</p>;
 if(!squareSource)return <p className="story-small" role="status">ပန်းချီကားလေးကို ပြင်ဆင်နေပါတယ်…</p>;
 return <div className="puzzle-workspace">
  <div className="puzzle-toolbar">
   <div className="puzzle-play-control">{challenge.controls}<p>အပိုင်းတစ်ခု ရွေးပြီး အကွက်ပေါ် ချပါ။</p></div>
   {photoPicker}
  </div>
  <div className="jigsaw">
  <div className="jigsaw-board" style={{'--n':size}} aria-label={`${size} by ${size} jigsaw board`} aria-describedby={`jigsaw-help-${uid}`}>
   {Array.from({length:size*size},(_,index)=>placed[index]
    ? <div className="jigsaw-slot is-filled" key={index} data-slot={index} style={{zIndex:size*size-index}}><PieceArt piece={index} size={size} src={squareSource} uid={uid}/></div>
    : <button type="button" className="jigsaw-slot is-empty" key={index} data-slot={index} ref={element=>slotRefs.current[index]=element} disabled={!playing} aria-label={`အကွက် ${index+1}, အလွတ်`} onClick={()=>pickSlot(index)} onKeyDown={event=>slotKey(event,index)}><svg className="jigsaw-svg jigsaw-empty-art" viewBox="-12 -12 124 124" aria-hidden="true"><path d={PIECE_PATH}/></svg>{selected!==null?<span className="jigsaw-slot-hint" aria-hidden="true">ဒီမှာ ချမယ်</span>:null}</button>)}
  </div>
  <aside className="jigsaw-aside">
   <div className="jigsaw-aside-top">
    <figure className="jigsaw-reference"><figcaption>ဆက်ရမယ့်ပုံ</figcaption><img src={squareSource} alt="ဆက်ရမယ့် ပုံအပြည့်"/></figure>
    {challenge.prizeCard}
   </div>
   <section className="jigsaw-pieces"><h3>အပိုင်းလေးတွေ</h3><div className="jigsaw-tray" role="group" aria-label="ဆက်ရန် အပိုင်းတွေ">
    {tray.length?tray.map(piece=><button type="button" className={`jigsaw-piece ${selected===piece?'is-selected':''}`} key={piece} disabled={!playing} aria-pressed={selected===piece} aria-label={`အပိုင်း ${piece+1}`} onClick={()=>pieceClick(piece)} onPointerDown={event=>startDrag(event,piece)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={cancelDrag} onKeyDown={trayKey} style={{'--tilt':`${((piece*37)%7)-3}deg`}}><PieceArt piece={piece} size={size} src={squareSource} uid={uid}/></button>):<p className="jigsaw-tray-empty">အပိုင်းအားလုံး သူ့နေရာရောက်ပြီ။</p>}
   </div></section>
   
   <details className="jigsaw-help"><summary>ဆော့နည်း</summary><p className="jigsaw-instructions" id={`jigsaw-help-${uid}`}>အပိုင်းတစ်ခုကို နှိပ်ရွေးပြီး အလွတ်အကွက်ကို နှိပ်ပါ။ ဒါမှမဟုတ် အပိုင်းကို ဆွဲယူပြီး အကွက်ပေါ် ချလို့ရပါတယ်။ Keyboard မှာ Tab နဲ့ ရွှေ့ပြီး Enter / Space နဲ့ ရွေးပါ။</p></details>
   {solved?null:<div className="jigsaw-actions">
    <button type="button" className="story-button secondary" onClick={challenge.reset}>ပြန်စမယ်</button>
    <button type="button" className="story-text-button" onClick={reveal} aria-label="အဖြေကြည့်မယ် (ဆုမရပါ)">အဖြေကြည့်</button>
   </div>}
   {challenge.phase==='ready'&&!solved?null:<p className="jigsaw-status" role="status">{message}</p>}
   {solved?<div className="jigsaw-done">{onContinue?<button type="button" className="story-button" onClick={onContinue}>{continueLabel} <Icon name="arrow" size={17}/></button>:null}</div>:null}
  </aside>
  {ghost?<div className="jigsaw-ghost" aria-hidden="true" style={{left:ghost.x,top:ghost.y}}><PieceArt piece={ghost.piece} size={size} src={squareSource} uid={`${uid}-ghost`}/></div>:null}
 </div></div>;
}
