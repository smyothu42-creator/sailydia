import photos from './photo-library.js';
import suppliedStory from './story-content.json' with {type:'json'};
import {validDate,loadDraft,defaults as oldDefaults} from './data.js';

export const STORY_KEY='little-world:story:v1';
export const YEAR_TITLES=['ပထမနှစ်','ဒုတိယနှစ်','တတိယနှစ်','စတုတ္ထနှစ်'];
const photoIds=new Set(photos.map(photo=>photo.id));
export function createStory(){return structuredClone(suppliedStory);}
const string=(value,max)=>typeof value==='string'&&value.length<=max;
export function validateStory(value){
 if(!value||value.version!==1||!string(value.nameA,60)||!value.nameA.trim()||!string(value.nameB,60)||!value.nameB.trim()||![value.startDate,value.anniversaryDate].every(date=>date===''||validDate(date))||!photoIds.has(value.coverId)||!photoIds.has(value.puzzleId)||!string(value.anniversaryTitle,150)||!value.anniversaryTitle.trim()||!string(value.anniversaryMessage,20000))throw new Error('Story backup ပုံစံ မမှန်ပါ။');
 if(value.startDate&&value.anniversaryDate&&value.anniversaryDate<value.startDate)throw new Error('Anni ရက်စွဲက စတင်တဲ့ရက်ထက် မစောရပါဘူး။');
 if(!Array.isArray(value.years)||value.years.length!==4||!value.years.every((year,index)=>year.number===index+1&&string(year.title,150)&&year.title.trim()&&string(year.note,5000)&&Array.isArray(year.photoIds)&&year.photoIds.length<=photos.length&&year.photoIds.every(id=>photoIds.has(id))))throw new Error('လေးနှစ်တာ အချက်အလက် မမှန်ပါ။');
 const assigned=value.years.flatMap(year=>year.photoIds);
 if(new Set(assigned).size!==assigned.length)throw new Error('ပုံတစ်ပုံကို နှစ်တစ်နှစ်မှာပဲ သတ်မှတ်ပါ။');
 if(!Array.isArray(value.months)||value.months.length!==48||!value.months.every((month,index)=>month.number===index+1&&string(month.messageA,10000)&&string(month.messageB,10000)))throw new Error('Monthversary စာတွေ ပုံစံ မမှန်ပါ။');
 return {version:1,startDate:value.startDate,anniversaryDate:value.anniversaryDate,nameA:value.nameA.trim(),nameB:value.nameB.trim(),coverId:value.coverId,puzzleId:value.puzzleId,anniversaryTitle:value.anniversaryTitle.trim(),anniversaryMessage:value.anniversaryMessage,photoOrderProvisional:value.photoOrderProvisional!==false,anniversaryDraft:value.anniversaryDraft!==false,
  years:value.years.map(({number,title,note,photoIds})=>({number,title:number===4&&(title.trim()==='လေးနှစ်ပြည့်ဆီ ရောက်တဲ့ နှစ်'||title.trim().startsWith('သုံးနှစ်'))?'နှစ်နှစ်ပြည့်တဲ့နှစ်':title.trim(),note,photoIds:[...photoIds]})),months:value.months.map(({number,messageA,messageB,reviewA,reviewB})=>({number,messageA,messageB,reviewA:reviewA===true,reviewB:reviewB===true}))};
}
export function loadStory(){
 try{const raw=localStorage.getItem(STORY_KEY);if(raw)return {story:validateStory(JSON.parse(raw)),notice:''};}catch{return {story:createStory(),notice:'သိမ်းထားတဲ့ Story ကို ဖတ်မရပါ။ Backup ရှိရင် ပြန်ထည့်ပါ။'};}
 const story=createStory();
 const old=loadDraft().data;
 if(old.startDate)story.startDate=old.startDate;
 if(old.from!==oldDefaults.from)story.nameA=old.from;
 if(old.to!==oldDefaults.to)story.nameB=old.to;
 if(old.letter!==oldDefaults.letter)story.anniversaryMessage=old.letter;
 return {story,notice:''};
}
export function monthDate(anchor,offset){
 if(!validDate(anchor)||!Number.isInteger(offset)||offset<0||offset>1200)return '';
 const [year,month,day]=anchor.split('-').map(Number);
 const target=new Date(Date.UTC(year,month-1+offset,1));
 const last=new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate();
 return `${target.getUTCFullYear()}-${String(target.getUTCMonth()+1).padStart(2,'0')}-${String(Math.min(day,last)).padStart(2,'0')}`;
}
export function dateLabel(value){return value?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(`${value}T00:00:00Z`)):'';}
const BURMESE_DIGITS='၀၁၂၃၄၅၆၇၈၉',BURMESE_MONTHS=['ဇန်နဝါရီ','ဖေဖော်ဝါရီ','မတ်','ဧပြီ','မေ','ဇွန်','ဇူလိုင်','ဩဂုတ်','စက်တင်ဘာ','အောက်တိုဘာ','နိုဝင်ဘာ','ဒီဇင်ဘာ'];
const burmeseNumber=value=>String(value).replace(/\d/g,digit=>BURMESE_DIGITS[Number(digit)]);
export function dateLabelMm(value){
 if(!validDate(value))return '';
 const [year,month,day]=value.split('-').map(Number);
 return `${burmeseNumber(day)} ${BURMESE_MONTHS[month-1]} ${burmeseNumber(year)}`;
}
const DAY_MS=86400000;
function utcDay(value){const [year,month,day]=value.split('-').map(Number);return Math.floor(Date.UTC(year,month-1,day)/DAY_MS);}
export function togetherClock(startDate,anniversaryDate,now=new Date()){
 if(!validDate(startDate)||!validDate(anniversaryDate))return null;
 const today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
 const elapsed=Math.max(0,utcDay(today)-utcDay(startDate));
 const [,month,day]=anniversaryDate.split('-');
 let next=`${now.getFullYear()}-${month}-${day}`;
 if(next<today)next=`${now.getFullYear()+1}-${month}-${day}`;
 return {elapsed,today:next===today,next,remaining:Math.max(0,utcDay(next)-utcDay(today))};
}
export function assignPhoto(story,id,number){
 if(!photoIds.has(id)||!Number.isInteger(number)||number<0||number>4)return story;
 return {...story,years:story.years.map(year=>({...year,photoIds:[...year.photoIds.filter(value=>value!==id),...(year.number===number?[id]:[])]}))};
}
export function shuffledTiles(size,random=Math.random){
 const tiles=Array.from({length:size*size},(_,index)=>index);
 for(let i=tiles.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}
 if(tiles.every((value,index)=>value===index))[tiles[0],tiles[1]]=[tiles[1],tiles[0]];
 return tiles;
}
export function swapTiles(tiles,a,b){const next=[...tiles];[next[a],next[b]]=[next[b],next[a]];return next;}
