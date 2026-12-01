# Verification history

Current UI (authored book and 3D room): [album and desk letter](album-and-desk-letter/visual-evidence.json), [room dressing](room-dressing/visual-evidence.json), [room keepsakes](room-keepsakes/visual-evidence.json), [room tap navigation](room-tap-navigation/visual-evidence.json), [watercolor](watercolor/visual-evidence.json), [book](book/visual-evidence.json). The four-room house evidence below is historical.

Historical house: [four-room house evidence](house/visual-evidence.json), [entrance](house/entrance.jpg), [hallway](house/hall.jpg), [café](house/cafe.jpg), [train](house/train.jpg), [cabin](house/cabin.jpg), [observatory](house/observatory.jpg).

Production build and the test suite (34 tests) pass. The lazy Three.js scene is 159.05 kB gzip; Vite reports a >500 kB minified chunk warning. Native viewport screenshots were used because the DOM screenshot API cropped this host's scaled view. Phone captures include host scaling margins; physical-device performance is unmeasured.

Browser checks covered physical doors, four room destinations, telescope, memories, quiz entry, explicit music playback/pause, map, ambience toggle, Back/Escape and phone overflow. A development HMR createRoot warning did not recur on fresh reload; that load reported no console errors/warnings.

The evidence checker validates file integrity and declared coverage, not visual approval. It intentionally reports incomplete coverage for exact concept fidelity and the listed runtime/asset limitations. Tripo generation requires credentials; no generated model is claimed.

The `room/` receipt and root scrapbook screenshots/receipt are historical and superseded by `house/`. Earlier editor interaction checks were not repeated for the house iteration; browser media upload and backup roundtrip remain unverified.
