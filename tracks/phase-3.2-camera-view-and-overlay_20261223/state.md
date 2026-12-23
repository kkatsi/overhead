track: phase-3.2-camera-view-and-overlay_20261223
source: roadmap:3.2
summary: Camera view and overlay: camera, ISS icon, ring, trail, edge arrow, ?target=az,el, vibrate on lock
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/10
branch: ai/phase-3.2-camera-view-and-overlay_20261223
worktree: .worktrees/ai/phase-3.2-camera-view-and-overlay_20261223
base: main (cut at 0e1a7d5)

## Human approvals
- 2026-12-23, Kostas, answering the five open questions after /accept: "go with your recommendations on all five open questions"
- 2026-12-23, Kostas, answering C1 during /fix-review pass 1, by choosing an option: camera size "4:3, 1920 × 1440 (Recommended)"
- 2026-12-23, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-3.2-camera-view-and-overlay_20261223"
- 2026-12-23, Kostas, asked whether to update the spec and plan so that a guided check on `debug.html` replaces the outdoor bearings, and to build it: "yes"
- 2026-12-23, Kostas, after sending the passing Android screenshot: "HITL DONE 3.1"
- 2026-12-23, Kostas, during /ship-track, asked how to handle AC-12 not being proved on the Android phone, by choosing an option: "Accept it as unproved (Recommended)"
- 2026-12-23, Kostas, /verify-track, on the iPhone after the camera fix: "camera works now on iphone, I'm happy", with a remark that the ISS icon looked white; after the dark disc was added: "im happy"

## Log
- 2026-12-23 — accepted from roadmap:3.2
- 2026-12-23 — Kostas answered open questions 1 to 5; recorded as Decisions 1 to 5 in `spec.md`
- 2026-12-23 — /review-specs pass 1 at cdad288: FAIL, 0 blockers, 4 corrections, 4 applied
- 2026-12-23 — /fix-review pass 1: fixed C1 to C4, and the recorded R1, R4, R6 and the video part of R7; deferred U1 (proved on the phones in 3.1, AC-12) and the lessons path in R7 (`CLAUDE.md` owns it); Kostas chose a 4:3 camera picture
- 2026-12-23 — /review-specs pass 2 at f6283de: PASS, 0 blockers, 0 corrections, 4 applied
- 2026-12-23 — phase 1 done (1.1 to 1.3). Headless Chrome with a fake camera, 390 × 844 and 844 × 390, ISS visible, in daylight, in shadow and below the horizon: AC-4 to AC-6, AC-8, AC-10 and AC-11 hold, as do both refusals, no camera, a slow orbit, an orbit that fails after access is granted, reopening after Close, and `?target`. Deviations: 1.1, 1.2 and 2.1 ran in subagents, 1.3 in the main session beside 2.1, because it needed the boards; `Camera` also takes an `onClose` prop, which the spec's interface leaves out
- 2026-12-23 — phase 2 done (2.1 to 2.3). Same method, plus 390 × 664, 320 × 600 and 844 × 330: AC-7 to AC-9, AC-11 and AC-16 hold, with eight icon places inside the lock area per size. Deviation: trail points inside the solid ring are not drawn, so the trail starts at the ring as on the boards. The landscape checks used a screen angle of 0; the 90° and 270° angles are covered by the projection tests and by 3.1. `design-taste-frontend` is for company sites, so only its basics and its `copy-lint.mjs` (0 findings) were used
- 2026-12-23 — HITL stop: 3.1: outdoor check on the iPhone and the Android phone (AC-12 to AC-14)
- 2026-12-23 — 3.1, one check outdoors at night with `?target` on Jupiter, about 45° up. Kostas: "jupiter is in ring in iphone but ring in some degrees righter for android". He was not sure he took the test correctly and does not want to repeat it. The Android direction fits its 2.2 offset: a heading that reads about 10° too low draws the icon to the right. Not reported: whether Jupiter was inside the dashed ring on Android, which phone positions were checked, shake or lag, and the vibration. Not taken: the AC-13 and AC-14 readings on `debug.html`
- 2026-12-23 — re-planned 3.1 on Kostas's request: AC-12 to AC-14 changed, AC-17, Decision 6 and task 3.3 added. This change did not go through /review-specs
- 2026-12-23 — 3.3 done. Headless Chrome with synthetic events: all seven steps, Save blocked in a wrong position, a good run passes, a run 20° off in one position fails only that row, the camera stops before the results, and the old readouts still work. Found and fixed on the way: `display: grid` overrode `hidden`, so the Save panel and the menu stayed visible
- 2026-12-23 — HITL stop: 3.1: guided check on the iPhone and the Android phone, one screenshot each (AC-13, AC-14, AC-17)
- 2026-12-23 — 3.1, guided check. iPhone: up +1.1, down 0.0, top left +1.9, top right −0.4, `pose.up` −8.6 and −2.7 from +90, left to right mark +0.4: AC-13, AC-14 and AC-17 pass. Android: up +0.1, down +2.0, top left +4.9, top right +2.4, `pose.up` −8.3 and −2.5: AC-13 and AC-14 pass, and with the 2.2 offsets every heading stays within 15° (iPhone up to +2.9°, Android −10.2° to −5.3°). Android left to right mark +32.4: **AC-17 fails**. The turn was 86.3° where 65° predicts 53.9°, so the picture would cover about 99° on its long side
- 2026-12-23 — stopped for a re-plan as the spec asks. Hypothesis, not proved: Chrome on this Android opens the ultra-wide rear camera
- 2026-12-23 — cause of the AC-17 failure confirmed. Kostas, after comparing the cameras on the Android: "its true that the ultra wide camera opens". Fixed in 3.4 (Decision 7). The rule relies on Chrome's camera names, so the Android guided check has to be repeated once
- 2026-12-23 — HITL stop: 3.1: guided check on the Android phone once more (AC-17); the iPhone is done
- 2026-12-23 — 3.1, Android guided check repeated with the main camera (fix ac39244): up −0.4, down +0.9, top left +3.0, top right −2.0, `pose.up` −6.7 and −8.8 from +90, left to right mark −2.3. All pass, so AC-13, AC-14 and AC-17 now hold on both phones. With the 2.2 offset, Android headings stay within −12.2° to −7.2°. True north: no correction (Decision 1), because the outdoor offsets still differ by 11° between the phones. The Jupiter check on the Android (AC-12) was made before the fix, with the ultra-wide camera
- 2026-12-23 — phase 3 done (3.1 to 3.4). Deviations: the outdoor bearings became a guided check (Decision 6), and the main camera is picked on Android (Decision 7); neither went through /review-specs. The roadmap row's "Done when" was changed to match
- 2026-12-23 — self-review of the full diff: nothing to fix. Recorded: the camera rule relies on Chrome's camera names and was proved on one Android phone; lock vibration, shake and lag were not reported from the phones, so /verify-track should ask; the main JS file grew from 54.62 kB to about 77 kB, because the camera view uses modules that Start did not load
- 2026-12-23 — shipped: draft PR https://github.com/kkatsi/overhead/pull/10. Code review: spec PASS after 1 blocker (AC-12 on Android, accepted as unproved), standards PASS after 2 blockers (colours without tokens and a weak test, fixed in c26dd08)
- 2026-12-23 — /verify-track found two issues, both fixed. (1) On the iPhone the camera was on but its picture was not drawn: Safari plays the camera in a video copied from a template, as Solid does, without drawing it. Found with a page of seven variants on the phone (directly created videos worked, copied ones did not); a first fix, the order in which the stream is attached, was wrong. Fixed in 3d09390. (2) Below the horizon the light icon washed out over a bright floor: the ring now holds the dark starry disc of board `Below`
- 2026-12-23 — verified: Kostas is happy. Asked but not answered: vibration on the Android, shake or lag on either phone, landscape, and whether the Android still shows the camera after 3d09390. No screenshots were added. Kostas asked for the place under the ISS in the camera view; it stays in 3.3, whose card names it. Task 15 of the plan now says that the lens is not drawn below the horizon
