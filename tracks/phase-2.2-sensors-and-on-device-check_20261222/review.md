# Review: 2.2 Sensors and on-device check

Pass 2 (all of Stage A; Stage B on the sections rewritten since pass 1) · HEAD reviewed: `0ff5ca6`
Pass 1 (at `906e747`: FAIL, B1, C1 and C2) is in this file's history at `74c45c0`.

Line numbers refer to `0ff5ca6`. Numeric results come from the reviewer's throwaway script, run against
`src/ar/pose.ts` with the α/β/γ extraction from WebKit's `WebCoreMotionManager.mm`.

## Applied

- **F1 (Recorded)**, `spec.md` Decision 1. It credited Kostas with a wider stop rule than the one he accepted:
  his answer set no limit for the extra readings. The rule itself is unchanged.
  - Before: "The reading below the horizon was added after `/review-specs` pass 1, because the formula switches
    there."
  - After: "The reading below the horizon, because the formula switches there, and the 15° limit on all these
    extra readings were added after `/review-specs` pass 1, not by Kostas."

## Confirmed

- **B1, C1 and C2 are fixed**, and so are the recorded R2 and R3. Decisions replaces Open questions, heading is
  defined as the azimuth of `pose.forward`, and AC-12 has a limit and an action on failure.
- Every promise has a task, and every criterion has something that evaluates it. No two instructions contradict
  each other. The quote of Kostas matches `state.md`, and every limit in roadmap row 2.2 is carried.
- The failure rules diagnose correctly. Azimuth errors in degrees, for each meaning the iPhone heading could have:

  | Heading means | Formula | Portrait +30 / −30 | Landscape 90, +1 / −1 | Landscape 270, +1 / −1 |
  |---|---|---|---|---|
  | top of phone | spec | 0 / 0 | 0 / 0 | 0 / 0 |
  | top of phone | source plan | 180 / 0 | 180 / 0 | 180 / 0 |
  | camera direction | spec | 180 / 0 | 90 / 90 | −90 / −90 |

- A wrong screen angle changes only `pose.up`, so the first two failure rules do not overlap.
- 360 − α is 90° off in landscape, and WebKit sends heading 0 with accuracy −1 before the compass is ready.
- The reused functions do what the spec says, and `src` has no existing orientation listener.
- `@fontsource/unbounded` ships the 300, 400 and 500 weights, so `debug.html` needs no new dependency.

## Blocker

None.

## Correction

None.

## Overspecified

None.

## Recorded

**F2. If the iPhone disproves Correction 1, no task owns the change to `spec.md`.** (Stage A, checks 1 and 3)
- Check: `spec.md:99-100` says to change the formula and the AC-5 inputs. Task 2.2 owns only `state.md` and
  1.1's files; task 2.3 owns the plan document and the roadmap.
- Cost: in that case the code would be right but fail AC-5 as written, and Correction 1 would stay wrong.
- Cheap fix: when it happens, task 2.2 also edits AC-5 and Correction 1 in `spec.md`.

**F3. A noisy iPhone heading at the horizon has two differently worded outcomes.** (Stage A, check 3)
- Check: `spec.md:51-52` says stop and rethink the product. `spec.md:108-110` names a likely fix and calls it a
  re-plan.
- Cost: low, because the track stops either way. Read Known limits before treating it as a product failure.

**F4. Nothing carries the true north decision to 3.2.** (Stage A, check 1)
- Check: Decision 3 leaves it to the measured offsets, but the product spec, source plan and roadmap do not
  mention true north or declination.
- Cost: whoever starts 3.2 has no pointer to the offsets in this pull request.

**R1, from pass 1. AC-5 does not name its landscape inputs.** Working values are in pass 1's table (`74c45c0`).

**R4, from pass 1. `src/debug.ts` uses browser APIs outside `src/device` and `src/ui`.** `plan.md:4-5` states the
exception.

**R5, from pass 1, now narrower. AC-10 has no tolerance.** Task 2.2's "otherwise stop the track" now supplies the
action. A wrong α or screen angle cannot change el.

## UNVERIFIABLE

All three need real phones, and task 2.2 is where they are settled.

**U1. Whether `webkitCompassHeading` follows the top of the phone and reverses above the horizon, and how noisy it
is with the phone upright.** WebKit only passes the value on, and CoreLocation is closed source. AC-9 and AC-12
resolve it on the iPhone. This is the main remaining risk.

**U2. Whether `screen.orientation.angle` is 90 with the phone's top to the left on both phones.** AC-11 resolves it.

**U3. Whether iOS accepts camera, location and motion requests from one tap.** The debug page's button resolves it.

Not checked in this pass: `npm test`, `npm run typecheck` and `npm run build`, so the two-page build is confirmed
from Vite's types only.

Verdict: PASS
