# Painterly rendering notes

Research date: 2026-11-29. Scope: official Three.js documentation plus inspection of the current procedural house. Recommendations are visual implementation hypotheses, not a promise of matching a reference image. No code changed or browser verification performed by this research task.

## Current implementation (local evidence)

`src/HouseScene.jsx` already uses `CanvasTexture` with `SRGBColorSpace`, `MeshStandardMaterial` with roughness 0.83, ACES tone mapping at exposure 1.3, a hemisphere light and a directional light. Canvas textures already provide wood, cloth and window scenery. `package.json` uses Three.js ^0.187.0. These are useful existing seams for an art pass without additional runtime dependencies.

## Verified API guidance

- Keep color handling correct before tuning lighting. Three.js works in Linear-sRGB; hex/CSS colors are converted automatically with the default enabled ColorManagement. Color textures need sRGB annotation, while roughness, bump and normal data use NoColorSpace. Display output should be sRGB. Postprocessing requires OutputPass for final output conversion. [Three.js color management](https://threejs.org/manual/pages/color-management.html)
- CanvasTexture uploads its initial canvas immediately. Redrawing its canvas later requires setting `texture.needsUpdate = true`; static painted assets therefore need no per-frame canvas redraw. [CanvasTexture](https://threejs.org/docs/pages/CanvasTexture.html), [Texture updates](https://threejs.org/docs/pages/Texture.html#needsUpdate)
- WebGLRenderer exposes toneMapping and toneMappingExposure; its documented outputColorSpace default is SRGBColorSpace. ACES, AgX and Neutral are available alternatives, but the API documentation does not identify a watercolor preset or guarantee one is best for this look. [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- MeshStandardMaterial supports roughness/metalness and bump maps. Bump affects lighting rather than geometry and uses non-color data. This is enough for modest surface variation without adding mesh density. [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html)

## Practical art direction (proposals)

1. Keep the current color management; optionally assign `renderer.outputColorSpace = THREE.SRGBColorSpace` explicitly to document intent. Do not add a second gamma correction.
2. Extend `makeTexture` with cached, seeded paper/plaster/paint textures: broad translucent pigment pools, sparse fine grain, uneven edge wash and restrained brush streaks. Apply different scale/direction to wall plaster, painted doors and timber so the effect describes material rather than uniform screen noise. These are design proposals enabled by CanvasTexture, not built-in Three.js watercolor behavior.
3. When a canvas texture already contains the intended full palette, start its material color near white and inspect the result; stacking a dark map and dark material tint can obscure the painted variation. Keep non-metallic surfaces rough and reserve lower roughness for small brass/glass details.
4. Compare existing ACES/exposure 1.3 with ACES near 1.0 and Neutral using the same camera/light setup. Pick by rendered evidence: cream paper remains distinct from white highlights, foliage retains muted hue, and room objects remain readable. Changing tone mapping alone will not create watercolor edges.
5. First apply the treatment to entrance walls, door paint, foliage silhouettes and the distant landscape. Keep photos and text crisp. Retain current responsive pixel-ratio cap and on-demand rendering; reuse textures and dispose them with the existing resource lifecycle.

## Acceptance evidence to capture

Compare entrance, café and one night room at desktop and phone sizes. Inspect matte highlights, readable shadow separation, intentional pigment variation, stable grain without shimmer, and clear door/object affordances. Record screenshots before claiming visual fidelity. A full edge-aware watercolor postprocess remains a separate, higher-complexity option; this short pass does not require it.
