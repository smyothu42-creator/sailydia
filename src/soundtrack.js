import {useEffect,useState} from 'react';

export const TRACKS = [
  {id:'two-of-us',title:'Just the Two of Us',artist:'Grover Washington, Jr. · Bill Withers',videoId:'KYwA5k00p2I'},
  {id:'perfect',title:'Perfect',artist:'Ed Sheeran',videoId:'2Vv-BfVoq4g'},
  {id:'another-song',title:'Another song'},
];
const DB_NAME='little-world-soundtrack';
function openLibrary(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,1);request.onupgradeneeded=()=>request.result.createObjectStore('tracks',{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function library(mode,action){const db=await openLibrary();try{return await new Promise((resolve,reject)=>{const transaction=db.transaction('tracks',mode);const request=action(transaction.objectStore('tracks'));transaction.oncomplete=()=>resolve(request?.result);transaction.onerror=()=>reject(transaction.error);transaction.onabort=()=>reject(transaction.error);});}finally{db.close();}}
export function useSoundtrack(){
 const [tracks,setTracks]=useState([]),[selected,setSelected]=useState('two-of-us'),[error,setError]=useState(''),[busy,setBusy]=useState(true);
 useEffect(()=>{let alive=true;library('readonly',s=>s.getAll()).then(rows=>{if(alive)setTracks(rows);}).catch(()=>{if(alive)setError('သီချင်းဖိုင်တွေ ဖတ်မရပါ။ Browser storage ကို ခွင့်ပြုပြီး ပြန်ဖွင့်ပါ။');}).finally(()=>{if(alive)setBusy(false);});return()=>{alive=false;};},[]);
 const current=tracks.find(t=>t.id===selected),[source,setSource]=useState('');
 useEffect(()=>{if(!current){setSource('');return;}const url=URL.createObjectURL(current.file);setSource(url);return()=>URL.revokeObjectURL(url);},[current]);
 async function add(id,file){if(!file)return;setError('');if(!file.type.startsWith('audio/')||!file.size){setError('MP3, M4A သို့မဟုတ် WAV audio ဖိုင်တစ်ခု ရွေးပါ။');return;}if(file.size>30_000_000){setError('သီချင်းတစ်ပုဒ်ကို 30 MB အထိ ထည့်နိုင်ပါတယ်။');return;}setBusy(true);try{const track={id,file,name:file.name};await library('readwrite',s=>s.put(track));setTracks(previous=>[...previous.filter(t=>t.id!==id),track]);setSelected(id);}catch{setError('သီချင်းကို သိမ်းမရပါ။ Browser storage နေရာလွတ် စစ်ပြီး ပြန်ရွေးပါ။');}finally{setBusy(false);}}
 async function remove(id){setBusy(true);setError('');try{await library('readwrite',s=>s.delete(id));setTracks(previous=>previous.filter(t=>t.id!==id));}catch{setError('သီချင်းကို ဖယ်မရပါ။ ပြန်ကြိုးစားပါ။');}finally{setBusy(false);}}
 return {tracks,selected,setSelected,source,current,error,busy,add,remove};
}
