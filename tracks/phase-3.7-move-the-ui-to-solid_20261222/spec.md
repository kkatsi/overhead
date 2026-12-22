# 3.7: Move the UI to Solid

Source: roadmap:3.7 (`prd/README.md`)
Screen change: none intended. Start must look and behave as it does after 3.1

## Summary

Solid 2 replaces the hand-written DOM code before the screens with many states (3.2 to 3.4) are built. This track
converts the one screen that exists, Start, and updates the product spec and the implementation plan so later tasks
are written as components. Orbit, AR, state and device code does not change.

## Acceptance criteria

1. **AC-1** `npm test`, `npm run typecheck` and `npm run build` exit 0. The existing cases in `src/ui/start.test.ts`
   pass unchanged.
2. **AC-2** Start is a Solid component in `src/ui/start.tsx` (new), rendered from `src/main.tsx` (new). `renderStart`, its `MARKUP`
   string and the `innerHTML` write are gone.
3. **AC-3** The only new packages are `solid-js` and `@solidjs/web` (runtime) and `@solidjs/vite-plugin` (dev).
4. **AC-4** No file in `src/orbit`, `src/ar`, `src/state` or `src/device` changes, and none imports Solid.
5. **AC-5** Against a build of `origin/main`, at 390 × 844 and 320 × 600, Start has the same elements, positions, sizes
   and text in each of these states: orbit loading, orbit failed, place known, place unknown (no map), distance at
   night, distance by day; and, in the place-known state, after the tap.
6. **AC-6** On a first visit, `getUserMedia`, `getCurrentPosition` and the motion permission request are never called, on
   load or after the tap.
7. **AC-7** The button is the same element, and keeps focus, across at least three live updates. After the tap the notice
   element changes once, not once per second, so a screen reader announces it once.
8. **AC-8** With `localStorage` blocked the page still renders. No state gives an uncaught error, and the dev server
   shows no Solid warning in the console.
9. **AC-9** The size of the main JS file before and after, raw and gzip, is recorded in `state.md` and in the PR.
10. **AC-10** The product spec and the plan describe Solid as set out in "Document changes" below.
11. **AC-11** On the iPhone and the Android phone, Start looks and behaves as in 3.1. Checked in `/verify-track`.

## Interfaces

```tsx
// src/ui/start.tsx (StartState and startHeadline keep their 3.1 signatures)
function Start(props: { state: StartState; onFind: () => void }): JSX.Element
```

Rules:

- `src/main.tsx` holds one signal with the `StartState`. The existing one-second `refresh` sets it, and `render` from
  `@solidjs/web` draws `<Start>` into `<main>`. Loading, failure and location logic keeps its current behaviour.
- Read props as `props.state…` inside the JSX or a function. Destructured props, or props read at the top of the
  component, stop updating.
- Element ids, classes and copy stay as they are, so `src/ui/tokens.css` does not change. `classList` no longer exists.
- `tsconfig.json` gets `"jsx": "preserve"` and `"jsxImportSource": "@solidjs/web"`.
- `vite.config.ts` adds the `@solidjs/vite-plugin` plugin and keeps `basicSsl`, `worker` and both HTML inputs.
- `solid-js/web`, `onMount`, one-argument `createEffect` and `classList` are Solid 1 and are gone. The API reference for
  the installed version is `node_modules/solid-js/CHEATSHEET.md`.

## Document changes

- **Product spec:** in the Approaches table, row C ("React/Svelte", "Overkill for one screen", "Dropped") gets a note
  that Solid 2 was picked on 2026-12-22, before the screens with many states. The first line under "Tech" names Solid.
- **Plan, header:** Architecture ("plain DOM + CSS", "No framework: one screen") and Tech Stack name Solid 2.
- **Plan, Global Constraints:** the runtime dependency list gains `solid-js` and `@solidjs/web`.
- **Plan, Tasks 11 to 14:** UI files that hold markup, and `src/main.ts`, become `.tsx`. `renderStart` becomes `Start` and `renderCamera`
  becomes `function Camera(props: AppContext): JSX.Element`; unmounting replaces the clean-up function it returned.
  Tasks 12b to 14 name no `render…` function, so only their file names and references to `renderCamera` change.
- **Plan, Task 15:** `createLens` draws on a canvas and stays plain TypeScript. Only a mention of a `.ts` UI file, if
  any, changes.
- **Roadmap, row 3.3:** a note to decide on component tests for the UI, deferred in 3.7 (Decision 1).

## What was measured

Throwaway conversion outside the repo on 2026-12-22, with `solid-js` 2.0.6, `@solidjs/web` 2.0.6 and
`@solidjs/vite-plugin` 3.0.1 (it needs Vite 8 or 9 and Node 22.12 or later; CI uses Node 22):

- Typecheck and build passed, and all 159 tests passed without a DOM test environment.
- The main JS file went from 25.68 kB (12.54 kB gzip) to 54.62 kB (24.31 kB gzip). `debug.html`'s JS did not change.
- In headless Chrome at 390 × 844 with a faked orbit, every element's position and size matched the current build, before
  and after the tap. Focus stayed on the button for 3.3 s, and the notice changed once.
- Not measured: the loading, failed, no-map, distance and day states, 320 px, permission calls, dev-server warnings,
  Safari and real phones.

## Corrections to the source

1. The product spec has no "no framework" wording. The equivalent is row C of its Approaches table. The phrase itself is
   in the plan's Architecture line.
2. Only Tasks 11 and 12 define a `render…` interface; 12b refers to `renderCamera`.

## Out of scope

- Any visible, copy or behaviour change to Start.
- The camera view and everything after the tap (3.2), cards and fallbacks (3.3), video and desktop (3.4).
- `debug.html` and `src/debug.ts`: a diagnostic page outside `src/ui`. It stays plain DOM code.
- Component tests and a DOM test environment (Decision 1; reconsidered in 3.3).
- A size limit: the roadmap asks for the size to be recorded only.
- `context/conventions.md`: Kostas decided against it in 1.1.

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-22, during `/fix-review` pass 1. No question is open.

1. **No committed component tests for Start in this track.** They need a DOM test environment, a dev dependency beyond the
   three the roadmap names. The wording logic keeps its unit tests, and AC-5 to AC-8 compare old and new in a real
   browser. Accepted cost: a later change could break focus or announcements without `npm test` failing. 3.3, with a card
   per mode, reconsiders it.
