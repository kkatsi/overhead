track: phase-2.1-ar-geometry_20261222
source: roadmap:2.1
summary: AR geometry: poseFromEuler, focalPx, project, pose smoother
stage: done
next: —
mr: https://github.com/kkatsi/overhead/pull/3
branch: ai/phase-2.1-ar-geometry_20261222
worktree: .worktrees/ai/phase-2.1-ar-geometry_20261222
base: main (cut at 65a19dd)

## Human approvals
- 2026-12-22, Kostas, answering both open questions after /review-specs pass 1: "go with your recommendations on both open questions"
- 2026-12-22, Kostas: "SPEC APPROVED phase-2.1-ar-geometry_20261222"
- 2026-12-22, Kostas, /verify-track: "σιγνεδ οφφ" ("signed off", typed on a Greek keyboard layout)

## Log
- 2026-12-22 — accepted from roadmap:2.1
- 2026-12-22 — /review-specs pass 1 at 48aad1a: FAIL, 1 blockers, 1 corrections, 0 applied
- 2026-12-22 — /fix-review pass 1: fixed B1, C1; deferred U1 (proved on the phones in roadmap 2.2, `spec.md` Decision 2); Kostas answered open questions 1 and 2
- 2026-12-22 — /review-specs pass 2 at 8a6057b: PASS, 0 blockers, 0 corrections, 0 applied
- 2026-12-22 — walk skipped: `spec.md` says `Screen change: no`
- 2026-12-22 — phase 1 done (1.1). Red first (module missing), then 7 passed. With the rotation sign flipped, both landscape tests fail. Deviation: none
- 2026-12-22 — phase 2 done (2.1, 2.2). With the source plan's method for `up`, the orthonormal test fails, so it guards `spec.md` Correction 2. Deviation: `up` is not renormalised on its own; `cross(right, forward)` of two perpendicular unit vectors is already unit length
- 2026-12-22 — all waves held one task, so they ran in the main session. No i18n in this repo. Self-review of the full diff: no findings. Recorded R1 to R3 in `review.md` are left as accepted
- 2026-12-22 — /ship-track: readers PASS (spec 0 blockers; standards 1 blocker, fixed in d72e09b and rechecked). Not pushed: Kostas pushes and opens the pull request (`plan.md` § Ship and after), so the stage stays `implemented` until it exists
- 2026-12-22 — shipped: Kostas pushed the branch at d5745fb and opened draft pull request 3
- 2026-12-22 — /verify-track: `check` passed on pull request 3 at d5745fb. Added the missing tests for the edge angle direction, the viewport bounds (R3 in `review.md`) and roll smoothing; each fails when its behaviour is broken. 17 tests pass. Waiting for sign-off by Kostas
- 2026-12-22 — verified: Kostas signed off on the evidence; `check` passed at d2a7a5a (17 tests). Issues reported: none. Test gaps closed: edge angle direction, viewport bounds, roll smoothing
- 2026-12-22 — done: Kostas merged pull request 3 as 5ffa43f. The sign-off commit f783d76 was not pushed before the merge, so its `state.md` changes land with this commit. The landscape angle is still to be proved on phones, in roadmap 2.2

## Lessons
- workflow `implement-track` — Prove each new test fails against a no-op of the code it covers; the smoother tests first passed without any smoothing.
- workflow `finalize-track` — `state.md` commits made after the last push miss the merge unless someone pushes them first (seen in 1.1 too).
- repo `CLAUDE.md` — Kostas pushes and opens pull requests on GitHub; `glab` and `push.sh` steps do not apply (seen in 1.1 too).
