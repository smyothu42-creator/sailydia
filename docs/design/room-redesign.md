# An evening in our little room

## User evidence and replacement authority
The user rejected the scrapbook UI and concept because it felt like a static website and did not place them inside a specific environment. This explicitly authorizes replacing the presentation and navigation. Personal names, dates, images and letters remain unprovided. Existing local drafts must keep working.

Observed incumbent deficits: the dominant first viewport is a heading and CTA; activities are separate scroll sections; the illustrated map opens the same generic content dialog. Object placement does not govern the experience.

## References and interpretation (2026-11-29)
- [Love Letter Our Story](https://loveletter.page/templates/our-story): its official page presents letter, timeline, photo and Open When sections. This was an existing identified reference. It serves authored reading; copying that structure did not meet this user's stated desire for presence.
- [Bruno Simon](https://bruno-simon.com/): the official page invites visitors to drive around and describes camera movement, interaction, audio and mobile controls. This is an adjacent interaction reference, not a romantic gift competitor. Adopt spatial discovery and clear recovery/navigation; not its branding, driving game or asset style. No claim that gift services lack immersive features across their entire products.
- Existing competitor notes continue to own their sourced claims. This redesign is a response to actual user feedback, not an inferred market gap or validated recipient preference.

## Directions considered
1. Night train: windows and carriage compartments make a journey tangible, but imply travel memories not supplied.
2. Planet/constellation: broad exploratory freedom, but small destinations can feel abstract rather than inhabited.
3. A room after sunset (chosen): familiar objects make activities legible, with bounded movement and a clear place to return. Risk: 3D performance and accessibility. Mitigate with on-demand rendering, capped pixel ratio, semantic object controls and a simplified route if WebGL is unavailable.

## Contract
- Thesis: enter a place and interact with meaningful objects. No long home-page scroll.
- Palette: forest #243c35 walls, walnut #684c37 wood, night #101f2a outdoors, amber #e6b872 light/action, ivory #f4ecdd text/paper, sage #7a8c76 cloth. Light sources explain warm/cool variation; no decorative gradients in chrome.
- Type: restrained system sans for controls and Burmese reading; Georgia only for room title and personal letters.
- Layout: a full-viewport room canvas. Quiet corner HUD, semantic object hotspots, compact bottom navigation. Floor, wall, furniture and lighting establish the environment before text.
- Interaction: objects can be clicked/tapped and reached through equivalent labeled buttons. Pointer drag rotates within a safe front-facing angle; zoom is bounded. Selecting an activity moves the camera toward its object then reveals content over the same visible room. Back returns to the room. Escape dismisses. Reduced motion snaps camera to its destination.
- Reach: photo wall -> memories; desk letter -> main letter; shelf envelopes -> Open When; turntable -> explicit audio playback and record rotation; game box -> optional quiz; window -> next plans.
- Reuse: preserve draft schema, creator form, backup controls, editable memories/letters/quiz/plans and no-autoplay behavior. Keep sample content explicit but visually secondary.
- Performance: lazy-load Three.js scene, cap renderer DPR, avoid postprocessing, reuse resources, render when dirty/interaction/playing, pause hidden tabs, dispose GPU objects on unmount. No server, purchased 3D models or new image API account.
- Target: generated realistic room UI image, inspected before visual code. The procedural room is an authored 3D environment; any differences from target will be documented, not hidden by using a screenshot background.

## Checks
Desktop and narrow phone: real rendered room and usable object controls, no page scroll/overflow, all activities/return paths, record playback, creator edit/save compatibility, reduced-motion handling and WebGL failure fallback. Save actual screenshots and hashes. Do not claim physical-device performance or exact pixel matching without evidence.
