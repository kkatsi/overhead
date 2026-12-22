# Review: 3.2 Camera view and overlay

Pass 1 at cdad288d6c09ac11d9a764c9ea48df1004e19594. One fresh reader (`kk:spec-reviewer`), full sweep. Findings keep the
reader's own text.

## Applied

1. **O1**, `spec.md` Rules. Before: "Board values: icon 104 × 52, solid ring 1.5 px accent, …". After: only "New colours
   become tokens in `src/ui/tokens.css`."
2. **R2**, `plan.md` 2.1. Before: "a screen large enough for all 12". After: "a square screen, so all 12 are in view".
3. **R3**, `plan.md` 3.1 proof. Before: "AC-12 to AC-15 hold". After: "AC-12 to AC-14 hold and the readings are in
   `state.md`".
4. **R5**, `plan.md` 3.2. Added: "Task 9 gets the new `getUserMedia` call".

## Blocker

None.

## Correction

**C1. Decision 5 (1920 × 1080) breaks the condition the 65° projection rests on, in portrait with browser bars showing.**
- Stage B, reasons 1 and 2 (AC-5, AC-12; reuse of `project`/`focalPx`).
- Spec § Rules, Camera image: 65° on the long side "holds while the picture is cropped on its short side only". `focalPx` uses only the element's w and h, never the picture's shape.
- With `object-fit: cover`, a 16:9 picture is cropped on its long side whenever the portrait view is less than 1.78 times as tall as it is wide. A 4:3 picture reaches that only below 1.33.
- Calculated scale error:

| View | 16:9 | 4:3 |
|---|---|---|
| 390 × 844 | 0% | 0% |
| 390 × 664 | 4.4% | 0% |
| 375 × 553 | 20.6% | 0% |

- The last two sizes are my estimate of Safari with its bars on a normal and a small iPhone, not measured. The error is zero at the screen centre and grows towards the edges.
- The headless checks at 390 × 844 and 844 × 390 cannot show it. It would surface only at AC-12, which orders a stop and re-plan.
- Fix: ask for an ideal 4:3 size (for example 1920 × 1440), or take the field of view from the drawn picture size. This changes a decision Kostas approved, so he should confirm it.

**C2. The callout has no placement rule, and the board's coordinates fail on both test phones.**
- Stage A, check 1 (Decision 4 → 2.3), then Stage B, reason 1.
- The spec gives a full rule for the arrow box and none for the callout. The board line starts at (268, 420), which is 94.5 px from the aim point, just outside the board's 88 px ring.
- Android always reports null accuracy. `view.ts` turns that into 15°, which is 177 px clamped to 150. The iPhone read 10° in 2.2, about 117 px. So on both phones the line starts inside the dashed ring.
- Lock also allows the icon to sit 70 px from the aim point. At 70 px below, the solid ring's bottom edge is at y = 500 and the chip's top is at 480, so they overlap.
- Fix: state whether the callout follows the icon or stays fixed, where the line starts relative to `ringRadiusPx`, and where the chip goes in portrait and landscape. Add an acceptance criterion: no AC covers the chip, only the line's colour (AC-8).

**C3. `IssIcon(props: { day: boolean })` cannot carry the accessible names the spec requires.**
- Stage A, check 3, then the boards (reason 1).
- § Rules: "The icon carries the accessible names on the boards." The boards have three: "International Space Station" (`Locked`, `Shadow`, `Landscape`), "…, not visible" (`LockedDim`), "…, below the horizon" (`Below`).
- `day` is false both for `Locked` and for `Below`, so the interface can't tell them apart. As written, a screen reader never hears "below the horizon", which is the state most of the day.
- Fix: pass the label or the mode, or say that `Camera` owns the name.

**C4. Granting access while the orbit loads, and the orbit then failing, has no defined outcome.**
- Stage A, check 1, then `src/main.tsx` and `src/device/tle.ts` (reason 1).
- Decision 2 says: "If the orbit is still loading, the view opens when it arrives." `getTle` can throw `no-orbit` after its 10 s timeout, and `loadOrbit` then sets `'failed'` with no retry.
- The camera is already live by then. "In both cases the camera is released" covers only location and motion, and 1.3's proof covers only "each refusal". A literal implementation leaves the camera on behind Start.
- The waiting line "Getting your location." is also untrue once the location has arrived and only the orbit is missing.
- Fix: one sentence in Decision 2 (release the camera; Start shows its orbit error), a line for the orbit wait, and the case in 1.3's proof.

## Overspecified

**O1. § Rules, "Board values".** Stage A, check 7. Icon size, stroke widths and dash patterns repeat the boards, and 1.3 and 2.3 are already proved against those boards. Cut them from `spec.md`. Keep "New colours become tokens in `src/ui/tokens.css`". The owning tasks are 1.3 and 2.3.

Applied.

## Recorded

R2, R3 and R5 are applied. R1, R4, R6 and R7 are open and do not gate.

**R1. The trail is hidden under the icon most of the time.** Stage A, check 2, then calculation. On the fixture orbit at 390 × 844, 60 s of travel is 245 to 294 px during a pass, but 22 to 32 px at the three below-horizon times I sampled. Over 48 h it stays within the 70 px ring 94% of the time. The source fixes 60 s, so this is a limit, not an error. Cost: 2.3's "matches board `Below`" can't hold for the trail, which the board draws from outside the ring. Add it to Known limits and exempt the trail from that comparison.

**R2. 2.1 says "a screen large enough for all 12", but size doesn't help.** Stage A, check 2, then `focalPx` (reason 2). It scales with the screen, so the view is always 65° on the long side; only shape matters. A 390 × 844 view is 16.4° to each side, while the ISS moves 20° to 24° in 60 s during the fixture passes. A square screen works (32.5° each way). AC-1 is reachable. Cost: a few minutes of confusion.

**R3. 3.1's proof includes AC-15, which needs the pull request.** Stage A, check 2. The pull request exists only after `/ship-track`. Suggested wording: "AC-12 to AC-14 hold, and the readings are in `state.md`".

**R4. 2.3's "nothing leaves the screen at 320 × 600" is not literally reachable.** Stage A, check 2. A ring of up to 150 px around an icon away from the centre must cross the edge of a 320 px screen. Limit it to the arrow, its label and the callout.

**R5. Task 9 of the source plan goes stale.** Stage A, check 1. It gives the exact call `getUserMedia({ video: { facingMode: 'environment' } })`, which 1.2 changes. 3.2 doesn't list Task 9, and its proof allows only the listed places. Add Task 9 to 3.2.

**R6. Speed rounding is not stated.** Stage B, reason 1. The board shows "27,600 km/h"; real values on the fixture orbit are 27,580 to 27,607. Without a rule, `formatSpeed` shows "27,593 km/h". Say "to the nearest 100" if the board's look is wanted.

**R7. Two things an implementer can miss.** Stage B, reasons 2 and 3.
- `../tasks/lessons.md` in `CLAUDE.md` doesn't resolve from the worktree. The file is `/Users/kostas/Desktop/personal/tasks/lessons.md`.
- The spec doesn't say the video needs `autoplay muted playsinline`, which `debug.html` already uses. As far as I know, an iPhone won't play the camera inline without them, and headless Chrome won't reveal it.

## UNVERIFIABLE

**U1. Whether each phone's 1920 × 1080 mode still covers 65° on its long side.** Phones can crop the sensor differently per video mode. This needs both phones; AC-12's check near a screen edge is the right test, once C1 is settled so the two errors don't mix.

## Confirmed

**Stage A**
- **Promise to task:**
  - AC-1 is 2.1, AC-2 is 1.1 and AC-3 is 2.2.
  - AC-4, 5, 6 and 10 are 1.3. AC-7 and 9 are 2.3. AC-8 and 11 are 1.3 and 2.3.
  - AC-12 to 14 are 3.1. AC-15 is 3.1 plus § Ship and after.
  - Decisions 2, 3 and 5 are 1.2 and 1.3. Decision 4 is 2.2 and 2.3.
- **Graph:** every task has `blocked-by` and exactly one of AFK/HITL. All ids exist and there is no cycle. Every pair of tasks that writes one file has a path: `overlay.ts` 1.1→2.1→2.2, `camera.tsx` and `tokens.css` 1.3→2.3. Phase 1 ends in observable behaviour. No unforced edge.
- **Fidelity:**
  - The Kostas quote matches `state.md` § Human approvals.
  - AC-13 and AC-14 match row 3.2 and the readings moved from 2.2 (its AC-12, and AC-11 for Android).
  - +1.0°, −10.2°, 69.9°, "about 6°" and "about 35°" match the 2.2 log.
  - Moving `places` and the per-minute prediction to 3.3 is declared, and 3.2 records it.
- **Open questions:** none left.

**Stage B**
- **Copy:** "Getting your location.", "We need your location to place the ISS in your sky.", both callout texts and "ISS off-screen" match the boards.
- **Reused functions:** `IssState` has `altKm`, `rangeKm` and `speedKmS`, so the callout has its data. `deriveView` gives a null reason below the horizon, so AC-8 yields the night icon there, as on board `Below`. `notVisibleReason: 'shadow'` also gives the night icon, as on `Shadow`.
- **Arrow box:** x = w − 46 and y = 0.63 h reproduce the arrow centres on `Searching` and `SearchingDown`. In landscape the box clears the top bar and the card. The turn of 90 − `edgeAngleDeg` is right for `project`'s convention (0 right, 90 up).
- **Solid 2:** `onSettled` with a returned clean-up is the documented form (`CHEATSHEET.md` lines 137-156).
- **Project Rules:** the pure helpers take values, not browser objects. `navigator.vibrate` and the camera stay in `src/ui`. No new dependency.
- **HITL:** 3.1 needs real phones outdoors, so its label is right.

## Not checked

I did not run `npm test`, the typecheck, the build or a browser. I did not read the boards outside this track's scope, or the `design-taste-frontend` skill.

Verdict: FAIL
