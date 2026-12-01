# Message transcription — part 1

Inspected all 14 unique screenshots at manifest indices 0–13 locally with `view_image`. No external OCR or upload was used. Extracted 22 primary anniversary messages; ordinary greetings, reactions, sticker text and unrelated follow-ups were excluded.

Each JSON row retains source paths as an array. Exact repeated messages from 357752/357753 are recorded once with both sources. The March outgoing message overlaps 357760/357761; the fully visible 357760 version was retained. The December incoming message overlaps 357763/357764; the fully visible 357763 version was retained.

Month numbers are assigned only where a heading explicitly supplies year/month units (or whole years). Shorthand-only headings such as 3.11 and 3.4 remain `null`, even when an adjacent message makes the likely interpretation apparent; this context is recorded in uncertainty. The source wording “3.6 years” and “3.5 year” is retained rather than silently interpreted as years plus months.

Paragraph/line breaks follow visible bubble wrapping because screenshots do not reliably distinguish soft wraps from authored paragraph breaks. Burmese wording and emojis were manually transcribed, but several small colloquial phrases require review; those rows identify the uncertain phrase explicitly. No missing/cropped text was invented. The outgoing 2yr11m message (357765) is partial because its bottom is covered/cropped. Unreliably legible phrases are marked […] as editorial omissions and their rows are partial. This marker is not source text. Other uncertain small words remain flagged and should be reviewed before being presented as exact personal quotations.

No relationship date was derived from screenshot timestamps. With the supplied 2022-12-01 anchor, explicit 3yr11months maps to month 47; 3yrs10months to 46; 3yrs8months to 44; 3years3months to 39; 3yr2months to 38; 3yrs to 36; 2yr11m to 35.

## Local visual cross-check

A second visual pass reviewed 357755, 357758, 357760, 357761, 357764 and 357765. Enlarged local copies of 357760/357761/357765 were inspected without external OCR or upload. No month mappings changed.

- A 357758: restored clearly visible `နေပေးပါဦး` (rather than `နေပါဦး`).
- B 357761: restored `ငြီးငြူသမျှ` from the previously omitted first body phrase; this complete bubble is no longer marked partial.
- A 357764: restored `အကုန်လုံးတွေး` before `ပေးခဲ့တဲ့အတွက်`; this complete bubble is no longer marked partial.
- A 357765: restored the visible opening `မဟက်ပြီးအောင်လုပ်မိလို့` and the later `တဲ့` before Lydia. The opening appears to be nonstandard/colloquial spelling, so its exact reading remains recorded in uncertainty. The obscured lower ending remains partial; it was not reconstructed.
- B 357765: restored visible `ဖိ` in `အလုပ်ကြီးပဲဖိပြီးတော့`. The parenthetical ending remains omitted because its spelling is not reliably clear.
- A 357760: the phrase immediately following `လိုအပ်` remains unresolved, even enlarged. The editorial omission and partial flag remain.
- A 357755: the small final mark on `တွေ့` remains visually plausible; no correction was made from grammar or context alone.

These updates supersede the earlier statement that every marked phrase is still omitted. Complete-bubble status and residual uncertainties are recorded per JSON row.
