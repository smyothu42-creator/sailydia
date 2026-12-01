import {useRef,useState} from 'react';
import {Dialog,Icon} from './components.jsx';
import {WatercolorPhoto} from './WatercolorPhoto.jsx';
import allPhotos from './photo-library.js';
import './photos.css';

const PAGE_SIZE=24;
export const FRAME_PHOTOS=[189,52,87,17,177].map(index=>allPhotos[index]);

export function PhotoAlbum({collection=allPhotos}){
 const photos=collection;
 const [page,setPage]=useState(0),[selected,setSelected]=useState(null);
 const heading=useRef(null),lastTrigger=useRef(null);
 const pages=Math.ceil(photos.length/PAGE_SIZE),current=selected===null?null:photos[selected];
 function changePage(next){setPage(next);heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:'start'});}
 function choose(index){setSelected(index);}
 function move(delta){choose((selected+delta+photos.length)%photos.length);}
 function close(){setSelected(null);requestAnimationFrame(()=>lastTrigger.current?.focus({preventScroll:true}));}
 return <section className="photo-album" aria-labelledby="photo-album-title">
  <header className="album-intro"><h3 id="photo-album-title" tabIndex={-1} ref={heading}>မောင်တို့ရဲ့ ပုံရိပ်လေးတွေ။</h3><p className="album-help">ပုံကို နှိပ်ပြီး အပြည့်ကြည့်ပါ။</p></header>
  <nav className="album-pagination" aria-label="Photo album pages">
   <button type="button" disabled={page===0} aria-label="Previous photo page" onClick={()=>changePage(page-1)}><Icon name="arrow" className="reverse-arrow" size={17}/></button>
   <label className="album-page-choice"><span aria-live="polite">{page*PAGE_SIZE+1}–{Math.min((page+1)*PAGE_SIZE,photos.length)} / {photos.length}</span><select aria-label="Choose photo page" value={page} onChange={event=>changePage(Number(event.target.value))}>{Array.from({length:pages},(_,index)=><option key={index} value={index}>Page {index+1} / {pages}</option>)}</select></label>
   <button type="button" disabled={page===pages-1} aria-label="Next photo page" onClick={()=>changePage(page+1)}><Icon name="arrow" size={17}/></button>
  </nav>
  <div className="album-grid">{photos.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map((photo,index)=>{
   const number=page*PAGE_SIZE+index;
   return <button type="button" className="album-print" key={photo.id} aria-label={`ဓာတ်ပုံ ${number+1} ကို ကြည့်ရန်`} onClick={event=>{lastTrigger.current=event.currentTarget;choose(number);}}>
    <img src={photo.thumbnail} width={photo.width} height={photo.height} alt={`ပေးထားသော ဓာတ်ပုံ ${number+1}`} loading="lazy" decoding="async"/>
    <span aria-hidden="true">{String(number+1).padStart(3,'0')}</span>
   </button>;
  })}</div>
  {current?<Dialog title={`ဓာတ်ပုံ ${selected+1}`} subtitle={`${selected+1} / ${photos.length}`} wide hideClose onClose={close} onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}}}>
   <div className="album-viewer">
    <div className="album-full-image"><WatercolorPhoto photo={current} alt={`ပေးထားသော ဓာတ်ပုံ ${selected+1}`}/></div>
    <div className="album-viewer-controls"><button type="button" onClick={()=>move(-1)} aria-label="Previous photo"><Icon name="arrow" className="reverse-arrow" size={18}/> Previous</button><span aria-live="polite">{selected+1} / {photos.length}</span><button type="button" onClick={()=>move(1)} aria-label="Next photo">Next <Icon name="arrow" size={18}/></button></div>
   </div>
  </Dialog>:null}
 </section>;
}
