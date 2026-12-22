# Plan: 1.3 Place names and orbit data

Paths are relative to the worktree root. Values, names and rules: `spec.md`. Where it differs from Tasks 5 and 6 of
`docs/superpowers/plans/2026-12-22-overhead.md`, `spec.md` wins. No new npm dependencies and no browser APIs in
`src/orbit`. Test first in every behaviour task: see the test fail, then implement.

## Phase 1: A point on the map gets a name

- [x] **1.1** Map file and lookup, test first. Write `src/orbit/places.test.ts` (AC-2 to AC-4), importing `../../public/places.json` (it needs `as Places`), and checking that every feature has a ring. Then write `scripts/build-places.mjs`: download both Natural Earth files at the pinned tag, simplify with `mapshaper` (`applyCommands`, in memory) at the settings in `spec.md` Rules, `keep-shapes` included, apply the names in `spec.md`, check size, names and rings, and only then write `public/places.json`. Run it, and implement `placeName`. Commit script, map, code and test as `feat(orbit): offline place names`. Files: `scripts/build-places.mjs`, `public/places.json`, `src/orbit/places.ts`, `src/orbit/places.test.ts`. Proof: `node scripts/build-places.mjs` exits 0, and a second run leaves `git status` unchanged; with the size limit lowered for a moment, and again with the `INDIAN OCEAN` replacement removed, it exits non-zero and leaves the file alone (AC-1); `npm test -- src/orbit/places.test.ts` passes; `npm run typecheck` exits 0; `npm run build` puts `places.json` in `dist` · blocked-by: none · AFK

## Phase 2: Orbit data that survives a bad network

- [x] **2.1** TLE fetch and cache, test first. Write `src/device/tle.test.ts` (AC-5 to AC-14) with a fake storage and a fake `fetchFn`, using `L1` and `L2` from `src/orbit/fixtures.ts`. The HTML page in the AC-9 test has at least three lines; a shorter one makes `satellite.js` throw by itself and hides a missing shape check. For AC-13, test a stall both before the answer and while reading the body, without waiting 10 real seconds. Then implement `getTle`, with one usability check for fetched and stored lines that reuses `propagateAt` from `src/orbit/iss.ts`. Commit as `feat(device): TLE fetch with 12 h cache and stale fallback`. Files: `src/device/tle.ts`, `src/device/tle.test.ts`. Proof: `npm test -- src/device/tle.test.ts` passes; with the `propagateAt` check removed for a moment the AC-10 test fails, and with the shape check removed the HTML test fails; `npm run typecheck` exits 0 · blocked-by: none · AFK

## Phase 3: Docs

- [x] **3.1** In the plan document, apply `spec.md` Corrections 1 to 5 and Decisions 1 to 3 to Tasks 5 and 6. In the roadmap, mark row 1.3 done with ✅ and a `*Done {date} (track phase-1.3-place-names-and-orbit-data_20261222)*` line. Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only those places; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.1, 2.1 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request once Kostas approves it for this track. The `check` job is
  green on it.
- After merge, `https://kkatsi.github.io/overhead/places.json` answers 200.
