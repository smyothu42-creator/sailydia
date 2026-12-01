# Our little world: prototype direction

## Confirmed scope
The user authorized implementation and a local browser run of the previously discussed concepts. This supersedes ideation-only status. Real names, dates, photos, letters and recipient preferences have not been supplied. This is a combined concept demo, not a validated recipient choice. No hosting/publication is requested.

## Design target
- Palette: desk blue #e8eff2, ink navy #243b4a, muted ink #536873, paper #fffdf7, rose interaction accent #a94150, hairline #c8d3d9.
- Type: Georgia for expressive English titles; system sans with Myanmar font fallbacks for readable Burmese body text. No external font dependency.
- Layout: full-width quiet header, generous two-column opening, left-aligned story, tactile paper envelope at right. Selected memories are paper photo frames. Letters use envelope folds. The little world is an illustrated SVG landscape with accessible HTML destination controls.
- Shape rules: 8px controls/inputs, 16px enclosed task surfaces, paper edges 2px; circles only for seals and map pins.
- Signature: opening the envelope reveals the personal letter in a semantic dialog. No forced quiz gate or autoplay audio.

Desktop sketch:
```
brand             section navigation             edit
----------------------------------------------------
A little world,        photo     photo
just for us.             [ envelope ]
intro + open letter
----------------------------------------------------
Every little moment matters.          filters
[ memory ]       [ memory ]       [ memory ]
letters -> world -> quiz -> future -> music
```
Mobile: stacked hero with envelope still visible, horizontally scrollable section navigation, memory frames in a single column, map destinations also available as a vertical list, full-width form controls.

## Research lessons
Existing notes: ../research/anniversary-competitors.md. Inspected Love Letter's Our Story template page in the browser: clear title, direct preview action, linear story section order. Adopt deliberate opening and selective content; do not copy branding or stock relationship narratives. No Uizze paid service was used.

## Review of the plan
The initial direction avoids the common warm-cream/terracotta gift template and repeated generic cards. Blue is the desk material; warm paper is reserved for the letter. Repeated numbering only indicates actual story/quiz steps. Illustrations are identified as sample artwork, never represented as real memories.

## Prototype experiment (discovery-process, scaled to this personal request)
Hypothesis: a short story plus optional letters/play offers a useful way to compare the earlier ideas. Evidence from recipient: none. This implementation is the experiment artifact, not a passed discovery result. Review emotional fit, availability of authentic content, phone navigation, and audience/privacy before a real gift launch. No interviews or market validation are claimed.

## Verification plan
Production build; desktop and narrow mobile render inspection; envelope open/close and Escape/focus return; letter read status; memory filters/detail; map destinations; quiz answer, skip and restart; future plan add/complete/remove; creator required field recovery, save/reload; backup import error and recovery; audio explicit play/pause; no external requests required for recipient content. Persist versioned data locally with validation and recoverable errors.
