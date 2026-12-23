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
7. **AC-7** In every case of AC-6, the glass panels of the camera view are solid dark and have no blur, also in the video sheet and the calibration
   card. With reduced transparency, so are the panels on every other screen. While the lens works, or waits for the first camera picture, no panel changes.
8. **AC-8** Opening and closing the camera view 20 times leaves no WebGL context behind: the lens still draws, and Chrome logs no
   "Too many active WebGL contexts" warning.
9. **AC-9** No uncaught error and no Solid warning on the dev server in any state above. `npm test`, `npm run typecheck` and
   `npm run build` exit 0.

Proved by hand before merge, on the iPhone and the Android phone. In `/verify-track` only the iPhone was checked, in portrait: colours, bend and movement hold. Kostas
accepted the rest as not checked on 2026-12-23:

10. **AC-10** With `?target=0,10`, a straight edge that passes through the ring's centre, such as a door frame, stays straight and unbroken through the lens, in
    portrait and landscape. The lens does not lag or shake against the ring, and its colours match the picture around it.
11. **AC-11** On both phones, the lens stays on for a minute of normal use with power saving off, and `?nolens` shows the plain ring and solid panels.
    On the iPhone in Low Power Mode, both also appear after about 2 s. If the lens stays on there, the frame rate is measured on the iPhone through Safari's remote
    inspector. Below 45 fps, this criterion fails. At 45 fps or more, the pull request says that slow frames are proved in Chrome only.

## Findings, 2026-12-23

- **Safari does not support `prefers-reduced-transparency`,** according to
  [caniuse](https://caniuse.com/wf-prefers-reduced-transparency) and [Chrome's blog](https://developer.chrome.com/blog/css-prefers-reduced-transparency), read as search summaries. The iPhone
  setting "Reduce Transparency" therefore can't reach the page. The roadmap asks for this fallback on both phones, but on the iPhone it can't be
  proved. AC-6 proves it by emulation in Chrome.
- **Safari caps animation at 30 fps in Low Power Mode,** on purpose
  ([WebKit bug 215745](https://bugs.webkit.org/show_bug.cgi?id=215745), from 2020; not checked on a current iPhone). The 45 fps rule then removes the lens after
  2 s, however fast the lens is. That is also an easy way to see the fallback on the iPhone.
- **The camera size decides whether an iPhone sends HDR.** Added during `/verify-track`, measured on Kostas's iPhone. At 1920 × 1440, the size of 3.2, the
  picture is HDR (HLG, BT.2020). Safari shows it correctly in the video, but gives WebGL the raw values, so the lens was too light: 88 of 255 against 48
  around it in a screenshot. At 1440 × 1080 and five other sizes the picture is not HDR. So the app now asks for 1440 × 1080, which is also 4:3.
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
/** Null when WebGL is unavailable. `draw` returns false while there is no camera picture yet. It does not report a lost context: `Camera` listens for that. */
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
- 1.3 is from the source. 0.7 and the rim are starting values (Decision 3).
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
- Waiting for the first camera picture is not a fallback: the ring is plain until then, the panels stay glass, and the lens appears with the picture.
- `Camera` listens for `webglcontextlost` on its canvas. That event ends the lens until the view is opened again. Closing the view frees the
  context on purpose, so the listener is removed first.
- Whenever the plain ring replaces a lens that could not be used, `Camera` marks its root element, and that mark makes its panels solid. Reduced transparency
  does the same through its media query, on every screen. Both set the same glass tokens.
- Without a camera there is no lens to replace, so the panels stay glass, unless reduced transparency is on.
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
- Slow frames on the Android phone, and reduced transparency on both phones, are proved in headless Chrome only. No way to slow the Android down on purpose is
  planned, and it is unknown whether an Android setting makes Chrome report reduced transparency.

## Out of scope

- Any change to the ring sizes, lock area, icon, callout or the disc below the horizon.
- The lens on Start, `Loading` or the desktop page.
- Installing, offline use, and the README with its recording (3.6).
- Component tests for the UI: decided against in 3.3.

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-23, during `/fix-review` pass 1, by choosing options. No question is open.

1. **Solid dark panels in all three fallback cases,** as the product spec says: "Fallback: solid dark panels and a plain ring when WebGL
   is unavailable, the browser reports reduced transparency, or the lens drops frames." A lost context and `?nolens` count as WebGL being unavailable
   (not from Kostas).
2. **An iPhone in Low Power Mode may show the plain ring.** The page can't tell a saving phone from a slow one.
3. **The bend at the rim starts as in "Optics",** where the picture meets its surroundings without a step. Kostas tunes it on the phones during `/verify-track`.
4. **After slow frames the lens does not come back by itself,** only when the camera view is opened again.
