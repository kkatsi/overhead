# Review: phase-3.5-glass-lens_20261223

Pass 1 at `13ff6d6`, 2026-12-23. One fresh reader (`kk:spec-reviewer`): all of Stage A, then Stage B over the whole worklist.

## Applied

1. **From R2.** `plan.md`, introduction.
   - Before: "read the shared `tasks/lessons.md` that `CLAUDE.md` points to"
   - After: "read the shared `../tasks/lessons.md` that `CLAUDE.md` points to (relative to the main checkout, not to this worktree)"

## Blockers

**B1. Stage A, check 4 (fidelity). The product spec's fallback ruling is quoted without its conditions.**
- Check: `spec.md:126` against `docs/superpowers/specs/2026-12-22-overhead-design.md:119-120`.
- Output, original: "Fallback: solid dark panels and a plain ring **when WebGL is unavailable, the browser reports reduced transparency, or the lens drops frames**."
- Open question 1 quotes only "solid dark panels and a plain ring" and presents it as a reduced-transparency matter. AC-7 and task 2.3 then make panels solid for reduced transparency only. With no WebGL or slow frames, the panels keep their blur, which the approved design rules out. Kostas is not told that, and 3.1 would rewrite the product spec to match.
- Fix: quote the full sentence in Open question 1 and ask about all three cases. If the answer is "all three", a media query alone can't do it: 2.2 or 2.3 also needs a class set from `camera.tsx`. If it is "reduced transparency only", list it as a deliberate change to the product spec.

**B2. Stage A, reviewer contract (Open questions). Four questions are unanswered.**
- Check: `spec.md:122-132` and `state.md` § Human approvals. Output: the approvals section is empty, and `plan.md:3` says "Tasks 2.1 to 2.3 assume the recommended answers".
- "No" to question 1 deletes task 2.3 and AC-7. "No" to 2 or 4 changes `createFrameWatch`, AC-2 and AC-6. Question 3 can stay a starting value, because it is tuned on the phones, but Kostas should agree to that.

**B3. Plan as a graph: 2.3 must prove AC-9 "over all states" but is not blocked by 2.2.**
- Check: `plan.md:23-24` against AC-9 (`spec.md:32`, "in any state above"). Output: 2.3 is `blocked-by: 1.2`. The states `?nolens`, lost context and slow frames are built in 2.2.
- The graph allows 2.3 to run before or beside 2.2, when those states don't exist. Nothing later repeats the check: 2.2 proves only AC-6, tests and typecheck, and 3.1 runs only tests, typecheck and build. Running the tasks in file order hides the problem.
- Fix (author's choice): add 2.2 to 2.3's `blocked-by`, or move the AC-9 sweep to 3.1, which is already blocked by both.

## Corrections

**C1. Stage A, check 4. The "Done when" for the fallbacks on the phones is only partly covered.**
- Check: `prd/README.md:26` against AC-10, AC-11 and `plan.md:32-35`. Output, roadmap: "On both phones the magnified area lines up behind the ring; fallback works with `?nolens`, reduced transparency and < 45 fps".
- `spec.md:45` itself reads this as "on both phones". AC-11 checks only `?nolens` there. The slow-frame fallback on the iPhone appears only as a remark in the plan's "Ship and after", not as a criterion. On Android, neither slow frames nor reduced transparency is mentioned. Task 3.1 rewords the row for reduced transparency only.
- Risk: the row is marked Done with the 45 fps part proved only in headless Chrome.
- Fix: add the Low Power Mode check to AC-11. State that slow frames on Android are proved in Chrome only, and include that in 3.1's rewording.

## Overspecified

None.

## Recorded

**R1. Stage A, check 2.** A gap over 500 ms starts a new window (`spec.md:96`), so a page running below 2 fps never reports too slow. Cost: the lens stays on in a case where the app is unusable anyway.

**R2. Stage B, reason 3.** `plan.md:6-7` sends the implementer to "the shared `tasks/lessons.md` that `CLAUDE.md` points to". CLAUDE.md says `../tasks/lessons.md`, which does not resolve from the worktree (`ls .worktrees/ai/tasks`: "No such file or directory"). Cost: a short search, or a skipped mandatory read. Applied above, relative to the main checkout, because the repo is public and an absolute path would name a private folder.

**R3. Stage A, reviewer contract.** `spec.md:50` (389 tests, 102.64 kB) was not re-run. It affects no task, only the size comparison in the pull request.

## UNVERIFIABLE

**U1. Stage A.** That a current iPhone caps `requestAnimationFrame` at 30 fps in Low Power Mode (`spec.md:47-49`). The spec itself says "not checked on a current iPhone". Open question 2 and the plan's iPhone fallback check rest on it. Resolved by: the iPhone, in `/verify-track`.

**U2. Stage B, reason 1 (AC-6, C1).** Whether any Android system setting makes Chrome report reduced transparency. The compat data says Chrome for Android has the media feature, not what switches it on. Resolved by: the Android phone. If a setting exists, the fallback can be proved on a real phone.

## Confirmed

- **Promise and mechanism:** every promise has a task, or `/verify-track` for AC-10 and AC-11 (but see B3).
- **Reachability:** AC-8 opens the view 20 times, above Chrome's usual limit of 16 live WebGL contexts, so the check can fail.
- **Optics:** the formula rises steadily and equals 1 at the rim, so there is no step. It is radial, so a line through the centre stays straight.
- **Graph:** all ids exist, there is no cycle, and tasks that share a file have a path between them. Phase 1 ends with a visible lens.
- **Corrections to the source plan:** all four match the text of Task 15. `CLAUDE.md` requires the move to `src/ui`.
- **Reuse:** `onScreen()` excludes calibrating and off screen, but not below the horizon or a missing camera. AC-5 covers both.
- **`AppContext.lens`:** the only place that builds the context is `setFound` in `src/main.tsx`, which is in 2.2's file list.
- **Boards:** all four have the same lens shadows, and `LockedDim` adds the 22% white. The spec lists them all.
- **AC-7:** every glass surface takes its look from three tokens, so `tokens.css` is enough for the media query.
- **`?raw`** is typed by `vite/client`, which `tsconfig.json` loads.
- **Safari** has no `prefers-reduced-transparency` in MDN's compatibility data.

Not checked: no tests, build or browser were run. The largest risk left is WebGL speed on the real phones, which only AC-11 covers.

Verdict: FAIL
