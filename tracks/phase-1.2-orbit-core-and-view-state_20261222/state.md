track: phase-1.2-orbit-core-and-view-state_20261222
source: roadmap:1.2
summary: Orbit core and view state: issState, sun and shadow, pass prediction, deriveView
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/5
branch: ai/phase-1.2-orbit-core-and-view-state_20261222
worktree: .worktrees/ai/phase-1.2-orbit-core-and-view-state_20261222
base: main (cut at 933a34b)

## Human approvals
- 2026-12-22, Kostas, answering both open questions after /review-specs pass 1: "go with your recommendations on both open questions"
- 2026-12-22, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-1.2-orbit-core-and-view-state_20261222"
- 2026-12-22, Kostas, asked whether the agent should push the branch and open the draft pull request: "run ti" (run it)
- 2026-12-22, Kostas, /verify-track: "signed off"

## Log
- 2026-12-22 — accepted from roadmap:1.2
- 2026-12-22 — /review-specs pass 1 at 19ba10e: FAIL, 2 blockers, 1 corrections, 0 applied
- 2026-12-22 — /fix-review pass 1: fixed B1, B2, C1, and the recorded R1 and R2; deferred none; Kostas answered open questions 1 and 2
- 2026-12-22 — /review-specs pass 2 at bd2e9ad: PASS, 0 blockers, 0 corrections, 2 applied
- 2026-12-22 — phase 1 done (1.1). `scripts/fixtures.py` reproduces every value in `spec.md`. Red first (module missing), then 5 tests pass. Deviation: none
- 2026-12-22 — phase 2 done (2.1, 2.2). The 10-day scan takes under 30 ms in Vitest. Each rule in `passes.ts` was removed in turn and a test failed every time: sky dark (Tórshavn June among them), sunlit, 60 s minimum, 10° elevation, already-up rise. Limiting the end of a pass to the search window makes the code loop forever, so that is caught too. Deviations: 2.2 also changed `src/orbit/iss.ts`, moving the propagation check into `propagateAt`, because `nextSunlit` has no observer; two tests the plan did not name: a pass that crosses the end of the search is reported whole, and `nextRise` while the ISS is up
- 2026-12-22 — phase 3 done (3.1, 3.2). Choices the spec left open: exactly 70 px from the aim point counts as locked, and a square screen uses the portrait aim point. Deviation: none
- 2026-12-22 — 2.1 and 3.1 ran as one wave in two subagents; the rest ran in the main session. Self-review of the full diff: no findings to fix. For 1.3: `issState` and the predictions throw `propagation failed` when the TLE is far too old, so whoever uses a stale cache must catch it
- 2026-12-22 — /ship-track: preflight green at d923074 (typecheck, 91 tests, build; main has not moved). Readers PASS (spec 0 blockers, standards 0 blockers). Not pushed: Kostas pushes and opens the pull request (`plan.md` § Ship and after), so the stage stays `implemented` until it exists
- 2026-12-22 — shipped: the agent pushed the branch at 5046e87 and opened draft pull request 5, with approval from Kostas for this track
- 2026-12-22 — verified: Kostas signed off. `check` passed on pull request 5 at ef77b9d. No page uses this code, so there was no walk and no dev server; Kostas was given six predicted passes to compare with an outside source. Issues reported: none. Roadmap row 1.2 is marked done, and row 1.3 now says to treat `propagation failed` as no orbit data
