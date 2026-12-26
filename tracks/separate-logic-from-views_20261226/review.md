# Review, pass 1

HEAD reviewed: e36b649. Reader: `kk:spec-reviewer`, fresh context.

## Applied

None. No finding was mechanical.

## Blockers

**B1. AC-10 has no task that evaluates it.** (Stage A, check 2)
- Check: grep of `plan.md` for `warning|AC-10|dev server|uncaught|console`. Output: no match. The only hits are `spec.md:64` and `spec.md:67`.
- Task 1.1 serves *builds* and has scripts for AC-8 and AC-9 only. Solid's warnings are checked on the dev server, which nothing in the plan starts for a comparison.
- Fix: let 1.1 also collect uncaught errors in every state, plus the console of both dev servers, and name AC-10 there.

**B2. AC-3 can't be met as written.** (Stage A, check 2)
- Check: AC-3 says "The linter enforces both tables above", with a broken file per rule. Two cells of the second table can't be linted: Hook, Never: "rules that can be stated without Solid or the browser"; Service, Holds: "with a unit test".
- The pattern doc says so itself. R4: "Review-enforced: R5 keeps services clean, nothing stops a hook from deciding."
- Fix: limit AC-3 to import and global rules, and name those two cells as checked in review.

**B3. Task 1.3 contradicts itself, and so do later tasks.** (Stage A, check 3; Stage B, reason 1)
- 1.3 puts "the two tables" in the config and must end with `npm run lint` at exit 0. It postpones only the *view* rules for `src/ui`, not the folder rule "`ui` may import `domain`, `ui`".
- Check: `src/ui/camera.tsx:6` is `import { startOrientation, type Heading } from '../device/orientation'`, a runtime import. Lint fails at 1.3.
- It gets worse later. After 2.2, `src/ui/camera.tsx` imports the lens from `src/device`. After 3.1 and 3.2, it imports from `src/screens/Camera/`.
- Fix: postpone every rule for `src/ui` to 4.2, and say in 4.2 that the folder rule is switched on there too.

## Corrections

**C1. The baseline can move during the track.** (Stage A, check 2; Stage B, reason 1)
- AC-8, AC-9 and AC-10 compare with `origin/main`. PR 16 is open and adds `@starting-style { .sheet { translate: 0 100% } }`.
- If it merges first, the baseline sheet slides in and the branch's doesn't. The comparison then reports a difference this track didn't cause.
- Fix: pin the baseline to commit 437ce87 in the spec and in 1.1.

**C2. The comparison scripts can disappear.** (Stage A, check 1)
- 1.1 keeps them in "the session scratch folder", which belongs to one session. Eight later tasks (1.4, 2.2 to 2.5, 3.1 to 3.3) and 4.1 need them.
- `comparison.md` holds only "what it covers, and its results". A new session would find 1.1 ticked and no scripts.
- Fix: use a lasting folder outside the repository and write its path and run command in `comparison.md`.

**C3. Plan as a graph: 2.1, 2.2 and 2.3 have no path to 1.3.** (Stage A, check 6)
- The header rule says every task keeps "the lint … green at its end". Their edges are 2.1 ← 1.2, 2.2 ← 1.1 and 2.1, 2.3 ← 2.2. None reaches 1.3, which creates the lint.
- Either add 1.3 to 2.1, or say that lint applies only once 1.3 is done.

**C4. Plan as a graph: no read or write forces the edge 2.3 ← 2.2.** (Stage A, check 6f; Stage B, reason 1)
- 2.2 writes `camera.tsx`, `video.tsx` and the lens files. 2.3 writes `card.tsx`, `fallbacks.tsx`, `desktop.tsx` and new files.
- `fallbacks.tsx` takes only `computeSky` and the type `AppContext` from the camera, and 2.1 already moves `computeSky`.
- The forced edges are 1.1 (comparison) and 2.1 (`fallbacks.tsx`, `desktop.tsx`).

**C5. The view rule leaves a hole in the pattern.** (Stage A, check 4; Stage B, reason 3)
- R1: "A view may import React, styling, design-system components, child components, its own colocated hook, and types."
- The spec's View row forbids runtime imports from `domain`, `device`, `guidance.ts` and `format.ts` only. A view could import `status.ts`, `callout.ts` or `start-text.ts` from its own folder and lint clean.
- Jettison's own lint has the same gap (`oxlint.config.ts:186-222` covers store, navigation, HTTP, endpoints and app shell). So this is stricter than the source's linter, but it is what the source's text says.
- Fix: a view may import at runtime only `solid-js`, other views and its own hook.

**C6. The exception from R6 is wider than the spec admits.** (Stage A, check 4; Stage B, reason 1)
- R6: services return "Never UI copy". The doc lists R6 as "Not negotiable". The spec declares an exception for `guidance.ts` only.
- The planned service files also return copy, judging by the code they come from: status chip `'COMPASS UNSURE'`, `'LOCKED'` (`camera.tsx:184-197`); callout `'through the Earth'` (`camera.tsx:168`); ISS label `', below the horizon'` (`camera.tsx:89-93`); Start headline (`start.tsx:15-22`).
- The README will name the pattern publicly. Either extend the judgement call to these files, or have them return codes. Kostas can decide this now.

## Overspecified

None.

## Recorded

- **R1. The import table lists one package.** `domain` lists `satellite.js`, but `ui` and `screens` don't list `solid-js`, and `screens` doesn't list `qrcode-generator` (`desktop.tsx:1`). Tests also import `vitest`, and `places.test.ts:2` imports `public/places.json`. One sentence fixes it: the table is about folders, and tests are exempt.
- **R2. `AppContext` has no stated new home.** It is exported from `camera.tsx:25` and used by `main.tsx:14` and `fallbacks.tsx:3`. When 3.3 deletes `camera.tsx`, the NoMotion files need an import change that 3.3 doesn't list, unless 2.1 moves the whole type.
- **R3. CLAUDE.md's rule is broken until 5.1.** "browser APIs only in `src/device` and `src/ui`", while 1.4 puts `navigator.language` and focus into `src/screens`. Changing that line in 1.2 or 1.4 avoids it.
- **R4. `npm run lint` is not explicitly added to CLAUDE.md's Validation Commands.**
- **R5. 5.1 records the size but doesn't state the 3 kB limit as its proof.**

## UNVERIFIABLE

- **U1. "419 tests pass" in 1.2.** I didn't run the suite, because my brief limits Bash to reading. `npm test` at 437ce87 resolves it.
- **U2. Whether Kostas approved the folder list in Decision 1** (`app`, `screens`, `domain`, `device`, `ui`, and no `modules`). `state.md` records only the option's title. The option's full text from that session resolves it.

Verdict: FAIL
