# Code review: phase-3.3-cards-and-fallbacks_20261223

Two fresh readers over `git diff origin/main...HEAD` at 171e631, before the first push. The standards reader read the two fix
commits again. Local paths are shortened.

## Spec

**Zero Blockers. Pass.** Range `origin/main...HEAD`, HEAD 171e631. AC-17 (real phones) is still open. The spec puts it before merge,
in `/verify-track`.

What the reader ran:
- `npm test`: 351 passed. `npm run typecheck` and `npm run build` both exit 0.
- Its own headless Chrome 159 run against the dev server, with a fake camera, a faked CelesTrak answer and location, synthetic
  `deviceorientationabsolute` events, and `#at`/`#from` links.
- No probe tests were needed, because no suspicion survived reading the code.

### Checked: acceptance criteria

- **AC-1**: `cardContent` in `src/ui/guidance.ts`. The tests cover every listed mode, each with an unknown place. The copy matches the
  board text.
- **AC-2**: `turnAndTilt` in `src/ar/turn.ts`. The tests cover across north, upright, flat, straight up and the 180° limit.
- **AC-3**: `visibleUntil` in `src/orbit/passes.ts`. One test case each for set, shadow and dawn, plus not visible.
- **AC-4**: `formatWait` and `formatWhen` in `src/ui/format.ts`. The tests cover the edges at 1 minute, 1 hour and 1 day.
- **AC-5**: `directions` and `howHigh` in `src/ui/guidance.ts`. The tests cover 8 compass points above and below the horizon, and every
  elevation band edge.
- **AC-6**: `Card` in `src/ui/card.tsx`, `status` in `src/ui/camera.tsx`. Browser: chip and card text matched the board in 6 modes at
  390 × 844, and in visible mode at 844 × 390. Screenshots of only four camera views were looked at, with no pixel comparison.
- **AC-7**: Browser: the card switches between turn/tilt/distance and the mode card. 30 phone positions gave 30 different cards.
- **AC-8**: `fitCard`, plus `cardFits`, `edgePoint` and `calloutPlace` in `src/ui/overlay.ts`. Browser: 8 sizes × 6 modes × 8 positions,
  with and without a camera, using the Congo name: 768 checks with no overlap and nothing off screen. The script flagged 16 checks as
  "no arrow", all in below mode in landscape. Reproduced at 740 × 360: the ISS is on screen there, so no arrow is correct. The other
  three landscape sizes were not re-checked one by one.
- **AC-9**: `Loading`, `onFind`. Browser: both headlines seen.
- **AC-10**: `NoOrbit`, `onRetryOrbit`. Browser: a double click gave 1 fetch, failure returned to `NoOrbit`, success led to Start.
- **AC-11**: `NoLocation`, `release`. Browser: location asked again (1 to 2), camera track `ended`. Both help links answer 200.
- **AC-12**: `NoMotion`, `Diagram`. Browser: directions update live. The next-pass block shows in daylight, shadow and below, and the ISS
  is drawn under the line below the horizon. Motion is asked again (1 to 2) and the camera track is `ended`.
- **AC-13**: `drawn` and `day` in `src/ui/camera.tsx`. Browser: in daylight the icon, trail and callout line use the night version. Ring,
  callout and arrow work.
- **AC-14**: `createForecast` in `src/ui/forecast.ts`. The tests count calls over two minutes and over a mode change.
- **AC-15**: Browser: focus landed as specified on all four full screens, on Close, and on "Find the ISS" on return. First Start took no
  focus. While the 30 cards changed, the live region changed once, when the direction words appeared. No screen reader was used.
- **AC-16**: no page error or console warning in any camera, location or motion state that ran. In the `NoOrbit` run the network errors
  from the reader's own aborted fetches were filtered out. In the run where the orbit fails after the tap, the logs were not printed.
- **AC-17**: not checkable here.

### Checked: plan tasks marked `[x]`

- **1.1 to 1.5**: the code and tests named under AC-4, AC-2, AC-3, AC-1 and AC-14.
- **1.6**: `Card`, chip, `modeOf` in `src/state/view.ts`, `places` in `AppContext`, live region, focus on Close. `?target` hides the card.
- **2.1**: `parsePreview` with tests. `clock()` is shifted, and `getTle` still gets the real `Date.now()`.
- **2.2**: `aimPoint`, `edgePoint`, tight card, landscape margin, `statusRoom`. The tests include the sizes and angles the plan names. The
  aim point at 390 × 844 is unchanged.
- **3.1**: `directions` with tests.
- **3.2**: the four screens and the switch in `src/main.tsx`. `notice` and the `failed` headline are gone, with their tests.
- **3.3**: drawn sky, and the camera note dropped last (`FITS`).
- **4.1**: the diff of `docs` and `prd` touches only the places the task lists.

No ruling under `state.md` § Human approvals or in Decisions 1 to 10 is contradicted.

### Notes, not Blockers

- **`NoMotion` where the ISS never rises** shows the orbit explanation instead of the next-pass block. The Rules say "`nextRise` null: board
  `NeverRises`, whatever the next pass is", and `state.md` records the choice. Read as consistent.
- **AC-17 rests on "On Android [...] it never asks for motion".** Desktop Chrome 159 now has a native
  `DeviceOrientationEvent.requestPermission`. It answered `granted` in a default context. With only location and camera granted by the
  test tool, the app showed `NO MOTION`. The diff does not touch `requestMotion`, so this is not a finding against the track. Check in
  `/verify-track` whether Android Chrome now asks for motion or can show `NO MOTION`.

Not checked: Safari, real phones, real safe areas, a screen reader, and prediction cost on a phone.

## Standards

### Round 1, at 171e631: 2 Blockers

1. **The text in the no-motion diagram drops below 12 px on narrow iPhones.** `.diagram` in `src/ui/tokens.css`, `Diagram` in
   `src/ui/fallbacks.tsx`. Rule: "Smallest text 12 px." (Global Constraints). The 12 px was in SVG units, so it shrank with the viewBox:
   9.54 px at 320 px wide, 11.47 px at 375 px. Calculated, not measured. **Fixed in b1564b1.**
2. **`Card` has a boolean prop that only hides one of its parts.** `cameraNote` in `src/ui/card.tsx`. Rule: "A prop that only shows, hides,
   fills or rearranges one part [...] is the signal: add a part, not a prop." (`conventions`, Compose, don't configure).
   **Fixed in 7805b3d.**

Checked without a violation: colours and tokens, dependencies, purity of orbit, AR and state code, changed exports and their callers, copy
against the 12 boards, sizes and radii, keyboard and names, untrusted data and privacy, view states, limits on repeated work, tests, and
leftovers. Not checked: tests, build and browser were not run.

### Round 2, scoped to 171e631..7805b3d

**Blockers: none. Pass.** Both round 1 Blockers are resolved. Neither fix commit breaks a written rule.

- The SVG now has a fixed height of 170 px and `slice`, so its scale is always 1 and the text renders at 12 px at every width. At 320 px only
  the ends of the horizon are cut.
- The note is its own part, `CameraNote`, rendered by the only caller of `Card` under the same condition as before.

Measured by the shipping session after the fix, in headless Chrome: 12 px at 320, 375 and 390 px wide; AC-8 without a camera, 384 checks,
none fails; the 72 checks of the full screens still pass.

Verdict: PASS
