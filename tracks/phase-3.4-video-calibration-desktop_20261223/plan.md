# Plan: 3.4 Video, calibration, desktop

Paths are relative to the worktree root. Rules, copy and interfaces: `spec.md`. No question is open.

Tasks with a test file start with the failing test. Before 1.3, 2.2 and 3.3, load the `design-taste-frontend` skill, read the
shared `tasks/lessons.md` that `CLAUDE.md` points to, and read `node_modules/solid-js/CHEATSHEET.md`. The approved boards win
over the skill's own layout ideas. Run its `copy-lint.mjs` on the copy that is not on a board.

Browser checks run the dev server and headless Chrome from a throwaway script outside the repo, with Chrome's fake camera, a
faked CelesTrak answer, location and clock, and synthetic orientation events. An accuracy needs `webkitCompassHeading` and
`webkitCompassAccuracy` on the event. Phone checks must emulate a coarse pointer, or the desktop page shows after phase 3. Stop only the
processes the script started.

## Phase 1: The live video sheet

- [x] **1.1** `nightSide`, test first: inside a night of the fixture orbit, in sunlight, and with an orbit that has no night. The start is searched forward from 45 minutes before the end: over 60 days of the fixture orbit no night is longer than 37 minutes, and no day shorter than 56. Files: `src/orbit/passes.ts`, `src/orbit/passes.test.ts`. Proof: `npm test -- src/orbit/passes.test.ts` passes (AC-1) · blocked-by: none · AFK
- [x] **1.2** `videoContent`, test first. Files: `src/ui/guidance.ts`, `src/ui/guidance.test.ts`. Proof: `npm test -- src/ui/guidance.test.ts` passes (AC-2) · blocked-by: none · AFK
- [x] **1.3** Build `VideoSheet` and the video button: the drawn night and day frames, the ring, the link, no vibration while it is open, the focus back on the button by code, the camera picture started again when the page is visible again, and the room beside the chip and the landscape card. Files: `src/ui/video.tsx` (new), `src/ui/camera.tsx`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-6, AC-7, AC-8, AC-18 and the button and sheet parts of AC-9 hold by measured boxes. For AC-7, the script opens the sheet with `button.click()`, which gives no focus, as in Safari. A video paused by the script plays again after a `visibilitychange` event; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.1, 1.2 · AFK

## Phase 2: The calibration hint

- [x] **2.1** `createCalibrateHint`, test first. Files: `src/state/calibrate.ts` (new), `src/state/calibrate.test.ts`. Proof: `npm test -- src/state/calibrate.test.ts` passes (AC-3) · blocked-by: none · AFK
- [ ] **2.2** Build `Calibrate` and show it in `Camera`: the ring and dot, the chip, everything else hidden, the announcement, the wait while the sheet is open, the focus on Close when the video button or "Skip for now" goes, and the smaller card on short and landscape screens. Files: `src/ui/calibrate.tsx` (new), `src/ui/camera.tsx`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-10, AC-11, AC-18, the last sentence of AC-7 and the calibration part of AC-9 hold, an event without an accuracy never shows the hint, and a compass that turns poor behind the open sheet shows it only after the sheet closes; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.3, 2.1 · AFK

## Phase 3: The desktop page

- [x] **3.1** `hasCompass`, test first, and `askLocation`, test first. Files: `src/device/orientation.ts`, `src/device/orientation.test.ts`, `src/device/permissions.ts`, `src/device/permissions.test.ts`. Proof: `npm test -- src/device` passes (AC-4) · blocked-by: none · AFK
- [x] **3.2** `desktopContent`, test first, and the `label` in the next-pass block, with `NextPass` showing it. The label of the existing cards does not change. Files: `src/ui/guidance.ts`, `src/ui/guidance.test.ts`, `src/ui/card.tsx`. Proof: `npm test -- src/ui/guidance.test.ts` passes (AC-5); `npm run typecheck` exits 0 · blocked-by: 1.2 · AFK
- [ ] **3.3** Build `Desktop` with the QR code, and choose between it and Start in `src/main.tsx`: the wait for the compass, the dynamic import, the one location request, the refresh every second, the way back from `NoOrbit` with the focus on the headline, and Start when the download fails. Change the `Loading` copy (Decision 8). Files: `src/ui/desktop.tsx` (new), `src/main.tsx`, `src/ui/fallbacks.tsx`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-12 to AC-18 hold, and a blocked download of the view leads to Start without an uncaught error; the QR code is decoded from a screenshot by a decoder outside the repo; `npm run build` puts `qrcode-generator` in a file that `index.html` does not load; `npm test` and `npm run typecheck` exit 0 · blocked-by: 2.2, 3.1, 3.2 · AFK

## Phase 4: Documents

- [ ] **4.1** Update the documents with the answers from `spec.md`. Plan: Tasks 13 and 14. Product spec: the live video decision. Roadmap: row 3.4 is marked `✅ *Done {date} (track phase-3.4-video-calibration-desktop_20261223)*`. Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `docs/superpowers/specs/2026-12-22-overhead-design.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only those places; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 3.3 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request, with the video decision and its finding (AC-22).
- `/verify-track`: Kostas checks AC-19 to AC-21. `#at` links reach the night and day side of the sheet. Also ask what 3.3 left
  unanswered: whether Android asks for motion or shows `NO MOTION`, whether it vibrates on lock, and whether it shows the camera picture.
- After merge, `https://kkatsi.github.io/overhead/` on a computer shows the desktop page.
