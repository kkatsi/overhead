# Separate the business logic from the views

Source: none (Kostas asked for it on 2026-12-26, before the LinkedIn post)
Screen change: none intended

## Summary

The orbit and AR maths is pure and tested, but the UI code is not separated. The `Camera` component in `src/ui/camera.tsx` is about 380 lines and mixes JSX,
sensors, the WebGL lens, focus handling and rules. `src/main.tsx` holds the whole screen flow at module level. This track applies the component pattern of
Kostas's [jettison-react](https://github.com/kkatsi/jettison-react) (`docs/03-component-pattern.md`): **views render, hooks orchestrate, services decide**, and a linter enforces it.
The app looks and behaves as before.

## Decisions by Kostas, 2026-12-26

1. **Scope:** the component pattern in full. Folders `app`, `screens`, `domain`, `device` and `ui`, with imports in one direction. No `modules` folder, because the app has one business capability.
2. **Enforcement:** oxlint as a dev dependency, `npm run lint` in CI, and one deliberately broken file per rule that proves the rule fires.
3. **Names:** the logic beside a view is `useX.ts`. The existing plain factories keep `createX`.
4. **Text**, after review pass 1: rules return codes, never words. Separate text files turn codes into words, and only hooks use them. `guidance.ts` and `format.ts` stay as they are, as part of that text layer.
5. **Views**, after review pass 1: the linter is stricter than Jettison's. A view may import at runtime only Solid, other views and its own hook.
6. **Simpler**, after /verify-track: Kostas found the result "incredibl overcomplicated" and asked to "simplify it make it understandable not comple easy to maintain and rational for the size of the project". This overrules decisions 4 and 5, and with them the strict parts of the tables, AC-3, AC-4 and AC-7:
   - Rules return their words directly. `status.ts`, `app-text.ts` and `no-motion-text.ts` are gone.
   - A sub-hook or child view exists only when it has a job of its own. `useOrbit`, `useStart`, `useCameraPicture`, `useCompassHint`, `useFocusOnShow`, `Pins` and `StatusBar` are merged into their only caller. A view may hold its own focus, and `useCamera` may be longer than 150 lines.
   - The linter checks the import directions, and that views hold no state and call neither `domain` nor `device`. Browser globals, packages, and imports between screens are left to review.
   - Tests of removed code go with it: the peak and height of a pass, which the app never showed.
7. **CSS modules**, on 2026-12-26: "css is garbage; We need to organise it , use css modules please". The one global stylesheet of 1,247 lines becomes `tokens.css`, `global.css`, `shared.module.css` and one module per component. The pictures of AC-8 stay the same. The DOM is compared without class names and ids, and one `<span>` that only carried an id is gone.

## Target structure

As first built. Decision 6 merged several of these files.

```text
src/
  main.tsx        mounts <App/>, loads fonts and CSS, registers the service worker
  debug.ts        the sensor check page, unchanged except for its imports
  app/            App.tsx, useApp.ts, start-state.ts, launch-options.ts, app-text.ts
  screens/
    Start/        Start.tsx, useStart.ts, start-text.ts
    Camera/       Camera.tsx and its child views, useCamera.ts and its sub-hooks, VideoSheet.tsx, useVideoSheet.ts, services, camera-text.ts
    Desktop/      Desktop.tsx, useDesktop.ts, qr-code.ts
    NoMotion/     NoMotion.tsx, useNoMotion.ts, diagram-shape.ts, no-motion-text.ts
    messages/     Loading.tsx, NoOrbit.tsx, NoLocation.tsx: props in, JSX out, no hook
  domain/         orbit/, ar/, view.ts, calibrate.ts, frame-watch.ts, sky.ts, forecast.ts, lens-uv.ts
  device/         orientation.ts, permissions.ts, tle.ts, lens.ts, lens.frag, live-video.ts, camera-video.ts
  ui/             parts that several screens share, their text (guidance.ts, format.ts), tokens.css
```

| Folder | May import at runtime |
|---|---|
| `domain` | `domain`, `satellite.js` |
| `device` | `domain`, `device`, `satellite.js` |
| `ui` | `domain` (not from a view), `ui` |
| `screens` | `domain`, `device`, `ui`, and its own folder. Never another screen, never `app` |
| `app` | everything |

The table is about these folders. Packages: `solid-js` and `@solidjs/web` anywhere but `domain` and `device`, `qrcode-generator` only in `qr-code.ts`. Tests are exempt.

| File | Holds | Never |
|---|---|---|
| View, `*.tsx` | JSX, `Show`, `For`, `Switch`, `Match` | a runtime import that isn't Solid, another view or the hook in its own folder; signals, memos, effects; browser globals |
| Hook, `use*.ts` | signals, timers, sensors, focus, handlers | rules that can be stated without Solid or the browser (checked in review) |
| Service, any other `*.ts` in `app` or `screens`, and all of `domain` | decisions, as plain functions with a unit test (the test is checked in review) | Solid, `device`, browser globals, text files |
| Text, `*-text.ts`, `guidance.ts` and `format.ts` | turns facts and codes into words, as plain functions | Solid, `device`, browser globals |

Type-only imports are allowed everywhere. The rules apply to `src`, and `main.tsx` and `debug.ts` are exempt as entry points.

## Acceptance criteria

1. **AC-1** `npm run lint`, `npm test`, `npm run typecheck` and `npm run build` exit 0. CI runs `npm run lint` before the tests.
2. **AC-2** `src` has the target structure. `src/state`, `src/orbit` and `src/ar` are gone. Files may be split further than listed, inside their folder.
3. **AC-3** The linter enforces every import and global rule of the two tables above. The two cells marked as checked in review are not linted. `fixtures/` has at least one broken file per linted rule, and a test proves that each rule fires there and that a correct view, hook and service lint clean.
4. **AC-4** No view under `src` has a signal, memo, effect, `onSettled`, timer or browser global. Each rich view (`App`, `Start`, `Camera`, `VideoSheet`, `Desktop`, `NoMotion`) calls exactly one hook, which returns one view-model.
5. **AC-5** No component and no hook function is longer than about 150 lines. Any that is gets a reason in `state.md`.
6. **AC-6** These rules, which no test covers today, are pure functions with unit tests: the state of Start (`currentState` in `main.tsx`), the sky facts (`computeSky`), the camera frame (`computeFrame`), the status chip (as a code), the place of the callout and its leader line, and the vibration on lock (once per lock, armed again after 1 s, silent while hidden).
7. **AC-7** All existing tests pass. Only their import paths, their location and the names of moved files change, not their cases.
8. **AC-8** Compared with a build of commit 437ce87 (the baseline, where this branch starts) in headless Chrome, with the same fixed time, orbit, place, sensors and camera picture, the DOM inside `main` and the screenshot are the same in every state of the list below.
9. **AC-9** These behaviours, driven in headless Chrome, are the same before and after: focus after each screen change, on closing the sheet and on skipping the calibration hint; "Find the ISS" asks for motion, camera and location inside the tap; closing the camera view stops the camera; the lens gives up after a lost WebGL context; the phone vibrates once on lock.
10. **AC-10** No uncaught error in any state, and the dev server shows no Solid warning that the baseline doesn't show.
11. **AC-11** No new runtime dependency. The only new dev dependency is `oxlint`. The size of the main JS file before and after is in `state.md` and in the pull request. It grows by at most 6.5 kB, not compressed (3 kB, then 5 kB, until Kostas raised it on 2026-12-26).
12. **AC-12** `CLAUDE.md`, the architecture lines of the plan and the product spec, and `README.md` describe the new structure. The README names the pattern and links to jettison-react, in at most six lines.
13. **AC-13** Before the merge, Kostas opens the app from the dev server on the iPhone and on the Android phone: the camera picture shows, the arrow leads to the ISS, the lens lines up, and the sheet opens and closes.

**States for AC-8:** Start by night, by day, without the map and with a distance; loading the location; loading the orbit; no orbit data; no location; no motion, above and below the horizon; camera with the arrow, locked, below the horizon, in daylight, with an unsure compass, without a camera, with `?nolens`, with `?target=0,10`, before the first compass reading; the sheet on the day side and on the night side; desktop with and without a location. Phone states at 390 × 844; the camera states also at 844 × 390; Start and the camera also at 320 × 600.

## Judgement calls

- **Fixed words in a view**, such as "Find the ISS" on the button, stay in its JSX. Only words that depend on a fact or a code go to a text file. `guidance.ts` also picks which readouts a card shows. It keeps doing so (Decision 4).
- **`Loading` gets its heading as a prop.** The app picks it from `app-text.ts`, so the view decides nothing.
- **One exception to Decision 4:** `check.ts`, used only by the sensor check page, keeps its instructions beside its rules, because its tests compare them (AC-7).
- **Browser globals** means `window`, `document`, `navigator`, `screen`, `location`, storage, `fetch`, `matchMedia`, timers and animation frames. `URLSearchParams` and `Date` are not on the list.
- **View-model in Solid.** A hook returns one object whose live values are functions (`camera.card()`), because a copied value would not update.
- **Several hooks in one screen.** `useCamera` is the only hook its view calls. It is put together from sub-hooks in the same folder, such as the lens and the card fit.
- **The camera `<video>`** is still made with `document.createElement`: an iPhone never draws one that Solid copies from a template. The comment that says so moves with it.
- **Accessibility and type rules** of Jettison's linter are not taken over. They are not about this separation.

## Out of scope

- Any change in looks, text or behaviour, and any rename in `tokens.css`.
- The sheet's opening animation, which is in pull request 16. It changes only `tokens.css`, which this track doesn't touch.
- `modules`, `shared` and `core` folders, path aliases and the delete-a-module test.
- New browser tests in the repository. The comparison for AC-8 and AC-9 runs from outside it.
- A new version number or tag.

## Open questions

None.
