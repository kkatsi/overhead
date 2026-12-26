track: separate-logic-from-views_20261226
source: none
summary: Separate the business logic from the Solid views: views render, hooks orchestrate, services decide, enforced by a linter
stage: done
next: —
branch: ai/separate-logic-from-views_20261226
worktree: .worktrees/ai/separate-logic-from-views_20261226
base: main (cut at 437ce87)
pr: https://github.com/kkatsi/overhead/pull/17

## Human approvals
- 2026-12-26, Kostas, by choosing options before the spec was written: scope "Component pattern (Recommended)"; enforcement "Yes, oxlint in CI (Recommended)"; naming "useCamera.ts (Recommended)". The text of the chosen scope named the folders "app, screens, domain (orbit, AR, view rules), device, ui, with imports in one direction. No modules folder, because the app has one business capability"
- 2026-12-26, Kostas, after /review-specs pass 1, by choosing options: UI text "Codes, then text files (Recommended)"; view rule "Yes, stricter (Recommended)"; the seven technical findings and the next step "Fix, then one more review (Recommended)". The text of the chosen UI text option: "Rules return codes such as 'locked' or 'compassUnsure'. Separate text files turn codes into words, and only hooks use them. guidance.ts and format.ts stay as they are, as part of that text layer with their tests."
- 2026-12-26, Kostas, after /review-specs pass 2, by choosing options: the diagram label and the Loading heading "Follow the rule (Recommended)"; next step "Fix, then approve (Recommended)"
- 2026-12-26, Kostas, after /review-specs pass 2 and its fixes: "merged PR 16, SPEC APPROVED separate-logic-from-views_20261226"
- 2026-12-26, Kostas, asked about the main JS file growing by 4.5 kB instead of at most 3 kB, by choosing an option: "Accept 4.5 kB (Recommended)"
- 2026-12-26, Kostas, after the phone checks of /verify-track: "its good mark it ready"
- 2026-12-26, Kostas, after "its good mark it ready", on reading the code: "code looking incredibl overcomplicated to me", then "do a ponytail ultra review of all the code, simplify it make it understandable not comple easy to maintain and rational for the size of the project"
- 2026-12-26, Kostas, after the simplification: "also css is garbage; We need to organise it , use css modules please."
- 2026-12-26, Kostas, asked "Is 6.45 kB fine, and shall I open a new temporary public address for the phone check?": "yes"
- 2026-12-26, Kostas, after repeating the iPhone check on the final version: "its ok, anything else?", and when asked for the Android check: "mark it ready"

## Log
- 2026-12-26 — accepted from an ad-hoc request through /implement-prompt
- 2026-12-26 — /review-specs pass 1 at e36b649: FAIL, 3 blockers, 6 corrections, 0 applied
- 2026-12-26 — /fix-review pass 1: fixed B1 to B3, C1 to C6 and R1 to R5; none deferred. C5 and C6 as answered by Kostas (Decisions 4 and 5). U1 settled: `npm test` on this branch, where `src` equals 437ce87, passes 419 tests. U2 settled: the text of the option he chose is now under Human approvals. The stricter view rule was tried with oxlint 1.78.0 on a scratch file: 7 forbidden imports reported, 6 allowed ones not
- 2026-12-26 — /review-specs pass 2 at 51ca523: FAIL, 0 blockers, 2 corrections, 2 applied (one of them reported as a blocker)
- 2026-12-26 — /fix-review pass 2: fixed C1, C2 and R1 to R4 as answered by Kostas; none deferred. U1 settled: the text of the option he chose is under Human approvals. U2 is settled by the baseline build in 1.1
- 2026-12-26 — phase 1 done: comparison scripts, pure code in `src/domain`, linter, Start. The lint config is `oxlint.config.mjs`, not `.oxlintrc.json`: the JSON came to 789 lines. In oxlint 1.99.0, a pattern with exceptions (`!name`) lets the excepted imports past every other pattern, and look-around in a `regex` is not supported, so the package rule lists the forbidden packages from `package.json`. Taking out each rule in turn makes the fixtures test fail
- 2026-12-26 — phase 2 done. `diagram.ts` became `diagram-shape.ts`, because it clashes with `Diagram.tsx` on a Mac's disk. The "°" stays in the view: joined to the number, it moved by a quarter of a pixel
- 2026-12-26 — phase 3 done. Spreading props onto a plain element adds 7 kB of Solid's code, so handlers are written out
- 2026-12-26 — phase 4 done. New beside the plan: `src/device/places.ts`, `loadTle` and `stopCamera`, so that hooks hold no fetching or storage. The app's requests now start just after the first render instead of just before it
- 2026-12-26 — phase 5 done. Longest functions: `useCamera` 138 lines, `useApp` 134, `VideoSheet` 96. Main JS file 106.12 to 110.64 kB (compressed 43.31 to 45.09 kB). Not checked: real phones (AC-13), Safari
- 2026-12-26 — /ship-track: merged origin/main (pull request 16, 6 lines of CSS). Two fresh readers: spec 4 Blockers, standards 2, all fixed, details in `code-review.md`. The linter now follows the spec's tables: types from anywhere, `@solidjs/web` beside `solid-js`, a list of what a view may take from Solid, and one rule set per screen folder. Main JS file is now 110.70 kB (45.11 kB compressed)
- Known and not fixed: a view could call a hook from a subfolder without a lint error (no such folder exists). A view may take only `Show`, `For`, `Switch`, `Match`, `Dynamic` and `Portal` from Solid, so `Errored`, `Loading` or `Repeat` would first need a line in `oxlint.config.mjs`
- 2026-12-26 — shipped as a draft, https://github.com/kkatsi/overhead/pull/17
- 2026-12-26 — /verify-track, on the built app through a temporary public address, because the Wi-Fi kept the phones and the Mac apart. AC-13 holds: on the iPhone, held upright, "this one is ok", and the sheet passes; on the Android phone, "its good". Issues fixed: none
- Found, not fixed here: on the iPhone, held upright but tilted about 45° to the side, the ISS jumps about 100° from side to side. It was there before this track: `src/device/orientation.ts` differs from v1.0.0 only in two import paths. Likely cause: `absoluteAlpha` changes between the camera and the top of the phone as its reference at 45°, where the two are about 84° apart. The angle at which the iPhone itself changes is not measured yet. It gets its own pull request
- 2026-12-26 — simplified on Kostas's request (spec, decision 6). Source files without tests: 75 to 63. Lint config: 173 to 47 lines, its fixtures 266 to 77. Main JS file 110.70 to 108.00 kB (44.16 kB compressed), 1.9 kB over the baseline. The forecast no longer steps through every second of the next pass for a peak that nothing showed. Same 57 states, 23 behaviours and no new dev server warning. The phone check of AC-13 has to be repeated, because the camera code changed after it
- 2026-12-26 — CSS modules. All values were copied from the old file by a script. 57 states have the same picture, 23 behaviours are the same, no new dev server warning, and every class used exists in its module and the other way round. The main JS file is 112.57 kB (45.89 kB compressed), 6.45 kB over the baseline: the generated class names are now in the JavaScript. That is over the 5 kB of AC-11; Kostas accepted it
- 2026-12-26 — /verify-track on the final version (simplified, CSS modules), through a temporary public address: the iPhone passes. The Android phone passed on the version before the simplification; Kostas did not report a result for the final one. Still open, for its own pull request: the ISS jumps when the iPhone is tilted about 45° to the side
