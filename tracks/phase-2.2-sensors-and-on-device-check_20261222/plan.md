# Plan: 2.2 Sensors and on-device check

Paths are relative to the worktree root. Values and conventions: `spec.md`. Where it differs from Task 9 of
`docs/superpowers/plans/2026-12-22-overhead.md`, `spec.md` wins. No new dependencies. Browser APIs stay in
`src/device`, except in the page entry file `src/debug.ts`. Tests run in Vitest's default Node environment:
pass `startOrientation` a fake window built on `EventTarget`, and stub globals for `requestAll`.

## Phase 1: The phone's sensors become a pose

- [ ] **1.1** Orientation, test first. Write `src/device/orientation.test.ts` with the four tests named in Task 9 (AC-1 to AC-4), plus null angles (AC-4), above the horizon in portrait and both landscape directions (AC-5), and stopping (AC-6). See it fail, then implement `startOrientation`: listen to `deviceorientation` and `deviceorientationabsolute`, use the compass heading when present, otherwise `alpha` only when `absolute` is true. Files: `src/device/orientation.ts`, `src/device/orientation.test.ts`. Proof: `npm test -- src/device/orientation.test.ts` passes; with the 180° term removed for a moment the AC-5 tests fail; `npm run typecheck` exits 0 · blocked-by: none · AFK
- [ ] **1.2** Permissions, test first. Write `src/device/permissions.test.ts` (AC-7): all three requests start before the first `await`; each one refused alone; each API missing; Android without `requestPermission`. See it fail, then implement `requestAll`. Files: `src/device/permissions.ts`, `src/device/permissions.test.ts`. Proof: `npm test -- src/device/permissions.test.ts` passes; `npm run typecheck` exits 0 · blocked-by: none · AFK

## Phase 2: Proved on real phones

- [ ] **2.1** Debug page. Load the `design-taste-frontend` skill and read the lessons file first, as `CLAUDE.md` asks; keep the page plain. Build the button, the readouts listed in `spec.md` Interfaces, and the camera picture with a centre mark (Open question 2). Add both pages to `build.rolldownOptions.input`. Commit tasks 1.1 to 2.1 as `feat(device): absolute orientation, permissions, debug page`, or one commit per task. Files: `debug.html`, `src/debug.ts`, `vite.config.ts`. Proof: `npm test`, `npm run typecheck` and `npm run build` exit 0; `dist/index.html` and `dist/debug.html` exist (AC-8) · blocked-by: 1.1, 1.2 · AFK
- [ ] **2.2** Phone check by Kostas, on the iPhone and the Android phone, with rotation lock off. Run `npm run dev -- --host` and open `/overhead/debug.html` on the LAN URL. On each phone record: map bearing and heading at a known landmark (AC-9); el on the horizon (AC-10); `pose.up` elevation in portrait and both landscape directions (AC-11). Then, at the same landmark, the heading with the camera about 30° up, and the heading in both landscape directions (Open question 1). Fix a sign or angle bug in 1.1's files, with a failing test first, and measure again. Stop the track if a phone cannot get within 15°. Files: `tracks/phase-2.2-sensors-and-on-device-check_20261222/state.md` (readings in the Log). Proof: readings for both phones in `state.md` · blocked-by: 2.1 · HITL
- [ ] **2.3** Docs, only after 2.2 passes. In Task 9 of the plan document, correct the α formula and the Vite option (`spec.md` Corrections 1 and 2), and add the extra phone readings to step 5. In the roadmap, mark row 2.2 done with ✅ and a `*Done {date} (track phase-2.2-sensors-and-on-device-check_20261222)*` line. Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only Task 9 and row 2.2 · blocked-by: 2.2 · AFK

## Ship and after

- The agent prepares the pull request description with the offsets for both phones (AC-12). Kostas pushes the
  branch and opens the pull request, as in 1.1 and 2.1. The `check` job is green on it.
