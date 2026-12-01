/** Real letter excerpts beside album prints, never inferred photo dates or events. */
export function albumJournalNotes(story,yearIndex){
 const notes=[];
 for(const [index,month] of story.months.slice(yearIndex*12,(yearIndex+1)*12).entries()){
  const sides=index%2?[1,0]:[0,1];
  for(const side of sides){
   const text=month[side?'messageB':'messageA'];
   if(!text||month[side?'reviewB':'reviewA'])continue;
   const paragraphs=text.split(/\n+/).map(value=>value.trim()).filter(Boolean);
   const body=paragraphs.find(value=>!/^happy\b/i.test(value))||text;
   notes.push({number:month.number,side,from:side?story.nameB:story.nameA,text:body.replace(/\s+/g,' ').trim()});break;
  }
  if(notes.length===3)break;
 }
 return notes;
}
export function journalExcerpt(text,limit=65){
 const graphemes=Array.from(new Intl.Segmenter('my',{granularity:'grapheme'}).segment(text),part=>part.segment);
 if(graphemes.length<=limit)return text;
 const excerpt=graphemes.slice(-limit).join('').trimStart();
 return '…'+excerpt;
}

export function journalPrints(images){
 const hero=images[0];
 const rest=images.slice(1);
 const landscape=rest.filter(photo=>photo.width>photo.height).sort((a,b)=>Math.abs(a.width/a.height-1.5)-Math.abs(b.width/b.height-1.5));
 return {hero,prints:[...landscape,...rest.filter(photo=>!landscape.includes(photo))].slice(0,5)};
}
