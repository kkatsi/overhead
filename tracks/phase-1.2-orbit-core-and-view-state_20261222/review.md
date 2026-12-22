# Review: 1.2 Orbit core and view state

Pass 2 (all of Stage A; Stage B on the sections rewritten since pass 1) · HEAD reviewed: `bd2e9ad`
Pass 1 (at `19ba10e`: FAIL, B1, B2 and C1) is in this file's history.

## Applied

Both only restate Decisions 1 and 2, so no decision changed.

- **R1**, `spec.md` § Known limits. Before: the limit covered only "visible" shortly before a predicted `start`.
  After: it adds "It can also say "visible" in a window under 60 s that was never predicted (Decision 1)."
- **R2**, `plan.md` task 3.2. Before: "during a pass `nextVisiblePass` returns `start` equal to now". After:
  "during a pass, while at least 60 s remain, `nextVisiblePass` returns `start` equal to now".

## Blocker

None.

## Correction

None.

## Overspecified

None.

## Recorded

Both are applied above, and kept here in the reviewer's words. Line numbers are those of `bd2e9ad`.

**R1. "Known limits" leaves out a mismatch that the 60 s minimum adds.** (Stage A check 3, confirmed in Stage B, reason 1)
- Check: compared `spec.md:128-129` with AC-11 and the visible-window rule at `spec.md:80-82`.
- Output: the limit covers only "visible" shortly before a predicted `start`. AC-11 has no minimum length, so `mode` is also `visible` in a window under 60 s that was never predicted. Heraklion on 2026-12-25, 04:57:15Z to 04:57:49Z, is one.
- Cost: the app can say "visible" for a pass it did not announce. This follows from Decision 1 and changes nothing the implementer does. One more clause in "Known limits" would cover it.

**R2. The Task 14 note in task 3.2 is slightly too broad.** (Stage A check 3, confirmed in Stage B, reason 1)
- Check: compared `plan.md:19` with Decision 2 and AC-15.
- Output: the note says "during a pass `nextVisiblePass` returns `start` equal to now". With under 60 s left it returns the next pass instead. From 2026-12-27T04:58:00Z my run gave the 2026-12-28 pass.
- Cost: someone building 3.4 from the note alone could treat `start` equal to now as the test for "pass under way", and the desktop would show the next pass during the last minute. Adding "while at least 60 s remain" fixes it. No effect on this track's code.

## UNVERIFIABLE

None.

## Confirmed

- **Pass 1 findings:** B1, B2, C1, R1 and R2 are all applied. Kostas's quote matches `state.md` word for word, and both decisions keep what he accepted.
- **Fixture windows:** recomputed with Skyfield 1.55, all three match `spec.md`.
- **AC-6, AC-7 and AC-15 are reachable:** a `satellite.js` run with task 2.2's rules skips 2026-12-25 and returns the 2026-12-27 pass with `maxElDeg` 22.64. From 04:57:00Z that pass starts at `from`; from 04:58:00Z the 2026-12-28 pass comes back. Tromsø and Tórshavn are `null` in June, and Tórshavn has a 199 s pass in December.
- **Correction 3:** a 30 s scan missed the 2026-12-29 window for 5 of 30 start offsets. A window of 60 s always contains a sample.
- **Decision 2's board claims:** the next-pass block is in `Desktop`, `Below`, `LockedDim`, `NoPass` and `Shadow`, and not in `Locked`.
- **Graph and open questions:** the graph is sound, and no question is open.

Not checked in this pass: text unchanged since pass 1 (AC-1 to AC-5, AC-8 to AC-14, reference rows), and the 300 ms limit inside Vitest, which task 2.2's proof covers.

Verdict: PASS
