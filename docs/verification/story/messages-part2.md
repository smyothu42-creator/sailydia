# Message transcription — sources 14–27

Applied the local `research` skill to the user-supplied primary screenshots. This delegated source-transcription task was performed directly; no further agents or external upload were used. Inspected each of the 14 source files with `view_image`. Output: `src/messages-part2.json` (21 message records).

## Coverage and source evidence

Source folder: `/Users/saimyothu/Downloads/photos/messages/`. Each JSON record retains its absolute primary-source path. The indices below refer to `message-sources.json` → `unique` (zero-based).

| Index | Source basename | Coverage |
| --- | --- | --- |
| 14 | photo_2026-11-30_06-34-19_357766.jpg | A and B October 2025 greetings; decimal-style header, outgoing mixed digits |
| 15 | photo_2026-11-30_06-34-19_357767.jpg | A and B September greetings; A explicitly 2yr 9month |
| 16 | photo_2026-11-30_06-34-19_357768.jpg | Same A/B September passages as index 15; no duplicate output |
| 17 | photo_2026-11-30_06-34-19_357769.jpg | B August greeting |
| 18 | photo_2026-11-30_06-34-19_357770.jpg | A August greeting; repeats B from index 17 |
| 19 | photo_2026-11-30_06-34-19_357771.jpg | A and B July greetings |
| 20 | photo_2026-11-30_06-34-24_357772.jpg | A and B June greetings; A explicitly 2 year 6 month |
| 21 | photo_2026-11-30_06-34-24_357773.jpg | A and B May greetings |
| 22 | photo_2026-11-30_06-34-24_357774.jpg | A and B April greetings |
| 23 | photo_2026-11-30_06-34-24_357775.jpg | A and B March greetings; A explicitly 2yr 3months |
| 24 | photo_2026-11-30_06-34-24_357776.jpg | A and B February greetings; A explicitly 2yr 2 month |
| 25 | photo_2026-11-30_06-34-24_357777.jpg | Complete B January greeting; top A fragment continued/completed in next source |
| 26 | photo_2026-11-30_06-34-24_357778.jpg | Complete A January greeting, explicitly 2yr 1month; B partial repeat of index 25 |
| 27 | photo_2026-11-30_06-34-24_357779.jpg | Complete A 2 years greeting; B top fragment cropped and under search overlay, not independently transcribed |

## Interpretation and limitations

- A is the outgoing/right purple bubble; B is the incoming/left dark bubble, as directed. Reaction chips, search highlights, ordinary chat, greetings such as “Morning”, quoted previews and stickers are excluded.
- Month numbers are assigned only where the letter explicitly states years and months (or 2 years): 33, 30, 27, 26, 25 and 24. Decimal-style `2.10`, `2.9`, `2.8yrs` etc are preserved, with `monthNumber: null`; paired same-screenshot letters can provide contextual candidates, but those are identified as uncertain rather than silently treated as explicit units.
- Screenshot line wrapping is reflowed, preserving visible words; greeting/body paragraph breaks are editorial where the original bubble has no blank line. This avoids splitting Burmese words across website lines.
- Exact repeated passages across 357767/357768, 357769/357770, and 357777/357778 are represented once. Continued portions were taken from whichever screenshot exposes the complete bubble.
- Top B fragment in 357779 is excluded because it is incomplete/obscured. Check adjacent source 357780 for the full B anniversary letter. No cropped text was reconstructed from relationship chronology.
- Small punctuation, decorative repeated colon-like marks and certain phrases are uncertain. Each affected record has an `uncertainty` note. Specifically, review A 357775's opening after Lydia and A 357778's phrase before “သေချာ”; these provisional visual readings must not be presented as author-verified transcription. Emoji heart-hand glyph variants may render differently.
- `partial: false` means the selected message bubble is complete within these sources, not that its wording has been confirmed by the author. Unknown text is never filled using fabricated memories or inferred relationship details.
- No dates are inferred from export filenames. No recipient preferences or real-world events are inferred. No screenshot assets are copied into website public files.

## Focused second visual pass

Re-inspected source files 357770, 357771, 357773, 357774, 357775, 357776, 357778 and 357779 directly with `view_image`. Rejoined the screen-wrap splits in `နေမြန်` (A 357770) and `အရင်` (A 357771), keeping the greeting/body paragraph break before the full word. Moved A 357774’s paragraph break before the body instead of between `စိတ်အရမ်း` and `မညစ်ပဲ`. Source 357774 clearly shows `ပေါ့ပေါ့ပါးပါးနေပါ`; corrected the earlier `နေပေါ့` reading. Its incoming letter has only one `ချစ်` before `တယ်`, so the transcription’s extra `ချစ်` was removed.

The uncertain phrases in A 357775 and A 357778, and the final vocative diacritic in A 357773, could not be resolved confidently on this second pass. They remain explicitly provisional; no grammatical reconstruction or missing phrase was invented. Month mapping, message coverage and source paths were not changed. JSON syntax validation passed after these corrections.
