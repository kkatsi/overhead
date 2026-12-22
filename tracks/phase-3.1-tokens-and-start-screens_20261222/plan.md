# Plan: 3.1 Tokens and start screens

Paths are relative to the worktree root. Values, copy and rules: `spec.md`. Where it differs from Task 11 of
`docs/superpowers/plans/2026-12-22-overhead.md`, `spec.md` wins. No new npm dependencies. Test first in every behaviour
task: see the test fail, then implement.

Before 1.1 and 2.3, load the `design-taste-frontend` skill and read `/Users/kostas/Desktop/personal/tasks/lessons.md`.
The approved boards win over the skill's own layout ideas. Run the skill's `copy-lint.mjs`, if it has one, on any copy
that is not on a board.

Browser checks run the dev server and Chrome from a throwaway script outside the repo. Chrome's DevTools protocol can
set the screen size and safe-area insets, grant location and fake a position. Stop only the processes the check started.

## Phase 1: A first visit says where the ISS is

- [ ] **1.1** Start at night with the place headline, test first. Write `src/ui/start.test.ts` for `startHeadline` (AC-3 and AC-5). Then write `src/ui/tokens.css`, `renderStart` with the night version from board `Main`, and the wiring in `src/main.ts`: orbit, map, live updates (Decision 4), loading and failure (Decision 3), and the tap (Decision 2). Replace the placeholder in `index.html`. Commit as `feat(ui): tokens, glass, night start screen`. Files: `src/ui/tokens.css`, `src/ui/start.ts`, `src/ui/start.test.ts`, `src/main.ts`, `index.html`. Proof: `npm test -- src/ui/start.test.ts` passes; a screenshot at 390 × 844 with a fresh profile matches `Main` (AC-8) and shows a real place; `getUserMedia`, `getCurrentPosition` and the motion request are never called on load or after the tap, which shows its message (AC-10); screenshots with both names at every size in AC-11, 1280 × 800 included; the button keeps focus across three updates (AC-12); with CelesTrak blocked, the failure message shows (AC-5); with `localStorage` blocked, the page still renders; neither gives an uncaught error; `npm run typecheck` and `npm run build` exit 0 · blocked-by: none · AFK

## Phase 2: A returning visitor sees the distance, and the day

- [ ] **2.1** Number formatting, test first. Write `src/ui/format.test.ts` (AC-1, AC-2), then implement `src/ui/format.ts`. Commit as `feat(ui): distance and countdown format`. Files: `src/ui/format.ts`, `src/ui/format.test.ts`. Proof: `npm test -- src/ui/format.test.ts` passes · blocked-by: none · AFK
- [ ] **2.2** Location without a prompt, test first. Add the AC-6 and AC-7 cases to `src/device/permissions.test.ts`, then add `grantedLocation` beside `requestAll`, reusing `requestLocation` and `attempt`. Commit as `feat(device): read location only when already granted`. Files: `src/device/permissions.ts`, `src/device/permissions.test.ts`. Proof: `npm test -- src/device/permissions.test.ts` passes, and the `prompt` case fails with the state check removed for a moment · blocked-by: none · AFK
- [ ] **2.3** Distance headline and day version, test first. Add the AC-4 cases to `src/ui/start.test.ts`. Then use `formatDistance` in `startHeadline`, add the day version from board `MainDay` to `renderStart`, and connect `grantedLocation` and `isSkyDark` in `src/main.ts`. Commit as `feat(ui): distance headline and day start screen`. Files: `src/ui/tokens.css`, `src/ui/start.ts`, `src/ui/start.test.ts`, `src/main.ts`. Proof: `npm test` passes; with location granted, a position where the sun is up gives the day version, matching `MainDay` at 390 × 844, and one where it is dark gives the night version with a distance (AC-8, AC-9); with location granted but failing, the place headline stays; with a fresh profile, `getUserMedia`, `getCurrentPosition` and the motion request are still never called and the place headline shows (AC-10); the AC-11 sizes hold for the day version; `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.1, 2.1, 2.2 · AFK

## Phase 3: Docs

- [ ] **3.1** In the plan document, apply `spec.md` Corrections 1 to 3 and Decisions 1 to 5 to Task 11, and add notes where they reach later tasks: Task 12 replaces the interim tap, Task 12b decides "38 min" and replaces the failed-orbit message on Start, Task 14 replaces Start on a computer. In the roadmap, mark row 3.1 done with ✅ and a `*Done {date} (track phase-3.1-tokens-and-start-screens_20261222)*` line. Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only those places; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 2.3 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request once Kostas approves it for this track.
- `/verify-track`: Kostas compares Start with both boards on the iPhone and the Android (AC-13). The day version needs
  location already allowed for the site and daylight. `debug.html` has the same origin and asks for location, so it can
  grant it. If an iPhone still answers `prompt` afterwards, set Location to Allow in Safari's settings for the site.
- After merge, `https://kkatsi.github.io/overhead/` shows Start with a live place.
