# Anniversary gift: competitor analysis and assumption map

Prepared: 2026-11-29. Scope: a personal anniversary gift web app, currently in ideation. This is a comparison of experience patterns, not a commercial market-entry study. No concept, recipient preferences, stack, deadline, budget, or privacy approach has been confirmed.

## Evidence rules

- Fact: a feature described in a named first-party source. This confirms the description exists; it does not prove implementation quality, user satisfaction, security, or popularity.
- Inference: our interpretation of how a pattern might serve this gift.
- Assumption: a claim about this recipient or project that still needs evidence.
- Research sources and access limitations are recorded in [anniversary-competitors.md](anniversary-competitors.md).

## Comparison of researched services

Facts are from each service's public description, checked 2026-11-29; the final column contains our interpretation, not measured product performance.

| Reference | Described experience | Useful lesson / tradeoff for this gift |
|---|---|---|
| [Love Letter](https://loveletter.page/) | Story, scrapbook, episodes or newspaper; photos, voice and Open When notes; preview then send a browser link. | Strong reference for authored storytelling. Several formats do not remove the need to select meaningful content. |
| [2luv](https://www.2-luv.com/en) | Envelope opening, letter, selected memories/photos, places, dreams and song; unfilled sections are hidden. | One opening ritual and only relevant sections can feel complete; extra sections require authentic material. |
| [Monthsary](https://monthsary.com/) | Letter, photos and song with themed openings such as scratch card or Polaroid; link/QR sharing. | A distinctive first interaction can carry a compact gift. Long-term retention needs an explicit decision. |
| [loveletter.digital](https://loveletter.digital/) | Classic envelope or staged story, optional timeline/quiz/media, and separate Open When products. | Choose the visit rhythm before combining modules; breadth is not a requirement. |
| [Between](https://between.us/) — adjacent app | Ongoing chat, shared photos/notes, dates and calendar. | Inspiration for an archive after the anniversary, with greater ongoing scope than a one-time surprise. |
| [Paired](https://support.paired.com/en/articles/164632-what-is-paired) — adjacent app | Daily conversations and shared activities; [answer to unlock a partner response](https://www.paired.love/improve-communication). | Optional mutual questions can support participation; a recurring ritual needs both people's interest. |

Across this small selected sample, photos, personal words, reveal interactions and browser-link delivery recur in direct gift services. This is a sample-level observation, not a claim about market share or universal preferences. Our opportunity is to curate content and pacing specifically for this recipient; we have not established a market-wide feature gap.

## Independent builder examples

| Example | Fact from its own README | Inference for our project |
|---|---|---|
| [Timeless Love](https://github.com/Navaneeth223/timeless-love-anniversary-app) | Describes a guided creator for names, photos, music, letters and timelines; unlock modes; link sharing; local drafts and JSON backup. Documents React + Vite, Tailwind and Framer Motion. Warns that very long links with embedded media can break. | A finished recipient experience and reliable media delivery matter more to this one-off gift than a reusable creator dashboard. The README provides an implementation pattern, not evidence of suitability for this recipient. |
| [Anniversary Memory Game](https://github.com/zawlinhtay-mm/Anniversary-Memory-Game) | Describes 10 timed questions, meme interstitials, confetti, a spinning wheel and music controls. Documents React, TypeScript and Vite. | Game-led pacing could fit a playful recipient. Timers and correct/wrong feedback could also interrupt the emotional flow; this is a design risk to test, not an observed user complaint. |

Checked 2026-11-29. Neither project was installed or tested. These stacks are examples, not selected requirements.

## Provisional recommendation

Begin with **The Story of Us + a small Open When collection** as a proposal for discussion. This is not a confirmed selection. Keep **Our Little World** as a possible later presentation style if the recipient enjoys exploration and the schedule allows it.

Proposed first-visit flow: personal invitation → 5–7 selected memories → one optional playful interaction → letter or user-controlled voice message → one concrete future plan. Target a comfortable 3–5-minute first reading; this duration is an AI-suggested design target, not a benchmark from research. Allow direct return to memories and letters.

Proposed essentials: supplied personal words and photos; readable phone layout; an optional audio control; easy navigation; a deliberate ending; an agreed audience and access approach. Optional later additions: 3 Open When letters, a simple quiz with skip, one shared-plan card. Delay 3D, complex unlocking, accounts, daily streaks, AI-generated personal letters and a multi-template creator until a specific need justifies them.

## Assumption map

Decision: which small experience to prototype before committing to a full anniversary gift. All rows below are **[AI-SUGGESTED, VALIDATE THIS]**, not supplied recipient preferences. Importance measures the consequence of being wrong. Recipient-specific evidence is **none** for all rows; examples elsewhere in the market do not establish this recipient's preferences.

| ID | Testable assumption | Type | Role | Importance | Named evidence / strength | Action |
|---|---|---|---|---|---|---|
| A1 | The recipient would prefer a short personal story and letter to a game-led gift. | Desirable | Recipient | High | None | Test first |
| A2 | The recipient can reach and read the main letter on their phone without help. | Usable | Recipient | High | None | Test first |
| A3 | The intended audience and recipient are comfortable with the selected photos and letters being hosted using the proposed access method. | Ethical | Both partners | High | None | Resolve before publishing |
| A4 | The creator can supply 5 meaningful memories and a personal letter before the agreed deadline. | Feasible | Creator | High | None; deadline unknown | Inventory first |
| A5 | Hosting and ongoing access can fit the creator's chosen budget and maintenance effort. | Viable | Creator | High | None; budget unknown | Define constraints |
| A6 | The recipient would return to at least one Open When letter after the anniversary. | Desirable | Recipient | Medium | None | Optional experiment |
| A7 | A spatial or 3D world adds enough enjoyment to justify its extra interaction and build effort. | Desirable / Feasible | Both partners | Low for the initial gift | None | Park |

| Importance | Strong evidence | Weak or no evidence |
|---|---|---|
| High | None yet | A1–A5: establish before committing |
| Medium | None yet | A6: optional |
| Low | None yet | A7: park |

### Top three and change conditions

1. **A1 — emotional fit.** Compare a static story sample and a game sample with what the creator actually knows about the recipient's past choices. If suitable without spoiling the surprise, ask a neutral preference question. **Change condition:** known behavior or a clear preference favors games; choose a playful flow or hybrid instead. No preference evidence means keep the recommendation tentative.
2. **A2 — independent phone use.** Once a prototype is authorized, try the opening and main-letter path on the intended phone/browser, including muted audio and reduced motion. A proxy test can check navigation but cannot establish emotional preference. **Change condition:** the reader needs instructions or cannot get to the letter; simplify navigation and remove mandatory gates.
3. **A3 — audience and access.** Agree what content may be hosted, who may view it, and the required access restriction. **Change condition:** either person is uncomfortable with the proposed exposure; remove sensitive material, change access/delivery, or use an offline gift. An unlisted URL alone should not be treated as access control.

Next useful step: inventory available content and known recipient preferences, then choose between a story-led and playful prototype. No app implementation or publication is authorized by this research report.
