track: phase-3.5-glass-lens_20261223
source: roadmap:3.5
summary: Glass lens: WebGL lens, magnify 1.3×, refraction, fallback
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/13
branch: ai/phase-3.5-glass-lens_20261223
worktree: .worktrees/ai/phase-3.5-glass-lens_20261223
base: main (cut at fc42b87)

## Human approvals
- 2026-12-23, Kostas, during /fix-review pass 1, by choosing options: panels "All three cases (Recommended)"; Low Power Mode "Yes, plain ring (Recommended)"; rim "Smooth, then tune (Recommended)"; lens return "No, only on reopening (Recommended)"
- 2026-12-23, Kostas, after /review-specs pass 2, by choosing options: C1 "Listen for the loss (Recommended)"; C2 "Measure frame rate first (Recommended)"; next step "Fix, then approve (Recommended)"
- 2026-12-23, Kostas, after /fix-review pass 2: "SPEC APPROVED phase-3.5-glass-lens_20261223"
- 2026-12-23, Kostas, during /verify-track, on the iPhone, after the camera size was changed: "bend is good, moves smoothly with the ring"
- 2026-12-23, Kostas, at the end of /verify-track, after being told that Android and Low Power Mode would be listed as not checked: "um happy"

## Log
- 2026-12-23 — accepted from roadmap:3.5
- 2026-12-23 — /review-specs pass 1 at 13ff6d6: FAIL, 3 blockers, 1 corrections, 1 applied
- 2026-12-23 — /fix-review pass 1: fixed B1 to B3 and C1; deferred none of them. Kostas answered all four open questions; recorded as Decisions 1 to 4 in `spec.md`. U1 and U2 can only be settled on the phones: AC-11 says what happens either way for U1, and U2 is a known limit with a check in /verify-track. Left as recorded: R1 and R3
- 2026-12-23 — /review-specs pass 2 at 5c5dc8d: FAIL, 0 blockers, 2 corrections, 0 applied
- 2026-12-23 — /fix-review pass 2: fixed C1 and C2 with the answers Kostas gave after pass 2; deferred none. Left as recorded: R1 to R3. U1 and U2 wait for the phones in /verify-track. These fixes get no third review, as Kostas chose ("Fix, then approve")
- 2026-12-23 — phase 1 done (1.1, 1.2). 1.1 and 2.1 ran in subagents, the rest in the main session. Headless Chrome with a grid as the camera: AC-3 to AC-5, AC-8 and the "no WebGL" part of AC-6 hold. The picture in the lens is at most 0.5 px from where "Optics" puts it, in 12 cases. It was measured by shifting a prediction over the whole lens, not by single grid lines. The landscape checks used a screen angle of 0
- 2026-12-23 — phase 2 done (2.1 to 2.3). AC-6, AC-7 and AC-9 hold, with slow frames made both by handed-out times and by a really busy page. Deviation: 2.2 did not need `src/ui/lens.ts`. `createFrameWatch` uses windows that follow each other, so slow frames that start in the middle of one are noticed after up to 4 s, not 2 s
- 2026-12-23 — phase 3 done (3.1). `design-taste-frontend` is for company sites, so only its basics were used; the boards decided the look
- 2026-12-23 — self-review of the full diff: 1 fixed, 3 recorded. Fixed: at a pixel ratio near 2.143 the canvas kept its default height. Recorded: the main JS file grew from 102.64 kB to 106.04 kB (43.24 kB compressed); the whole camera picture is sent to WebGL on every frame, also when the camera has no new one, which is the first thing to change if a phone is too slow; the headless check script hung once after its last check had passed, and did not in 4 more runs, cause unknown
- 2026-12-23 — not checked: real phones, Safari, and the speed of the lens (AC-10, AC-11)
- 2026-12-23 — shipped: draft PR https://github.com/kkatsi/overhead/pull/13. Code review: spec PASS after 1 blocker (slow frames that followed good ones were noticed after up to 3.9 s; fixed in 75695d9 with a sliding window, so the phase 2 note about 4 s no longer holds), standards PASS. Open for Kostas: the rule uses the average of the last 2 s, so a deep dip of about 1 s (30 fps) also turns the lens off until the view is opened again. AC-11 shows whether that matters. Recorded: when the shader does not link, its WebGL context is not freed on close
- 2026-12-23 — /verify-track found 1 issue, fixed in f3ba25f: on the iPhone the picture in the lens was lighter than its surroundings, because at 1920 × 1440 the camera sends HDR and Safari gives WebGL the raw values. The app now asks for 1440 × 1080. Found with two throwaway pages on the phone: nine ways to draw the picture did not match, and six of the eight sizes tried were not HDR. The next screenshot matched
- 2026-12-23 — verified on the iPhone in portrait: colours, bend and movement. Not checked, accepted by Kostas: the Android phone, landscape, `?nolens` and Low Power Mode on a phone, a full minute of use, and the 65° field of view at the new camera size, which 3.2 had measured at the old one. The Android and field of view checks are added to roadmap item 3.6
