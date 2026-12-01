# Anniversary Gift Web App

## Project context

This project is a personal anniversary gift web app running locally with React + Vite + Three.js. The current requested concept is a realistic interactive physical book. Earlier house, scrolling editorial and cinematic directions were superseded. `src/main.jsx` mounts `BookApp`; older implementations remain historical. Publishing has not been requested.

Confirmed start date: 2022-12-01; fourth anniversary: 2026-12-01. All 193 supplied photos are bundled locally. 64 messages from 32 available monthversaries were transcribed from the supplied screenshots; five letters retain uncertainty notes. The anniversary letter is explicitly labeled an editable newly written draft. Photo grouping by year is provisional and user-authorized. Do not claim precise photo chronology or invent relationship events. See `README.md`, `docs/design/story.md`, and `docs/verification/story/message-transcription.json`.

The authored Three.js book has hinged cover movement, curved pages, page-turn controls/dragging, inspection views, bookmarks/resume, paired letters and a jigsaw puzzle. The first visit opens with a short watercolor intro card (auto-advance after a few seconds or tap/key to skip, reduced-motion aware, stored as seen) before the room overview, with the closed book on the desk and the keepsakes in place. When the card leaves, the room is revealed under a beige watercolor paper wash: holes clear the desk and book first, then the lamp, clock, bookshelf, window, pictures, polaroids, gramophone, crate and cabinet, then the walls and floor, while the camera pulls back; returning visitors get the same reveal and reduced motion goes straight to the overview. After the book has been opened, the cover offers resume, bookmark and a "လွမ်းတဲ့အခါ ဖတ်ဖို့" keepsake deck (day counter plus verbatim excerpts from supplied letters). There is no menu and no progress readout. The reading view has no room-return or lamp buttons: tapping the bare desk outside the album or pressing Escape runs a 1.9-second camera outro back to the room and keeps the current spread. Dragging does not dismiss; reduced motion returns directly. The reading path is a dedication with one photograph and the elapsed-day count above it, then one spread per year titled as a four-year photo journey (`ဒီလေးနှစ်၊ ထိုနှစ်ယောက်။` with the small line `ပုံရိပ်တွေရဲ့ လေးနှစ်ခရီး`): one large photograph and five smaller prints, the year heading, its monthversary line and an album link that opens every photo of that year. The right page is a three-row print grid with unframed prints, wide margins and sparse captions: two prints carry a single tappable caption block (month date, a two-line excerpt, an underlined source line) that opens the full letter, and the five prints flex to the page height so none clip at desktop, laptop or phone sizes; on phones the prints form the second single page of the year spread. A two-spread letters index follows at the end, listing every supplied letter by year and month with the monthversary letters and photos, and its desk note points to the anniversary envelope on the desk. No month has a page of its own; the reader's previous/next moves through all letters. A pause spread and a quiet closing spread follow, and the anniversary letter itself lives in the sealed envelope on the desk rather than on a spread: tapping it keeps the view on the desk. The camera comes down to the envelope, the flap turns away, and the letter sheet slides out of the envelope to be read there. Dragging the view looks around the desk. It does not become a second book. The room itself holds three keepsakes: a pencil scratch card standing on the bookshelf, a framed jigsaw painting of the puzzle photo on the back wall, and a wind-up gramophone on a round side table; each opens by clicking it directly in the room overview, with a labelled row that appears only when keyboard focus enters the room controls. A crate of two record sleeves stands beside the gramophone; each sleeve selects one of the two requested songs (`music-0`–`music-1`): Just the Two of Us and Perfect. Local synthesized melodies and automatic local fallback are rejected by the latest user instruction. The room is dressed with a curtained window and a wire on the left wall holding four polaroids drawn only from already-supplied photos; the chair is left bare after the throw over its back was removed at the user's request. The closing back pocket keeps the full album, editor and inspection and points to those room keepsakes. The shelf scratch card now uses an in-room 1.9-second camera approach and return rather than a modal: its live scratch paper stays on the physical shelf card; its return button or Escape returns to the overview, and reduced motion switches directly. The scratch card reveals newly written, clearly labeled draft notes for five feelings (လွမ်းတဲ့အချိန်, စိတ်ကောက်တဲ့အချိန်, ငိုချင်တဲ့အချိန်, အိပ်မပျော်တဲ့အချိန်, ဝမ်းသာတဲ့အချိန်); they are authored drafts, not transcriptions of the supplied monthly letters, and scratching works with pointer, touch or a keyboard-friendly reveal button. Six locally generated watercolor illustrations (moodboard direction) decorate the dedication, year headings, pause, closing and keepsake deck, and hang in the room. Album and lightbox photos have an on-demand watercolor view computed in-browser; personal photos are never uploaded. Tripo probes returned MISSING; no API model generation or paid task occurred. Local editing and JSON backups are available. YouTube embeds are user-requested. The latest fix verified real unmuted playback with advancing media time for both songs; physical speaker output was not independently recorded.

Communicate in Burmese by default, keeping technical names in English where helpful. Keep discussion warm, concrete, and concise. Reuse supplied answers and distinguish suggestions from confirmed requirements.

## Working principles

- Follow the current user request and keep work proportional to the task. Do not start building solely because ideas were discussed.
- Read relevant existing files before changes. Choose architecture and dependencies when implementation scope is known.
- Design for phones, accessible typography, keyboard interaction, visible focus, comfortable touch targets, and reduced motion. The latest user request asks for music immediately on entry. Attempt YouTube autoplay at app startup for Just the Two of Us and Perfect only. Do not play local synthesized melodies. Retry blocked playback on the first interaction and retain an explicit Play/Pause control.
- Treat letters, photos, recordings, names, and dates as personal content. Use clearly identified placeholders until supplied; never invent real memories or relationship details.
- Keep secrets out of source and public assets. Confirm the intended audience and privacy requirements before publishing personal material. Follow authorization already given in the conversation.
- Verify affected behavior and inspect rendered UI for visual changes. Report checks actually completed and any limitations. Keep documentation accurate and proportionate.

## Project skills

The original 20 skills in `.agents/skills/` were copied from the Forge project's local skill collection, including complete supporting files and dereferenced local links. The additional `competitors` skill was installed from `coreyhaines31/marketingskills` (`skills/competitors`), bringing the total to 21. `.agents/skills-provenance.json` records their sources and verification. `skills-lock.json` preserves Forge's upstream metadata for its three package-installed skills; it does not enumerate the entire local collection.

Read a skill's `SKILL.md` before applying it, then load only relevant supporting files. Select the smallest useful set. Installation alone does not invoke a skill or authorize external actions. Forge's fitness rules, branding, storage architecture, and deployment configuration do not apply to this project.

### Discovery and ideation

- `discovery-process`: End-to-end discovery when requested.
- `problem-framing-canvas`: Frame the recipient, context, desired experience, and constraints.
- `problem-statement`: Describe a clear user need.
- `discovery-interview-prep`: Prepare non-leading discovery questions.
- `opportunity-solution-tree`: Compare possible experiences against the desired outcome.
- `customer-journey-map`: Map the recipient's experience.
- `customer-journey-mapping-workshop`: Run a requested journey workshop.
- `survey-design-advisor`: Design a survey when needed.
- `usage-data-investigation`: Investigate actual usage evidence.
- `discovery-habits-advisor`: Improve ongoing discovery practices.
- `research-synthesis`: Synthesize supplied research with traceable evidence.
- `assumption-mapping`: Identify assumptions worth validating.
- `workshop-facilitation`: Support a guided workshop.

Keep discovery appropriate for a personal gift. Do not require broad market research for a clear personal request or invent interviews, preferences, or validation results.

### Marketing and comparison content

- `competitors`: Create or audit competitor comparison and alternative pages, including evidence-backed public claims and checks for outdated content. Read `.agents/skills/competitors/SKILL.md` when this work is requested; installation alone does not require competitor analysis for this personal gift.

Source: https://github.com/coreyhaines31/marketingskills/tree/main/skills/competitors. The two supplied install commands were identical, so this skill is installed once.

### Design and engineering

- `frontend-design`: New frontend UI and substantial visual changes.
- `ui-taste`: UI implementation, critique, refinement, and visual review.
- `vercel-react-best-practices`: React/Next.js work if that stack is chosen.
- `api-design-principles`: API contracts and backend interface design when needed.
- `security-best-practices`: Explicit security guidance, reviews, or secure implementation within its supported scope.
- `research`: Primary-source research for externally verifiable facts; follow its agent workflow only when applying it to an actual research task.
- `threejs-3d-generator`: Requested 3D asset creation or conversion. Its Tripo workflow requires credentials and potentially paid generation; installing it does not run generation or establish API access.

Additional design guidance is copied to `.agents/references/UI-UX-Pro-Max.md`. It is a reference document, not an installed executable skill. Its referenced search script and data bundle are not included; do not claim those tools ran.

Skills may mention optional companion tools or services. Check actual availability before relying on them, and do not claim access or completed verification without evidence.

## Confirmed soundtrack requirement

The latest user instruction asks for music from the moment the app opens, permits background YouTube playback, and asks that the gramophone record rotate while music is actually playing. This supersedes the modal-only player and earlier no-autoplay requirement. The persistent player starts with YouTube autoplay=1, continues when its controls are collapsed, and uses real playback events to control the record. The latest correction allows only Just the Two of Us and Perfect. No local melody fallback or intro melody is allowed. If YouTube fails, show an honest error, retry control and a direct YouTube link. Browser-blocked audio retries on the first tap/key, and Play/Pause remains available. Reduced motion keeps the record still. No song purchase has been authorized. Requested audio recordings are not bundled. Original embeds returned error 150. Current sources are RHINO official lyric upload `v8oqbWrP1QY` for Just the Two of Us and Lyrics Official lyric upload `XkXgj9XKg6M` for Perfect (not an artist official upload). Real unmuted media time advancement and Pause/Resume were verified in the in-app browser; physical speaker output was not independently recorded. Preserve iframe autoplay/encrypted-media permissions and referrer policy.

## Supplied personal photos

All 193 supplied photos are integrated as local WebP assets, with a paginated album/full-image dialog and selected photos in existing 3D frames. Preserve proportions. Names, captions and relationship dates remain unspecified; never infer event dates from export filenames. Originals remain in the source folder. Photos are not part of JSON backups. No external photo upload or publication was authorized. See `docs/verification/photos/visual-evidence.json`.

Interaction sound effects were removed at the user’s request: no tap, cover/page, envelope or window Foley plays. Preserve the existing YouTube soundtrack and optional rain audio.

The anniversary letter’s visible draft banner was removed at the user’s explicit request. Keep its draft provenance in data/editor/documentation; do not restore that banner on the reading sheet.

The jigsaw prize challenge has a maximum duration of 30 seconds per attempt (latest user request).
