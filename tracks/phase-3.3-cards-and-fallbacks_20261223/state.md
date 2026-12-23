track: phase-3.3-cards-and-fallbacks_20261223
source: roadmap:3.3
summary: Cards and fallbacks: status chip, card per mode, landscape, loading, no orbit data, no pass, never rises, camera / motion / location fallbacks
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/11
branch: ai/phase-3.3-cards-and-fallbacks_20261223
worktree: .worktrees/ai/phase-3.3-cards-and-fallbacks_20261223
base: main (cut at c4a07b5)

## Human approvals
- 2026-12-23, Kostas, during /fix-review pass 1, by choosing options: no room without a camera "Drop the camera line (Recommended)"; video button "In 3.4, with the sheet (Recommended)"; preview "Link with #at= and #from= (Recommended)"; open questions 2, 3, 5, 6, 7, 8 and 9 "Accept all seven (Recommended)"
- 2026-12-23, Kostas, after /review-specs pass 2, by choosing options: C1 "Speak the directions (Recommended)"; C2 "Two separate notes (Recommended)"; C3 "Keep both clear of the card (Recommended)"; C4 "Fetch the orbit again (Recommended)"; next step "Fix, then approve (Recommended)"
- 2026-12-23, Kostas, after /fix-review pass 2: "SPEC APPROVED phase-3.3-cards-and-fallbacks_20261223"
- 2026-12-23, Kostas, during /verify-track: "i guess it looks good"

## Log
- 2026-12-23 — accepted from roadmap:3.3
- 2026-12-23 — /review-specs pass 1 at 0e4480d: FAIL, 1 blockers, 7 corrections, 3 applied
- 2026-12-23 — /fix-review pass 1: fixed B1 and C1 to C7, and the recorded R1 to R5; deferred none. U1 needs no action, U2 is checked in 3.2, U3 is settled by the measured boxes in 2.2 and 3.3. Kostas answered all ten open questions; recorded as Decisions 1 to 10 in `spec.md`
- 2026-12-23 — /review-specs pass 2 at 624a879: FAIL, 0 blockers, 4 corrections, 0 applied
- 2026-12-23 — /fix-review pass 2: fixed C1 to C4 as Kostas chose, and the recorded R1 (a note for /verify-track), R4 and R5; left as recorded R2, R3 and R6. These edits are not reviewed again, because Kostas chose "Fix, then approve"
- 2026-12-23 — phase 1 done (1.1 to 1.6). Headless Chrome, 390 × 844, visible, daylight, shadow, below, no pass and never rises: AC-6 in portrait, AC-7, the camera part of AC-15 and AC-16 hold; the card shows before the first compass reading and is hidden with `?target`. Deviations: 1.1 to 1.5 and 3.1 ran in subagents, 1.6 in the main session beside 3.1, because it needed the boards. `places` reaches `Camera` live, not as a snapshot (review R2)
- 2026-12-23 — phase 2 done (2.1, 2.2). AC-8 with a camera: 8 sizes, 6 modes, 8 positions each, 384 measured checks, none fails. Found and fixed on the way: the arrow's label ran under the card in narrow landscape, and the tallest card touched the ring at 320 × 600. Added: a card in landscape stays 12 px from the top edge. `?target` was moved to a shared number parser with the preview links
- 2026-12-23 — phase 3 done (3.1 to 3.3). AC-9 to AC-13, AC-15 and AC-16 hold (72 checks), AC-8 without a camera: 384 checks, none fails; both help links answer 200. Deviations: "Try again" on `NoOrbit` shows the `Loading` screen during the fetch; the help links open a new tab without a referrer; where the ISS never rises, `NoMotion` shows the orbit explanation instead of a next pass. The 3.2 file list also needed `src/ui/camera.tsx` (one export) and 3.3 needed `src/ui/fallbacks.tsx` (the new input). `design-taste-frontend` is for company sites, so only its basics and its `copy-lint.mjs` (0 findings) were used
- 2026-12-23 — phase 4 done (4.1). The documents changed as listed in the plan
- 2026-12-23 — self-review of the full diff: 1 fixed, 3 recorded. Fixed: with `?target`, or any wrong call, `visibleUntil` searched for days or forever and froze the page; it now returns at once when the ISS is not visible. Recorded: `turnAndTilt` repeats a one-line angle formula that `src/ar/check.ts` keeps private; without a camera the chip always reads NO CAMERA, so LOCKED shows only by the ring, callout and vibration; the main JS file grew from about 77 kB to 92 kB (38 kB compressed)
- 2026-12-23 — not checked: real phones, Safari, the real safe areas of a phone with a notch, a screen reader, and the cost of the pass prediction on a phone. Landscape was tested at a screen angle of 0, as in 3.2
- 2026-12-23 — shipped: draft PR https://github.com/kkatsi/overhead/pull/11. Code review: spec PASS, standards PASS after 2 blockers (diagram text under 12 px on narrow iPhones, fixed in b1564b1; a prop on `Card` that only hid one part, fixed in 7805b3d). For /verify-track: desktop Chrome 159 now has `DeviceOrientationEvent.requestPermission`, so check whether Android Chrome asks for motion or can show `NO MOTION`; AC-17 assumes it never does
- 2026-12-23 — /verify-track: Kostas was given seven preview links and the fallback checks for both phones, and approved. Issues found: none, so nothing was fixed. The approval did not say which phones, links or fallbacks were tried, and no screenshots were supplied. Not answered: whether Android asks for motion or shows `NO MOTION` (AC-17), and from 3.2 whether Android vibrates on lock, whether the icon shakes or lags, and whether Android still shows the camera picture
