# 2.2: Sensors and on-device check

Source: roadmap:2.2 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Task 9
Screen change: yes, `debug.html` only. It is a developer page with no design board; `index.html` does not change

## Summary

Read the phone's absolute orientation as a smoothed `Pose`, ask for camera, location and motion in one
tap, and prove on a real iPhone and a real Android phone that the heading is good enough to build on.
Compass accuracy is the biggest risk in the product, so this comes before the orbit code and screens.

## Acceptance criteria

Proved by `npm test`, with fake events:

1. **AC-1** iPhone: `webkitCompassHeading` 90 and `webkitCompassAccuracy` 12, phone upright, gives a forward
   vector pointing east and `accuracyDeg` 12.
2. **AC-2** iPhone: `webkitCompassAccuracy` −1 gives `accuracyDeg` `Infinity`.
3. **AC-3** Android: `deviceorientationabsolute` uses `alpha`, with `accuracyDeg` null.
4. **AC-4** A `deviceorientation` event with `absolute` false and no compass heading emits nothing. Neither
   does an event whose angles are null.
5. **AC-5** iPhone aimed above the horizon (β = 100, top of the phone heading 180) gives a forward vector at
   az 0, el 10, not az 180. The same holds in both landscape directions (see Correction 1).
6. **AC-6** The function `startOrientation` returns stops all further calls to `onPose`.
7. **AC-7** `requestAll` starts all three requests before its first `await`. Each refusal, error or missing API
   sets only its own field to null or false, and `requestAll` never rejects.

Proved by `npm run build`:

8. **AC-8** `dist/` contains both `index.html` and `debug.html`.

Proved by hand on the iPhone and the Android phone, before merge:

9. **AC-9** Facing a landmark with a known map bearing, camera on the horizon, the heading reads within 15° of
   it.
10. **AC-10** With the camera on the horizon, el reads about 0°.
11. **AC-11** With the camera on the horizon, in portrait and in both landscape directions, the elevation of
    `pose.up` reads about +90°.
12. **AC-12** Facing the same landmark, the heading also stays within 15° of its bearing with the camera about
    30° above and about 30° below the horizon in portrait, and on the horizon in both landscape directions.
13. **AC-13** The measured offsets for both phones are in the pull request description.

"Heading" is the azimuth of `pose.forward`, the way the camera points. A reading counts only while the accuracy
is not `Infinity`: until its compass is ready, the iPhone reports a false north.

What a failure means:

- **About 180° off on one side of the horizon, or about 90° or 180° off in landscape:** a bug in how α is
  derived. Fix it here.
- **`pose.up` near −90° or 0°:** a screen-angle bug. Fix it here.
- **More than 15° off for any other reason, on either phone:** stop and rethink the product before the next
  roadmap item.

## Interfaces

From the plan, unchanged.

```ts
// src/device/orientation.ts
type Heading = { pose: Pose; accuracyDeg: number | null }   // null = unknown (Android); Infinity = invalid compass (iPhone)
function startOrientation(onPose: (h: Heading) => void, win?: Window): () => void

// src/device/permissions.ts
type Grants = { camera: MediaStream | null; location: GeolocationPosition | null; motion: boolean }
function requestAll(): Promise<Grants>   // must be called from a tap
```

- Reuses `poseFromEuler` (`src/ar/pose.ts`) and `createPoseSmoother` (`src/ar/smooth.ts`). Each
  `startOrientation` call has its own smoother, so its first pose is unsmoothed.
- The screen angle is `win.screen.orientation.angle`, read on every event.
- Camera: `getUserMedia({ video: { facingMode: 'environment' } })`. Location: `getCurrentPosition` with a 10 s
  timeout. Motion: `DeviceOrientationEvent.requestPermission` where it exists (iPhone). Where the event exists
  without that method (Android), motion is true.
- `requestPermission` and the two `webkitCompass…` fields are missing from TypeScript's DOM types.
- `debug.html` + `src/debug.ts`: one button that calls `requestAll`, then the live camera picture with a centre
  mark (Decision 2) and these readouts:
  - from `startOrientation`: heading and el (the az/el of `pose.forward`), accuracy, and the elevation of
    `pose.up`. The heading appears once, and never as 360 − α, which is 90° off in landscape.
  - raw, to diagnose a wrong reading in one visit: α, β, γ, `webkitCompassHeading` and the screen angle. `Heading`
    does not carry these, so `src/debug.ts` listens for itself, to the event `startOrientation` accepts:
    `deviceorientation` on the iPhone, `deviceorientationabsolute` on Android. Never show the relative α that
    Android also sends.
  - whether location was granted, never the coordinates.
- The plan's Global Constraints for colour, font, text size and buttons apply to `debug.html`. Write the values
  in the page itself, because the design tokens arrive in 3.1. It has no cards or glass.

## Corrections to the source plan

1. **iPhone heading above the horizon (Task 9, step 3).** The plan sets α = 360 − `webkitCompassHeading`.
   WebKit passes on CoreLocation's `magneticHeading`, separately from α, β and γ
   (`Source/WebCore/platform/ios/WebCoreMotionManager.mm`, read 2026-12-22). If that is the direction the top
   of the phone points, it reverses when the camera tips above the horizon (|β| > 90), because the top then
   leans back towards the user. A throwaway script with `poseFromEuler` showed the plan's formula 180° off at
   el +10 and +40 in portrait and at el +10 in both landscape directions, and right below the horizon.
   So: α = 360 − heading, **plus 180° when |β| > 90**. This gave the true azimuth in every pose tried.
   Pointing above the horizon is the app's main use, and the plan's phone check looks only at the horizon, so
   it could pass with this bug in place.
   **Not proved:** that CoreLocation behaves this way on a phone held upright. Only the iPhone can show it, and
   AC-12 is the check. If the iPhone disagrees, the phone wins: change the formula and the AC-5 inputs to match
   what it reports.
2. **Vite option (Task 9, Files).** `build.rollupOptions` is deprecated in the installed Vite 8.4.5. Use
   `build.rolldownOptions.input`.

## Known limits

- `webkitCompassHeading` is relative to magnetic north, while map bearings use true north. The measured
  offset therefore includes the local declination (Decision 3).
- With the phone exactly upright (β = 90) its top points at the sky and has no compass direction, so the
  iPhone heading may be noisy near the horizon. If it is, the likely fix is to follow the phone's own α and
  correct it slowly from the compass. That is a re-plan, not a tweak inside this track.

## Out of scope

- Ring size and the calibration hint from `accuracyDeg` (1.2, 3.4).
- The camera view, overlay and tuning of the field of view or smoothing (3.2).
- Screens for refused permissions (3.3) and the "Find the ISS" button itself (3.1).

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-22 ("go with your recommendations on all three open questions"). No question is
open.

1. **Wider phone check:** it also covers aiming above the horizon and the heading in landscape (AC-12). The
   reading below the horizon, because the formula switches there, and the 15° limit on all these extra readings
   were added after `/review-specs` pass 1, not by Kostas.
2. **Camera on the debug page:** `debug.html` shows the live picture with a centre mark, which makes aiming exact
   and proves the camera stream works.
3. **Magnetic north** is accepted in this track, inside the 15° limit. The measured offsets decide whether 3.2
   needs a correction to true north.
