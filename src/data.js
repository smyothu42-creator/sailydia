export const STORAGE_KEY = 'little-world:v1';
export const SAMPLE_NOTE = 'နမူနာ content ဖြစ်ပါတယ်။ ကိုယ့်အမှတ်တရနဲ့ အစားထိုးနိုင်ပါတယ်။';
export const defaults = {
  version: 1, to: 'သင့်ချစ်ရသူ', from: 'သင့်နာမည်', startDate: '',
  letter: 'ဒီစာက နမူနာပါ။\n\nဒီနေရာမှာ သူ့အတွက် ကိုယ်တိုင်ရေးတဲ့စာ ထည့်ပါ။ တကယ်တန်ဖိုးထားရတဲ့ အရာတစ်ခု၊ အမှတ်တရတစ်ခုနဲ့ ရှေ့ဆက်မျှော်လင့်ထားတဲ့အရာတစ်ခုကို ရိုးရိုးသားသား ပြောပြနိုင်ပါတယ်။\n\nဒီနေရာလေးက Lydia နဲ့ မောင် နှစ်ယောက်ရဲ့ စကားလုံးတွေနဲ့ ပြည့်လာဖို့ စောင့်နေပါတယ်။',
  voice: '', song: '',
  memories: [
    {id:'beginning',title:'ဇာတ်လမ်းရဲ့အစ',caption:'ပထမဆုံးအမှတ်တရတစ်ခုကို ဒီနေရာမှာ ရေးပါ။',date:'',category:'Milestones',image:'',scene:'sea'},
    {id:'somewhere',title:'အကြိုက်ဆုံးနေရာလေး',caption:'နှစ်ယောက်အတွက် အဓိပ္ပာယ်ရှိတဲ့ နေရာတစ်ခုအကြောင်း ရေးပါ။',date:'',category:'Places',image:'',scene:'mountain'},
    {id:'ordinary',title:'သာမန်နေ့လေးတစ်နေ့',caption:'မေ့မသွားချင်တဲ့ အသေးစိတ်လေးတစ်ခုကို ဒီမှာ သိမ်းထားပါ။',date:'',category:'Little things',image:'',scene:'window'},
    {id:'turning',title:'အရေးပါတဲ့အခိုက်အတန့်',caption:'နှစ်ယောက်အတွက် အရေးပါတဲ့ ဖြစ်ရပ်တစ်ခုကို ရေးပါ။',date:'',category:'Milestones',image:'',scene:'mountain'},
    {id:'next',title:'ဆက်ရေးမယ့်ဇာတ်လမ်း',caption:'ရှေ့ဆက် အတူဖန်တီးချင်တဲ့ အမှတ်တရတစ်ခုကို ရေးပါ။',date:'',category:'Little things',image:'',scene:'sea'},
  ],
  letters:[
    {id:'miss',title:'လွမ်းတဲ့အချိန်',body:'နမူနာစာ — ဒီနေရာမှာ သူလွမ်းတဲ့အချိန် ဖတ်စေချင်တဲ့ ကိုယ့်စကားလုံးတွေကို ထည့်ပါ။'},
    {id:'heavy',title:'ပင်ပန်းနေတဲ့အချိန်',body:'နမူနာစာ — ပင်ပန်းတဲ့နေ့မှာ ဖတ်လို့ စိတ်သက်သာစေမယ့် ကိုယ်တိုင်ရေးစာကို ဒီမှာ ထည့်ပါ။'},
    {id:'smile',title:'ပြုံးချင်တဲ့အချိန်',body:'နမူနာစာ — နှစ်ယောက်ပဲ နားလည်တဲ့ ဟာသလေးတစ်ခုကို ဒီနေရာမှာ ရေးပါ။'},
  ],
  questions:[
    {prompt:'ဒီကမ္ဘာလေးထဲမှာ ဘာတွေ သိမ်းထားနိုင်လဲ?',options:['အမှတ်တရနဲ့ စာလေးတွေ','အလုပ်စာရင်းပဲ','ဘာမှမရှိဘူး'],answer:0},
    {prompt:'Open When စာကို ဘယ်အချိန်ဖတ်လို့ရလဲ?',options:['အချိန်ကန့်သတ်ထားတယ်','ကိုယ်ဖတ်ချင်တဲ့အချိန်','Quiz အောင်မှ'],answer:1},
    {prompt:'နောက်တစ်ခန်းမှာ ဘာလုပ်လို့ရလဲ?',options:['App ပိတ်ရမယ်','စာမဖတ်ရဘူး','အတူလုပ်ချင်တာ စာရင်းထည့်မယ်'],answer:2},
  ],
  plans:[{id:'sample-plan',text:'အတူလုပ်ချင်တဲ့အရာတစ်ခုနဲ့ အစားထိုးပါ',done:false}],
};
const categories = ['Milestones','Places','Little things'];
const text = (value, max, required=true) => typeof value === 'string' && value.length <= max && (!required || value.trim().length > 0);
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y,m,d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y,m-1,d));
  return y >= 1900 && y <= 2200 && date.getUTCFullYear() === y && date.getUTCMonth() === m-1 && date.getUTCDate() === d;
}
function media(value, kind) {
  if (value === '') return true;
  return text(value, 2_100_000) && (kind === 'image' ? /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/ : /^data:audio\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/).test(value);
}
export function validateDraft(d) {
  if (!d || d.version !== 1 || !text(d.to,60) || !text(d.from,60) || !text(d.letter,10000) || !(d.startDate === '' || validDate(d.startDate)) || !media(d.voice,'audio') || !media(d.song,'audio')) throw new Error('Backup ဖိုင်ပုံစံ မမှန်ပါ။ ဒီ app က export လုပ်ထားတဲ့ JSON ဖိုင်ကို ရွေးပါ။');
  if (!Array.isArray(d.memories) || d.memories.length !== 5 || !d.memories.every((m,i) => m.id === defaults.memories[i].id && text(m.title,100) && text(m.caption,2000) && (m.date === '' || validDate(m.date)) && categories.includes(m.category) && ['sea','mountain','window'].includes(m.scene) && media(m.image,'image'))) throw new Error('အမှတ်တရ content ပုံစံ မမှန်ပါ။');
  if (!Array.isArray(d.letters) || d.letters.length !== 3 || !d.letters.every((l,i) => l.id === defaults.letters[i].id && text(l.title,100) && text(l.body,10000))) throw new Error('စာလေးတွေရဲ့ ပုံစံ မမှန်ပါ။');
  if (!Array.isArray(d.questions) || d.questions.length !== 3 || !d.questions.every(q => text(q.prompt,200) && Array.isArray(q.options) && q.options.length === 3 && q.options.every(o=>text(o,150)) && Number.isInteger(q.answer) && q.answer>=0 && q.answer<3)) throw new Error('Quiz ပုံစံ မမှန်ပါ။');
  if (!Array.isArray(d.plans) || d.plans.length > 30 || !d.plans.every(p => text(p.id,100) && text(p.text,200) && typeof p.done === 'boolean') || new Set(d.plans.map(p=>p.id)).size !== d.plans.length) throw new Error('အစီအစဉ်စာရင်း ပုံစံ မမှန်ပါ။');
  // Whitelist the schema; never merge arbitrary imported object properties.
  return {version:1,to:d.to.trim(),from:d.from.trim(),startDate:d.startDate,letter:d.letter,voice:d.voice,song:d.song,
    memories:d.memories.map(({id,title,caption,date,category,image,scene})=>({id,title,caption,date,category,image,scene})),
    letters:d.letters.map(({id,title,body})=>({id,title,body})),questions:d.questions.map(({prompt,options,answer})=>({prompt,options:[...options],answer})),plans:d.plans.map(({id,text,done})=>({id,text,done}))};
}
export function loadDraft() {
  try {const raw = localStorage.getItem(STORAGE_KEY); return raw ? {data:validateDraft(JSON.parse(raw)),warning:''} : {data:structuredClone(defaults),warning:''};}
  catch {return {data:structuredClone(defaults),warning:'သိမ်းထားတဲ့ draft ကို ဖတ်မရလို့ နမူနာကို ပြထားပါတယ်။ Backup ရှိရင် import ပြန်လုပ်နိုင်ပါတယ်။'};}
}
export function relationshipDates(start, now=new Date()) {
  if (!validDate(start)) return null;
  const [year,month,day] = start.split('-').map(Number);
  const today = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
  const beginning = Date.UTC(year,month-1,day);
  if (beginning > today) return null;
  const occurrence = y => Date.UTC(y,month-1,Math.min(day,new Date(Date.UTC(y,month,0)).getUTCDate()));
  let next = occurrence(now.getFullYear());
  if (next < today) next = occurrence(now.getFullYear()+1);
  return {days:Math.floor((today-beginning)/86400000),until:Math.round((next-today)/86400000)};
}
