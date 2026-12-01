import {useEffect,useRef,useState} from 'react';
import {PRIZE_NAMES,CHALLENGE_SECONDS,CHALLENGE_WINS_KEY,prizeArt,challengeRemaining,canWinChallenge,choosePrize} from './puzzle-challenge.js';
import {Icon} from './components.jsx';
const MAX_WINS=12;
function readWins(){try{const saved=JSON.parse(localStorage.getItem(CHALLENGE_WINS_KEY));return Array.isArray(saved)?saved.filter(win=>typeof win?.prize==='string'&&typeof win?.id==='string').slice(0,MAX_WINS):[];}catch{return [];}}
export function usePuzzleChallenge({photo,size,resetBoard}){
 const [phase,setPhase]=useState('ready'),[remaining,setRemaining]=useState(0),[prize,setPrize]=useState(()=>choosePrize(PRIZE_NAMES)),[history,setHistory]=useState(readWins),[storageError,setStorageError]=useState('');
 const run=useRef({phase:'ready',deadline:0,prize:''});
 useEffect(()=>{if(phase!=='running')return;const update=()=>{const now=performance.now();setRemaining(challengeRemaining(run.current.deadline,now));if(now>=run.current.deadline&&run.current.phase==='running'){run.current.phase='expired';setPhase('expired');}};const timer=setInterval(update,150);return()=>clearInterval(timer);},[phase]);
 function fresh(){const drawn=choosePrize(PRIZE_NAMES);resetBoard();run.current={phase:'ready',deadline:0,prize:drawn};setPrize(drawn);setPhase('ready');setRemaining(0);setStorageError('');}
 function start(){const drawn=run.current.prize||prize;resetBoard();run.current={phase:'running',deadline:performance.now()+CHALLENGE_SECONDS*1000,prize:drawn};setStorageError('');setRemaining(CHALLENGE_SECONDS);setPhase('running');}
 function reset(){fresh();}
 function mayPlay(){const current=run.current;if(current.phase==='running'&&performance.now()>=current.deadline){current.phase='expired';setPhase('expired');setRemaining(0);return false;}return current.phase==='running';}
 function finish(){const current=run.current,now=performance.now();if(!canWinChallenge({...current,now,complete:true}))return;
  current.phase='won';setPhase('won');setRemaining(challengeRemaining(current.deadline,now));setPrize(current.prize);
  const entry={id:crypto.randomUUID(),prize:current.prize,photoId:photo.id,size,seconds:CHALLENGE_SECONDS,wonAt:new Date().toISOString()};
  const next=[entry,...history].slice(0,MAX_WINS);setHistory(next);try{localStorage.setItem(CHALLENGE_WINS_KEY,JSON.stringify(next));}catch{setStorageError('ဆုကို သိမ်းမရပါ။');}
 }
 function answer(){run.current.phase='answer';setPhase('answer');}
 const art=prizeArt(prize);
 const prizeCard=<div className="puzzle-prize-panel" data-phase={phase} aria-label="ဆုလေး">
  {phase==='ready'||phase==='running'?<p className="puzzle-prize-tag">ဒီပုံအတွက် ဆု</p>:null}
  <figure className={`puzzle-prize-card${phase==='won'?' is-won':''}${phase==='expired'||phase==='answer'?' is-missed':''}`}>
   {art?<img src={art} alt="" width="160" height="160"/>:<span className="puzzle-prize-back" aria-hidden="true"><Icon name="gift" size={30}/></span>}
   <figcaption>{prize}</figcaption>
   {phase==='won'?<i className="puzzle-prize-mark" aria-hidden="true"><Icon name="check" size={12}/></i>:null}
  </figure>
  <p className="puzzle-challenge-result" role="status">{phase==='won'?`${prize} ရပါပြီ။`:phase==='expired'?'အချိန်ကုန်သွားတယ်။':phase==='answer'?'အဖြေကြည့်ပြီးပါပြီ။':''}</p>
  {storageError?<p className="puzzle-challenge-error" role="alert">{storageError}</p>:null}
 </div>;
 return {phase,remaining,prize,mayPlay,finish,answer,reset,fresh,prizeCard,controls:<section className="puzzle-challenge" aria-label="ဆုပဟေဠိ" data-phase={phase}>
  {phase==='running'?<div className="puzzle-live-challenge"><p className="puzzle-timer" role="timer" aria-label={`ကျန်တဲ့အချိန် ${remaining} စက္ကန့်`}><strong>{remaining}</strong><span>စက္ကန့်</span></p><button type="button" className="story-text-button" onClick={reset}>ရပ်မယ်</button></div>:<div className="puzzle-challenge-start"><button type="button" className="story-button" onClick={phase==='ready'?start:fresh}>{phase==='ready'?'ဆော့မယ်':'ထပ်ဆော့မယ်'}</button></div>}
 </section>};
}
