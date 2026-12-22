# Code review: 1.2 Orbit core and view state

Diff read: `origin/main...HEAD` at `d923074`

## Spec

**Blockers: none. Pass.** Read `origin/main...HEAD` at d923074.

I ran `npm test` (9 files, 91 tests), `npm run typecheck` and `npm run build`; all are green. I ran three rounds of throwaway probes (`src/orbit/review.probe.test.ts`). All passed and all are deleted; `git status --porcelain` is empty.

### Checked: acceptance criteria

- **AC-1**: `issState` in `src/orbit/iss.ts`. Test `issState matches Skyfield at $at`, all four rows, with the spec's tolerances and speed bounds.
- **AC-2**: `propagateAt` in `iss.ts` throws `propagation failed`. Test `issState throws when the orbit can no longer be propagated`. A probe confirmed `propagate` really returns `null` for the test's 2040 date.
- **AC-3**: `sunElevationDeg` in `src/orbit/sun.ts`. Test `sunElevationDeg is within 1 degree at midsummer noon`. Probe value: 78.08.
- **AC-4**: `isSkyDark`, sun strictly below −6°. Test `isSkyDark is true at night and false at midday`, both spec times.
- **AC-5**: `isIssSunlit`, `shadowFraction` < 0.5. Test `isIssSunlit matches Skyfield at $at`, all four rows. `rsun` is passed in AU, which matches the `satellite.js` source.
- **AC-6**: `nextVisiblePass` and `describePass` in `src/orbit/passes.ts`. Test `next visible pass matches Skyfield and skips a window under 60 s`.
  - Probe values: start 04:56:02.8, peak 04:58:34.8, end 04:58:35.6, max 22.63°.
- **AC-7**: Tests `returns null in Tromsø midsummer…` and `returns null in Tórshavn midsummer…`; the second also checks the December pass.
  - With `isSkyDark` forced to true, a probe got a Tórshavn June pass while Tromsø stayed `null`. So the Tórshavn test does guard the sky-dark check.
- **AC-8**: `nextRise`. Test `nextRise matches Skyfield`. Probe: 00:47:10.3 against 00:47:10.
- **AC-9**: `nextRise`. Test `nextRise returns null in Longyearbyen`.
- **AC-10**: `nextSunlit`. Test `nextSunlit is now in sunlight, otherwise the end of the shadow`. Probe: 18:04:19.4 against 18:04:20.
- **AC-11**: `deriveView` in `src/state/view.ts`. Seven-row mode and reason table in `view.test.ts`, including el 0 and −0.1.
- **AC-12**: `ringRadius` in `view.ts`. Test `accuracy %s gives a ring of about %s px`.
  - Probe: 5° gives 88, 12° gives 140.8, and 24°, `null` and `Infinity` give 150. 90° and 180° give 150; −1 gives 88.
- **AC-13**: `aimPoint`, `LENS_RADIUS_PX` and `locked` in `view.ts`. Tests cover the aim point in both orientations, lock at several accuracies (inside, outside, diagonal), and off screen.
- **AC-14**: `showCalibrate` in `view.ts`. Test at 20, 20.1, `Infinity` and `null`.
- **AC-15**: `nextVisiblePass`. Tests `a pass already under way starts now` and `a pass with under 60 s left gives the next one`.
  - Probe: from 04:57:00, start equals `from` exactly. From 04:58:00, it returns the 2026-12-28 pass.

Extra probe on the pass rules: I compared `nextVisiblePass` with a 1 s brute-force scan. It used four observers (Heraklion, London, Sydney, and one on the equator) and shifted start times across four days. Every compared start and end agreed within 2 s.

### Checked: plan tasks marked `[x]`

- **1.1**: `scripts/fixtures.py`, `.gitignore`, `fixtures.ts`, `types.ts`, `iss.ts` and `iss.test.ts` are in 6e47d8d. I ran the script: it reproduces every reference row, the first rise, the first sunlight and the three windows in `spec.md`. `L1` and `L2` are unchanged. `.venv` and `de421.bsp` are ignored.
- **2.1**: `sun.ts` and `sun.test.ts` are in 6b7333f.
- **2.2**: `passes.ts` and `passes.test.ts` are in c09d11b. The scan is 30 s (10 s for `nextSunlit`), with bisection to 1 s and the 60 s minimum. One 10-day scan took about 25 ms, against the 300 ms limit. The `iss.ts` change is logged as a deviation in `state.md`.
- **3.1**: `view.ts` and `view.test.ts` are in 1a1bfa3. It reuses `focalPx` and `Projection`.
- **3.2**: Corrections 1 to 5 and Decisions 1 and 2 are in plan Tasks 2, 4 and 10 and Review Focus item 4. The Task 14 step 2 note, the product-spec 60 s minimum and the roadmap 1.2 row are also there. Nothing else in `docs` or `prd` changed.

### Checked: rulings and scope

- Decisions 1 and 2 are both honoured.
- No new dependency; `package.json` and the lockfile are untouched. No browser APIs in `src/orbit` or `src/state`. Nothing from Out of scope was added.
- The two tests the plan did not name, and the choices to lock at exactly 70 px and use the portrait aim point on a square screen, are recorded in `state.md`.

### Noted, not a Blocker

- `describePass` samples each second from `start`, so the exact `end` instant is usually not sampled. When a pass is cut short, `peak` can land up to 1 s before `end` (0.8 s for the 2026-12-27 pass). The spec says `peak` "can equal `start` or `end`" and the plan says "edges included". The gap is within the 1 s edge refinement and far inside AC-6's 60 s, so I did not raise it.

### Not checked

- House rules, which belong to the other reader.
- The state log's claim that every rule in `passes.ts` was removed in turn. I repeated only the sky-dark one.
- The red-first order, which the commits cannot show.

## Standards

**Blockers: none. Pass.** Diff `origin/main...HEAD` (HEAD d923074), 19 files.

### Checked

**Rule files read**
- `CLAUDE.md` Project Rules
- `docs/superpowers/plans/2026-12-22-overhead.md` Global Constraints
- the track's `plan.md`, and `spec.md`, which `plan.md` names for values and rules
- I did not read `CONSTRAINTS.md` or `context/`; the brief says the repo has neither.

**Rules that had something to apply to**
- **"Orbit, AR and state code stays pure and tested; browser APIs only in `src/device` and `src/ui`" (`CLAUDE.md`)**: holds. A grep for `window|document|navigator|localStorage|fetch(|performance|console` over `src/orbit` and `src/state` matched only the word "window" in comments and a test title. `iss.ts`, `sun.ts`, `passes.ts` and `view.ts` each have a test file.
- **"Runtime dependencies only: `satellite.js`, `@fontsource/unbounded`, `qrcode-generator`" (Global Constraints)**: holds. `package.json` and `package-lock.json` are not in the diff. Skyfield is used only by `scripts/fixtures.py`, which is run by hand; `plan.md` 1.1 names it.
- **Privacy, "Location never leaves the device"**: holds. The new `src` code makes no network call and stores nothing.
- **Secrets**: none in the changed code or docs I read. `.venv` and `*.bsp` are ignored.
- **House patterns and reuse**: `view.ts` reuses `focalPx` and `Projection` from `src/ar/project.ts`. Orbit maths comes from `satellite.js`.
- **Cross-feature imports**: `src/state/view.ts` imports from `src/ar` and `src/orbit`. `spec.md` Interfaces requires the `src/ar` reuse, and no written rule forbids either import. Not a finding.
- **Public exports**: none changed or removed. `toGeodetic` and `propagateAt` in `src/orbit/iss.ts` are exported beyond the spec's interface list. Both are used, in `sun.ts` and `passes.ts`.
- **Unused code**: none found. Every new export has an importer except the types `Mode` and `View`, which the spec's interface lists.
- **Unbounded scans**: `nextVisiblePass` and `nextRise` limit the search for a start by `days`. The scans for a window's end, the current set, and `nextSunlit` have no limit. Each waits for a state that ends within an orbit, and failed propagation throws, so I do not count this as a finding.
- **Tests that would pass if behaviour broke**: none found by reading.
  - The Tromsø test does not exercise the sky-dark check. The spec, plan and test title say so, and the Tórshavn test covers it.
  - `isSkyDark`'s own test uses only deep night and midday. The Tórshavn midsummer test guards against a looser threshold: the spec says the sun stays above −4.7° there.
- **Docs scope (`plan.md` 3.2)**: the edits under `docs` and `prd` match the places the task lists.

**Nothing in the diff to apply these to:** design tokens, colours, type, radii, UI copy, accessibility, HTML or URL sinks, loading/empty/error views, forms, data fetching, component props.

**Not done:** I read the tests but did not run or mutate them, and did not run `scripts/fixtures.py`. In the track folder I read only `plan.md` and `spec.md`, not `review.md` or `state.md`. Spec delivery was not judged.

Verdict: PASS
