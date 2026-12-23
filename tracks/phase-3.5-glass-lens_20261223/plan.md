# Plan: 3.5 Glass lens

Paths are relative to the worktree root. Rules, optics and interfaces: `spec.md`. No question is open.

Tasks with a test file start with the failing test. Before 1.2 and 2.2, load the `design-taste-frontend` skill, read the shared
`../tasks/lessons.md` that `CLAUDE.md` points to (relative to the main checkout, not to this worktree), and read `node_modules/solid-js/CHEATSHEET.md`. The approved boards win over the skill's
own layout ideas.

Browser checks run the dev server and headless Chrome from a throwaway script outside the repo, with a coarse pointer, a faked CelesTrak
answer, location and clock, and synthetic orientation events. The fake camera plays a grid picture made by the script
(`--use-file-for-fake-video-capture`). Headless Chrome may draw WebGL below 45 fps, so once 2.2 is built, the geometry checks hand
`requestAnimationFrame` callbacks evenly spaced times. Stop only the processes the script started.

## Phase 1: The lens over the camera

- [x] **1.1** `lensUv`, test first. Files: `src/ui/overlay.ts`, `src/ui/overlay.test.ts`. Proof: `npm test -- src/ui/overlay.test.ts` passes (AC-1) · blocked-by: none · AFK
- [x] **1.2** Build `createLens` with its shader, and show it in `Camera`: the canvas between video and overlay, light and shade as tokens, the daylight layer, the states without a lens, the plain ring when `createLens` returns null, and the WebGL context freed on close. Files: `src/ui/lens.ts` (new), `src/ui/lens.frag` (new), `src/ui/camera.tsx`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-3, AC-4, AC-5, AC-8 and the "no WebGL" part of AC-6 hold, the first by measured grid lines in screenshots; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.1 · AFK

## Phase 2: The fallbacks

- [x] **2.1** `createFrameWatch`, test first. Files: `src/state/frame-watch.ts` (new), `src/state/frame-watch.test.ts` (new). Proof: `npm test -- src/state/frame-watch.test.ts` passes (AC-2) · blocked-by: none · AFK
- [x] **2.2** Turn the lens off for `?nolens`, reduced transparency, a lost context and slow frames, without counting frames while the video sheet is open. Files: `src/ui/lens.ts`, `src/ui/camera.tsx`, `src/main.tsx`. Proof: in headless Chrome, AC-6 holds case by case: the media feature is emulated, the context is lost with `WEBGL_lose_context`, and the script slows the frames. Slow frames behind the open sheet leave the lens on; `npm test` and `npm run typecheck` exit 0 · blocked-by: 1.2, 2.1 · AFK
- [ ] **2.3** Solid dark panels without blur in every fallback case: a mark on the root element of `Camera`, and the media query for reduced transparency on all screens. Files: `src/ui/camera.tsx`, `src/ui/tokens.css`. Proof: in headless Chrome, AC-7 holds case by case, by computed styles for the card, chip, buttons, video sheet and calibration card, and nothing changes while the lens works or while the view opens, also with a first camera picture that the script delays; AC-9 holds over all states of 1.2, 2.2 and this task; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 2.2 · AFK

## Phase 3: Documents

- [ ] **3.1** Update the documents with the answers and corrections from `spec.md`. Plan: Task 15. Product spec: the lens fallback. Roadmap: row 3.5 is marked `✅ *Done {date} (track phase-3.5-glass-lens_20261223)*`, and its "Done when" says that two fallbacks are proved in headless Chrome: reduced transparency, which Safari doesn't support, and slow frames, except where the iPhone's Low Power Mode shows them (AC-11). Files: `docs/superpowers/plans/2026-12-22-overhead.md`, `docs/superpowers/specs/2026-12-22-overhead-design.md`, `prd/README.md`. Proof: `git diff origin/main -- docs prd` changes only those places; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 2.3 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request, with the JS size before and after.
- `/verify-track`: Kostas checks AC-10 and AC-11 on both phones, with the frame rate measured on the iPhone if the lens stays on in Low Power Mode, and tunes the bend at the rim (Decision 3). Also
  look for a transparency setting on the Android phone, and try it if there is one.
- After merge, the camera view on `https://kkatsi.github.io/overhead/` shows the lens.
