export const PRIZE_LIBRARY=[
 {id:'hot-pot',label:'Hot Pot',art:'/illustrations/prize-hot-pot.webp'},
 {id:'cardigan',label:'အကျီ',art:'/illustrations/prize-cardigan.webp'},
 {id:'mala',label:'မာလာရှမ်းကော',art:'/illustrations/prize-mala.webp'},
 {id:'noodles',label:'ခေါက်ဆွဲပြုတ်',art:'/illustrations/prize-noodles.webp'},
];
export const PRIZE_NAMES=PRIZE_LIBRARY.map(item=>item.label);
export const CHALLENGE_SECONDS=30;
export const CHALLENGE_WINS_KEY='anniversary-puzzle-challenge-wins-v1';
export function prizeArt(label){return PRIZE_LIBRARY.find(item=>item.label===label)?.art||'';}
export function challengeRemaining(deadline,now){return Math.max(0,Math.ceil((deadline-now)/1000));}
export function canWinChallenge({phase,deadline,now,complete,usedAnswer=false}){return phase==='running'&&complete&&!usedAnswer&&now<deadline;}
export function choosePrize(prizes,random=Math.random){return prizes.length?prizes[Math.min(prizes.length-1,Math.max(0,Math.floor(random()*prizes.length)))]:null;}
