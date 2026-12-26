# Code review

Round 1, at 0796b0c.

## Spec

**Result: 4 Blockers, all class 2 and all in `oxlint.config.mjs` (AC-3).** The app itself matches the baseline everywhere I compared it. No current file in `src` breaks the rules the linter misses. The linter just doesn't enforce the spec's tables as written: it is too strict in B1 and B3, too loose in B2, and both in B4.

All four rest on AC-3: "The linter enforces every import and global rule of the two tables above. [...] and that a correct view, hook and service lint clean."

### Blockers

**B1 (class 2): type-only imports are rejected.**
- Symbols: `APP`, `OTHER_SCREEN`, `shared`, and the `folders(..., { types: false })` calls for `domain` and `device`.
- `spec.md`: "Type-only imports are allowed everywhere." The folder table is also headed "May import at runtime".
- The code reports `import type` from a higher layer or from another screen.
- Two fixtures lock in this behaviour: the `import type` lines marked `// forbidden` in `fixtures/src/domain/bad.ts` and `fixtures/src/ui/bad-text.ts`.
- `state.md` has no ruling that allows the stricter rule.

**B2 (class 2): a view can use signals and effects under Solid 2's other names.**
- Symbol: `REACTIVE.importNames`.
- `spec.md`, View row, "Never": "signals, memos, effects".
- The list leaves out `createTrackedEffect`, `createReaction`, `createOptimistic`, `createOptimisticStore` and `createProjection`. The installed `solid-js` exports all five, and a view that imports them lints clean.

**B3 (class 2): `@solidjs/web` is rejected in views and hooks.**
- Symbol: `SOLID = packages(['solid-js'], …)`.
- `spec.md`: "Packages: `solid-js` and `@solidjs/web` anywhere but `domain` and `device`". The View row forbids only "a runtime import that isn't Solid".
- `Portal` or `Dynamic` in a view is reported. `fixtures/src/app/Bad.tsx` line 2 locks this in.

**B4 (class 2): "never another screen" depends on how the path is written.**
- Symbol: `OTHER_SCREEN`, regex `^\.\./[A-Za-z]`.
- `spec.md`, `screens` row: "`domain`, `device`, `ui`, and its own folder. Never another screen". AC-2: "Files may be split further than listed, inside their folder."
- A hook in `screens/Camera/` can import `../../screens/Start/start-text`, and one in a subfolder can import `../../Start/start-text`. Neither is reported.
- The reverse is also wrong: a file in a Camera subfolder that imports its own screen's `../status` is reported.
- No subfolder exists today, but the first path is possible in the current layout.

For B1 and B3, the other way out is for Kostas to rule that the stricter linter is what he wants and to change the spec lines.

**Probe for all four:** `fixtures/lint.probe.test.mjs` (deleted). To keep it as a regression test, copy it back, or turn its cases into fixture lines.

```js
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, expect, test } from 'vitest'

const folder = fileURLToPath(new URL('probe/', import.meta.url))
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url))
const config = fileURLToPath(new URL('../oxlint.config.mjs', import.meta.url))
afterAll(() => rmSync(folder, { recursive: true, force: true }))

function lint(name, code) {
  mkdirSync(dirname(folder + name), { recursive: true })
  writeFileSync(folder + name, code)
  const { stdout } = spawnSync(oxlint, ['-c', config, '--format=json', name], { cwd: folder, encoding: 'utf8' })
  return JSON.parse(stdout).diagnostics.map(({ message }) => message)
}

// B1. "Type-only imports are allowed everywhere."
test.each([
  ['src/domain/a.ts', '../device/permissions', 'Grants'],
  ['src/device/a.ts', '../ui/guidance', 'CardContent'],
  ['src/ui/a.ts', '../screens/Camera/status', 'Status'],
  ['src/screens/Start/a.ts', '../../app/start-state', 'Orbit'],
  ['src/screens/Start/b.ts', '../Camera/status', 'Status'],
])('B1 %s may import a type from %s', (name, path, type) => {
  expect(lint(name, `import type { ${type} } from '${path}'\nexport type A = ${type}\n`)).toEqual([])
})

// B2. View, never: "signals, memos, effects"
test.each(['createSignal', 'createTrackedEffect', 'createReaction', 'createOptimistic', 'createOptimisticStore', 'createProjection'])(
  'B2 a view may not use %s',
  (name) => {
    expect(lint('src/screens/Start/B.tsx', `import { ${name} } from 'solid-js'\nexport const b = ${name}\n`)).not.toEqual([])
  },
)

// B3. "`solid-js` and `@solidjs/web` anywhere but `domain` and `device`"
test.each([
  ['src/screens/Start/A.tsx', 'Portal'],
  ['src/ui/A.tsx', 'Dynamic'],
  ['src/screens/Start/useA.ts', 'isServer'],
])('B3 %s may import %s from @solidjs/web', (name, part) => {
  expect(lint(name, `import { ${part} } from '@solidjs/web'\nexport const a = ${part}\n`)).toEqual([])
})

// B4. screens: "its own folder. Never another screen"
const useWords = (path) => `import { startIntro } from '${path}'\nexport const useC = () => startIntro\n`
test.each([
  ['src/screens/Camera/useC.ts', '../Start/start-text'],
  ['src/screens/Camera/useC.ts', '../../screens/Start/start-text'],
  ['src/screens/Camera/parts/useC.ts', '../../Start/start-text'],
])('B4 %s may not import %s', (name, path) => {
  expect(lint(name, useWords(path))).not.toEqual([])
})
test('B4 a subfolder may import from its own screen', () => {
  expect(lint('src/screens/Camera/parts/useD.ts', useWords('../status'))).toEqual([])
})
```

Command, from the worktree: `npx vitest run fixtures/lint.probe.test.mjs --reporter=verbose`

Output (`×` means the linter does not do what the spec line asks; file prefix and timings removed):

```
× B1 src/domain/a.ts may import a type from ../device/permissions
× B1 src/device/a.ts may import a type from ../ui/guidance
× B1 src/ui/a.ts may import a type from ../screens/Camera/status
× B1 src/screens/Start/a.ts may import a type from ../../app/start-state
× B1 src/screens/Start/b.ts may import a type from ../Camera/status
✓ B2 a view may not use createSignal
× B2 a view may not use createTrackedEffect
× B2 a view may not use createReaction
× B2 a view may not use createOptimistic
× B2 a view may not use createOptimisticStore
× B2 a view may not use createProjection
× B3 src/screens/Start/A.tsx may import Portal from @solidjs/web
× B3 src/ui/A.tsx may import Dynamic from @solidjs/web
× B3 src/screens/Start/useA.ts may import isServer from @solidjs/web
✓ B4 src/screens/Camera/useC.ts may not import ../Start/start-text
× B4 src/screens/Camera/useC.ts may not import ../../screens/Start/start-text
× B4 src/screens/Camera/parts/useC.ts may not import ../../Start/start-text
× B4 a subfolder may import from its own screen
Tests  16 failed | 2 passed (18)
```

B1, B3 and the last B4 case fail with, for example, `'../device/permissions' import is restricted from being used by a pattern.` The other failures get an empty list, so nothing was reported.

### Checked: acceptance criteria

- **AC-1: pass.** I ran lint, typecheck, tests (503 passed) and build, all without errors. `.github/workflows/deploy.yml` runs `npm run lint` before `npm test`.
- **AC-2: pass.** The file list matches the target structure. `src/state`, `src/orbit` and `src/ar` are gone.
- **AC-3: fails, B1 to B4.** The rest is there: `oxlint.config.mjs`, `fixtures/src/**` and `fixtures/lint.test.mjs`, which checks the exact marked lines.
- **AC-4: pass.** A search of every `.tsx` finds only `Show`, `For`, `Switch` and `Match` from Solid, and browser globals only in `main.tsx`. Each of the six rich views calls one hook, which returns one object.
- **AC-5: pass.** The longest is `useCamera`, under 140 lines, then `useApp`.
- **AC-6: pass.** Each rule is a pure function with a unit test beside it:
  - `startState` in `src/app/start-state.ts`
  - `computeSky` in `src/domain/sky.ts`
  - in `src/screens/Camera/`: `computeFrame` (`camera-frame.ts`), `statusOf` (`status.ts`), `calloutShape` (`callout.ts`) and `createLockPulse` (`lock-pulse.ts`; once per lock, armed again after 1 s, silent while hidden)
- **AC-7: pass.** All 419 baseline test names still exist and pass, plus 84 new ones. The bodies of the moved test files are the same apart from imports, and the cases of `overlay.test.ts` are spread over three files.
- **AC-8: pass.** I rebuilt and reran `looks.mjs`: 57 of 57 states are the same.
  - The script leaves out some sizes the spec asks for: `?nolens`, `?target` and "before the first compass reading" at 844 × 390, and several camera and Start states at 320 × 600.
  - I compared 13 of those missing combinations with the baseline from my scratchpad. DOM and picture are the same in all 13. Consider adding them to `lib.mjs`.
- **AC-9: pass.** `acts.mjs`: 23 behaviours, 0 differ. By reading, `find()` in `useApp.ts` calls `requestAll()` before any `await`.
- **AC-10: pass.** `dev.mjs`: 57 states, 0 with something new.
- **AC-11: pass.** The only new dependency is `oxlint` (dev). The main JS file went from 106,123 to 110,648 bytes, +4.5 kB against the 5 kB limit. The sizes are in `state.md`. The pull request text doesn't exist yet and needs them too.
- **AC-12: pass.** `CLAUDE.md`, the plan, the product spec and `README.md` are updated. The README part has four text lines and links to jettison-react. Its sentence that `fixtures/` "proves that every rule fires" depends on B2 and B4.
- **AC-13: not checked.** It is for `/verify-track`.

### Checked: plan tasks marked `[x]`

- **1.1** `comparison.md` and the scripts exist and run; the baseline folder is at 437ce87.
- **1.2** The pure code and its tests are in `src/domain`; both script paths are fixed.
- **1.3** The linter, fixtures, CI step and `CLAUDE.md` lines are in the diff, with the gaps B1 to B4.
- **1.4** `src/screens/Start/*`; `useStart` owns the focus.
- **2.1** `sky.ts`, `forecast.ts` and `lens-uv.ts` in `src/domain`, with tests.
- **2.2** `lens.ts`, `lens.frag`, `camera-video.ts` (with its iPhone comment) and `live-video.ts` in `src/device`.
- **2.3** `NextPass`, `Screen`, `Headline` and `useFocusOnShow` in `src/ui`.
- **2.4** `src/screens/messages/*` and `src/screens/NoMotion/*`; `loadingHeadline` in `app-text.ts`, tested.
- **2.5** `src/screens/Desktop/*`; the build still has a separate Desktop file, and `phoneSkipsDesktopFile` is the same.
- **3.1** The six rule and text files, plus `launch-options.ts`, all with tests.
- **3.2** `VideoSheet.tsx`, `useVideoSheet.ts` and `sheet-drag.ts` with its test; `sheetDrags` is the same.
- **3.3** `Camera.tsx`, its child views and sub-hooks. The order inside one frame is the same as in the baseline.
- **4.1** `App.tsx`, `useApp.ts`, `useOrbit.ts` and `start-state.ts`; `main.tsx` only mounts, loads CSS and registers the service worker.
- **4.2** The `src/ui` rules and fixtures are on; `npm run lint` exits 0. The gaps B1 to B3 apply there too.
- **5.1** The documents, sizes and line counts are in the diff.

**Rulings and scope:** nothing in the diff goes against `state.md` § Human approvals. I found no behaviour nobody asked for. The later start of the first requests is logged in `state.md`, and the comparison shows no visible effect.

**State of the tree:** the probes are deleted and `git status --porcelain` is empty. My runs rebuilt the git-ignored `dist` and overwrote `.worktrees/comparison/new`.

**Not checked:** Safari and real phones. The 13 extra states ran only against the production builds, not the dev server.

## Standards

**2 Blockers.** Both are small and neither changes behaviour. Read at HEAD 0796b0c, `git diff -M origin/main...HEAD`. `src/ui/tokens.css` has no track changes in that range.

### Blockers

**B1. `Headline` calls a hook that isn't its own, against the new Project Rule, and the linter doesn't enforce that rule as written.**
- **Where:** `src/ui/Headline.tsx:2,6` (`Headline`), `CLAUDE.md` (Project Rules, second bullet), `oxlint.config.mjs` (`FOREIGN_HOOK`, `LOGIC_FILE`).
- **Rule** (`CLAUDE.md`, added by this diff): "`X.tsx` calls only its own `useX.ts`; […] `oxlint.config.mjs` enforces it, and `fixtures/` proves each rule."
- **Evidence, code:** `git grep` for hook imports in `src/**/*.tsx` gives `src/ui/Headline.tsx:2:import { useFocusOnShow } from './useFocusOnShow'`. It is the only view that calls a hook with another name. `Headline` is also that hook's only caller in `src`.
- **Evidence, linter:** I ran the two view patterns from the config against sample paths.
  - `./useCamera`, `./useLens` and `./useFocusOnShow` are all allowed. `../../ui/useFocusOnShow` is forbidden.
  - So `Camera.tsx` could call `./useLens` directly and lint clean.
- **What the track says:** the spec's table says "the hook in its own folder", which this code and the linter satisfy. Decision 5 says "its own hook". Plan 2.3 names `Headline.tsx` with `useFocusOnShow.ts`. So the file pair was planned, and the `CLAUDE.md` text is stricter than what shipped.
- **Fix, one of:**
  - Change the `CLAUDE.md` text to "a view calls only a hook from its own folder". `README.md` says "its own `useX.ts`" too, but only about `src/screens` and `src/app`, where it holds.
  - Rename the hook to `useHeadline.ts`. The linter would still be looser than the sentence.

**B2. `cardRoom` is an untested layout rule inside a hook.**
- **Where:** `src/screens/Camera/useCamera.ts:77-82` (`cardRoom`).
- **Rule** (`CLAUDE.md`): "Views render, hooks orchestrate, services decide […] rules are plain tested functions". The spec's table says a hook never holds "rules that can be stated without Solid or the browser (checked in review)", so the linter can't catch this.
- **Evidence:**
  ```ts
  if (!corner || size().w <= size().h) return
  if (corner.top > closeButton.offsetTop + closeButton.offsetHeight + 8) return
  return `${size().w - corner.left + 8}px`
  ```
  - It decides when the status and video button move left, and by how much. Its inputs are plain numbers: the card corner, width, height and the bottom of the close button.
  - The same kind of rule (`cardFits`, `calibrateFits`, `edgePoint`) is already a pure function in `overlay-layout.ts`.
  - `git grep cardRoom` finds only `Camera.tsx`, `useCamera.ts` and an old track note, so no test covers it.
- **Context:** the logic is moved unchanged from `src/ui/camera.tsx`. AC-6 doesn't list it among the rules to extract.
- **Fix:** move the decision to `overlay-layout.ts` with a small test. The hook keeps only the measuring.

### Checked

**Rule files read:** `CLAUDE.md` (old and new Project Rules), Global Constraints in `docs/superpowers/plans/2026-12-22-overhead.md`, the track's `spec.md`, `plan.md`, `state.md`, `comparison.md` and `review.md`, and `conventions`.

**Checks that had something to apply to, and passed:**
- **Colours and tokens:** no hex or rgba value in any `.ts` or `.tsx` under `src`.
- **Dependencies:** no runtime dependency added. `oxlint` is dev only, with its reason in plan 1.3.
- **Import direction:** no cross-screen import. The views import only Solid, other views and a hook in their folder.
- **Views:** no signal, memo, effect, timer or browser global in any `.tsx` except `main.tsx`.
- **Rules as tested functions:** each new service and text file has a test file. `CALIBRATE` in `camera-text.ts` has no test case, but it is constant text.
- **Existing test cases:** compared for `orientation`, `tle`, `smoke` and `guidance`, where the diff shows only import lines changed. The other moved tests I read only in their new form.
- **Fixtures test:** it compares the exact reported lines, so a rule that stops firing fails it.
- **Untrusted data:** the iframe `src` still comes from an id checked by `/^[\w-]{11}$/`. No `innerHTML`.
- **Accessibility:** buttons, labels, dialog and focus handling carried over.
- **Loading, empty and error states:** carried over for orbit, location, map and live video.
- **Compose, don't configure:** `Calibrate` gained `headline` and `advice`, and `Loading` gained `headline`. These are the data they render, and the spec requires the words to come from outside the view.
- **Leftovers:** no stale `src/orbit`, `src/ar`, `src/state` or old `src/ui` paths outside `tracks/` and the old plan, which explains them. No dead code found. `Known` in `useDesktop.ts` is exported but used only there.

**Not Blockers, with what would settle each:**
- **Entry points in the new rule text.** `CLAUDE.md` says "browser APIs only in `src/device` and in hooks", but `main.tsx` and `debug.ts` use them. The spec exempts both, and the old rule had the same gap. Adding "(`main.tsx` and `debug.ts` are exempt)" settles it, and fits the same edit as B1.
- **`src/domain/ar/check.ts` returns words, not codes.** The spec allows this as an exception. `CLAUDE.md` doesn't mention it.
- **The linter's list of Solid state functions is incomplete.** `REACTIVE` leaves out `createTrackedEffect`, `createReaction`, `createOptimistic`, `createOptimisticStore`, `createProjection` and `createDeferred`, which the installed `solid-js` exports. No view uses them. Adding the names settles it.
- **`toObserver` in `useApp.ts:49`** converts altitude to km and lets the preview place win, without a test. I read it as mapping, not a rule. If you see it as a rule, it belongs beside `parsePreview`.

**Not run:** lint, tests, typecheck, build and the comparison scripts. I relied on the brief and `state.md` for those. Phone behaviour (AC-13) is still unproven, as `state.md` says.

## After the first fixes, at d8231d5

### Spec

Round 2, scoped to B1-B4, `git diff 0796b0c..d8231d5`.

**Result: 1 Blocker. B1, B2 and B4 are resolved. B3 is only partly resolved: hooks in `src/app` still can't import `@solidjs/web`.** The fix commits introduced no new Blocker.

#### Blockers

**B3, remainder (class 2): `@solidjs/web` is still rejected in `src/app` hooks.**
- **Where:** `oxlint.config.mjs`, the override for `**/src/app/**/use*.ts`: `packages(['solid-js', 'satellite.js'], 'Only Solid and satellite.js.')`.
- **Spec line** (`spec.md`): "Packages: `solid-js` and `@solidjs/web` anywhere but `domain` and `device`". AC-3: "The linter enforces every import and global rule of the two tables above".
- **What the code does:** the fix added `@solidjs/web` to the shared `SOLID` constant, which views and the hooks in `screens` and `ui` use. The app hook rule has its own list, which the fix didn't change.
- **Not new:** the line was the same at 0796b0c. Round 1 named "views and hooks" but probed only a `screens` hook, so it missed this one.
- **Impact today:** none. No hook in `src/app` imports `@solidjs/web`, and `npm run lint` is green.
- **Fix:** add `'@solidjs/web'` to that list, and an `@solidjs/web` import to `fixtures/src/app/useGood.ts`.

Probe: `fixtures/lint.probe.test.mjs` (deleted)

```js
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, expect, test } from 'vitest'

const folder = fileURLToPath(new URL('probe/', import.meta.url))
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url))
const config = fileURLToPath(new URL('../oxlint.config.mjs', import.meta.url))
afterAll(() => rmSync(folder, { recursive: true, force: true }))

// B3. "`solid-js` and `@solidjs/web` anywhere but `domain` and `device`"
test.each(['src/app/useA.ts', 'src/ui/useA.ts', 'src/screens/Start/useA.ts'])('B3 %s may import @solidjs/web', (name) => {
  mkdirSync(dirname(folder + name), { recursive: true })
  writeFileSync(folder + name, "import { isServer } from '@solidjs/web'\nexport const useA = () => isServer\n")
  const { stdout } = spawnSync(oxlint, ['-c', config, '--format=json', name], { cwd: folder, encoding: 'utf8' })
  expect(JSON.parse(stdout).diagnostics.map(({ message, help }) => [message, help])).toEqual([])
})
```

Command, from the worktree: `npx vitest run fixtures/lint.probe.test.mjs --reporter=verbose`

Output, shortened:

```
× B3 src/app/useA.ts may import @solidjs/web
    "'@solidjs/web' import is restricted from being used by a pattern.",
    "Only Solid and satellite.js.",
✓ B3 src/ui/useA.ts may import @solidjs/web
✓ B3 src/screens/Start/useA.ts may import @solidjs/web
Tests  1 failed | 2 passed (3)
```

#### Checked

I reran the round 1 probe unchanged: all 18 cases pass (16 failed in round 1). I added 32 rule cases of my own, and those pass too.

- **B1, type-only imports: resolved.**
  - `folders()`, `FOREIGN_HOOK` and `SHOWN` now allow type imports.
  - My extra cases lint clean: `import type`, inline `type X` and `export type … from`, from higher layers, other screens, foreign hooks and forbidden packages.
  - Fixtures: `domain/good.ts`, `device/good.ts`, `ui/good-text.ts`, `Camera/good-service.ts`. The two fixture lines that locked in the old behaviour are gone.
- **B2, other names for signals and effects: resolved.**
  - `SHOWN` is now an allowlist for both Solid packages, so a new Solid name can't slip through.
  - `import * as`, re-exports, a renamed `createSignal`, and `effect` from `@solidjs/web` are also reported.
  - Fixtures: `Camera/Bad.tsx`, `ui/Bad.tsx`, `app/Bad.tsx`.
- **B3, `@solidjs/web`: resolved for `Portal` and `Dynamic` in views, and for hooks in `screens` and `ui`.** Open for `app` hooks, as above. `domain`, `device` and services still reject it, as the spec asks.
- **B4, another screen: resolved.**
  - `screenRules` builds one rule set per screen. All three ways of writing the path are reported, and a subfolder may import from its own screen.
  - Other cases that are reported correctly: views, text files and services, `messages`, a subfolder reaching `app`, and a screen folder the config doesn't know.
  - Fixtures: `Camera/useBad.ts`, `Camera/parts/useBad.ts`, `Camera/parts/useGood.ts`.
- **Behaviour of the app: unchanged, by reading.** `cardRoom` in `overlay-layout.ts` with `barInset` in `useCamera.ts` has the same conditions and the same value as the old `cardRoom`. It has four new test cases.
- **Validation (AC-1):** lint, typecheck and build ran without errors, and 509 tests passed.
- **Size (AC-11):** the main JS file is 110,709 bytes, +4,586 against the baseline's 106,123, so within 5 kB. `state.md` still says 110.64 kB; the build now prints 110.70 kB. Use the new number there and in the pull request.

**Unsettled, not a Blocker:** the allowlist for views also rejects `Errored`, `Loading`, `Repeat`, `lazy`, `merge` and `omit` from `solid-js`. The old list didn't name any of them.
- The View row's "Holds" cell lists only "JSX, `Show`, `For`, `Switch`, `Match`", which supports this.
- Its "Never" cell forbids only "a runtime import that isn't Solid" and "signals, memos, effects", which reads looser.
- No view in `src` uses any of them. A word from Kostas, or one line in the spec, would settle it.

**State of the tree:** the probes are deleted. `git status --porcelain` shows only the untracked `code-review.md`, as before. My build overwrote the git-ignored `dist`.

**Not checked:** I didn't rerun the browser comparison scripts (AC-8 to AC-10) after the `cardRoom` move. I also didn't check phones or anything outside B1 to B4 and the two fix commits.

### Standards

Round 2, scoped to B1 and B2, read at d8231d5 (`git diff 0796b0c..d8231d5`).

**0 Blockers: pass.** B1 and B2 are resolved, and the two fix commits introduce no new Blocker.

#### B1 (`Headline` calls a hook that isn't its own): resolved
- `CLAUDE.md:23` now says "A view calls only a hook from its own folder". This matches the spec's View row ("the hook in its own folder").
- `src/ui/Headline.tsx:2` imports `./useFocusOnShow`, so it satisfies the rule. `git grep` for hook imports in `src/*.tsx` shows that every other runtime hook import is also `./useX`.
- The linter messages in `oxlint.config.mjs:50,55` use the same wording. In the fixtures, `Camera/Bad.tsx` marks `../../ui/useFocusOnShow` as forbidden, and `ui/Good.tsx` uses `./useGood`.
- `CLAUDE.md:24` now also names `main.tsx` and `debug.ts` as exempt. That settles the round 1 note about entry points.

#### B2 (`cardRoom` is an untested rule in a hook): resolved
- The decision is now a pure function, `cardRoom` in `src/screens/Camera/overlay-layout.ts:73`. `useCamera.ts:78-83` (`barInset`) only measures and adds `px`.
- By reading, the result is the same as before: same `w <= h` guard, same `barBottom + 8` limit, same `w - left + 8`, and still `undefined` when nothing has to move.
- The four new cases in `overlay-layout.test.ts` would fail if the rule broke. They cover both sides of the limit (72 and 73), the exact value (352), and a portrait card that would return a number without the guard.
- The renamed `barInset` has no stale callers. `--card-room` in `src/ui/tokens.css` is unchanged.
- One harmless difference: `closeButton` is now measured in portrait too. The corner is null until the frame loop sets it after mount, so the button exists by then.

#### Checked
**Rule files read:** `CLAUDE.md` Project Rules, the plan's Global Constraints, the track's `spec.md`, round 1 of `code-review.md`, and `conventions`. I did not open `plan.md`, because the fixes add no dependency that would need a reason there.

**Checks that had something to apply to, and passed:**
- **Dependencies:** `package.json` and the lockfile are untouched.
- **Import direction:** the only new import in `src` is `useCamera.ts` to `./overlay-layout`.
- **Tests that prove something:** each newly banned Solid name has its own marked fixture line, and `fixtures/lint.test.mjs` compares the exact lines.
- **Leftovers:** `OTHER_SCREEN`, `REACTIVE` and the `types` option have no remaining uses in the config.
- **Round 1 note on Solid's state functions:** settled. `SHOWN` is now a list of what a view may import, so missing names can't slip through.

**Not Blockers, with what would settle each:**
- **Hooks in subfolders.** By reading the patterns, a view could import `./parts/useX`, and a view in a subfolder of `src/ui` could import `../useX`. Neither would be reported, although neither hook is in the view's own folder. No such subfolder exists today, and the gap was there before these commits. To settle it, tighten `FOREIGN_HOOK`, use it for `src/ui` too, and add a fixture line for each.
- **`@solidjs/web` in app hooks (for the Spec reader, related to Spec B3).** `oxlint.config.mjs:152` allows only `solid-js` and `satellite.js` in `src/app/**/use*.ts`, so `@solidjs/web` is still rejected there. The spec allows it "anywhere but `domain` and `device`". These commits did not change that line. To settle it, add the package to the list, plus a line in `fixtures/src/app/useGood.ts`.

**Not run:** lint, tests, typecheck, build and the comparison scripts. My brief for this round doesn't say whether they were rerun after d8231d5, so confirm they are green at this commit.

**State of the tree:** `git status` now also shows untracked `fixtures/lint.probe.test.mjs` and `fixtures/probe/`. I didn't create them. They match the probe described in the Spec section, so they probably belong to the other reader. They must be gone before the next commit.

## After the second fix, at 440a377

### Spec

**Zero Blockers: pass.** "B3, remainder" is resolved, and commit 440a377 introduces no new Blocker.

Scope: `git diff d8231d5..440a377` (two files, three changed lines), read at HEAD 440a377 against `spec.md`.

#### Blockers

None.

#### Checked

**B3, remainder: resolved.** `spec.md` says: "Packages: `solid-js` and `@solidjs/web` anywhere but `domain` and `device`".
- **Code:** in `oxlint.config.mjs`, the `**/src/app/**/use*.ts` override now allows `['solid-js', '@solidjs/web', 'satellite.js']`.
- **Regression test:** `fixtures/src/app/useGood.ts` now imports `isServer` from `@solidjs/web`, with no `// forbidden` mark. `fixtures/lint.test.mjs` requires that file to lint clean.
- **The fixture catches the bug:** against the config from d8231d5, the same file gives `src/app/useGood.ts:1:1: error eslint(no-restricted-imports): '@solidjs/web' import is restricted from being used by a pattern.`

**Probe:** `fixtures/lint.probe.test.mjs` (deleted), run with `npx vitest run fixtures/lint.probe.test.mjs --reporter=verbose`. Result: 14 passed (14). Each case also checked that oxlint really linted the file.
- **Allowed, as the spec asks:**
  - `@solidjs/web` in hooks in `src/app`, in a subfolder of `src/app`, in `src/screens/Start` and in `src/ui`.
  - `Portal` or `Dynamic` from `@solidjs/web` in views in `app`, `screens` and `ui`.
  - `solid-js` and `satellite.js` in an app hook.
- **Still forbidden, so the fix did not loosen anything else:**
  - `qrcode-generator` in an app hook.
  - `@solidjs/web` in an app service, an app text file, `domain` and `device`.

**No new Blocker from this commit:**
- The override changes only which packages app hooks may import. No file under `src` changed, so the app's behaviour is the same.
- `npm run lint` exits 0. `npx vitest run fixtures/lint.test.mjs`: 28 passed (28).

**Tree:** my probe files are deleted. `git status --porcelain` shows only the untracked `code-review.md`, which I left alone.

**Not checked:** the full test suite, typecheck, build and the comparison scripts, and the other Blockers and criteria from earlier rounds. They are outside this recheck.

**Nit, not a Blocker:** none of the fixtures for `@solidjs/web` cover hooks in `screens` or `ui`, as far as this diff shows. My probe shows those two work today.

Files:
- oxlint.config.mjs
- fixtures/src/app/useGood.ts
- fixtures/lint.test.mjs

Verdict: PASS (spec: 4 Blockers fixed, one of them in two steps; standards: 2 Blockers fixed)
