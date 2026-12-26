# Plan: separate the business logic from the views

Rules for every task: move with `git mv` where a file survives, change no text and no behaviour, and keep the lint, tests, typecheck and build green at its end. Solid 2 props are live objects: a hook takes `props` whole and never destructures it.
"Comparison" means the scripts from 1.1, run for the states that the task touches.

## Phase 1: One screen through every layer

- [ ] **1.1** Build the comparison outside the repository, in the session scratch folder: builds of `origin/main` and of this branch, served side by side to headless Chrome with a fixed clock, orbit, place, sensors and a still camera picture; one script for DOM and screenshots (AC-8), one for behaviour (AC-9). Each finishes in about a minute. Files: `tracks/separate-logic-from-views_20261226/comparison.md` (new: what it covers, and its results). Proof: `origin/main` against itself shows no difference in any state, and a deliberate one-word change is caught · blocked-by: none · AFK
- [ ] **1.2** Move the pure code: `src/orbit` to `src/domain/orbit` (new), `src/ar` to `src/domain/ar` (new), `src/state/*` to `src/domain/` (new), with their tests. Fix all imports, and the path in `scripts/build-places.mjs`. Files: those, plus the import lines of `src/ui`, `src/device`, `src/main.tsx`, `src/debug.ts` and `src/smoke.test.ts`. Proof: 419 tests pass, typecheck and build exit 0 · blocked-by: none · AFK
- [ ] **1.3** Add the linter: `oxlint`, `npm run lint`, `.oxlintrc.json` (new) with the two tables of `spec.md`, the fixtures and their test, and the CI step. The view rules cover `src/app` and `src/screens` for now, and `src/ui` from 4.2. oxlint's later override for the same rule replaces the earlier one, so each override repeats what still applies. Files: `package.json`, `package-lock.json`, `.oxlintrc.json`, `fixtures/**` (new), `vite.config.ts` (test paths), `.github/workflows/deploy.yml`. Proof: the fixtures test fails when a rule is taken out, and passes with all of them; `npm run lint` exits 0 · blocked-by: 1.2 · AFK
- [ ] **1.4** Convert Start: `src/screens/Start/Start.tsx`, `useStart.ts`, `start-text.ts` and its test (all new, from `src/ui/start.tsx` and `src/ui/start.test.ts`). The hook owns the focus and the clock text. Files: those, `src/main.tsx` (import). Proof: comparison of the Start states; `npm run lint` · blocked-by: 1.1, 1.3 · AFK

## Phase 2: Shared code and the smaller screens

- [ ] **2.1** Take the shared rules out of the UI: `src/domain/sky.ts` (new, `computeSky` and the type of its input) with a test, `src/domain/forecast.ts` (new, from `src/ui/forecast.ts`) with its test, `src/domain/lens-uv.ts` (new, from `overlay.ts`) with its cases from `overlay.test.ts`. Files: those, `src/ui/camera.tsx`, `src/ui/desktop.tsx`, `src/ui/fallbacks.tsx`, `src/ui/overlay.ts`, `src/ui/overlay.test.ts`, `src/ui/lens.ts`. Proof: the new test for `computeSky` covers visible, daylight, shadow, below the horizon and a debug target; all tests pass · blocked-by: 1.2 · AFK
- [ ] **2.2** Move browser code to `src/device`: `lens.ts` and `lens.frag` (new there, from `src/ui`), `camera-video.ts` (new, `createVideo` with its comment), `live-video.ts` (new, `loadStreamId`). Files: those, `src/ui/camera.tsx`, `src/ui/video.tsx`. Proof: comparison of the camera and sheet states · blocked-by: 1.1, 2.1 · AFK
- [ ] **2.3** Split the shared parts: `src/ui/NextPass.tsx`, `src/ui/Screen.tsx` and `src/ui/Headline.tsx` with `src/ui/useFocusOnShow.ts` (all new, from `card.tsx` and `fallbacks.tsx`). Files: those, `src/ui/card.tsx`, `src/ui/fallbacks.tsx`, `src/ui/desktop.tsx`. Proof: comparison of the message screens · blocked-by: 2.2 · AFK
- [ ] **2.4** Convert the message screens and NoMotion: `src/screens/messages/{Loading,NoOrbit,NoLocation}.tsx`, `src/screens/NoMotion/{NoMotion.tsx,useNoMotion.ts,diagram.ts,diagram.test.ts}` (all new, from `src/ui/fallbacks.tsx`, which goes). Files: those, `src/main.tsx` (imports). Proof: comparison of those states; the diagram's points and label have a test · blocked-by: 1.4, 2.3 · AFK
- [ ] **2.5** Convert Desktop: `src/screens/Desktop/{Desktop.tsx,useDesktop.ts,qr-code.ts,qr-code.test.ts}` (all new, from `src/ui/desktop.tsx`, which goes). It stays a separate download that phones never load. Files: those, `src/main.tsx` (import). Proof: comparison of the desktop states; the build still has a separate desktop file · blocked-by: 2.4 · AFK

## Phase 3: The camera

- [ ] **3.1** Take the camera's rules out as pure files in `src/screens/Camera/` (new), each with a test written first: `camera-frame.ts` (`computeFrame`), `status.ts` (the chip), `callout.ts` (callout and leader line), `iss-label.ts`, `lock-pulse.ts` (when to vibrate), `overlay-layout.ts` (from `src/ui/overlay.ts`, with its test cases). `parseTarget` and `parsePreview` go to `src/app/launch-options.ts` (new) with theirs. Files: those, `src/ui/overlay.ts` and `src/ui/overlay.test.ts` (go), `src/ui/camera.tsx`, `src/main.tsx` (import). Proof: the new tests cover AC-6; all tests pass; comparison of the camera states · blocked-by: 2.5 · AFK
- [ ] **3.2** Convert the sheet: `src/screens/Camera/VideoSheet.tsx` and `useVideoSheet.ts` (new, from `src/ui/video.tsx`, which goes), with the rule for when a drag closes it in `sheet-drag.ts` (new) with a test. Files: those, `src/ui/camera.tsx` (import). Proof: comparison of the sheet, including dragging it closed, a short drag that springs back and a quick flick · blocked-by: 3.1 · AFK
- [ ] **3.3** Convert the camera: `src/screens/Camera/Camera.tsx` and its child views, `useCamera.ts` and its sub-hooks (camera picture, lens, compass hint, card fit, sheet focus), and `Card.tsx`, `Calibrate.tsx` and `IssIcon.tsx` (all new, from `src/ui/camera.tsx`, `card.tsx`, `calibrate.tsx` and `iss-icon.tsx`, which go). The order inside one frame stays as it is now: measure, sky, frame, lens, `flush`, hint, card fit, vibration. Files: those, `src/main.tsx` (import). Proof: comparison of all camera states and all behaviours; no function over about 150 lines · blocked-by: 3.2 · AFK

## Phase 4: The app shell

- [ ] **4.1** Convert `main.tsx`: `src/app/App.tsx`, `useApp.ts` and its sub-hooks, `start-state.ts` with a test written first (all new). `main.tsx` only mounts, loads CSS and registers the service worker. "Find the ISS" must still call `requestAll` inside the tap, before any `await`, or iOS refuses. Files: those, `src/main.tsx`. Proof: comparison of all states and behaviours; the test covers orbit loading, failed, ready with and without a location and a map, and an orbit that can't be computed · blocked-by: 3.3 · AFK
- [ ] **4.2** Extend the view rules to all of `src`, and fix what they find. Files: `.oxlintrc.json`, `fixtures/**`, `src/ui/*`. Proof: `npm run lint` exits 0; a search finds no signal, memo, effect or browser global in any `.tsx` except `main.tsx` · blocked-by: 4.1 · AFK

## Phase 5: Documents

- [ ] **5.1** Update the documents (AC-12) and record sizes and line counts. Files: `CLAUDE.md`, `README.md`, `docs/superpowers/plans/2026-12-22-overhead.md` (the architecture lines and Global Constraints; finished tasks keep their old paths, with one line that says so), `docs/superpowers/specs/2026-12-22-overhead-design.md` (the technology line), `tracks/separate-logic-from-views_20261226/{comparison.md,state.md}`. Proof: every folder and command they name exists · blocked-by: 4.2 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request.
- `/verify-track`: AC-13 on both phones, one check per message.
- After the merge: Kostas posts on LinkedIn.
