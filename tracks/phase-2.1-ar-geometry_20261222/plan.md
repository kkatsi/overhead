# Plan: 2.1 AR geometry

Paths are relative to the worktree root. Values and conventions: `spec.md`. Where it differs from Tasks 7
and 8 of `docs/superpowers/plans/2026-12-22-overhead.md`, `spec.md` wins. No new dependencies and no
browser APIs in `src/ar`.

## Phase 1: A direction in the sky lands on the right pixel

- [ ] **1.1** Pose and projection, test first. Write `src/ar/project.test.ts` with the six tests named in Task 7 (AC-1 to AC-6); the landscape test uses both poses from `spec.md` Correction 1 and checks 10° east and 10° up. See it fail, then implement `poseFromEuler` (rotating the x/y axes about forward by +`screenAngleDeg`), `enuFromAzEl`, `focalPx` and `project`. Keep the few vector helpers (dot, cross, normalise) in `pose.ts`, exported for the other two modules. Commit as `feat(ar): device pose and pinhole projection`. Files: `src/ar/pose.ts`, `src/ar/project.ts`, `src/ar/project.test.ts`. Proof: `npm test -- src/ar/project.test.ts` passes; with the rotation sign flipped for a moment the landscape test fails; `npm run typecheck` exits 0 · blocked-by: none · AFK

## Phase 2: The camera axes move smoothly

- [ ] **2.1** Pose smoother, test first. Write `src/ar/smooth.test.ts` with the three tests named in Task 8 (AC-7 to AC-9): convergence uses a 30° heading step, and the orthonormal test changes heading, tilt and roll together and checks every sample. See it fail, then implement `createPoseSmoother`: average the `forward` and `up` vectors, never the angles, then make the axes perpendicular as in `spec.md` Correction 2. Commit as `feat(ar): vector pose smoothing`. Files: `src/ar/smooth.ts`, `src/ar/smooth.test.ts`. Proof: `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.1 · AFK
- [ ] **2.2** Docs (`spec.md` Decisions 1 and 2). In the plan document, correct the rotation sign, landscape test poses, smoother description and convergence step in Tasks 7 and 8. In Task 9, step 5, add the elevation of `pose.up` to what `debug.html` shows, and a check on both phones, in portrait and in both landscape directions with the camera on the horizon, that it reads about +90°. In the roadmap, add to the phone check in row 2.2: "in portrait and both landscape directions, `pose.up` elevation ≈ +90°". Mark row 2.1 done with ✅ and a `*Done {date} (track phase-2.1-ar-geometry_20261222)*` line. Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only Tasks 7 and 8, Task 9 step 5, and rows 2.1 and 2.2 · blocked-by: 1.1, 2.1 · AFK

## Ship and after

- Kostas pushes the branch and opens the pull request on GitHub; the agent prepares the description. The `check` job is green on it.
