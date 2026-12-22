# Plan: 1.2 Orbit core and view state

Paths are relative to the worktree root. Values, rules and fixtures: `spec.md`. Where it differs from Tasks 2, 3,
4 and 10 of `docs/superpowers/plans/2026-12-22-overhead.md`, `spec.md` wins. No new npm dependencies and no browser
APIs in `src/orbit` or `src/state`. Test first in every behaviour task: see the test fail, then implement.

## Phase 1: Where the ISS is, checked against Skyfield

- [x] **1.1** Reference values and ISS state, test first. Write `scripts/fixtures.py`, with the commands to run it in a comment at the top (`python3 -m venv .venv`, `skyfield==1.55`). It prints every value in `spec.md` Fixtures: the four reference rows with `sunlit`, the first rise, the first sunlight after 18:00, and the three visible windows. Run it, compare with `spec.md`, and add the results to `src/orbit/fixtures.ts`, leaving `L1` and `L2` as they are. Add `.venv` and `*.bsp` to `.gitignore`. Then write `src/orbit/iss.test.ts` (AC-1, AC-2) and implement `issState`. Commit as `feat(orbit): ISS look angles and sub-point`. Files: `scripts/fixtures.py`, `.gitignore`, `src/orbit/fixtures.ts`, `src/orbit/types.ts`, `src/orbit/iss.ts`, `src/orbit/iss.test.ts`. Proof: the script's output matches `spec.md`; `npm test -- src/orbit/iss.test.ts` passes; `npm run typecheck` exits 0; `git status` shows no `.venv` or `.bsp` · blocked-by: none · AFK

## Phase 2: When it can be seen

- [x] **2.1** Sun and shadow, test first. Write `src/orbit/sun.test.ts` (AC-3 to AC-5), then implement `sunElevationDeg`, `isSkyDark` and `isIssSunlit`. Commit as `feat(orbit): sun elevation, sky darkness, ISS sunlight`. Files: `src/orbit/sun.ts`, `src/orbit/sun.test.ts`. Proof: `npm test -- src/orbit/sun.test.ts` passes; `npm run typecheck` exits 0 · blocked-by: 1.1 · AFK
- [ ] **2.2** Predictions, test first. Write `src/orbit/passes.test.ts` (AC-6 to AC-10 and AC-15), then implement `nextVisiblePass`, `nextRise` and `nextSunlit`: a 30 s scan (10 s for `nextSunlit`), each edge refined by bisection to 1 s, windows under 60 s skipped, and `peak` found inside the refined window, edges included. Commit as `feat(orbit): visible pass, rise and sunlight prediction`. Files: `src/orbit/passes.ts`, `src/orbit/passes.test.ts`. Proof: `npm test -- src/orbit/passes.test.ts` passes; with the sky-dark check removed for a moment the Tórshavn June test fails; the 10-day scan takes under 300 ms in Vitest; `npm run typecheck` exits 0 · blocked-by: 1.1, 2.1 · AFK

## Phase 3: What the screen should say

- [x] **3.1** View state, test first. Write `src/state/view.test.ts` (AC-11 to AC-14), then implement `aimPoint` and `deriveView`. Commit as `feat(state): view mode, lock and ring size`. Files: `src/state/view.ts`, `src/state/view.test.ts`. Proof: `npm test -- src/state/view.test.ts` passes; `npm run typecheck` exits 0 · blocked-by: 1.1 · AFK
- [ ] **3.2** Docs. In the plan document, apply `spec.md` Corrections 1 to 5 and Decisions 1 and 2 to Tasks 2, 4 and 10, and to Review Focus item 4. In Task 14, step 2, note that during a pass, while at least 60 s remain, `nextVisiblePass` returns `start` equal to now, so the desktop readout needs its own wording then. In the product spec, add the 60 s minimum to "Next pass = visible passes only". In the roadmap, mark row 1.2 done with ✅ and a `*Done {date} (track phase-1.2-orbit-core-and-view-state_20261222)*` line. Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `docs/superpowers/specs/2026-12-22-overhead-design.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only those places; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 2.2, 3.1 · AFK

## Ship and after

- The agent prepares the pull request description. Kostas pushes the branch and opens the pull request, as in 1.1,
  2.1 and 2.2. The `check` job is green on it.
