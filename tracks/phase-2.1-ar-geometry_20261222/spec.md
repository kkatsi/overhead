# 2.1: AR geometry

Source: roadmap:2.1 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Tasks 7 and 8
Screen change: no — pure geometry modules; nothing on the page uses them yet

## Summary

Pure, tested functions that turn device orientation angles into camera axes, project a direction in the
sky onto the screen, and smooth the camera axes without jumps. Roadmap 2.2, 1.2 and 3.2 build on them.

## Acceptance criteria

The roadmap asks that the projection and smoothing tests pass, "including heading wrap, zenith, and
landscape with the same focal length as portrait". All are proved by `npm test`.

1. **AC-1** An upright phone facing north puts a target at az 0, el 0 at the centre of a 390×844 screen
   (195, 422), ±1 px.
2. **AC-2** A target 10° east lands right of centre by `focalPx(390, 844) · tan(10°)` (about 116.8 px), ±1 px.
3. **AC-3** With the phone pointing straight up (β = 180), a target at el 90 lands at the centre, ±1 px.
4. **AC-4** A target behind the camera (az 180) has `onScreen` false and a finite `edgeAngleDeg`.
5. **AC-5** In landscape, on an 844×390 screen facing north, a target 10° east lands right of centre and a
   target 10° up lands above centre, each by the same 116.8 px, for both landscape directions
   (see Correction 1 for the angles).
6. **AC-6** `focalPx(844, 390)` equals `focalPx(390, 844)`.
7. **AC-7** Smoothing headings 358 → 359 → 0 → 1 keeps the forward azimuth within 356–3°, through north.
8. **AC-8** After a 30° heading step, the smoothed forward is within 0.5° of the held pose in 30 samples.
9. **AC-9** The smoothed axes stay orthonormal (unit lengths and dot products within 1e-6), also while
   heading, tilt and roll change together.

## Interfaces

From the plan, unchanged. `Vec3` is east, north, up.

- `src/ar/pose.ts`: `Vec3`, `Pose { forward, up, right }`,
  `poseFromEuler(alphaDeg, betaDeg, gammaDeg, screenAngleDeg)`, `enuFromAzEl(azDeg, elDeg)`
- `src/ar/project.ts`: `Projection { x, y, onScreen, edgeAngleDeg }`, `focalPx(w, h, longFovDeg = 65)`,
  `project(target, pose, w, h, longFovDeg = 65)`
- `src/ar/smooth.ts`: `createPoseSmoother(k = 0.15): (p: Pose) => Pose`

Conventions to keep:

- α is absolute, counter-clockwise from north. Rotation is `Rz(α)·Rx(β)·Ry(γ)`; its columns are the device
  axes. The camera looks along the device's −Z axis.
- `edgeAngleDeg` is `atan2(t·up, t·right)`: 0 is right, 90 is up. Screen y points down, so 3.2 must flip it.
  Exactly behind the camera the direction is arbitrary, but always finite.
- The smoother's first sample comes back unchanged. `k` applies per sample, not per second.

## Corrections to the source plan

Both were checked with a throwaway script on 2026-12-22. The interfaces do not change.

1. **Landscape sign (Task 7, step 3).** The plan rotates the x/y axes about forward by −`screenAngleDeg`.
   That puts a target 10° east at x 305 on an 844 px wide screen: left of centre, and upside down. The
   rotation about forward must be **+`screenAngleDeg`** (the same as −`screenAngleDeg` about the device's
   +Z axis), which gives x 539.
   The plan's landscape test names no device angles, so it could pass with the wrong sign. Use real
   landscape poses, facing north: `poseFromEuler(90, 0, -90, 90)` (phone top to the left) and
   `poseFromEuler(-90, 0, 90, 270)` (phone top to the right).
2. **Smoother axes (Task 8).** Averaging `forward` and `up` separately, then only recomputing
   `right = forward × up`, leaves them not perpendicular: the error reached 0.01 in a combined turn, against
   the 1e-6 the plan's own test requires. After averaging, set `right = normalise(forward × up)` and then
   `up = right × forward`.

The plan also gives no step size for "converges within 30 frames". At `k = 0.15`, a 30° step ends 0.23° off
and a 60° step 0.49°, but a 90° step ends 0.83° off. AC-8 therefore fixes the step at 30°.

## Not proved here

The browser's `screen.orientation.angle` is assumed to be 90 with the phone's top to the left. Unit tests
cannot prove that. Roadmap 2.2 proves it on both phones, through the landscape check in Decision 2.

## Out of scope

- Reading sensors, the iPhone heading conversion, permissions and `debug.html` (2.2).
- Look angles for the ISS and view state, including ring size (1.2).
- Drawing the icon, trail and edge arrow, and tuning the 65° field of view or `k` on phones (3.2).

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-22 ("go with your recommendations on both open questions"). No question is open.

1. **Source plan:** this track also corrects Tasks 7 and 8 in
   `docs/superpowers/plans/2026-12-22-overhead.md`. `CLAUDE.md` points every item at that file, so leaving
   the wrong sign there invites someone to restore it.
2. **Landscape phone check:** roadmap 2.2 checks landscape too, so a wrong angle does not first surface in
   3.2. The camera's forward vector cannot show it, because `screenAngleDeg` rotates the axes about
   forward. The debug page therefore also shows the elevation of `pose.up`: with the camera on the horizon
   it reads about +90° when the angle is right, and about −90° in landscape when the sign is wrong. This
   track only edits the text of row 2.2 and of Task 9, step 5; 2.2 builds the page.
