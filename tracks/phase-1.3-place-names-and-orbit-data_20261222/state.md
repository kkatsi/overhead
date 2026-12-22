track: phase-1.3-place-names-and-orbit-data_20261222
source: roadmap:1.3
summary: Place names and orbit data: offline places.json and placeName, getTle with 12 h cache and stale fallback
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/6
branch: ai/phase-1.3-place-names-and-orbit-data_20261222
worktree: .worktrees/ai/phase-1.3-place-names-and-orbit-data_20261222
base: main (cut at a4f5860)

## Human approvals
- 2026-12-22, Kostas, answering all three open questions during /review-specs pass 1: "go with your recommendations on all three open questions"
- 2026-12-22, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-1.3-place-names-and-orbit-data_20261222"
- 2026-12-22, Kostas, /verify-track: "signed off"

## Log
- 2026-12-22 — accepted from roadmap:1.3
- 2026-12-22 — /review-specs pass 1 at b21d483: FAIL, 1 blockers, 2 corrections, 0 applied
- 2026-12-22 — /fix-review pass 1: fixed B1, C1, C2, and the recorded R1, R2 and R3; deferred none; Kostas answered open questions 1 to 3 during the review
- 2026-12-22 — /review-specs pass 2 at bbea102: PASS, 0 blockers, 0 corrections, 1 applied
- 2026-12-22 — phase 1 done (1.1). `places.json` is 123,754 bytes, 108 more than `spec.md` measured, as review R4 expected. A lowered size limit, a removed `INDIAN OCEAN` replacement and a removed `keep-shapes` each made the script exit 1 with the file untouched, so R1 is proved too. Deviation: none
- 2026-12-22 — phase 2 done (2.1). The `propagateAt` check, the shape check, the `fetchedAt` check and the timer were removed in turn, and a test failed every time. Choices the spec left open: a stored copy without a numeric `fetchedAt` counts as no copy; lines 1 and 2 are read as the second and third lines of the answer, so an answer without the name line is a failed fetch; the 10 s limit aborts the request, so a fake `fetchFn` must honour `signal`. Deviation: none
- 2026-12-22 — phase 3 done (3.1). Deviation: none
- 2026-12-22 — 1.1 and 2.1 ran as one wave in two subagents; 3.1 ran in the main session. Self-review of the full diff: no findings to fix. Known and accepted: the TLE checksum is not checked, so a line with the right shape but wrong digits passes. `getTle` has not run against the live CelesTrak or in a phone browser; 3.1 is the first to do both
- 2026-12-22 — shipped: preflight green at f07e5bc (134 tests, typecheck, build; main has not moved). Readers PASS (spec 0 blockers, standards 0 blockers). Kostas ran /ship-track; the agent pushed the branch and opened draft pull request 6
- 2026-12-22 — verified: Kostas signed off. `check` passed on pull request 6. No page uses this code, so there was no dev server. A throwaway run in Node got the orbit from the live CelesTrak, and a second call made no request. Kostas read 5.4° S, 110° E from a tracker; the code gives 5.4° S, 110.1° E for that minute. The name there is `the ocean`, because the map has no Java Sea; accepted. Issues reported: none. Still open for 3.1: `getTle` in a phone browser
