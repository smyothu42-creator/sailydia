import {useEffect,useRef,useState} from 'react';
import {Icon} from './components.jsx';
import {shuffledTiles,swapTiles} from './story-data.js';

export function PixelPuzzle({photo,size,onContinue,onSolved,continueLabel='စာအုပ်ဆီ ပြန်မယ်'}){
 const [tiles,setTiles]=useState(()=>shuffledTiles(size)),[selected,setSelected]=useState(null),[moves,setMoves]=useState(0),[focus,setFocus]=useState(0),[hint,setHint]=useState(false),[numbers,setNumbers]=useState(true),[revealed,setRevealed]=useState(false),[message,setMessage]=useState('ပထမအကွက်ကို ရွေးပါ။');
 const buttons=useRef([]);
 const [squareSource,setSquareSource]=useState(''),[imageError,setImageError]=useState(false);
 useEffect(()=>{let alive=true;const image=new Image();image.onload=()=>{if(!alive)return;const canvas=document.createElement('canvas');canvas.width=canvas.height=768;const context=canvas.getContext('2d');context.fillStyle='#eceade';context.fillRect(0,0,768,768);const scale=Math.min(768/image.width,768/image.height),width=image.width*scale,height=image.height*scale;context.drawImage(image,(768-width)/2,(768-height)/2,width,height);setSquareSource(canvas.toDataURL('image/webp',.9));};image.onerror=()=>{if(alive)setImageError(true);};image.src=photo.src;return()=>{alive=false;};},[photo.src]);
 const matched=tiles.filter((value,index)=>value===index).length,solved=matched===tiles.length;
 useEffect(()=>{if(solved)onSolved?.();},[solved]);
 function pick(index){
  if(solved)return;
  if(selected===null){setSelected(index);setMessage(`အကွက် ${tiles[index]+1} ရွေးထားပါတယ်။ နေရာလဲမယ့် အကွက်ကို ရွေးပါ။`);return;}
  if(selected===index){setSelected(null);setMessage('ရွေးထားတာ ပယ်ဖျက်လိုက်ပါတယ်။');return;}
  const next=swapTiles(tiles,selected,index);setTiles(next);setMoves(value=>value+1);setSelected(null);
  setMessage(next.every((value,index)=>value===index)?'ပုံလေး ပြည့်သွားပါပြီ။':'အကွက်နှစ်ခု နေရာလဲပြီးပါပြီ။');
 }
 function keyboard(event,index){
  const col=index%size;let next=index;
  if(event.key==='ArrowLeft'&&col>0)next--;
  else if(event.key==='ArrowRight'&&col<size-1)next++;
  else if(event.key==='ArrowUp'&&index>=size)next-=size;
  else if(event.key==='ArrowDown'&&index<tiles.length-size)next+=size;
  else if(event.key==='Home')next=event.ctrlKey?0:index-col;
  else if(event.key==='End')next=event.ctrlKey?tiles.length-1:index-col+size-1;
  else if(event.key==='Escape'){setSelected(null);setMessage('ရွေးထားတာ ပယ်ဖျက်လိုက်ပါတယ်။');event.stopPropagation();return;}
  else if(!event.key.startsWith('Arrow'))return;
  event.preventDefault();setFocus(next);buttons.current[next]?.focus();
 }
 function restart(){setTiles(shuffledTiles(size));setMoves(0);setSelected(null);setRevealed(false);setMessage('ပုံအသစ်စီဖို့ အကွက်နှစ်ခု ရွေးပါ။');}
 if(imageError)return <p className="story-error" role="alert">ပုံဖွင့်မရပါ။ အပေါ်မှာ တခြားပုံ ရွေးပြီး ပြန်ကစားနိုင်ပါတယ်။</p>;
 if(!squareSource)return <p className="story-small" role="status">ပုံလေးကို ပြင်ဆင်နေပါတယ်…</p>;
 return <div className="pixel-game">
  <div className="pixel-board-wrap">
   <div role="grid" aria-label={`${size} by ${size} photo tile puzzle`} aria-describedby="puzzle-instructions" className={`pixel-board ${solved?'is-complete':''}`}>
    {Array.from({length:size},(_,row)=><div role="row" className="pixel-row" key={row}>{tiles.slice(row*size,(row+1)*size).map((tile,col)=>{
     const index=row*size+col;
     return <div role="gridcell" key={index}><button ref={element=>buttons.current[index]=element} type="button" className="pixel-tile" tabIndex={focus===index?0:-1} aria-pressed={selected===index} aria-label={`Tile ${tile+1}, row ${row+1}, column ${col+1}${tile===index?', correct position':''}`} onFocus={()=>setFocus(index)} onKeyDown={event=>keyboard(event,index)} onClick={()=>pick(index)} style={{backgroundImage:`url("${squareSource}")`,backgroundSize:`${size*100}% ${size*100}%`,backgroundPosition:`${(tile%size)/(size-1)*100}% ${Math.floor(tile/size)/(size-1)*100}%`}}>{numbers&&!solved?<span aria-hidden="true">{tile+1}</span>:null}</button></div>;
    })}</div>)}
   </div>
   <p className="puzzle-count"><span>{matched} / {tiles.length} pieces</span><span>{moves} moves</span></p>
  </div>
  <div className="puzzle-aside">
   <h3>တစ်စစီ ပြန်ဆက်ကြမယ်။</h3>
   <p id="puzzle-instructions">အကွက်တစ်ခုကို နှိပ်ပါ။ ပြီးရင် နောက်တစ်ခုကို နှိပ်ပြီး နေရာလဲပါ။ Keyboard မှာ မြားခလုတ်နဲ့ ရွှေ့ပြီး Enter / Space နဲ့ ရွေးနိုင်ပါတယ်။</p>
   <label className="story-check"><input type="checkbox" checked={numbers} onChange={event=>setNumbers(event.target.checked)}/> နံပါတ်အကူအညီ ပြမယ်</label>
   <button type="button" className="story-text-button" aria-expanded={hint} onClick={()=>setHint(value=>!value)}>{hint?'မူရင်းပုံ ပိတ်မယ်':'မူရင်းပုံ ခဏကြည့်မယ်'} <Icon name="image" size={17}/></button>
   {hint?<img className="puzzle-reference" src={photo.src} alt="စီရမယ့် မူရင်းပုံ"/>:null}
   <div className="puzzle-actions"><button type="button" className="story-button secondary" onClick={restart}><Icon name="play" size={16}/> ပြန်စမယ်</button><button type="button" className="story-text-button" onClick={()=>{setTiles(Array.from({length:size*size},(_,index)=>index));setSelected(null);setRevealed(true);setMessage('ပုံအပြည့်ကို ပြထားပါတယ်။');}}>ပုံကို တန်းကြည့်မယ်</button></div>
   <p className="puzzle-status" role="status">{message}</p>
   {solved?<div className="puzzle-finish"><p>တစ်စချင်းဆက်ရင်း ပုံလေးတစ်ပုံ ဖြစ်လာပြီ။</p>{onContinue?<button type="button" className="story-button" onClick={onContinue}>{continueLabel} <Icon name="arrow" size={17}/></button>:null}</div>:null}
  </div>
 </div>;
}
