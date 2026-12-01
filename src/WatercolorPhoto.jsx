import {useEffect,useState} from 'react';
import './photos.css';

export function WatercolorPhoto({photo,alt='' }){
 const [loadFailed,setLoadFailed]=useState(false),[attempt,setAttempt]=useState(0);
 useEffect(()=>{setLoadFailed(false);},[photo.id]);
 return <div className="watercolor-photo">
  <figure className="watercolor-frame">
   {loadFailed?<p className="watercolor-alert" role="alert">ပုံဖွင့်မရပါ။ <button type="button" onClick={()=>{setLoadFailed(false);setAttempt(value=>value+1);}}>ပြန်ဖွင့်မယ်</button></p>:<img key={`${photo.id}-${attempt}`} src={photo.src} width={photo.width} height={photo.height} alt={alt} decoding="async" onError={()=>setLoadFailed(true)}/>}
  </figure>
 </div>;
}
