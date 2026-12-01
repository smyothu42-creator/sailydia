export const PLACES = {
  home:{id:'home',name:'Our little home',short:'Home',icon:'home',title:"You're home.",description:'မောင်တို့နှစ်ယောက်အတွက် အိမ်လေး။ တံခါးဖွင့်ပြီး အထဲဝင်လာပါ။',neighbors:['hall'],camera:[.2,3.2,12.8],target:[0,1.7,0],mobileCamera:[.1,3.1,16.5]},
  hall:{id:'hall',name:'The hallway',short:'Hallway',icon:'home',title:'Every door, a little us.',description:'တံခါးလေးတစ်ချပ် ရွေးပါ။ အခန်းတစ်ခန်းစီမှာ ခံစားချက်တစ်မျိုးစီ ရှိတယ်။',neighbors:['home','cafe','train','cabin','observatory'],camera:[0,2.3,6.8],target:[0,1.65,-2],mobileCamera:[0,2.5,9.6]},
  cafe:{id:'cafe',name:'Rainy café',short:'Café',icon:'coffee',title:'Just us, and the rain.',description:'မိုးစက်လေးတွေကြားမှာ စာဖတ်ရင်း အမှတ်တရပုံတွေ ပြန်ကြည့်ကြမယ်။',neighbors:['hall'],activities:['memories','letter'],camera:[.5,2.25,6],target:[0,1.45,-1.8],mobileCamera:[.35,2.2,5.5]},
  train:{id:'train',name:'The night train',short:'Train',icon:'train',title:'A journey of our own.',description:'ပြတင်းပေါက်အပြင်က ရှုခင်းကို ကြည့်ရင်း မေးခွန်းလေးတွေ ကစားကြမယ်။',neighbors:['hall'],activities:['play','memories'],camera:[0,2.1,5.7],target:[0,1.65,-1.8],mobileCamera:[0,2.2,5.6]},
  cabin:{id:'cabin',name:'Lakeside cabin',short:'Cabin',icon:'music',title:'Nowhere else to be.',description:'ရေကန်ဘေးက အခန်းလေးမှာ သီချင်းနားထောင်ပြီး စာအိတ်လေးတွေ ဖွင့်ကြည့်ပါ။',neighbors:['hall'],activities:['music','letters','letter'],camera:[.2,2.35,6.4],target:[0,1.6,-1.7],mobileCamera:[.1,2.15,5.7]},
  observatory:{id:'observatory',name:'The observatory',short:'Stars',icon:'star',title:'So much still ahead.',description:'ကြယ်တွေကြည့်ရင်း ရှေ့ဆက်အတူလုပ်ချင်တဲ့ အရာလေးတွေ ရေးထားကြမယ်။',neighbors:['hall'],activities:['next','letter'],camera:[.3,2.6,6.6],target:[0,1.7,-1.5],mobileCamera:[0,2.45,6.1]},
};
export const ROOM_IDS = ['cafe','train','cabin','observatory'];
export const ACTIVITY_PLACE = {memories:'cafe',letter:'cafe',letters:'cabin',music:'cabin',play:'train',next:'observatory'};
export const ACTIVITY_NAMES = {memories:'Our memories',letter:'A letter for you',letters:'Open when',music:'Our song',play:'A little love quest',next:'Our next chapter'};
export const ACTIVITY_ICONS = {memories:'image',letter:'mail',letters:'mail',music:'music',play:'play',next:'star'};
export function readHouseRoute(hash) {
  const [first,second] = String(hash||'').replace(/^#/,'').split('/');
  if(PLACES[first])return {place:first,activity:PLACES[first].activities?.includes(second)?second:null};
  if(ACTIVITY_PLACE[first])return {place:ACTIVITY_PLACE[first],activity:first};
  return {place:'home',activity:null};
}
export function houseHash(place,activity=null){const p=PLACES[place]?place:'home';return `#${p}${PLACES[p].activities?.includes(activity)?`/${activity}`:''}`;}
export function activityRoute(place,activity){const destination=PLACES[place]?.activities?.includes(activity)?place:ACTIVITY_PLACE[activity];return destination?{place:destination,activity}:null;}
