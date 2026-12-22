# Review: 1.2 Orbit core and view state

Pass 1 (full sweep) · HEAD reviewed: `19ba10e`

## Applied

None: no finding was mechanical.

## Blocker

**B1. Open question 1 (minimum window length) is unanswered, and AC-6 depends on it.** (Stage A, checks 2 and Open questions)
- Check: read `spec.md:31-32` and `spec.md:136-140`, `plan.md:9` and `plan.md:14`, and `state.md` § Human approvals.
- Output:
  - AC-6 says "Which pass that is depends on Open question 1".
  - Task 1.1 prints "the first visible pass by the rule Open question 1 settles". Task 2.2 has no scan step without the answer.
  - Human approvals is empty.
- Effect: the fixture, the AC-6 test and the scan step (30 s or 10 s) would all be guesses.
- Facts for whoever answers. Both candidates are real, in Skyfield and in `satellite.js`:

| Pass | Length | Highest elevation |
|---|---|---|
| 2026-12-25T04:57:15Z | 34 s | 10.97° |
| 2026-12-27T04:56:03Z | 152 s | 22.63° |

- The recommendation is sound: any window of 60 s or more contains a sample of a 30 s scan.
- If the answer is yes, the rule must also move into AC-6 and the "Rules" list. `spec.md:75` currently defines a window with no minimum.

**B2. Open question 2 (`from` inside a pass) is unanswered.** (Stage A, Open questions)
- Check: `spec.md:141-143` and `plan.md:14`.
- Output: task 2.2 must write a test for "a `from` inside a pass as Open question 2 settles". No AC states the behaviour.
- Effect: the test has no expected value. Once answered, the behaviour needs an AC or a line in "Rules".

## Correction

**C1. The reason given for that recommendation is false for the desktop view.** (Stage B, reason 1, sent by Open question 2)
- Claim, `spec.md:143`: "the screens do not show the next pass while the ISS is visible".
- Check: read `design/boards/Desktop.dc.html` and Task 14 in `docs/superpowers/plans/2026-12-22-overhead.md`.
- Output:
  - The Desktop board always has a "NEXT TIME YOU CAN SEE IT / Thu 19:42 · in 2d 7h" block.
  - Task 14 lists `nextVisiblePass` among what it consumes, and names no per-mode variant.
  - The phone boards support the claim: `Locked` has no such block, while `LockedDim`, `Shadow`, `Below` and `NoPass` do.
- Effect: with the recommended answer, the desktop readout during a pass gets `start` equal to now, so its countdown reads zero. Kostas would be answering from a wrong premise.
- Fix: correct the sentence, and either leave the desktop wording to 3.4 by name or let it affect the answer.

## Overspecified

None.

## Recorded

**R1. Task 3.2 leaves some Task 4 text in the source plan out of date.** (Stage A, check 4)
- Check: compared Task 4 steps 1 and 3 with `spec.md:75-76`, AC-6, AC-10 and `plan.md:14`.
- Output, two differences missing from "Corrections to the source plan":
  - The source says `peak` is "the highest-elevation sample inside the visible window". The track finds it in the refined window, edges included.
  - The source tests `nextSunlit` as "a time within 40 min" and does not test `end`. The track checks both within 60 s of Skyfield.
- Task 3.2 applies only Corrections 1 to 4, and its proof allows only those places to change.
- Cost: the source plan stays slightly stale. This track is unaffected, because `plan.md:4` says `spec.md` wins.

**R2. A yes to Open question 1 also changes the product spec's definition.** (Stage A, check 4)
- Check: `docs/superpowers/specs/2026-12-22-overhead-design.md`, "Next pass = visible passes only: observer's sky dark, ISS sunlit, peak elevation ≥ 10°".
- Output: it has no minimum length, and task 3.2's file list does not include this file.
- Cost: the product spec and the code would differ by one clause. Adding the file to 3.2 would avoid that.

## UNVERIFIABLE

None.

## Confirmed

- **Stage A:** every promise maps to a task. Every AC except AC-6 has a test file and an input that can pass. The interfaces match Tasks 2, 3, 4 and 10, apart from two parameter names in `deriveView`. The roadmap's tolerances are kept. The task graph has no cycle, no shared file without an edge, and a first phase that proves AC-1 and AC-2.
- **Numbers, recomputed:** Skyfield 1.55 gives the same reference rows, first rise, first sunlight and both visible windows as `spec.md`. `satellite.js` 7.2.0 matches the reference rows within 0.001° and 0.1 km.
- **Correction 1 is right:** in June the ISS peaks at 2.77° in Tromsø. In Tórshavn it reaches 14.85° with the sun never below −4.69°, and windows of 237 s, 159 s and 225 s appear only when the sky-dark check is removed, so task 2.2's proof works even with a 60 s minimum.
- **Correction 2 is right:** `focalPx` does not limit the angle. `project` keeps `onScreen` false when depth is 0 or less, so a non-finite x or y cannot produce `locked`.
- **AC-2 is reachable without a mock:** `propagate` returns `null` for the fixture TLE at 2040-12-22.
- **Units:** `sunPos` and `shadowFraction` both use AU for the sun, as `spec.md` says.
- **Rules:** no step breaks `CLAUDE.md`. There are no HITL tasks.

Not checked in this pass: the "ten scan start times, two missed" count, and the 300 ms limit inside Vitest (the scan took 28 ms in plain Node).

Verdict: FAIL
