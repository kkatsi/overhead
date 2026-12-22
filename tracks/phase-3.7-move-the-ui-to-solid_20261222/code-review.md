# Code review: phase-3.7-move-the-ui-to-solid_20261222

Range `origin/main...HEAD` at 8b3ea60. Reports as returned by the two readers, except that
paths on the local machine are shortened.

## Spec

**Zero Blockers. Pass** at 8b3ea60 against origin/main.

I tested old against new with my own throwaway headless Chrome script. It covered the `origin/main` build, the HEAD build and HEAD on the dev server, with faked orbit, clock, location and permissions. It lives outside the repo. I created no probe files in the worktree, and `git status --porcelain` is empty.

### Checked: acceptance criteria

- **AC-1:** met. `npm test` gives 13 files and 159 tests passed, and `npm run typecheck` is clean. I ran the build as `npx vite build` to an outside folder, and it succeeded. `src/ui/start.test.ts` is not in the diff.
- **AC-2:** met. `Start` is in `src/ui/start.tsx` and is drawn by `render(...)` in `src/main.tsx`. A grep for `innerHTML|renderStart` in `src` finds nothing, and both old `.ts` files are gone.
- **AC-3:** met. The `package.json` diff adds only `solid-js` and `@solidjs/web` (runtime) and `@solidjs/vite-plugin` (dev). The other new lockfile entries are not direct dependencies.
- **AC-4:** met. The diff stat for `src/orbit`, `src/ar`, `src/state` and `src/device` is empty. The only `src` files containing "solid" are `src/main.tsx` and `src/ui/tokens.css`; the CSS file is unchanged.
- **AC-5:** met. All six states match at 390 × 844 and 320 × 600, before and after the tap. I compared tags, attributes, positions, sizes, text, colour, font and display. Two extra states, failed by day and blocked storage, also match. The dev server output matches too.
- **AC-6:** met. With location not granted, there were no `getUserMedia`, `getCurrentPosition` or motion permission calls, on load or after the tap. With location already granted, old and new both make one `getCurrentPosition` call.
- **AC-7:** met. The new build made 9 live clock updates. The button stayed the same element, kept focus and had 0 blur events. The notice changed 0 times before the tap and once after it. The old build gave the same result.
- **AC-8:** met. With `localStorage` throwing, the page renders the same as the old build. There were no uncaught errors in any state, and no console warnings or errors on the dev server. The only logged entry was a 404 for `favicon.ico`, which the old build also gives.
- **AC-9:** the `state.md` half is met. I reproduced its numbers: 25.68 kB (12.54 kB gzip) before and 54.62 kB (24.31 kB gzip) after. **The PR half is still open: `/ship-track` must put these sizes in the PR description.**
- **AC-10:** met. I read the docs diff against each "Document changes" item:
  - Product spec: row C and the first Tech line.
  - Plan: Architecture, Tech Stack, Global Constraints and Tasks 11 to 14.
  - Roadmap: the row 3.3 note.
  - Task 15 names only `src/ar/lens.ts`, so it needed no change.
- **AC-11:** not checkable here. The spec assigns it to `/verify-track` on real phones.

### Checked: plan tasks marked `[x]`

- **1.1:** done in 6360d7a. All the listed files changed. `tsconfig.json` has both JSX options, and `vite.config.ts` keeps `basicSsl`, `worker` and both HTML inputs. One signal holds the state, and props are read inside the JSX or functions.
- **1.2:** done. The results and sizes are in the `state.md` log, and my separate run agrees with them. I did not repeat its screenshot comparison or its check that a deliberately broken copy raises a Solid warning.
- **2.1:** done in 8b3ea60. The grep for `No framework|renderStart|renderCamera|plain DOM` in `docs` finds nothing. Roadmap row 3.7 is marked done.

### Checked: rulings and scope

- **Decision 1 (no component tests, reconsider in 3.3):** respected. No tests or DOM environment were added, and roadmap row 3.3 carries the note.
- **Out of scope:** `debug.html`, `src/debug.ts` and `tokens.css` are unchanged. I found no behaviour that nobody asked for.

### Note, not a Blocker

Plan line 49 (`docs/superpowers/plans/2026-12-22-overhead.md`, the initial setup task) still says `src/main.ts`. The spec limits the renames to Tasks 11 to 14, so this is within the spec.

Not checked: Safari, real phones and a real screen reader. For announcements I only counted changes to the notice element.

## Standards

**Blockers: none. Pass.** Range `origin/main...HEAD`, HEAD 8b3ea60.

### Checked

**Rule files read**
- `CLAUDE.md`, Project Rules
- `docs/superpowers/plans/2026-12-22-overhead.md`, Global Constraints
- the track's `plan.md`, `spec.md` and `state.md`
- `../tasks/lessons.md`
- relevant parts of `node_modules/solid-js/CHEATSHEET.md`
- `CONSTRAINTS.md` and `context/` do not exist in this repo. `spec.md` says Kostas decided against `context/conventions.md` in 1.1, so I did not flag it.

**Checks the diff gave something to apply to**
- **Runtime dependencies:** `package.json` adds only `solid-js` and `@solidjs/web` at runtime, and `@solidjs/vite-plugin` as a dev dependency.
  - The branch also edits the Global Constraints list to allow the two runtime packages. Roadmap row 3.7 told it to, so this is not a quiet loosening.
  - `plan.md` 1.1 names the packages but does not state the reason itself. It points to `spec.md`, whose Summary gives it: Solid replaces the hand-written DOM code before the many-state screens. I count that as satisfied.
  - The lockfile also gains non-dev transitive packages: `@solidjs/signals`, `csstype`, `seroval`, `seroval-plugins`. No existing package version changed.
- **"Orbit, AR and state code stays pure … browser APIs only in `src/device` and `src/ui`":** `src/orbit`, `src/ar`, `src/state` and `src/device` have no diff. Only `src/main.tsx` imports Solid. The `localStorage`, `fetch` and `document` use in `main.tsx` was already in `main.ts`.
- **One UI pattern:** `renderStart`, `MARKUP` and `innerHTML` are gone from `src`. `src/debug.ts` stays plain DOM; `spec.md` puts it out of scope.
- **Colours and tokens:** the added `src` lines have no hex, `rgba` or `px` values. `tokens.css` is unchanged, and `start.tsx` keeps the ids and classes it targets.
- **Copy:** the strings in `start.tsx` match the deleted `start.ts`.
- **Accessibility:** still a native `<button type="button">` with visible text. `role="status"` on the notice and `aria-hidden` on the SVG are kept.
- **Untrusted data:** the place name renders as a JSX text child. No `href` or `src` is built from data.
- **Loading and error states:** loading, failed and no-place branches are all kept in `startHeadline` and `Start`.
- **Public export change (`renderStart` to `Start`):** its only caller, `src/main.tsx`, is updated, and so is the plan's interface block.
- **Solid 2 usage against the cheatsheet:** props are read inside JSX or functions, not destructured. The `class` array/object form is valid. `setState` is called only from handlers, timers and async loaders.
- **Leftover code:** no unused imports or helpers found. The only `.ts` UI or entry names left outside `tracks/` are plan line 49 (finished Task 1) and roadmap row 3.7's own description. Both are historical.
- **Secrets and logs:** no `console.` calls in `src`, and no tokens in the code diff.

**Tests, accepted gap (not a Blocker):** `src/ui/start.test.ts` is unchanged and covers only `startHeadline`. A break in focus, notice announcements or rendering would not fail `npm test`. Kostas accepted this in `spec.md` Decision 1, and roadmap row 3.3 now carries the follow-up.

**Nothing to apply to:** cross-feature imports, forms, lists and pagination, compound components.

**Not verified by me**
- I did not run tests, typecheck, build or a browser. The browser comparison and JS sizes in `state.md` are the implementer's record.
- I read no session transcript, so loading `design-taste-frontend` before UI work rests on the `state.md` log.
- Real-phone behaviour is still open as AC-11, for `/verify-track`.

Verdict: PASS
