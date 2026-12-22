# Review: 2.2 Sensors and on-device check

Pass 1 (full sweep) · HEAD reviewed: `906e747`

Line numbers refer to `906e747`. Numeric results come from the reviewer's throwaway script, run against
`src/ar/pose.ts`.

## Applied

- **O1 (Overspecified)**, `spec.md` Interfaces. Where a type is declared is the implementer's choice, and two
  files read `webkitCompassHeading`.
  - Before: "…are missing from TypeScript's DOM types, so they are typed locally in the file that uses them."
  - After: "…are missing from TypeScript's DOM types."

## Confirmed

- Every promise except those in C1 has a task: AC-1 to AC-6 in 1.1, AC-7 in 1.2, AC-8 in 2.1, AC-9 to AC-11 in
  2.2, AC-12 in "Ship and after". The interfaces match Task 9 of the source plan.
- Correction 1's maths is right if the heading is the direction the top of the phone points. Over 28,680
  attitudes the corrected formula's worst azimuth error is about 1e-13°. The source plan's formula is 180° off
  exactly when the camera is above the horizon.
- AC-5 is reachable. These inputs give az 0, el 10 with the new formula and az 180 with the old one:

  | Pose | Heading | β | γ | Screen angle |
  |---|---|---|---|---|
  | Portrait | 180 | 100 | 0 | 0 |
  | Landscape, top to the left | 270 | 180 | 80 | 90 |
  | Landscape, top to the right | 90 | 180 | −80 | 270 |

- WebKit takes the heading from `magneticHeading`, separately from α, β and γ (`WebCoreMotionManager.mm:318`).
- `poseFromEuler` does no heading conversion, and `createPoseSmoother` returns its first sample unchanged.
- The Vite and DOM type claims hold in `node_modules`. The proof command of task 2.3 works.
- No new dependencies. Orientation, permission and location code stays in `src/device`.

## Blocker

**B1. Two AFK tasks depend on open questions that the documents leave unanswered.** (Stage A, open questions)
- Check: `spec.md:104-115` holds three questions with recommendations only, and § Human approvals was empty at
  `906e747`. Task 2.1 builds the camera picture "(Open question 2)". Tasks 2.2 and 2.3 depend on question 1.
- An unattended run would build the page and edit the shared plan on a guess.
- Kostas answered all three while this pass was running (`state.md` § Human approvals). Still to do: write the
  answers into `spec.md` as decisions and remove the "(Open question N)" conditions from `plan.md`.

## Correction

**C1. "Heading" on the debug page is undefined, and an obvious reading of it is wrong in landscape.**
(Stage A, promise to mechanism; Stage B, reason 1)
- Check: `spec.md:65-67` lists "live heading" and "az/el of `pose.forward`" separately. AC-9 judges "the
  heading" without saying which number that is. Built as 360 − α, it reads 270 or 90 in landscape while the
  camera faces north. That false 90° error could stop the track.
- `Heading` returns only `{ pose, accuracyDeg }`, so β, γ, raw α and the raw heading need a second listener in
  `src/debug.ts`. No document says so. On Android the page can receive both the relative and the absolute
  event, and showing α from the relative one would mislead the diagnosis.
- Fix: in `spec.md` Interfaces, define heading as the azimuth of `pose.forward`, shown once, and as the number
  AC-9 uses. Raw values come from `src/debug.ts`'s own listener, from the same event `startOrientation` accepts.

**C2. No criterion covers Correction 1 on the phone, the largest unproved claim in the spec.** (Stage A, check 2)
- Check: AC-5 uses fake events built on the same assumption, and AC-9 to AC-11 are all taken at the horizon.
  Task 2.2 adds readings about 30° up and in landscape, with no limit and no action on failure. A 180° jump
  could be written down and the track would still pass.
- Fix: add a criterion that the heading stays within 15° of the landmark's bearing with the camera about 30° up
  and in both landscape directions. Say that a 180° error is an α bug to fix here. Task 2.3 should write the
  formula the iPhone proved, not Correction 1 as it stands today.
- Worth adding: a reading about 30° below the horizon, because the formula switches at the horizon.

## Overspecified

None open. O1 is under Applied.

## Recorded

**R1. AC-5 does not name its landscape inputs.** (Stage A, check 2)
- Cost: the implementer must work them out. Low risk, because task 1.1 requires the AC-5 tests to fail without
  the 180° term. The table under Confirmed has working values.

**R2. The iPhone can send a false north before the compass is ready.** (Stage B, reason 1, AC-2)
- Check: `WebCoreMotionManager.mm:318-319` sends heading 0 and accuracy −1 when there is no `CLHeading`. That
  still emits a pose and seeds the smoother. A phone facing 179° then needs 54 samples to come within 1°.
- Cost: a short wrong reading at start-up, marked by `accuracyDeg` `Infinity`. Cheap fix: task 2.2 records
  accuracy with each heading and ignores readings taken at `Infinity`.

**R3. The visual Global Constraints are neither applied to nor waived for `debug.html`.** (Stage B, reason 3)
- Rule, `CLAUDE.md`: "Global constraints in the plan apply to every item (dependencies, colours, type, radii,
  copy, privacy)." Task 2.1 says only "keep the page plain".
- Cost: the implementer guesses, or `/ship-track` flags it. One sentence in `spec.md` settles it.

**R4. `src/debug.ts` breaks the letter of a project rule.** (Stage B, reason 3)
- Rule, `CLAUDE.md`: "browser APIs only in `src/device` and `src/ui`." `plan.md:4-5` states the exception, and
  Task 9 names the file. Cost: none beyond the mismatch.

**R5. AC-10 has no tolerance and no action on failure.** (Stage A, check 2)
- "About 0°" is the roadmap's own wording. Cost: Kostas judges it on the day.

## UNVERIFIABLE

**U1. Whether `webkitCompassHeading` follows the top of the phone and reverses above the horizon.** (Stage A)
- Reason: WebKit only passes the value on, and CoreLocation is closed source. The iPhone resolves it, with
  readings above and below the horizon (C2).

**U2. Whether `screen.orientation.angle` is 90 with the phone's top to the left on both phones.** (from 2.1, U1)
- Reason: it needs real phones. AC-11 resolves it.

Not checked in this pass: `npm test`, `npm run typecheck` and `npm run build`, so the two-page build is
confirmed from Vite's types only. Whether iOS accepts three permission requests from one tap is also unchecked;
task 2.2 exercises it.

Verdict: FAIL
