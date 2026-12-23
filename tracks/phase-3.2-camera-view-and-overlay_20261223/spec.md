# 3.2: Camera view and overlay

Source: roadmap:3.2 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Task 12
Screen change: yes. Boards `Searching`, `SearchingDown`, `Locked`, `LockedDim`, `Shadow`, `Below`, `Landscape`, without
their cards, status chip and video button

## Summary

"Find the ISS" opens the rear camera with the ISS icon pinned to its real place in the sky: a ring, a trail of the next
minute, and an arrow at the screen edge while the ISS is off screen. `?target=az,el` pins the icon to a fixed point, so
accuracy can be checked against the Moon or a star. The compass readings that 2.2 left open are taken here too.

## Acceptance criteria

Proved by `npm test`:

1. **AC-1** `trailPoints` gives 12 points, 5 s apart, from 5 s to 60 s after `now`, in the order the ISS travels. Points
   that are off screen are left out.
2. **AC-2** `parseTarget` reads `?target=az,el` in degrees, and gives null when the parameter is missing, is not two
   finite numbers, or has an elevation outside −90 to 90.
3. **AC-3** `edgePoint` puts the arrow on the border of its box, in the direction of `edgeAngleDeg` from the aim point,
   for right, up, left, down and a diagonal, in portrait and landscape.

Proved in headless Chrome with a fake camera, a faked orbit and location, and synthetic orientation events:

4. **AC-4** Before the tap nothing asks for a permission. The tap calls `requestAll` once, and a second tap does
   nothing until the view opens or Start shows a message or error. With everything granted, the camera view replaces Start.
5. **AC-5** The camera fills the screen, and the icon sits within 1 px of where `project` puts the ISS, or the
   `?target` point, at 390 × 844 and 844 × 390. It keeps moving while the phone is still.
6. **AC-6** On screen, the icon has a fixed ring of radius `LENS_RADIUS_PX` and a dashed ring of radius `ringRadiusPx`
   around it. Not locked, the aim mark shows at `aimPoint`. Locked, it does not.
7. **AC-7** Off screen, the icon, rings and trail are hidden, and the arrow points towards the ISS with the label "ISS
   off-screen". On screen, there is no arrow.
8. **AC-8** The icon, trail and callout line use the day version when `notVisibleReason` is `daylight`, and the night
   version otherwise. The icon's accessible name is "International Space Station", with ", not visible" added for
   `daylight` and ", below the horizon" for mode `below`, as on the boards.
9. **AC-9** Becoming locked calls `navigator.vibrate(30)` once. It can fire again only after a full second unlocked. A
   browser without `vibrate` gives no error.
10. **AC-10** When the camera view unmounts, every camera track is stopped, the orientation listeners are gone and the
    `requestAnimationFrame` loop has ended.
11. **AC-11** No uncaught error and no Solid warning on the dev server, in any state above.

- **AC-16** While locked, the callout shows the ISS height and speed, or below the horizon its distance and "through the
  Earth". Wherever the icon sits inside the lock area, the chip is fully on screen and never covers the solid ring, at
  390 × 844, 390 × 664, 320 × 600, 844 × 390 and 844 × 330. Not locked, or with `?target`, there is no callout.

Proved by hand on the iPhone and the Android phone, before merge (changed on 2026-12-23, Decision 6):

12. **AC-12** With `?target` set to the Moon, a planet or a known star, the icon sits on it within the dashed ring. Proved on
    the iPhone, on Jupiter, on 2026-12-23. **Not proved on the Android phone:** its one check was made before the camera
    fix (Decision 7) and gave no clear pass. Kostas accepted this on 2026-12-23.
13. **AC-13** Moved from 2.2. In the guided check on `debug.html`, both phones: the heading of one vertical edge, measured
    about 30° up, about 30° down and in both landscape directions, is within 10° of its heading in portrait on the
    horizon. Added to the phone's outdoor offset from 2.2, each stays within 15°.
14. **AC-14** Moved from 2.2. In the same check, both phones: `pose.up` reads within 10° of +90° in both landscape
    directions.
15. **AC-15** The readings, and the decision on true north, are in `state.md` and the pull request.
16. **AC-17** In the same check, turning the phone so that the edge moves from the left mark to the right mark changes the
    heading by the angle the 65° field of view predicts, within 14° (7° at each side, inside the smallest dashed ring).

If AC-13 or AC-17 fails, stop and re-plan. Do not adjust a constant until the numbers pass.

## Interfaces

```ts
// src/ui/overlay.ts (new): pure, no Solid, no browser API
type Target = { azDeg: number; elDeg: number }
function trailPoints(satrec: SatRec, obs: Observer, pose: Pose, now: Date, w: number, h: number): { x: number; y: number }[]
function parseTarget(search: string): Target | null
function edgePoint(edgeAngleDeg: number, w: number, h: number): { x: number; y: number }

// src/ar/check.ts (new): the steps, limits and results of the guided check, pure
type Reading = { headingDeg: number; elevationDeg: number; upDeg: number; screenAngleDeg: number }
function problem(step: Step, reading: Reading): string | null   // what to change before the step can be saved
function results(readings: Reading[]): { label: string; value: string; pass: boolean }[]

// src/ui/iss-icon.tsx (new)
function IssIcon(props: { day: boolean; label: string }): JSX.Element   // Camera picks the label (AC-8)

// src/ui/camera.tsx (new)
type AppContext = { satrec: SatRec; obs: Observer; grants: Grants; debugTarget: Target | null }
function Camera(props: AppContext & { onClose: () => void }): JSX.Element
```

Reused as they are: `requestAll`, `startOrientation`, `issState`, `isSkyDark`, `isIssSunlit`, `enuFromAzEl`, `project`,
`deriveView`, `aimPoint`, `LENS_RADIUS_PX`, the `.glass` class and the tokens in `src/ui/tokens.css`.

Rules:

- **Frame loop:** each animation frame computes the ISS state for the current time, projects it with the latest pose, and
  calls `deriveView`. The width and height are the size of the camera element, read each frame, so rotation and browser
  bars need no extra code. Before the first pose, only the camera and the aim mark show.
- **Camera image:** `object-fit: cover`, centred. `focalPx` assumes the 65° field of view covers the long side of the
  screen, which holds while the picture is cropped on its short side only. That is why `requestAll` asks for a 4:3
  picture (Decision 5). The `<video>` needs `autoplay`, `muted` and `playsinline`, as in `debug.html`, and is made with
  `document.createElement`: an iPhone does not draw the camera in a video that Solid copies from a template.
- **`?target`** replaces `azDeg` and `elDeg` of the ISS state and nothing else, so the rings, lock and arrow behave as
  usual. The trail and the callout are hidden, because they describe the ISS. Orbit and location are still needed.
- **Arrow box** (centre of the 64 px arrow): portrait x from 46 to w − 46 and y from 150 to 0.63 h; landscape x from 92 to
  0.55 w and y from 108 to h − 88. It keeps the arrow and its label off the top bar and the card that 3.3 adds. The glyph
  points up at 0°, so it turns by 90 − `edgeAngleDeg`.
- **Callout:** the chip has a fixed place, so its text doesn't move with the compass. While locked, the solid ring reaches
  at most 140 px from the aim point (70 px of lock area and its own 70 px), so the chip starts 142 px away:
  - portrait: 16 px from the right edge, its top 142 px below the aim point;
  - landscape: its top `dy` = min(114, h/2 − 62) below the aim point, its left edge √(142² − dy²) to the right of it.

  The line runs from the edge of the solid ring, which moves with the icon, to a dot 10 px above the chip, at the
  boards' inset: 50 px from the right screen edge in portrait, 36 px from the chip's left edge in landscape. The chip and
  the line may cross the dashed ring, which is up to 150 px, and are drawn on top of it.
- New colours become tokens in `src/ui/tokens.css`.
- The ring is plain: the glass lens behind it is 3.5. Below the horizon it is filled with the dark starry disc of board
  `Below`, because the light icon washes out over a bright floor (added in `/verify-track`). The faint line on the boards for the path already flown is left
  out, because the source asks for the next 60 s only.
- The icon carries the accessible names on the boards. The rest of the overlay is decorative and hidden from screen
  readers. Spoken guidance comes with the cards (3.3).
- Solid 2: read props inside JSX or a function, and use `onSettled` with a returned clean-up for the loop, sensors and
  camera. The API reference is `node_modules/solid-js/CHEATSHEET.md`.

## Corrections to the source plan

1. **One pure file.** Task 12 puts `trailPoints` in no file and its test in `src/ui/trail.test.ts`. It goes in
   `src/ui/overlay.ts` with the two other pure helpers, tested in `src/ui/overlay.test.ts`.
2. **No `places` in `AppContext`, and no pass prediction once per minute.** Only the cards use them, so 3.3 adds both.
3. **Vibration re-arms after one second unlocked.** Without that, compass noise at the edge of the lock area would make
   the phone buzz repeatedly.

## Evidence for the true-north decision

2.2 measured, in portrait on the horizon against a true bearing of 69.9° (good to about 6°): iPhone +1.0°, Android
−10.2°. Both include magnetic declination. The two phones differ by 11° from each other, so one correction cannot fix
both.

## Known limits

- Declination is up to about 20° in some inhabited places. Without a correction, the icon is off by that much there.
- With the ISS exactly behind the phone, left and right are equally good, so the arrow may flip.
- On a computer, the tap opens the webcam with only the aim mark, because no orientation events arrive. 3.4 replaces Start there.
- In 60 s the ISS moves about 250 to 290 px during a pass, but only about 20 to 30 px while far below the horizon. The
  trail is then hidden under the icon, unlike on board `Below`.
- On short screens, such as 390 × 664, the card that 3.3 adds would cover the callout. 3.3 has to make room.
- A phone may crop its sensor differently for each picture size, so 65° is proved only by AC-12 near a screen edge.
- Indoors, next to electronics, the two phones disagreed by about 35° in 2.2. Test outdoors.

## Out of scope

- Cards, status chip, turn and tilt numbers, and the screens for loading, no orbit and refused permissions (3.3).
- The video button and sheet, the calibration hint and the desktop view (3.4).
- The glass lens (3.5).
- Component tests for the UI: 3.3 decides on them.
- Keeping the screen awake. The source doesn't ask for it.

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-23 ("go with your recommendations on all five open questions"). No question is open.
During `/fix-review` pass 1, the same day, Kostas changed Decision 5 to 4:3 by choosing an option. The orbit rules in
Decision 2 and the rounding in Decision 4 were added in that pass, not by Kostas.

1. **No correction for true north.** The 2.2 offsets don't share one direction, both are inside the
   15° limit, and a correction needs a world magnetic model, while the plan forbids new runtime dependencies. Reopen it
   only if the readings for AC-13 are off by a similar amount, in the same direction, on both phones.
2. **Refused location or motion, until 3.3:** stay on Start and use the existing message line. While waiting: "Getting your location." (board `Loading`). No location: "We need your location
   to place the ISS in your sky." (board `Fallbacks`). No motion: "We need motion access to point you to the ISS. Close
   this tab, open the page again and choose Allow." (new copy, based on that board). In both cases the camera is
   released. No camera: open the view on plain navy, with the same overlay. No orbit: Start already says so, and the tap
   asks for nothing. If access is granted while the orbit is still loading, the line says "Getting the ISS orbit." (new
   copy) and the view opens when it arrives. If the orbit fails before the view opens, the camera is released, the line is cleared and
   Start shows its orbit error. Reason: no dead end, and no screen
   that 3.3 would throw away.
3. **The Close button comes forward from 3.3,** only that button of the top bar, per the boards. The
   page goes live after the merge, and without it the only way out of the camera is to leave the site. It also makes
   AC-10 testable.
4. **The callout chip is included, not only its line.** Task 12 names the "callout line", and the boards end that line
   at a chip. It shows while locked, as on the boards: "ISS · 420 km up" and "27,600 km/h", or below the horizon
   "ISS · 11,620 km" and "through the Earth". It needs one small `formatSpeed` in `src/ui/format.ts` (km/h, or mph for
   en-US, to the nearest 100). A line that points at nothing looks broken.
5. **A sharper camera picture.** Browsers may give 640 × 480 when no size is requested, which is soft at full
   screen. Ask for an ideal 1920 × 1440 in `requestAll`. A 16:9 picture would be cropped on its long side in portrait
   with browser bars showing, which moves the icon by a calculated 4% at 390 × 664 and 21% at 375 × 553. With 4:3 both are
   zero. "Ideal" never causes a refusal, and 3.5
   magnifies this same picture. The 65° assumption is checked after this change (AC-12).
6. **A guided check replaces the outdoor bearings.** Kostas, 2026-12-23, after the Jupiter check: "we need to find a better
   way", then "yes" to this change. `debug.html` gets a second button, "Guided check". The person stands still facing one
   vertical edge, such as a door frame, whose direction is the same at every height. The page asks for seven positions,
   lets each be saved only when the phone is in it, and shows the differences with pass or fail, for one screenshot per
   phone. It works indoors because it compares readings with each other. It cannot show the true compass error: that
   rests on the 2.2 outdoor readings (iPhone +1.0°, Android −10.2°) and the Jupiter check.
7. **On Android, use the main rear camera.** Added on 2026-12-23, after AC-17 failed on the Android phone and Kostas
   confirmed that the ultra-wide camera opens. Its view is about 99° on the long side, not 65°. After access is granted,
   `requestAll` switches to the lowest-numbered back camera when Chrome opened another one. If that fails, it goes back
   to the first. An iPhone names its cameras differently, so nothing changes there. The 65° constant stays.
