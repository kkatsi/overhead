# 3.5: Glass lens

Source: roadmap:3.5 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Task 15
Screen change: yes. The lens on boards `Locked`, `LockedDim`, `Shadow` and `Landscape`

## Summary

The plain ring around the ISS becomes a glass lens: the camera picture inside it is magnified 1.3× and bends towards the
rim, drawn with WebGL. Where that is impossible, unwanted or too slow, the plain ring of today stays.

## Acceptance criteria

Proved by `npm test`:

1. **AC-1** `lensUv` maps a screen point to the camera picture under `object-fit: cover`: the screen centre, a point off the
   centre, a picture cropped at the sides, one cropped at top and bottom, and a phone turned to landscape.
2. **AC-2** `createFrameWatch` reports too slow after 2 s under 45 fps. It does not at 60 fps, after one short hiccup, after a
   gap from a hidden page, or while it is paused. Once it has reported too slow, it keeps doing so.

Proved in headless Chrome with a grid picture as the fake camera, a faked orbit, location and clock, and synthetic orientation events:

3. **AC-3** The magnified area lines up behind the ring. The point of the picture at the ring's centre is the same with and without the lens,
   to within 2 px, and grid lines inside the lens lie where "Optics" puts them, to within 2 px. This holds at 390 × 844 and 844 × 390,
   with the icon at the aim point, off the aim point and near a screen edge, and at device pixel ratios 1 and 3.
4. **AC-4** The lens has the light and shade of its boards, also in daylight. It follows the icon in the same frame as the ring.
5. **AC-5** There is no lens below the horizon, without a camera, while the ISS is off screen, or while the calibration hint shows. The view then looks as it does now.
6. **AC-6** The plain ring shows, without an error, in each of these cases: `?nolens`, reduced transparency, no WebGL, a lost WebGL context, and under
   45 fps for 2 s. After a lost context or slow frames it stays plain until the camera view is opened again.
7. **AC-7** With reduced transparency, the glass panels are solid dark and have no blur (Open question 1).
8. **AC-8** Opening and closing the camera view 20 times leaves no WebGL context behind: the lens still draws, and Chrome logs no
   "Too many active WebGL contexts" warning.
9. **AC-9** No uncaught error and no Solid warning on the dev server in any state above. `npm test`, `npm run typecheck` and
   `npm run build` exit 0.

Proved by hand before merge, on the iPhone and the Android phone:

10. **AC-10** With `?target=0,10`, a straight edge that passes through the ring's centre, such as a door frame, stays straight and unbroken through the lens, in
    portrait and landscape. The lens does not lag or shake against the ring, and its colours match the picture around it.
11. **AC-11** The lens stays on for a minute of normal use with Low Power Mode off, and `?nolens` shows the plain ring.

## Findings, 2026-12-23

- **Safari does not support `prefers-reduced-transparency`,** according to
  [caniuse](https://caniuse.com/wf-prefers-reduced-transparency) and [Chrome's blog](https://developer.chrome.com/blog/css-prefers-reduced-transparency), read as search summaries. The iPhone
  setting "Reduce Transparency" therefore can't reach the page. The roadmap asks for this fallback on both phones, but on the iPhone it can't be
  proved. AC-6 proves it by emulation in Chrome.
- **Safari caps animation at 30 fps in Low Power Mode,** on purpose
  ([WebKit bug 215745](https://bugs.webkit.org/show_bug.cgi?id=215745), from 2020; not checked on a current iPhone). The 45 fps rule then removes the lens after
  2 s, however fast the lens is. That is also an easy way to see the fallback on the iPhone.
- Before this track, `npm test` passes 389 tests, and the main JS file is 102.64 kB (41.66 kB compressed).

## Interfaces

```ts
// src/ui/overlay.ts: pure
type Size = { w: number; h: number }
/** Where a screen point lies in the camera picture (0 to 1), and how far one CSS px reaches there. */
function lensUv(point: { x: number; y: number }, video: Size, screen: Size): { u: number; v: number; du: number; dv: number }

// src/state/frame-watch.ts (new): pure. Called every frame; true once the lens is too slow
function createFrameWatch(): { update(counting: boolean, time: number): boolean }

// src/ui/lens.ts (new), with its shader in src/ui/lens.frag (new, imported with `?raw`)
/** Null when WebGL is unavailable. `draw` returns false when there is nothing to show: no picture yet, or a lost context. */
function createLens(video: HTMLVideoElement, canvas: HTMLCanvasElement):
  { draw(x: number, y: number, w: number, h: number): boolean; dispose(): void } | null

// src/ui/camera.tsx: AppContext gets `lens: boolean`, false with `?nolens`. src/main.tsx sets it
```

Reused as they are: `LENS_RADIUS_PX`, `project`, `createVideo`, the frame loop and `onScreen()` in `src/ui/camera.tsx`, and the disc
of `.icon.below`.

## Rules

**Optics**
- For a point at distance `d` from the centre (0 to 1 at the rim), the lens shows the picture from distance
  `d × mix(1/1.3, 1, smoothstep(0.7, 1, d))`, in the same direction. So the middle is magnified 1.3× evenly, and at the rim the picture
  meets its surroundings without a step.
- 1.3 is from the source. 0.7 and the rim are starting values (Open question 3).
- `lensUv` uses the element's size and the video's `videoWidth` and `videoHeight`, read every frame, because both change when the phone turns.
- Beyond the edge of the picture, its last pixels repeat.

**Canvas**
- One canvas, 140 × 140 CSS px and sharp at the device's pixel ratio, moves with the icon. It is made once per camera view and lies between the video and the
  overlay, so the ring, trail and aim mark are drawn on top. It is decorative and hidden from screen readers.
- Light and shade are CSS on a layer above the canvas, with the boards' values as tokens: the top highlight, the shadow at the lower rim, the
  1 px inner line, and the glow and drop shadow outside. In daylight, 22% white lies over the picture, as on board `LockedDim`.
- The glow and shadows belong to the lens, not to the plain ring, which stays as it is.
- The lens is drawn in the existing frame loop, after the icon's new place is known.
- Leaving the camera view frees the WebGL context.

**Fallback**
- `?nolens`, reduced transparency and missing WebGL are read once, when the camera view opens.
- Frames count only while the lens is drawn and the video sheet is closed: NASA's player may slow the page, and that is not the lens's fault.
- Any pause in counting starts a new 2 s window. So does a gap of more than 500 ms between two frames, because the page was hidden.

## Corrections to the source plan

1. **`src/ui/`, not `src/ar/`.** Task 15 puts `lens.ts` and `lens.frag` in `src/ar`, but the project rules keep browser APIs in `src/device`
   and `src/ui`. The arithmetic goes into pure, tested functions.
2. **A small canvas instead of a full-screen one.** It draws only the pixels that show.
3. **The highlight and rim shadow are CSS, not shader code.** The boards give them as CSS, so they can be copied exactly.
4. **`draw` takes the screen size, not the radius.** The radius is always `LENS_RADIUS_PX`, and the crop needs the screen.

## Known limits

- The browser hands WebGL its newest camera frame, which can be one frame ahead of or behind the one on screen. During a fast turn, the lens may differ slightly from its surroundings.
- Headless Chrome draws WebGL on the processor. It proves the geometry and the fallback, not the speed. Only the phones prove that (AC-11).

## Out of scope

- Any change to the ring sizes, lock area, icon, callout or the disc below the horizon.
- The lens on Start, `Loading` or the desktop page.
- Installing, offline use, and the README with its recording (3.6).
- Component tests for the UI: decided against in 3.3.

## E2E impact

None: the repo has no `e2e/` folder.

## Open questions

All are for Kostas.

1. **Should reduced transparency also make the panels solid?** The roadmap row names only the lens. The product spec asks for "solid dark panels and a plain ring".
   **Recommended: yes.** It is a few lines of CSS, and a plain ring beside blurred panels would only half respect the setting. AC-7 depends on this.
2. **Is it fine that an iPhone in Low Power Mode shows the plain ring?** **Recommended: yes.** The page can't tell a saving phone from a slow one, and less work suits a
   phone that saves power. The alternative is to compare against the frame rate without the lens, which needs more code and more tuning.
3. **How strong should the bend at the rim be?** The source gives no value. **Recommended: start with "Optics", then tune it on the phones during `/verify-track`.** The
   picture then meets its surroundings at the rim, which also makes a misaligned lens easy to see. A stronger bend looks more like glass, but breaks lines at the rim.
4. **After slow frames, may the lens come back by itself?** **Recommended: no, only when the camera view is opened again.** Otherwise it could blink on and off.
