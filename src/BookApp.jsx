import {lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {Dialog,Icon} from './components.jsx';
import {BackgroundSoundtrack} from './BackgroundSoundtrack.jsx';
import {GiftIntro} from './GiftIntro.jsx';
import {AlbumJournalQuote} from './AlbumJournalQuote.jsx';
import {albumJournalNotes,journalPrints} from './album-journal.js';
import {PhotoAlbum} from './PhotoAlbum.jsx';
import {PuzzlePhotoPicker} from './PuzzlePhotoPicker.jsx';
import {JigsawPuzzle} from './JigsawPuzzle.jsx';
import {STORY_KEY,loadStory,monthDate,dateLabelMm,togetherClock} from './story-data.js';
import {bookSpreads,letterIndex,readBookRoute} from './book-config.js';
import photos from './photo-library.js';
import './story.css';
import './book.css';
import {STORY_COPY} from './story-copy.js';
import {readingLetters} from './book-reading.js';
import {LetterReader} from './LetterReader.jsx';
import {EnvelopeLetter} from './EnvelopeLetter.jsx';
import {KeepsakeDeck} from './KeepsakeDeck.jsx';
import {PressedSprig} from './Keepsakes.jsx';
import {WatercolorPhoto} from './WatercolorPhoto.jsx';
import {ScratchCard} from './ScratchCard.jsx';
import './keepsakes.css';

const ThreeBookView=lazy(()=>import('./ThreeBookView.jsx').then(module=>({default:module.ThreeBookView})));
const StoryEditor=lazy(()=>import('./StoryEditor.jsx').then(module=>({default:module.StoryEditor})));

const byId=new Map(photos.map(photo=>[photo.id,photo]));
const POSITION_KEY='little-world:book-position:v1',BOOKMARK_KEY='little-world:book-bookmark:v1',READ_KEY='little-world:book-read:v1',INTRO_KEY='little-world:gift-intro-seen:v2';
const BURMESE_DIGITS='၀၁၂၃၄၅၆၇၈၉';
const mm=value=>String(value).replace(/\d/g,digit=>BURMESE_DIGITS[Number(digit)]);
function readPosition(key,spreads){try{const value=JSON.parse(localStorage.getItem(key));return spreads.some(spread=>spread.id===value?.id)&&[0,1].includes(value.side)?value:null;}catch{return null;}}
function readVisited(){try{const value=JSON.parse(localStorage.getItem(READ_KEY));return new Set(Array.isArray(value)?value.filter(id=>typeof id==='string'):[]);}catch{return new Set();}}
function readIntroSeen(){try{if(new URLSearchParams(location.search).has('intro'))return false;return localStorage.getItem(INTRO_KEY)==='1';}catch{return false;}}

export default function BookApp(){
 const [initial]=useState(loadStory),[story,setStory]=useState(initial.story),[notice,setNotice]=useState(initial.notice);
 const spreads=useMemo(()=>bookSpreads(story),[story]);
 const letters=useMemo(()=>readingLetters(story),[story]),readerLetters=useMemo(()=>letters.filter(letter=>letter.id!=='anniversary'),[letters]),[letterId,setLetterId]=useState(null);
 const [envelope,setEnvelope]=useState(null);
 const [currentId,setCurrentId]=useState(()=>readBookRoute(location.hash,spreads)),[turn,setTurn]=useState(''),[contents,setContents]=useState(false),[keepsake,setKeepsake]=useState(false),[editor,setEditor]=useState(null),[album,setAlbum]=useState(null),[photo,setPhoto]=useState(null),[music,setMusic]=useState(false),[puzzleOpen,setPuzzleOpen]=useState(false),[puzzleChoice,setPuzzleChoice]=useState(null),[scratch,setScratch]=useState(false);
 const [musicSelection,setMusicSelection]=useState(null),[musicPlaying,setMusicPlaying]=useState(false);
 const [singlePage,setSinglePage]=useState(()=>matchMedia('(max-width:700px)').matches),[mobileSide,setMobileSide]=useState(0);
 const [inspect,setInspect]=useState(false),[lastRead,setLastRead]=useState(()=>readPosition(POSITION_KEY,spreads)),[bookmark,setBookmark]=useState(()=>readPosition(BOOKMARK_KEY,spreads));
 const [visited,setVisited]=useState(readVisited);
 const heading=useRef(null),pages=useRef([]),coverButton=useRef(null),bookScene=useRef(null);
 const [sceneReady,setSceneReady]=useState(false),[book3d,setBook3d]=useState(true);
 const [approachOnEntry]=useState(true);
 const index=spreads.findIndex(spread=>spread.id===currentId),open=index>=0,spread=spreads[index],cover=byId.get(story.coverId),total=spreads.length*2;
 const sourceMonths=story.months.filter(entry=>entry.messageA||entry.messageB).length,sourceLetters=story.months.reduce((total,entry)=>total+Number(Boolean(entry.messageA))+Number(Boolean(entry.messageB)),0);
 const selectedMonth=spread?.kind==='year'?spread.index*12:0,selectedYear=spread?.kind==='year'?spread.index:Math.floor(selectedMonth/12);
 const [now,setNow]=useState(()=>new Date());
 const todayIsAnniversary=now.toLocaleDateString('en-CA')===story.anniversaryDate;
 const clock=togetherClock(story.startDate,story.anniversaryDate,now);
 const returning=Boolean(lastRead||bookmark||visited.size);
 const [introStep,setIntroStep]=useState(()=>readIntroSeen()?'done':'in');
 const [roomReveal,setRoomReveal]=useState(false);
 function enterGiftRoom(){setIntroStep('done');try{localStorage.setItem(INTRO_KEY,'1');}catch{}requestAnimationFrame(()=>document.querySelector('.three-book-view')?.focus({preventScroll:true}));}
 const giftPhotos=useMemo(()=>{const ids=[story.coverId,...story.years.flatMap(year=>year.photoIds)];return [...new Set(ids)].map(id=>byId.get(id)).filter(Boolean).slice(0,3);},[story]);
 const pausePhoto=byId.get('photo-153')||cover;
 const polaroidPhotos=useMemo(()=>{
  const picks=[],seen=new Set([story.coverId,story.puzzleId]);
  const push=id=>{const item=byId.get(id);if(item&&!seen.has(id)&&picks.length<4){seen.add(id);picks.push(item);}};
  for(const offset of [3,4,5,6])for(const year of story.years){if(picks.length<4)push(year.photoIds[offset]);}
  return picks;
 },[story]);
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),60000);return()=>clearInterval(timer);},[]);
 // A returning visitor skips the gift card but still gets the room's watercolour opening.
 useEffect(()=>{if(introStep==='done'&&!open)setRoomReveal(true);},[]);
 useEffect(()=>{const query=matchMedia('(max-width:700px)'),change=()=>{setSinglePage(query.matches);setMobileSide(0);};query.addEventListener('change',change);return()=>query.removeEventListener('change',change);},[]);
 useEffect(()=>{if(!open)return;setVisited(previous=>{if(previous.has(currentId))return previous;const next=new Set(previous).add(currentId);try{localStorage.setItem(READ_KEY,JSON.stringify([...next]));}catch{}return next;});},[currentId,open]);
 useEffect(()=>{const change=()=>setCurrentId(readBookRoute(location.hash,spreads));change();addEventListener('hashchange',change);return()=>removeEventListener('hashchange',change);},[spreads]);
 useEffect(()=>{if(!turn)return;const timer=setTimeout(()=>setTurn(''),turn==='opening'?1200:turn==='closing'?1100:460);return()=>clearTimeout(timer);},[turn]);
 useEffect(()=>{if(!open)return;const position={id:currentId,side:mobileSide};setLastRead(position);try{localStorage.setItem(POSITION_KEY,JSON.stringify(position));}catch{}},[currentId,mobileSide,open]);
 useEffect(()=>{if(open&&turn!=='opening'&&turn!=='closing'){const target=singlePage?pages.current[mobileSide]:heading.current;target?.focus({preventScroll:true});pages.current.forEach(page=>{const content=page?.querySelector('.book-page-content');if(content)content.scrollTop=0;});}},[currentId,open,mobileSide,singlePage,sceneReady,turn]);
 useEffect(()=>{const keyboard=event=>{if(inspect||document.querySelector('.three-book-view.is-approaching')||document.querySelector('dialog[open]')||event.target.closest('button,a,input,select,textarea,[role=grid]'))return;if(event.key==='ArrowRight'&&open){event.preventDefault();forward();}if(event.key==='ArrowLeft'&&open){event.preventDefault();back();}};addEventListener('keydown',keyboard);return()=>removeEventListener('keydown',keyboard);},[index,open,spreads,turn,mobileSide,singlePage,inspect]);
 function go(id,side=0){
  if(turn)return;
  const target=spreads.findIndex(item=>item.id===id);
  if(inspect)setInspect(false);
  if(!open&&target>=0){setTurn('opening');}
  if(open&&target<0){setTurn('closing');setContents(false);setMobileSide(0);setCurrentId('cover');location.hash='book/cover';return;}
  if(open&&target>=0&&(target!==index||side!==mobileSide)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const direction=target>index||(target===index&&side>mobileSide)?'forward':'back';bookScene.current?.turn(direction);setTurn(direction);}
  setContents(false);setMobileSide(side);setCurrentId(id);location.hash=`book/${id}`;
 }
 function markPage(){if(!open)return;const position={id:currentId,side:mobileSide};setBookmark(position);try{localStorage.setItem(BOOKMARK_KEY,JSON.stringify(position));setNotice('ဒီစာမျက်နှာကို မှတ်ထားပြီးပါပြီ။');}catch{setNotice('ဒီအကြိမ်အတွက်ပဲ စာမျက်နှာမှတ်ထားနိုင်ပါတယ်။');}}
 function openRoomObject(action){if(action?.startsWith('polaroid-')){const item=polaroidPhotos[Number(action.slice(9))];if(item)setPhoto(item);}else if(action==='scratch'){if(book3d)bookScene.current?.focusScratch();else setScratch(true);}else if(action==='puzzle')setPuzzleOpen(true);else if(action==='music')setMusic(true);else if(action==='anniversary'){setEnvelope('room');}else if(action?.startsWith('music-')){setMusicSelection({track:Number(action.split('-')[1])||0});setMusic(true);}}
 function forward(){if(singlePage&&mobileSide===0){go(currentId,1);return;}go(index===spreads.length-1&&(!singlePage||mobileSide===1)?'cover':spreads[index+1].id);}
 function back(){if(singlePage&&mobileSide===1){go(currentId,0);return;}go(index>0?spreads[index-1].id:'cover',singlePage?1:0);}
 function save(value){setStory(value);try{localStorage.setItem(STORY_KEY,JSON.stringify(value));setNotice('စာအုပ်ကို ဒီ browser မှာ သိမ်းပြီးပါပြီ။');}catch{setNotice('သိမ်းမရပါ။ လက်ရှိဖွင့်ထားတဲ့အချိန်မှာပဲ ကျန်ပါမယ်။ Backup ထုတ်ထားပါ။');}}
 function showAlbum(collection=photos,title='တို့ရဲ့ ပုံရိပ်လေးတွေ။'){setAlbum({collection,title});}
 function openMonthLetter(number,side){setContents(false);setLetterId(`month-${number}-${side}`);}
 function openMonthFirstLetter(number){const month=story.months[number-1];openMonthLetter(number,month?.messageA?0:1);}
 function photoButton(item,className='',label='အမှတ်တရပုံကို ကြည့်မယ်'){return <button type="button" className={`book-photo mounted-photo ${className}`} onClick={()=>setPhoto(item)} aria-label={label}><img src={item.src} width={item.width} height={item.height} alt={label} loading="lazy"/></button>;}
 function pageLabel(label){return <p className="book-running-title">{label}</p>;}
 function pageHeading(title){return <h2 ref={heading} tabIndex={-1} className="book-page-title">{title}</h2>;}

 const puzzle=byId.get(puzzleChoice||story.puzzleId)||photos[0];
 let left,right;
 if(spread?.kind==='opening'){
  left=<div className="book-dedication-page letter-sheet"><PressedSprig/>{pageLabel('ဒီစာအုပ်လေးက')}{pageHeading(<>{story.nameB} အတွက်၊</>)}<p className="book-dedication-from">{story.nameA} ဆီက။</p><span className="book-dedication-mark" aria-hidden="true"><Icon name="heart" size={25}/></span><img className="book-illustration book-dedication-art" src="/illustrations/cafe-corner.webp" alt="" aria-hidden="true"/><div className="book-prologue"><p>မောင်တို့ရဲ့ လေးနှစ်တာ ပုံရိပ်တွေကို ဖြည်းဖြည်းချင်း ပြန်ကြည့်ကြမယ်နော်။</p></div><p className="book-dedication-dates">{dateLabelMm(story.startDate)} — {dateLabelMm(story.anniversaryDate)}</p></div>;
  right=<div className="book-opening-still">{clock?<p className="opening-clock" aria-label="အတူဖြတ်သန်းခဲ့တဲ့ အချိန်"><span>{dateLabelMm(story.startDate)} ကတည်းက</span><strong>{mm(clock.elapsed)} <em>ရက်</em></strong>{!clock.today?<small>နောက်နှစ်ပတ်လည်အထိ {mm(clock.remaining)} ရက်</small>:null}</p>:null}{cover?photoButton(cover,'book-opening-portrait'):null}</div>;
 }
 if(spread?.kind==='year'){
  const year=story.years[spread.index],images=year.photoIds.map(id=>byId.get(id)).filter(Boolean),{hero,prints:selectedPrints}=journalPrints(images),notes=albumJournalNotes(story,spread.index);
  const replacements=spread.index===2?{'photo-102':'photo-111','photo-104':'photo-108'}:{};
  const prints=selectedPrints.map(image=>byId.get(replacements[image.id])||image);
  left=<div className="album-journal-left">{pageLabel(`${dateLabelMm(monthDate(story.startDate,spread.index*12))} — ${dateLabelMm(monthDate(story.startDate,(spread.index+1)*12))}`)}<h2 ref={heading} tabIndex={-1} className="album-journal-year">{year.title}</h2>{hero?<figure className="album-journal-hero">{photoButton(hero,'album-journal-photo',`${year.title} ရဲ့ အမှတ်တရပုံ`)}<AlbumJournalQuote note={notes[0]} caption={spread.index===0?'ပထမဆုံးအပြင်တွေစပြီးသွားလာတဲ့အချိန်တွေ':spread.index===1?'the city သွားမုန့်လျှောက်စား':spread.index===2?'ဒါမှတကယ့်အစစ် ကလေးရုပ်လေးတွေနဲ့လမ်းလျှောက်':spread.index===3?'သုံးနှစ်ပြည့်တုန်းက picnic လေး':null}/></figure>:<p className="book-small">ဒီနှစ်အတွက် ပုံမရွေးရသေးပါ။</p>}<button type="button" className="book-year-album-link album-journal-all" onClick={()=>showAlbum(images,`${year.title} က ပုံတွေ`)}><Icon name="image" size={14}/> ပုံအားလုံး · {mm(images.length)}</button></div>;
  right=<div className="album-journal-right" aria-label={`${year.title} ရဲ့ ပုံနဲ့စာမှတ်တမ်း`}>{prints.map((item,index)=>{const note=index===0?notes[1]:index===2?notes[2]:null;return <figure className={`album-journal-print journal-print-${index+1}`} key={item.id}>{photoButton(item,'album-journal-photo',`${year.title} ရဲ့ အမှတ်တရပုံ ${index+2} ကို ကြည့်မယ်`)}<AlbumJournalQuote note={note} compact caption={spread.index===0?['ညဘက်တွေလဲလျှောက်သွား','ဘောလုံးကွင်းမှာရှယ်ထိုင်ခဲ့ကြတာပဲ','ရုပ်ရှင်ကြည့်ခဲ့တဲ့အမှတ်တရတွေ','အမကြီးရယ်ဖြေးဖြေးဖက်ပါ','သူစာဖတ်ပါတယ်ပေါ့'][index]:spread.index===1?['အပြင်ကပြန်လာလဲလာတွေ့တာပဲ','ပန်းခြံထဲလမ်းလျှောက်','ဟိုထိုင်ဒီထိုင်ကဏ္ဏ','ခေါင်းလေပဲ ဖော်လဲပူးကပ်နေကြတာပဲ','ကလေးရုပ်လေးတွေ'][index]:spread.index===2?['အိမ်နေရင်းလဲရိုက်မှာပဲ',null,'ထီးတစ်ချောင်းနဲ့လျှောက်သွား အဲ့ထီးတောင်မရှိတော့ဘူးနော်','မောင့်ရုပ်ကလှတယ်နော် ဗေလုဝလိုလိုနဲ့','ညနေလမ်းလျှောက်'][index]:spread.index===3?['soulK မှာလဲ ဆွဲကြပါတယ်','တော်တော်တောင်ကြာခဲ့ပြီပဲ','ဆူးလေရောက်အမှတ်တရဘာညာ','ပူးပူးကပ်ကပ်လေးပဲကောင်းပါတယ်','သူများမဂ်လာဆောင် outfit check'][index]:null}/></figure>;})}{!prints.length?<p className="book-small">ဒီနှစ်အတွက် ပုံ ထပ်မရှိသေးပါ။</p>:null}</div>;
 }
 if(spread?.kind==='pause'){
  left=<div className="book-pause-page">{pausePhoto?<div className="book-photo book-pause-photo"><img src={pausePhoto.src} width={pausePhoto.width} height={pausePhoto.height} alt="အမှတ်တရပုံ"/></div>:null}</div>;
  right=<div className="book-pause-quiet"><img src="/illustrations/dusk-bench.webp" alt="" aria-hidden="true" loading="lazy"/></div>;
 }
 if(spread?.kind==='letters'){
  const groups=letterIndex(story).slice(spread.index*2,spread.index*2+2);
  const yearSection=group=><section className="book-letter-index-year" key={group.number}><p className="book-letter-index-year-title">{group.title}<small>{mm(group.months.length)} လ</small></p>{group.months.length?<div className="year-letter-grid">{group.months.map(number=>{const month=story.months[number-1];return <div className="year-letter-month" key={number}><p className="year-letter-when"><span>လ {mm(number)}</span></p><div className="year-letter-sides">{month.messageA?<button type="button" onClick={()=>openMonthLetter(number,0)} aria-label={`${story.nameA} ဆီက ${dateLabelMm(monthDate(story.startDate,number))} စာကို ဖတ်မယ်`}>{story.nameA==='မောင်'?'မောင့်စာ':`${story.nameA} စာ`}</button>:null}{month.messageB?<button type="button" onClick={()=>openMonthLetter(number,1)} aria-label={`${story.nameB} ဆီက ${dateLabelMm(monthDate(story.startDate,number))} စာကို ဖတ်မယ်`}>{story.nameB} စာ</button>:null}</div></div>;})}</div>:<p className="book-small">ဒီနှစ်မှာ သိမ်းထားတဲ့စာ မရှိသေးပါ။</p>}</section>;
  left=<>{pageLabel('စာတွေ မာတိကာ')}{spread.index===0?pageHeading(<>မောင်တို့ ရေးခဲ့တဲ့<br/>စာတွေ။</>):null}<div className="book-letter-index">{groups[0]?yearSection(groups[0]):null}</div></>;
  right=<div className="book-letter-index-right"><div className="book-letter-index">{groups[1]?yearSection(groups[1]):null}</div>{spread.index===1?<p className="book-letter-index-desk">လေးနှစ်ပြည့်နေ့ စာလေးကတော့ စားပွဲပေါ်က စာအိတ်လေးထဲမှာ။</p>:null}</div>;
 }
 if(spread?.kind==='closing'){
  left=<div className="book-closing-page"><p className="book-running-title">{dateLabelMm(story.startDate)} — {dateLabelMm(story.anniversaryDate)}</p><figure className="book-closing-art"><img src="/illustrations/dusk-bench.webp" alt="" aria-hidden="true" loading="lazy"/></figure><h2 ref={heading} tabIndex={-1} className="book-closing-title">ဒီလေးနှစ်<br/>မောင်တို့နှစ်ယောက်</h2><span className="book-closing-mark" aria-hidden="true"><Icon name="heart" size={22}/></span><p className="book-closing-names">{story.nameA} နဲ့ {story.nameB}</p></div>;
  right=<div className="book-closing-page book-closing-right">{photoButton(byId.get('photo-152')||cover,'book-closing-photo','အပိတ်စာမျက်နှာ အမှတ်တရပုံကို ကြည့်မယ်')}</div>;
 }
 return <div className="story-app book-app scrapbook-app">
  {introStep!=='done'?<GiftIntro story={story} photos={giftPhotos} days={clock?.elapsed} sceneReady={sceneReady} onEnter={enterGiftRoom} onExitStart={()=>setRoomReveal(true)}/>:null}
  <BackgroundSoundtrack expanded={music} onExpanded={setMusic} selection={musicSelection} onPlaying={setMusicPlaying}/>
  <div className="book-gift-content" inert={introStep!=='done'}>
  <h1 className="book-accessible-title">Our Anniversary Book</h1><main className={`book-stage ${open?'is-reading':'is-closed'}`} data-page-kind={spread?.kind||'cover'} aria-label="Anniversary story book">
{inspect?<div id="book-perspective-panel" className="book-inspection-tools"><p id="book-perspective-help">စားပွဲနားက မြင်ကွင်းကို ဆွဲပြီး ပြောင်းကြည့်ပါ · ဖုန်းမှာ လက်နှစ်ချောင်းနဲ့ zoom လုပ်ပါ။<span>Keyboard: စာအုပ်ကို focus လုပ်ပြီး Arrow keys နဲ့ လှည့်ပါ၊ + / − နဲ့ zoom၊ 0 နဲ့ မူလအတိုင်း ပြန်ထားပါ။</span></p><div className="book-perspective-actions"><button type="button" onClick={()=>bookScene.current?.viewPreset('top')}>{STORY_COPY.inspectTop}</button><button type="button" onClick={()=>bookScene.current?.viewPreset('edge')}>{STORY_COPY.inspectEdge}</button><button type="button" aria-label="Zoom in on book" onClick={()=>bookScene.current?.adjustView('in')}>Zoom +</button><button type="button" aria-label="Zoom out from book" onClick={()=>bookScene.current?.adjustView('out')}>Zoom −</button><button type="button" onClick={()=>bookScene.current?.resetView()}>မူလမြင်ကွင်း</button><button type="button" onClick={()=>setInspect(false)}>{STORY_COPY.readBook}</button></div></div>:null}<Suspense fallback={<p className="book-render-loading" role="status">Preparing the book...</p>}><ThreeBookView scratchStory={story} musicPlaying={musicPlaying} startDate={story.startDate} ref={bookScene} open={open} singlePage={singlePage} mobileSide={mobileSide} inspect={inspect} turning={Boolean(turn)} onForward={forward} onBack={back} onReady={ok=>{setSceneReady(true);setBook3d(ok!==false);}} onCoverMotion={setTurn} intro={approachOnEntry} revealRoom={roomReveal} onApproachEnd={()=>{if(!open){setCurrentId('opening');setTurn('opening');location.hash='book/opening';}}} onRoomObject={openRoomObject} puzzlePhoto={puzzle?.src||''} polaroidPhotos={polaroidPhotos} deskLetter={book3d&&envelope?letters.find(letter=>letter.id==='anniversary')||null:null} deskLetterReturn={envelope==='room'?'အခန်းဆီ ပြန်မယ်':'စာအုပ်ဆီ ပြန်သွားမယ်'} onDeskLetterClose={()=>setEnvelope(null)} cover={<div className="book-cover-shell"><div className="book-closed-pages" aria-hidden="true"/><button type="button" className="book-cover" disabled={Boolean(turn)} ref={coverButton} onClick={()=>go('opening')} aria-label="စာအုပ်ဖွင့်မယ်"><span className="book-cover-border" aria-hidden="true"/><span className="book-cover-small">{story.nameB} အတွက် ပုံရိပ်တွေရဲ့ လေးနှစ်ခရီး</span><span className="book-cover-title">မောင်တို့နှစ်ယောက်<br/>လေးနှစ်တာ</span><span className="book-cover-ornament" aria-hidden="true"><Icon name="heart" size={30}/></span><span className="book-cover-names">{story.nameA} နဲ့ {story.nameB}</span><span className="book-cover-date">{dateLabelMm(story.startDate)} — {dateLabelMm(story.anniversaryDate)}</span><span className="book-open-label">စာအုပ်ဖွင့်မယ် <Icon name="arrow" size={18}/></span>{todayIsAnniversary?<span className="book-today-mark">ဒီနေ့ · လေးနှစ်ပြည့်</span>:null}</button></div>} left={<article className="book-page book-left-page paper-letters" tabIndex={-1} ref={element=>pages.current[0]=element}><div className="book-page-content">{left}</div><span className="book-page-number">{mm(index*2+1)}</span></article>} right={<article className="book-page book-right-page paper-letters" tabIndex={-1} ref={element=>pages.current[1]=element}><div className="book-page-content">{right}</div><span className="book-page-number">{mm(index*2+2)}</span></article>}/></Suspense>
{open?<nav className="book-page-controls" aria-label="Book page controls"><button type="button" aria-label="Previous book spread" disabled={Boolean(turn)} onClick={back}><Icon name="arrow" className="reverse-arrow" size={20}/></button><button type="button" className={`book-bookmark-button ${bookmark?.id===currentId?'is-marked':''}`} aria-pressed={bookmark?.id===currentId} aria-label={bookmark?.id===currentId?'ဒီစာမျက်နှာကို မှတ်ထားပြီး':'ဒီစာမျက်နှာကို မှတ်မယ်'} onClick={markPage}><Icon name="pin" size={17}/><span>{bookmark?.id===currentId?'မှတ်ထားပြီး':'မှတ်မယ်'}</span></button><button type="button" className="book-position" onClick={()=>setContents(true)} aria-label="Choose book page">{singlePage?mm(index*2+1+mobileSide):`${mm(index*2+1)}–${mm(index*2+2)}`} <span>/ {mm(total)}</span></button><button type="button" aria-label={index===spreads.length-1&&(!singlePage||mobileSide===1)?'Close book':'Next book spread'} disabled={Boolean(turn)} onClick={forward}><Icon name="arrow" size={20}/></button></nav>:null}
</main>
  {!open?<div className="book-cover-footer">{returning?<>{visited.has('closing')?<p className="book-cover-finished">တစ်ခေါက် ဖတ်ပြီးပါပြီ။</p>:null}<div className="book-return-paths">{bookmark?<button type="button" className="book-resume" onClick={()=>go(bookmark.id,bookmark.side)}><Icon name="pin" size={15}/> မှတ်ထားတဲ့နေရာ · {spreads.find(item=>item.id===bookmark.id)?.title}</button>:null}{lastRead?<button type="button" className="book-resume" onClick={()=>go(lastRead.id==='closing'?'opening':lastRead.id,lastRead.id==='closing'?0:lastRead.side)}>{lastRead.id==='closing'?'ပြန်ဖတ်မယ် · အစကနေ':`ဆက်ဖတ်မယ် · ${spreads.find(item=>item.id===lastRead.id)?.title}`}<Icon name="arrow" size={15}/></button>:null}</div></>:<p className="book-cover-hint">အချိန်ခဏလေး ယူပြီး၊ တို့စာအုပ်လေးကို ဖွင့်ကြည့်ပါ။</p>}</div>:null}
  {letterId?<LetterReader letters={readerLetters} letterId={letterId} onSelect={setLetterId} returnLabel="စာအုပ်ဆီ ပြန်သွားမယ်" onClose={()=>setLetterId(null)}/>:null}
  {envelope&&!book3d?<EnvelopeLetter letter={letters.find(letter=>letter.id==='anniversary')} returnLabel={envelope==='room'?'အခန်းဆီ ပြန်မယ်':'စာအုပ်ဆီ ပြန်သွားမယ်'} onClose={()=>setEnvelope(null)}/>:null}
  {keepsake?<KeepsakeDeck story={story} letters={letters} onClose={()=>setKeepsake(false)} onOpenLetter={id=>{setKeepsake(false);if(id==='anniversary')setEnvelope('book');else setLetterId(id);}}/>:null}
  {contents?<Dialog title="မာတိကာ" subtitle="ဒီစာအုပ်ထဲမှာ" onClose={()=>setContents(false)} wide><div className="book-contents">{spreads.filter(item=>item.kind!=='closing').map(item=>{const position=spreads.indexOf(item);return <button type="button" key={item.id} onClick={()=>go(item.id)}><span>{item.title}</span><span>{position*2+1}</span></button>;})}<h3>တို့ရေးပို့ခဲ့တဲ့စာတွေ</h3><p className="book-small">{STORY_COPY.messageCount(sourceMonths,sourceLetters)}</p>{story.years.map((year,index)=>{const months=story.months.slice(index*12,(index+1)*12).filter(month=>month.messageA||month.messageB);return months.length?<section key={year.number}><h3>{year.title}</h3><div className="book-month-index">{months.map(month=><button type="button" key={month.number} onClick={()=>openMonthFirstLetter(month.number)}><span>လ {mm(month.number)}</span><small>{dateLabelMm(monthDate(story.startDate,month.number))}</small></button>)}</div></section>:null;})}</div></Dialog>:null}
  {puzzleOpen?<Dialog title="နံရံက ပဟေဠိ" subtitle="ပုံလေးကို တစ်စစီ ပြန်ဆက်ကြမယ်" wide onClose={()=>setPuzzleOpen(false)}><JigsawPuzzle photoPicker={<PuzzlePhotoPicker photos={photos} value={puzzle.id} onChange={setPuzzleChoice}/>} key={puzzle.id} photo={puzzle} size={3} onContinue={()=>setPuzzleOpen(false)} continueLabel="အခန်းဆီ ပြန်မယ်"/></Dialog>:null}
  {scratch?<Dialog title="ခဲခြစ်ကတ်လေး" subtitle="စာအုပ်စင်က ကတ်လေးပါ — ခံစားချက်တစ်ခုကို ရွေးပြီး ခဲနဲ့ ခြစ်ကြည့်ပါ" wide onClose={()=>setScratch(false)}><ScratchCard story={story}/></Dialog>:null}
  {editor?<Suspense fallback={<p role="status" className="story-toast">Editor ကို ဖွင့်နေပါတယ်…</p>}><StoryEditor story={story} initialSection={editor} initialMonth={selectedMonth} initialYear={selectedYear} onSave={save} onClose={()=>setEditor(null)}/></Suspense>:null}
  {album?<Dialog title={album.title} subtitle={`${album.collection.length} photographs`} wide hideClose onClose={()=>setAlbum(null)}><PhotoAlbum collection={album.collection}/></Dialog>:null}
  {photo?<Dialog title="အမှတ်တရပုံတစ်ပုံ" wide onClose={()=>setPhoto(null)}><WatercolorPhoto photo={photo} alt="ရွေးထားသော အမှတ်တရပုံ"/></Dialog>:null}

  {notice?<div className="story-toast" role="status"><span>{notice}</span><button aria-label="Dismiss message" type="button" onClick={()=>setNotice('')}><Icon name="close" size={17}/></button></div>:null}
  </div>
 </div>;
}
