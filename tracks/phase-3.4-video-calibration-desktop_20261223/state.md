track: phase-3.4-video-calibration-desktop_20261223
source: roadmap:3.4
summary: Video, calibration, desktop: video button and live video sheet, calibration hint, desktop readout and QR code
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/12
branch: ai/phase-3.4-video-calibration-desktop_20261223
worktree: .worktrees/ai/phase-3.4-video-calibration-desktop_20261223
base: main (cut at 2d27021)

## Human approvals
- 2026-12-23, Kostas, after /review-specs pass 1: "go with recommendations on all open questions"
- 2026-12-23, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-3.4-video-calibration-desktop_20261223"
- 2026-12-23, Kostas, during /verify-track: "open nasa live i dont like that icon , let me give you an svg. Also i want the youtube live stream to play inline is that possible?" and "also the sheet coming up when clicking the comera icon , icon is not clear what it does and what it opens"
- 2026-12-23, Kostas, during /verify-track, by choosing options: video id "Scheduled GitHub Action (Recommended)"; player start "Tap to play in the sheet (Recommended)"; button "Play icon with the word LIVE (Recommended)"
- 2026-12-23, Kostas, during /verify-track: "maybe we need LIVE (and the red dot) instead of the play button?"
- 2026-12-23, Kostas, during /verify-track: "I needed to click play nasa live, then youtube loaded then i had to click again the youtube play button to start 2 actions. Can we make it one? Should we? Also the bottom sheet needs an eyebrow for someone to slide it down right? Cause now it looks weird above the open camera", and, by choosing an option: "Load it when the sheet opens (Recommended)"
- 2026-12-23, Kostas, at the end of /verify-track: "looking good"

## Log
- 2026-12-23 — accepted from roadmap:3.4
- 2026-12-23 — /review-specs pass 1 at 29334f0: FAIL, 1 blockers, 3 corrections, 1 applied
- 2026-12-23 — /fix-review pass 1: fixed B1 and C1 to C3, and the recorded R2 and R5; deferred none of the Blockers or Corrections. Kostas accepted all nine recommendations; recorded as Decisions 1 to 9 in `spec.md`. U1 got a mechanism in 1.3, but only the iPhone can prove it (AC-19). Left as recorded: the rest of R1, R3, R4, R6 and R7
- 2026-12-23 — /review-specs pass 2 at ad03252: PASS, 0 blockers, 0 corrections, 2 applied
- 2026-12-23 — phase 1 done (1.1 to 1.3). 1.1 and 1.2 ran in subagents, 1.3 in the main session, because it needed the boards. Headless Chrome: AC-6 to AC-8 and AC-18 hold, night turns to day in the open sheet, and the button and sheet parts of AC-9 hold at 8 sizes, in 6 modes and 8 directions, with and without a camera (7032 checks, run again after 3.3, none fails). Found and fixed on the way: the drawn frame started again under its top border, and the clouds of the day drawing floated in space. The day drawing shows more of Earth than the night one, which is the board's
- 2026-12-23 — phase 2 done (2.1, 2.2). AC-10, AC-11, the last sentence of AC-7 and the calibration part of AC-9 hold (159 checks). Deviation: 2.2 also needed `src/ui/overlay.ts`, for when the card fits. The 2 s count on through a pause of the page, so the hint can show on the first frame after a return from another tab
- 2026-12-23 — phase 3 done (3.1 to 3.3). AC-12 to AC-18 hold (88 checks, and 7 for the live values through the end of a pass). The QR code was decoded from a screenshot with Apple's Vision. `qrcode-generator` is only in the `desktop` file (23 kB), which phones do not load. Deviations: 3.3 also needed `src/orbit/iss.ts` (`ANYWHERE` moved there from `src/main.tsx`) and `src/ui/camera.tsx` (`computeSky` no longer asks for grants). `hasCompass` uses `startOrientation`, which already ignores events without a direction
- 2026-12-23 — phase 4 done (4.1). The documents changed as listed in the plan. `design-taste-frontend` is for company sites, so only its basics and its `copy-lint.mjs` (0 findings) were used
- 2026-12-23 — self-review of the full diff: 1 fixed, 3 recorded. Fixed: Solid's `Dynamic` added 13 kB to the file that phones load, so a plain variable holds the desktop view. Recorded: the main JS file grew from 92 kB to 101 kB (41 kB compressed); `calibrateFits` is proved only by measured boxes in the browser; when the location prompt is ignored, the page keeps showing place and speed for as long as it is open
- 2026-12-23 — not checked: real phones, Safari, a screen reader, and whether the iPhone's camera picture comes back after NASA's page (AC-19, review U1)
- 2026-12-23 — shipped: draft PR https://github.com/kkatsi/overhead/pull/12. Code review: spec PASS after 1 blocker (with `?target`, the video button and the edge arrow kept room for a calibration card that was gone, fixed in ef1efcb), standards PASS after 1 blocker (a prop on `Calibrate` that only hid one part, fixed in 476d1aa). Open for Kostas: does "browser APIs only in `src/device` and `src/ui`" also cover `src/main.tsx`, which already used several?
- 2026-12-23 — /verify-track: 5 issues from Kostas, all fixed: the arrow on "Open NASA live" (his own, also on "Source on GitHub"); the camera icon did not say what it opens (now a red dot and LIVE); the stream should play inline (new `scripts/live-video.mjs`, run by the deploy workflow every 6 hours); two taps to start it (the player now loads with the sheet); no handle on the sheet (now the board's, and it drags). The spec changed: Decisions 1 and 9, AC-7, AC-19, and AC-23 to AC-25. In CI the lookup found the stream; the schedule itself can run only after the merge
- 2026-12-23 — /verify-track, not answered by Kostas: which phones were tried, whether the camera picture comes back after the player and after NASA's page (AC-19, review U1), the compass hint on the iPhone (AC-20), the computer page and a scan of its QR code (AC-21), and from 3.3 whether Android asks for motion, vibrates on lock and shows the camera picture. No screenshots were supplied
