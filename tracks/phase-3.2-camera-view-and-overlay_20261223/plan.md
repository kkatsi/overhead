# Plan: 3.2 Camera view and overlay

Paths are relative to the worktree root. Rules, interfaces and board values: `spec.md`.

Tasks with a test file start with the failing test. Before 1.3 and 2.3, load the `design-taste-frontend` skill, read the
shared `tasks/lessons.md` that `CLAUDE.md` points to, and read `node_modules/solid-js/CHEATSHEET.md`. The approved boards
win over the skill's own layout ideas. Run its `copy-lint.mjs`, if it has one, on the copy that is not on a board.

Browser checks run the dev server and headless Chrome from a throwaway script outside the repo, with Chrome's fake camera,
a faked CelesTrak answer, location and clock, and synthetic `deviceorientationabsolute` events. Stop only the processes
the script started.

## Phase 1: The tap opens the camera with the icon pinned to the sky

- [x] **1.1** Read `?target`, test first: the AC-2 cases, then `parseTarget`. Files: `src/ui/overlay.ts`, `src/ui/overlay.test.ts`. Proof: `npm test -- src/ui/overlay.test.ts` passes (AC-2) · blocked-by: none · AFK
- [x] **1.2** Ask for an ideal 1920 × 1440 picture, test first: change the expected `getUserMedia` call, then `requestAll`. Files: `src/device/permissions.ts`, `src/device/permissions.test.ts`. Proof: `npm test -- src/device/permissions.test.ts` passes · blocked-by: none · AFK
- [x] **1.3** Build `IssIcon` (night and day) and `Camera` with the camera picture, frame loop, icon, both rings, aim mark, Close button and clean-up. In `src/main.tsx`, replace the "coming soon" tap with `requestAll`, show `Camera` or the message line, and return to Start on Close. Files: `src/ui/iss-icon.tsx`, `src/ui/camera.tsx`, `src/ui/tokens.css`, `src/main.tsx`. Proof: in headless Chrome, AC-4, AC-5, AC-6, AC-10 and AC-11 hold and the icon follows AC-8; each refusal in Decision 2 gives its message or the navy view, with no camera track left live when Start stays; so does an orbit that arrives after access is granted, and one that fails then; at 390 × 844 and 844 × 390 the icon, rings and aim mark match the boards; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.1, 1.2 · AFK

## Phase 2: Trail, arrow, callout and lock pulse

- [x] **2.1** Trail points, test first: `trail has 12 points spaced 5 s apart and moves in the ISS's direction`, with the fixture orbit, a time inside a pass, a pose facing the ISS and a square screen, so all 12 are in view; then a case that leaves off-screen points out. Files: `src/ui/overlay.ts`, `src/ui/overlay.test.ts`. Proof: `npm test -- src/ui/overlay.test.ts` passes (AC-1) · blocked-by: 1.1 · AFK
- [x] **2.2** Arrow position and speed format, test first: the AC-3 cases for `edgePoint`; `formatSpeed` from km/s to km/h, and mph for `en-US`, to the nearest 100. Files: `src/ui/overlay.ts`, `src/ui/overlay.test.ts`, `src/ui/format.ts`, `src/ui/format.test.ts`. Proof: `npm test -- src/ui/overlay.test.ts src/ui/format.test.ts` passes (AC-3) · blocked-by: 2.1 · AFK
- [x] **2.3** Draw the trail, the edge arrow with its label, and the callout while locked, and vibrate on lock. Files: `src/ui/camera.tsx`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-7, AC-8, AC-9, AC-11 and AC-16 hold, with a stub counting `navigator.vibrate` calls while the pose moves back and forth over the lock edge; the trail and callout are hidden with `?target`; at 390 × 844 and 844 × 390 the overlay matches boards `Searching`, `SearchingDown`, `Locked`, `LockedDim`, `Below` and `Landscape`, except the trail on `Below` (Known limits) and the callout's position (`spec.md` Rules), and the arrow and its label stay on screen at 320 × 600; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.3, 2.2 · AFK

## Phase 3: Real phones and docs

- [x] **3.3** Guided check, test first: `src/ar/check.ts` with its steps, limits and results, then the "Guided check" button, marks, step text, Save and result list on `debug.html` (`spec.md` Decision 6). Files: `src/ar/check.ts`, `src/ar/check.test.ts`, `src/debug.ts`, `debug.html`. Proof: `npm test -- src/ar/check.test.ts` passes; in headless Chrome, a run with synthetic events goes through all seven steps, Save stays disabled in a wrong position, a good run passes and a run with a heading 20° off in one position fails that row; the existing readouts still work; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 2.3 · AFK
- [x] **3.4** Use the main rear camera on Android, test first (`spec.md` Decision 7). Files: `src/device/permissions.ts`, `src/device/permissions.test.ts`. Proof: `npm test -- src/device/permissions.test.ts` passes; the browser checks of 1.3 still hold · blocked-by: 3.3 · AFK
- [x] **3.1** Kostas runs the guided check once on each phone, indoors, about 2 m or more from a door frame, and sends one screenshot per phone. Record the readings and the true-north decision. Files: `tracks/phase-3.2-camera-view-and-overlay_20261223/state.md`. Proof: AC-13, AC-14 and AC-17 hold and the readings are in `state.md`, or the work stops for a re-plan · blocked-by: 3.3, 3.4 · HITL
- [ ] **3.2** Update the documents. In the plan: Task 9 gets the new `getUserMedia` call, Task 12 gets the corrections and answers from `spec.md`, Task 12b gets `places`, the pass prediction once per minute, the top bar without Close, and a note that its card must leave room for the callout on short screens. In the roadmap: row 3.3 says the same about Close, and row 3.2 is marked `✅ *Done {date} (track phase-3.2-camera-view-and-overlay_20261223)*`. Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only those places; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 3.1 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request, with the readings and the true-north decision (AC-15).
- `/verify-track`: Kostas opens the camera view on both phones and signs off on the look, the refusals and Close.
- After merge, `https://kkatsi.github.io/overhead/` opens the camera view from "Find the ISS".
