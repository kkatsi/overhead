track: phase-2.2-sensors-and-on-device-check_20261222
source: roadmap:2.2
summary: Sensors and on-device check: startOrientation, requestAll, debug.html
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/4
branch: ai/phase-2.2-sensors-and-on-device-check_20261222
worktree: .worktrees/ai/phase-2.2-sensors-and-on-device-check_20261222
base: main (cut at fbdd2e8)

## Human approvals
- 2026-12-22, Kostas, answering the three open questions during /review-specs pass 1: "go with your recommendations on all three open questions"
- 2026-12-22, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-2.2-sensors-and-on-device-check_20261222"
- 2026-12-22, Kostas, asked whether to skip the remaining phone readings and leave them to 3.2: "yes skip them and leave them to 3.2"
- 2026-12-22, Kostas, /verify-track: "signed off"

## Log
- 2026-12-22 — accepted from roadmap:2.2
- 2026-12-22 — /review-specs pass 1 at 906e747: FAIL, 1 blockers, 2 corrections, 1 applied
- 2026-12-22 — /fix-review pass 1: fixed B1, C1, C2, and the recorded R2 and R3; deferred U1 and U2 (proved on the phones in task 2.2, AC-11 and AC-12); Kostas had answered open questions 1 to 3 during the review
- 2026-12-22 — /review-specs pass 2 at 0ff5ca6: PASS, 0 blockers, 0 corrections, 1 applied
- 2026-12-22 — phase 1 done (1.1, 1.2). Red first (modules missing), then 35 tests pass. Without the 180° term the three AC-5 tests fail; without the smoother the smoothing test fails. Additions the plan did not name: a smoothing test, and `absoluteAlpha` and `ORIENTATION_EVENTS` exported from `orientation.ts` so the debug page accepts exactly the same events. All tasks ran in the main session
- 2026-12-22 — 2.1 done. Checked in headless Chrome with a fake camera and synthetic events, portrait and landscape: relative α is ignored and the readouts are right. Location was refused there, so a granted location is proved only by unit tests. `design-taste-frontend` is for marketing sites, so only its basics were applied (readable text, tap size, visible focus)
- 2026-12-22 — HITL stop: 2.2: phone check on the iPhone and the Android phone (AC-9 to AC-12)
- 2026-12-22 — 2.2, first iPhone visit (5 screenshots, indoors, one wall, no map bearing given; accuracy 10° in all; camera, location and motion all granted from one tap). Raw values are in `spec.md` Correction 1. Portrait above the horizon read 180° off, so the α formula was wrong. Fixed from the recorded values, failing tests first (40 tests pass). `azimuthDeg` moved from `src/debug.ts` to `src/ar/pose.ts` because both files now need it
- 2026-12-22 — 2.2 still open: iPhone landscape, because the page did not rotate (screen angle stayed 0, so `pose.up` near 0° says nothing about AC-11); a map bearing; a reading about 60° up; all Android readings
- 2026-12-22 — 2.2, second iPhone visit (7 screenshots, same wall, fixed formula, accuracy 10°). Heading / el / `pose.up` el: portrait 267.3 / −0.2 / 89.3, 268.4 / 29.0 / 61.0, 263.2 / 40.2 / 49.7, 269.4 / 60.1 / 29.9, 270.9 / −29.6 / 60.3; landscape top left (screen angle 90) 264.9 / 0.5 / 89.4; landscape top right (screen angle 270) 269.2 / 0.2 / 89.6. AC-10 and AC-11 pass on the iPhone. No fix was needed
- 2026-12-22 — 2.2 still open: a map bearing (AC-9 and AC-12 on the iPhone), a slow tilt from el 40 to el 60 on the iPhone, and all Android readings
- 2026-12-22 — 2.2, iPhone slow tilt from el 40 to el 60 in portrait. Kostas: "heading stays fixed almost". The 45° switch holds
- 2026-12-22 — 2.2, first Android visit (7 screenshots, same wall, beside a laptop). Heading / el / `pose.up` el: portrait 296.2 / −5.7 / 84.1, 302.7 / 29.9 / 60.1; two more portrait shots (el −4.1 and −31.4) have the heading covered by the screenshot preview; landscape top left 304.6 / 0.6 / 89.3 at the wall, and 262.2 and 325.2 aimed elsewhere. No landscape shot with the top to the right. The heading shown matches the raw values, so the conversion is right, but Android reads about 30° to 38° more than the iPhone at the same wall. At least one phone is over the 15° limit indoors. Not judged as an AC-9 failure yet: there is no map bearing, and a laptop was within arm's reach
- 2026-12-22 — 2.2 still open: both phones outdoors, away from metal and electronics, at one landmark with a map bearing (AC-9, AC-12), and Android landscape with the top to the right (AC-11)
- 2026-12-22 — 2.2, outdoors on a balcony, portrait on the horizon, both phones on the same spot below a ridge about 4 km away. True bearing 69.9°, worked out from two approximate map points given by Kostas (kept out of this public repo). A 500 m error in the ridge point moves the bearing by about 6°. iPhone: heading 70.9 (offset +1.0), el 3.0, `pose.up` el 86.8. Android: heading 59.7 (offset −10.2), el 3.6, `pose.up` el 86.4. AC-9 passes on both, AC-10 passes. Offsets include magnetic declination. The gap of about 35° between the phones indoors fell to 11° outdoors, so take compass readings away from electronics
- 2026-12-22 — 2.2 still open, waiting for Kostas to take or skip them: AC-12 against a true bearing on both phones, and Android landscape with the top to the right (AC-11)
- 2026-12-22 — phase 2 done (2.1 to 2.3). Deviations: the iPhone α formula was replaced after the first phone check (`spec.md` Correction 1); Kostas moved the remaining readings to 3.2 (`spec.md` Decision 4), so row 3.2 changed too, which also covers F4 in `review.md`
- 2026-12-22 — self-review of the full diff: one stale comment, fixed. Known risk: if an iPhone switches its compass away from 45° of tilt, the heading is briefly 180° off there; not seen on the one iPhone tested. For the pull request (AC-13): iPhone offset +1.0°, Android −10.2°, true bearing 69.9°, good to about 6°
- 2026-12-22 — /ship-track: preflight green at d72a3b3 (npm ci, typecheck, 43 tests, build). Readers PASS (spec 0 blockers, standards 0 blockers). Not pushed: `git push` is blocked for the agent, and Kostas pushes and opens the pull request (`plan.md` § Ship and after), so the stage stays `implemented` until it exists
- 2026-12-22 — shipped: Kostas pushed the branch at 4d3614d and opened draft pull request 4, which carries both offsets (AC-13). Its `check` job passed; `deploy` was skipped, as intended before the merge
- 2026-12-22 — verified: Kostas signed off. `check` passed on pull request 4 at a7812e6. Found and fixed on the phones, before shipping: the iPhone heading was 180° off in portrait above the horizon (482a196). Issues reported at sign-off: none. Roadmap row 2.2 is marked done, and row 3.2 carries the readings moved there
