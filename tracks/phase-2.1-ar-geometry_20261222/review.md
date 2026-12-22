# Review: 2.1 AR geometry

Pass 1 (full sweep) · HEAD reviewed: `48aad1a`

## Applied

None: no finding was mechanical.

## Confirmed

- The roadmap quotation, interfaces and test lists match the source. AC-1 to AC-9 map one to one to the
  tests in tasks 1.1 and 2.1. The task graph has no missing labels, unknown ids, cycles or shared files.
- Every number in the spec was recomputed independently with `Rz(α)·Rx(β)·Ry(γ)` and matches.
- Correction 1 is right: the source plan's sign puts 10° east at x 305.2 and 10° up at y 311.8 in both
  landscape poses; the spec's sign gives x 538.8 and y 78.2. The sign-flip proof in task 1.1 does fail.
- Correction 2 is right: the source plan's method reaches a dot-product error of 0.0127 on a combined ramp;
  the spec's stays below 1e-15. A heading-only test would miss it, so AC-9's combined turn is needed.
- `npm test` and `npm run typecheck` pass on the current tree (Node 24.19.0). The Vitest include pattern
  finds the new tests, CI runs on pull requests, and `origin/main` is the stated base.

## Blocker

**B1. Task 2.2 is AFK but depends on two unanswered questions.** (Stage A, open questions)
- Check: `spec.md:83-89` holds two open questions with recommendations only. `state.md` § Human approvals
  is empty.
- `plan.md:14` says "Skip either one if Kostas answers no" and is marked `AFK`.
- An unattended run cannot tell "no answer yet" from "yes". It would edit the shared plan and the 2.2
  acceptance gate in the roadmap on a guess. Which files it changes depends on the answers.
- Tasks 1.1 and 2.1 do not depend on the answers.
- Precedent: track 1.1, pass 1, B1 (`a543803`) was the same defect.
- Needed: Kostas's answers, written into `spec.md` as decisions and logged in `state.md`, with the condition
  removed from task 2.2. Question 2 should be reworded first, because of C1.

## Correction

**C1. The landscape phone check recommended in Open question 2 cannot detect the error it is meant to
catch.** (Stage A, promise without a mechanism; Stage B, reason 1)
- `spec.md:88-89` recommends adding "in portrait and landscape" to row 2.2, because "A wrong angle would
  otherwise surface only in 3.2".
- Task 9, step 5 of the source plan says `debug.html` shows "the live heading, β, γ, accuracy, and az/el of
  the camera's forward vector". Row 2.2 checks only heading and horizon elevation.
- `screenAngleDeg` rotates the axes **about forward**, so forward never changes. In the reviewer's script,
  forward is (0, 1, 0) for both landscape poses with either sign. Only `up` and `right` differ: `up` is
  (0, 0, 1) with the right sign and (0, 0, −1) with the wrong one.
- Result: the landscape check would pass with the image upside down, and the error would still surface only
  in 3.2. `spec.md:69-71` leans on the same idea.
- Fix: the debug page must also show something that depends on the angle. The smallest option is the
  elevation of `pose.up`: with the phone upright it reads about +90° when right and −90° when wrong. The row
  2.2 text should name that reading.
- This also needs an edit to Task 9, step 5. Task 2.2's proof currently forbids it ("changes only Tasks 7
  and 8 and rows 2.1 and 2.2"), so the task text and the proof must both widen.
- The landscape check still has some value for heading. Only the stated reason is wrong.

## Overspecified

None.

## Recorded

**R1. Two behaviours are specified but no criterion proves them.** (Stage A, check 2)
- `edgeAngleDeg` direction: `spec.md:44` fixes 0 as right and 90 as up, but AC-4 asks only for a finite
  value. An implementation with the vertical sign flipped passes all nine criteria.
- `onScreen` false for a target in front of the camera but outside the viewport: Task 7, step 3 requires it,
  but AC-4 tests only a target behind.
- Cost: a mistake in either would first show in 3.2 (edge arrow) or 1.2 (lock). The instructions are explicit
  and the source has the same gap, so the risk is low.
- Cheap fix if wanted: one assertion each in `src/ar/project.test.ts`.

**R2. The `spec-paths` "missing" entries mislead nobody.** (From the brief)
- `src/ar/pose.ts`, `src/ar/project.ts` and `src/ar/smooth.ts` are created by this track. `pose.ts` in
  `plan.md:9` is shorthand for the first. `debug.html` is named only as out of scope.

## UNVERIFIABLE

**U1. Whether `screen.orientation.angle` is 90 with the phone's top to the left, on iPhone Safari and
Android Chrome.** (Stage A, check 2)
- The spec states this openly at `spec.md:69`. No unit test can settle it.
- What would resolve it: both phones in landscape, with a page that shows `screen.orientation.angle` or the
  elevation of `pose.up` (see C1).

Not checked: `npm run build` (it writes `dist`), and Node 22, which CI uses.

Verdict: FAIL
