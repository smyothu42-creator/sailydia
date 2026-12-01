import {journalExcerpt} from './album-journal.js';
export function AlbumJournalQuote({note,compact=false,caption=null}){
 if(!caption&&!note)return null;
 return <figcaption className={`album-journal-caption ${compact?'is-compact':''}`}>
  <span className="album-journal-text">{caption||journalExcerpt(note.text,compact?38:62)}</span>
 </figcaption>;
}
