/** The reading path is a four-year photo album, a pause, a two-spread letters index and the closing spread. */
export function bookSpreads(story){
 const spreads=[{id:'opening',kind:'opening',title:'အဖွင့်စာမျက်နှာ'}];
 story.years.forEach((year,index)=>spreads.push({id:`year-${year.number}`,kind:'year',title:year.title,index}));
 spreads.push({id:'pause',kind:'pause',title:'ခဏရပ်'});
 spreads.push({id:'letters-1',kind:'letters',title:'စာတွေ မာတိကာ ၁',index:0},{id:'letters-2',kind:'letters',title:'စာတွေ မာတိကာ ၂',index:1});
 spreads.push({id:'closing',kind:'closing',title:'အပိတ်စာမျက်နှာ'});
 return spreads;
}

/** Every supplied month letter, grouped by the year it belongs to. */
export function letterIndex(story){
 return story.years.map((year,index)=>({
  number:year.number,
  title:year.title,
  months:story.months.slice(index*12,(index+1)*12).filter(month=>month.messageA||month.messageB).map(month=>month.number),
 }));
}
export function readBookRoute(hash,spreads){
 if(!hash||hash==='#')return 'cover';
 const id=String(hash||'').replace(/^#book\//,'');
 return spreads.some(spread=>spread.id===id)?id:'cover';
}
