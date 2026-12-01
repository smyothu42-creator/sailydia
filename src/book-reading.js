import {monthDate} from './story-data.js';

/** A verbatim opening of a supplied letter, closed with an ellipsis only. */
export function letterExcerpt(text,limit=140){
 const clean=String(text||'').replace(/\s+/g,' ').trim();
 if(clean.length<=limit)return clean;
 const clipped=clean.slice(0,limit);
 const sentence=Math.max(clipped.lastIndexOf('။'),clipped.lastIndexOf('.'),clipped.lastIndexOf('!'),clipped.lastIndexOf('?'));
 let cut=limit;
 if(sentence>=limit*.55)cut=sentence+1;
 else{const space=clipped.lastIndexOf(' ');if(space>=limit*.55)cut=space;}
 if(cut<clean.length&&/[\uD800-\uDBFF]/.test(clean[cut-1]))cut-=1;
 return `${clean.slice(0,cut).trimEnd()}…`;
}

// Preserve every supplied character and its review flag in the optional reader.
export function readingLetters(story){
 const letters=[];
 for(const month of story.months){
  for(const [side,field,review,from,to] of [[0,'messageA','reviewA',story.nameA,story.nameB],[1,'messageB','reviewB',story.nameB,story.nameA]]){
   if(month[field])letters.push({id:`month-${month.number}-${side}`,spreadId:`month-${month.number}`,side,from,to,date:monthDate(story.startDate,month.number),text:month[field],review:month[review]===true,draft:false});
  }
 }
 if(story.anniversaryMessage)letters.push({id:'anniversary',spreadId:'anniversary',side:1,from:story.nameA,to:story.nameB,date:story.anniversaryDate,text:story.anniversaryMessage,review:false,draft:story.anniversaryDraft,title:story.anniversaryTitle});
 return letters;
}
