# Review: 2.1 AR geometry

Pass 2 (all of Stage A; Stage B on the sections rewritten since pass 1) · HEAD reviewed: `8a6057b`
Pass 1 (at `48aad1a`: FAIL, B1 and C1) is in this file's history at `6264162`.

## Applied

None: no finding was mechanical.

## Confirmed

- **B1 is fixed.** `spec.md` § Decisions holds both answers, `state.md` logs Kostas's words, and task 2.2 no
  longer has a condition.
- **C1 is fixed.** Decision 2 gives the right reason, and task 2.2 orders the edits to Task 9 step 5 and row
  2.2, with its proof widened to match.
- Every edit task 2.2 orders falls inside its allowed list. The wrong sign appears only in Task 7 of the
  source plan, so nothing else is left stale.
- The `pose.up` claim is right, computed for all three poses: +90° with the right sign, and −90° in both
  landscape poses with the wrong one. The camera's elevation is 0° throughout. A browser that swaps 90 and
  270 reads −90°, and an angle stuck at 0 reads 0°. A compass error does not change the reading.
- The task graph, fidelity to the source, promises and criteria hold. No new dependency, and no browser API
  in `src/ar`.

## Blocker

None.

## Correction

None.

## Overspecified

None.

## Recorded

**R1. A failed landscape reading would fall under "stop and rethink".** (Stage B, reason 1)
- Check: row 2.2 (`prd/README.md:18`) ends its phone check with "If not, stop and rethink". Task 2.2 adds the
  `pose.up` check to that same phone check.
- In Task 9 step 5, "stop and rethink the product" applies only when a phone cannot get within 15°. A −90°
  reading is a sign or angle mapping bug, not a product risk. Neither text says what to do about it.
- Cost: whoever does 2.2 could read a small fix as a stop signal. Low risk.
- Cheap fix if wanted: have task 2.2 also add to Task 9 step 5 "if it reads −90° or 0°, fix the screen angle
  before continuing".

**R2. Compass heading in landscape is still first checked in 3.2.** (Stage B, reason 1)
- Check: the ordered text for row 2.2 covers only `pose.up` elevation in landscape, and that reading does not
  depend on α. A wrong iPhone α in landscape would still pass.
- The spec does not claim otherwise; Decision 2 speaks only of a wrong angle.
- Cost: a landscape-only heading error would surface in 3.2, whose "Done when" names landscape.

**R3. Pass 1's R1 still stands.** (Stage A, check 2)
- No criterion proves the direction of `edgeAngleDeg`, or `onScreen` false for a target in front but outside
  the viewport. AC-4 (`spec.md:20`) is unchanged.
- It was accepted as Recorded in pass 1, so this is not an unapplied fix. The cost is the same: a mistake
  would first show in 3.2 or 1.2.

## UNVERIFIABLE

**U1. Whether `screen.orientation.angle` is 90 with the phone's top to the left, on iPhone Safari and
Android Chrome.** (Stage A, check 2)
- Reason: it needs real phones. `spec.md:69-70` says so and assigns it to roadmap 2.2.
- What would resolve it: the `debug.html` check in 2.2, in both landscape directions. It does not block this
  track, because the unit tests pass the angle in directly.

Not checked in this pass: `npm test`, `npm run typecheck`, `npm run build`, and the smoother figures, which
pass 1 confirmed and which have not changed.

Verdict: PASS
