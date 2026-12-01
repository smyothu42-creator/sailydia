# A connected anniversary home: navigation and rendering research

Checked **2026-11-29**. Scope: bounded implementation research for the local React + Three.js prototype. The user confirmed a home entrance plus four rooms: rainy café, train lounge, lakeside cabin and observatory. A connecting hall organizes their navigation. This note does not confirm recipient preferences or authorize publishing.

## Evidence and limits

Primary evidence is the installed official `three` package, **0.187.0**, inspected directly in `node_modules/three`, plus W3C pages opened through web research. Three.js manual/deep links returned 404 and its GitHub source returned 503 during this pass. The GitHub links below identify official source counterparts; their remote bodies were not successfully verified. Local file paths and methods identify what was actually checked. No hardware benchmark, external asset purchase, generation API, or architectural/accessibility certification was performed.

## Recommended spatial contract — design inference

The confirmed topology is entrance → hall → rainy café / train lounge / lakeside cabin / observatory, with a return link from every room. Keep one renderer/camera and explicit logical door links. Scene groups may share a house shell or be displayed as bounded room scenes; the planned prototype uses bounded room-to-room scene transitions. Show reachable doorways from each arrival view and preserve entrance/hall as recovery destinations. The navigation approach is an implementation proposal, not a Three.js requirement or validated recipient preference.

Keep all four atmospheres physically legible: café sitting room with rainy window, train lounge with carriage seating/windows, lakeside cabin living space, and observatory study/dome. Shared door proportions, woodwork and warm interior lighting can make these read as one imaginative home. A moving train and fixed home are a deliberate fantasy; do not claim real travel memories.

Use a door activation followed by a bounded scene transition and a clear arrival viewpoint. This does not promise continuous walking, collision detection or collision-free free roaming. If continuous camera paths are added later, route them through explicit doorway waypoints and verify them visually. Separate room navigation from object focus: Back from a letter returns to its room; Back from the room returns to its connecting hall. These are implementation proposals to review visually.

## Verified engineering findings and implications

1. **Pick only actionable, reachable objects.** `Raycaster.intersectObjects()` sorts nearest first and can recurse. Its internal intersection function checks layers but does not check `object.visible`. Therefore hiding another room is insufficient interaction filtering. Keep an explicit current-room/door interaction set; include relevant blocking geometry or perform an occlusion check so objects behind walls cannot activate. Verified: `src/core/Raycaster.js`, methods `intersectObjects` and internal `intersect`. [Official source counterpart](https://github.com/mrdoob/three.js/blob/master/src/core/Raycaster.js)

2. **Load progressively, with failure states.** `Loader.loadAsync()` wraps `load()` in a Promise; `LoadingManager` provides completion/progress/error callbacks. `GLTFLoader` supports Draco and KTX2 integrations, but compression is optional complexity. Proposed sequence: show the procedural entrance first, load the current room, then its adjacent rooms; retain a usable entrance if an optional asset fails. Do not show fabricated percentage progress. Verified: `src/loaders/Loader.js`, `src/loaders/LoadingManager.js`, `examples/jsm/loaders/GLTFLoader.js`. [Loader](https://github.com/mrdoob/three.js/blob/master/src/loaders/Loader.js), [LoadingManager](https://github.com/mrdoob/three.js/blob/master/src/loaders/LoadingManager.js), [GLTFLoader](https://github.com/mrdoob/three.js/blob/master/examples/jsm/loaders/GLTFLoader.js)

3. **Use dirty rendering and bounded animation.** `WebGLRenderer` exposes direct `render()` and documents `setAnimationLoop()` for animation; passing `null` stops that loop. Proposal: render after resize, camera input, asset arrival or content change; animate while moving or while an opted-in effect is active, then stop. Pause decorative motion on hidden tabs. Static reduced-motion mode can render only on changes. Verified: `src/renderers/WebGLRenderer.js`, `render` and `setAnimationLoop`. [Official source counterpart](https://github.com/mrdoob/three.js/blob/master/src/renderers/WebGLRenderer.js)

4. **Cap resolution before adding effects.** Renderer `setSize()` multiplies both buffer dimensions by pixel ratio, so doubling that ratio quadruples pixel count. Start with a capped DPR (for example 1.5), simple materials and limited shadows; tune using real device measurements. `renderer.info` includes geometry/texture counts and per-frame calls/triangles; these are useful diagnostics, not byte-accurate GPU-memory figures. Verified: `WebGLRenderer.js`, `setPixelRatio`/`setSize`; `src/renderers/webgl/WebGLInfo.js`. [Renderer source](https://github.com/mrdoob/three.js/blob/master/src/renderers/WebGLRenderer.js), [Info source](https://github.com/mrdoob/three.js/blob/master/src/renderers/webgl/WebGLInfo.js)

5. **Own and dispose resources explicitly.** The installed `Object3D.dispose()` documentation states that potentially shared geometries, materials and textures need separate disposal. Do not assume removing a room or disposing its group frees everything. Keep shared resources at house scope; dispose room-exclusive resources on eviction, and stop loops/remove listeners/dispose the renderer on React unmount. Verify repeated navigation does not continually increase resource counts. Verified: `src/core/Object3D.js`, `dispose`; `WebGLRenderer.js`, `dispose`. [Object3D source counterpart](https://github.com/mrdoob/three.js/blob/master/src/core/Object3D.js)

## Mobile and motion access

Provide discoverable HTML buttons for each currently reachable doorway and object, alongside canvas interaction. W3C requires equivalent keyboard operation; pointer dragging must not be the only route. Use visible focus and return it to the activating control after closing content. [W3C Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)

Aim for **44 × 44 CSS-pixel** primary controls. WCAG 2.2 AA's minimum is 24 × 24 with stated exceptions; 44 × 44 is the enhanced target, so do not mislabel it as the AA minimum. [W3C Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

Read `prefers-reduced-motion` in JavaScript as well as CSS: snap to destination, disable idle camera drift, moving landscape/rain and decorative parallax, and offer an explicit motion toggle. W3C identifies non-essential interaction motion as something users should be able to disable and documents `matchMedia` for JS animations. This also avoids assuming CSS disables Three.js animation. [W3C Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [W3C SCR40](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40)

## Review before calling the prototype complete

- Inspect desktop and narrow-phone renders: entrance, each threshold, all four atmospheres and return paths.
- Navigate every room/object using keyboard and touch-sized controls; check that hidden/occluded objects cannot activate.
- Test rapid repeat navigation and late asset completion; no stale destination should replace the current room.
- Enable reduced motion and check actual canvas movement; test WebGL failure and optional asset failure recovery.
- Inspect repeated navigation/unmount resource trends. Report browser checks separately from physical-device performance, which remains unmeasured until tested.
