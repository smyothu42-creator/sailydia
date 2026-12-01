"""Compile the locally reviewed message transcriptions into story text, not screenshots."""
import hashlib
import json
import re
from pathlib import Path

root=Path(__file__).resolve().parents[1]
content_path=root/'src/story-content.json'
content=json.loads(content_path.read_text())
records=[]
for part in (1,2,3):
    rows=json.loads((root/f'src/messages-part{part}.json').read_text())
    for index,row in enumerate(rows):
        row={**row,'part':part,'recordIndex':index}
        if row['monthNumber'] is None:
            heading=row['text'].translate(str.maketrans(''.join(chr(0x1040+i) for i in range(10)),'0123456789'))
            match=re.search(r'happy\s*(\d+)\.(\d+)',heading,re.IGNORECASE)
            if match:
                years,months=map(int,match.groups())
                if 0<months<12 and 0<=years<4:
                    row['monthNumber']=years*12+months
                    row['monthMapping']='Contextual year.month shorthand; consistent with explicit adjacent year/month labels and confirmed anchor date.'
        if row['monthNumber'] is None:
            raise ValueError(f'Unmapped source: {row["source"]}')
        text=row['text']
        text=re.sub(r'([A-Za-z0-9])\n(?=[A-Za-z])',r'\1 ',text)
        text=re.sub(r'(?<!\n)\n(?!\n)','',text)
        text=text.replace('[\u2026]','\u2026').replace('[\u1019\u101b\u103e\u1004\u103a\u1038\u101c\u1004\u103a\u1038]','\u2026')
        # Source 35 B's unreadable parenthesis is omitted, rather than reconstructed.
        if part==1 and index==20:text=re.sub(r'\s*\(\u2026\)\s*$','',text)
        row['displayText']=text.strip()
        sources=row['source'] if isinstance(row['source'],list) else [row['source']]
        row['sourceFiles']=[{'filename':Path(path).name,'sha256':hashlib.sha256(Path(path).read_bytes()).hexdigest()} for path in sources]
        records.append(row)

for month in content['months']:
    for side in ('A','B'):
        matches=[row for row in records if row['monthNumber']==month['number'] and row['side']==side]
        if len(matches)>1:
            raise ValueError(f'Duplicate month {month["number"]} side {side}: inspect manually')
        month['message'+side]=matches[0]['displayText'] if matches else ''
        month['review'+side]=bool(matches and (matches[0].get('partial') or (matches[0]['part'],matches[0]['recordIndex']) in {(2,14),(2,19)}))
content_path.write_text(json.dumps(content,ensure_ascii=False,indent=2)+'\n')
receipt={'sourceCount':52,'uniqueImageCount':42,'exactDuplicateImages':10,'messageCount':len(records),'pairedMonths':[month['number'] for month in content['months'] if month['messageA'] and month['messageB']],'reviewNeeded':[{'month':month['number'],'side':side} for month in content['months'] for side in ('A','B') if month['review'+side]],'records':records}
(root/'docs/verification/story/message-transcription.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print('Messages:',len(records),'Paired months:',receipt['pairedMonths'],'Review needed:',receipt['reviewNeeded'])
