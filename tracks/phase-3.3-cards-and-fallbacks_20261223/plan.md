# Plan: 3.3 Cards and fallbacks

Paths are relative to the worktree root. Rules, copy and interfaces: `spec.md`.

Tasks with a test file start with the failing test. Before 1.6, 2.2, 3.2 and 3.3, load the `design-taste-frontend` skill,
read the shared `tasks/lessons.md` that `CLAUDE.md` points to, and read `node_modules/solid-js/CHEATSHEET.md`. The
approved boards win over the skill's own layout ideas. Run its `copy-lint.mjs`, if it has one, on the copy that is not
on a board.

Browser checks run the dev server and headless Chrome from a throwaway script outside the repo, with Chrome's fake camera,
a faked CelesTrak answer, location and clock, and synthetic `deviceorientationabsolute` events. Stop only the processes
the script started.

## Phase 1: The camera view says where the ISS is and when you can see it

- [x] **1.1** `formatWait` and `formatWhen`, test first. Files: `src/ui/format.ts`, `src/ui/format.test.ts`. Proof: `npm test -- src/ui/format.test.ts` passes (AC-4) · blocked-by: none · AFK
- [x] **1.2** `turnAndTilt`, test first. Files: `src/ar/turn.ts` (new), `src/ar/turn.test.ts`. Proof: `npm test -- src/ar/turn.test.ts` passes (AC-2) · blocked-by: none · AFK
- [x] **1.3** `visibleUntil`, test first: a pass of the fixture orbit that ends in shadow, one that ends at the horizon, and one that ends at dawn (search other places or dates for a missing case). Files: `src/orbit/passes.ts`, `src/orbit/passes.test.ts`. Proof: `npm test -- src/orbit/passes.test.ts` passes (AC-3) · blocked-by: none · AFK
- [x] **1.4** `cardContent`, test first, one case per board and per unknown place, with the spoken headline. Files: `src/ui/guidance.ts` (new), `src/ui/guidance.test.ts`. Proof: `npm test -- src/ui/guidance.test.ts` passes (AC-1) · blocked-by: 1.1 · AFK
- [x] **1.5** `createForecast`, test first, counting predictions and place lookups over two minutes and over a mode change. Files: `src/ui/forecast.ts` (new), `src/ui/forecast.test.ts`. Proof: `npm test -- src/ui/forecast.test.ts` passes (AC-14) · blocked-by: 1.3 · AFK
- [x] **1.6** Build `Card` and the chip, and show them in `Camera`: `places` in `AppContext`, the mode as its own function in `view.ts`, the values from `createForecast`, the spoken headline in its live region, the focus on Close when the view opens. Files: `src/ui/card.tsx` (new), `src/ui/camera.tsx`, `src/ui/tokens.css`, `src/state/view.ts`, `src/state/view.test.ts`, `src/main.tsx`. Proof: in headless Chrome, AC-6 in portrait, AC-7, the camera part of AC-15 and AC-16 hold, the card shows before the first orientation event and is hidden with `?target`; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.2, 1.4, 1.5 · AFK

## Phase 2: Every mode, on every screen size

- [x] **2.1** Read `#at` and `#from` with `parsePreview`, test first (missing, malformed, out of range, more than 30 days away), then use them for the clock and the location after the tap, with the real time kept for `getTle`. Files: `src/ui/overlay.ts`, `src/ui/overlay.test.ts`, `src/main.tsx`, `src/ui/camera.tsx`. Proof: `npm test -- src/ui/overlay.test.ts` passes; in headless Chrome, one link per mode gives that mode's card, and without them nothing changes · blocked-by: 1.6 · AFK
- [x] **2.2** Make room on short and landscape screens: the aim point and the arrow box, test first, with 375 × 553, 667 × 375 and arrows to the right, 2° and 10° above right; the tighter card; the landscape card and its margin; the callout left out when it does not fit; the chip position. Files: `src/state/view.ts`, `src/state/view.test.ts`, `src/ui/overlay.ts`, `src/ui/overlay.test.ts`, `src/ui/camera.tsx`, `src/ui/card.tsx`, `src/ui/tokens.css`. Proof: `npm test` passes; in headless Chrome, AC-8 holds with a camera for every size and mode by measured boxes, AC-6 holds in landscape, and at 390 × 844 the aim point has not moved · blocked-by: 2.1 · AFK

## Phase 3: Waiting, no orbit and refused permissions

- [x] **3.1** `directions` and the elevation words, test first. Files: `src/ui/guidance.ts`, `src/ui/guidance.test.ts`. Proof: `npm test -- src/ui/guidance.test.ts` passes (AC-5) · blocked-by: 1.4 · AFK
- [x] **3.2** Build `Loading`, `NoOrbit`, `NoLocation` and `NoMotion`, and switch between them in `src/main.tsx`. `NoMotion` takes its values from `createForecast`, with the next-pass block and the diagram below the horizon. Start stops refreshing while the camera view is open and gets the focus back on Close. Remove the failure text and the message line from Start, with their tests. Files: `src/ui/fallbacks.tsx` (new), `src/ui/card.tsx` (the next-pass block, shared), `src/main.tsx`, `src/ui/start.tsx`, `src/ui/start.test.ts`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-9 to AC-12, AC-15 and AC-16 hold, the screens match their boards at 390 × 844, and nothing is cut off or unreachable at 320 × 600 and 844 × 390; both help links answer 200; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 2.2, 3.1 · AFK
- [x] **3.3** Camera refused: drawn sky, chip and note in the camera view, never the day colours, and the note dropped last when the card does not fit. Files: `src/ui/camera.tsx`, `src/ui/card.tsx`, `src/ui/guidance.ts`, `src/ui/guidance.test.ts`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-13 and AC-16 hold, the view matches board `Fallbacks`, in daylight the trail and callout line are light, and AC-8 holds without a camera for every size and mode; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 3.2 · AFK

## Phase 4: Documents

- [x] **4.1** Update the documents with the corrections and answers from `spec.md`. Plan: Global Constraints (the two-tone headline also shows for a visible ISS that is not locked), Task 10 (aim point), Task 11 (Start without failure text and message line), Task 12 (`edgePoint`), Task 12b, Task 13 (adds the video button and makes room for it beside the chip), Task 16 (the offline sentence on `NoOrbit`). Roadmap: rows 3.4 and 3.6 say the same, and row 3.3 is marked `✅ *Done {date} (track phase-3.3-cards-and-fallbacks_20261223)*`. Product spec: the next-pass ring empties (Corrections 3). Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `docs/superpowers/specs/2026-12-22-overhead-design.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only those places; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 3.3 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request, with the component test decision.
- `/verify-track`: Kostas goes through one `#at`/`#from` link per mode (times end in `Z`; reload the page after changing only the part after `#`) and refuses each permission on both phones (AC-17). Also ask what
  3.2 left unanswered: vibration on the Android, shake or lag, landscape, and whether the Android still shows the camera.
- After merge, `https://kkatsi.github.io/overhead/` shows the cards.
