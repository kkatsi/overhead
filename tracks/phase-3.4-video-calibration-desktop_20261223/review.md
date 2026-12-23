# Review: phase-3.4-video-calibration-desktop_20261223

Pass 2 (all of Stage A, scoped Stage B), HEAD reviewed: ad03252. Reader: `kk:spec-reviewer`, fresh context. Line numbers refer to that
HEAD. Pass 1 is in this file's history at 3a2c525.

## Applied

- `spec.md:90` (R8): "true while the hint shows" → "true while the hint is due".
- `plan.md`, proof of 2.2 (R9): "AC-10, AC-11, AC-18 and the calibration part of AC-9 hold" → "AC-10, AC-11, AC-18, the last sentence of
  AC-7 and the calibration part of AC-9 hold".

## Confirmed

**Stage A**
- **Prior findings (check 5):** each fix is in the text and in a task.
  - B1: `spec.md:174-190` has nine Decisions, and `state.md:11` quotes the approval.
  - C1: `spec.md:134`, AC-7 (last sentence) and AC-11. Task 2.2 builds the wait and the focus on Close, and its proof covers a compass that
    turns poor behind the sheet.
  - C2: `spec.md:117` and AC-7. Task 1.3 focuses the button by code.
  - C3: `spec.md:148` and AC-17. Task 3.3 does the work, and its proof covers AC-17.
  - R1 (`NextPass` half), R2 and R5 are fixed. The rest of R1, plus R3, R4, R6 and R7, is unchanged, as `state.md:16` says.
- **Fidelity (check 4):** Decisions 1 to 9, compared one by one with the recommendations at 29334f0, keep every operative clause. Only
  reasons were shortened. `spec.md:176-177` correctly says which rules came from `/fix-review` and not from Kostas. The rules of Tasks 13
  and 14 are still carried.
- **Promise and mechanism (check 1):** focus back on the video button 1.3; video restarted after another tab 1.3; hint waits for the
  sheet 2.2; headline focus 3.3; Start after a failed download 3.3.
- **Reachability (check 2):** each new or changed criterion has an evaluator and an input that can pass.
- **Contradictions (check 3):** none that block.
- **Graph (check 6):** 9 tasks, each with `blocked-by` and exactly one label, all AFK. All ids exist and there is no cycle. Shared files are
  ordered. Phase 1 still ends in a working sheet.
- **Over-specification (check 7):** nothing to cut.

**Stage B**
- **AC-17 focus** (reason 1): `away` in `src/main.tsx:38-42` becomes true only in `show()`. A first-load orbit failure shows `NoOrbit` through
  the `Switch` fallback, and "Try again" runs `show('orbiting')` and `show('start')` (lines 70-77). The existing flag gives both halves of AC-17.
- **C2 in headless Chrome** (reason 1): `Camera` focuses Close when it opens (`src/ui/camera.tsx:184`), and `button.click()` does not move the
  focus. The native dialog would restore the focus to Close, so the script in 1.3 fails without the code's own focus call. The proof can
  detect the defect.
- **Hint behind the sheet** (reason 1): the draw loop (`camera.tsx:210-226`) runs every frame whatever is on top. `src/state/view.ts:63` is
  null-safe.
- **Announcement after the sheet closes** (reason 1): the view already has a live region outside the card (`camera.tsx:320`).
- **Failed download** (reason 1): Vite's preload helper dispatches `vite:preloadError` and rethrows, so a normal `catch` on the import can lead
  to Start without an uncaught error.
- **Decision 8** (reason 1): one sentence in `Loading` (`src/ui/fallbacks.tsx:39`), shared by both headlines. The other hits of "this phone" are
  Start and `NoLocation`, which the Decision does not cover.
- **Rules** (reason 3): the new visibility and focus work is in `src/ui`. No new dependency.
- **Baseline:** `npm test`, 351 tests passed. Only track files changed since 2d27021.

## Blocker

None.

## Correction

None.

## Overspecified

None.

## Recorded

**R8. The comment on `createCalibrateHint` is slightly wrong since the C1 fix** (Stage A, check 3). Applied above.
- Check: `spec.md:90` says `update` returns "true while the hint shows". `spec.md:134` says the hint never shows while the sheet is open, but its
  2 s keep counting.
- Cost: none in practice. The return value means "the hint is due".

**R9. AC-7's last sentence can't be proved in the task that claims AC-7** (Stage A, check 2). Applied above.
- Check: 1.3 claims AC-7, but the hint is built in 2.2, whose proof lists AC-10, AC-11, AC-18 and part of AC-9, not AC-7.
- Cost: small. AC-11 in 2.2 covers the same event.

Carried from pass 1, unchanged: the `computeSky` half of R1, R3, R4, R6 and R7.
- **R1.** `computeSky` takes a full `AppContext`, including `grants` and an observer (`src/ui/camera.tsx:44`). The desktop page has no grants, and no
  observer until the location arrives. Cost: a small signature change or dummy values.
- **R3.** The hint also shows with `?target`, and hides the pinned icon that the accuracy check needs, until "Skip for now".
- **R4.** "A tap outside" has almost no room on a normal iPhone: 24 px at 390 × 664, nothing at 375 × 553. The close button and Escape still work.
- **R6.** Where the ISS never rises, the desktop page shows only the note "Its orbit doesn't come far enough north or south. You can still find it
  below the horizon.", without the sentence that it won't rise.
- **R7.** Task 14 says a computer shows Start "until then". The spec shows an empty sky during the 1 s wait. Task 4.1 can reword it.

## UNVERIFIABLE

**U1 (carried over). AC-19: the camera still shows a picture after coming back from NASA's page** (Stage A check 1, Stage B reason 1)
- What changed: the missing mechanism now exists on paper (`spec.md:123-124`, task 1.3), with a headless proof.
- What stays open: the rule only acts "if it was paused". If the iPhone returns with a video that counts as playing but draws nothing, or with an
  ended camera track, it does nothing. The comment at `camera.tsx:86-89` records that an iPhone has already played this camera without
  drawing it, for a different cause.
- The spec states the unknown openly, and AC-19 checks it before merge, so implementation can start.
- Would resolve it: an iPhone with the current live app. Open the camera view, switch to another tab, come back. This can be done before 1.3.

## Not checked

No screen was rendered, and no phone, Safari or screen reader was available. The Safari focus claim rests on pass 1's MDN check. Pass 1's
checks on unchanged text were not repeated.

Verdict: PASS
