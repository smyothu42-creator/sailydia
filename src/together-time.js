// Calendar totals in the couple's home timezone; the supplied start is a date.
const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Yangon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
export function togetherTime(startDate,now=new Date()){
 const start=/^(\d{4})-(\d{2})-(\d{2})$/.exec(startDate||'');if(!start)return null;
 const p=Object.fromEntries(parts.formatToParts(now).map(item=>[item.type,item.value]));
 const [y,m,d]=start.slice(1).map(Number),today=Date.UTC(+p.year,+p.month-1,+p.day),origin=Date.UTC(y,m-1,d);
 const days=Math.max(0,Math.floor((today-origin)/86400000));
 let months=Math.max(0,(+p.year-y)*12+(+p.month-m));
 const anniversary=n=>{const year=y+Math.floor((m-1+n)/12),month=(m-1+n)%12;return Date.UTC(year,month,Math.min(d,new Date(Date.UTC(year,month+1,0)).getUTCDate()));};
 if(anniversary(months)>today)months=Math.max(0,months-1);
 return {days,months,years:Math.floor(months/12),extraMonths:months%12,extraDays:Math.max(0,Math.floor((today-anniversary(months))/86400000)),time:today<origin?'00:00:00':`${p.hour}:${p.minute}:${p.second}`};
}
const number=new Intl.NumberFormat('my-MM',{numberingSystem:'mymr'});
export function togetherTimeLabel(info,unit){
 if(!info)return {main:'—',detail:''};
 return unit==='years'?{main:`${number.format(info.years)} နှစ်`,detail:`${number.format(info.extraMonths)} လ · ${number.format(info.extraDays)} ရက်`}:unit==='months'?{main:`${number.format(info.months)} လ`,detail:`${number.format(info.extraDays)} ရက်`}:{main:`${number.format(info.days)} ရက်`,detail:info.time.replace(/\d/g,d=>'၀၁၂၃၄၅၆၇၈၉'[d])};
}
