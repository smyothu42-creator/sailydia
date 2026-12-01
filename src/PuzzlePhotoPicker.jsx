import {useState} from 'react';
export function PuzzlePhotoPicker({photos,value,onChange}){
 const pageSize=8,[page,setPage]=useState(()=>Math.max(0,Math.floor(photos.findIndex(photo=>photo.id===value)/pageSize)));
 const [expanded,setExpanded]=useState(false);
 const pages=Math.ceil(photos.length/pageSize);
 return <section className="puzzle-photo-picker" aria-label="ပဟေဠိအတွက် ပုံရွေးရန်"><div className="puzzle-photo-heading"><button type="button" className="puzzle-photo-expand" aria-expanded={expanded} onClick={()=>setExpanded(open=>!open)}>{expanded?'ပုံရွေးတာ ပိတ်မယ်':'ပုံပြောင်းမယ်'}</button></div>{expanded?<><div className="puzzle-photo-pagination"><button type="button" aria-label="ရှေ့ပုံများ" disabled={page===0} onClick={()=>setPage(p=>p-1)}>‹</button><span>{page+1} / {pages}</span><button type="button" aria-label="နောက်ပုံများ" disabled={page===pages-1} onClick={()=>setPage(p=>p+1)}>›</button></div><div className="puzzle-photo-options">{photos.slice(page*pageSize,(page+1)*pageSize).map((photo,index)=><button type="button" key={photo.id} aria-pressed={photo.id===value} aria-label={`ပဟေဠိ ပုံ ${page*pageSize+index+1}`} onClick={()=>{onChange(photo.id);setExpanded(false);}}><img src={photo.src} alt="" loading="lazy"/><span>{page*pageSize+index+1}</span></button>)}</div></>:null}</section>;
}
