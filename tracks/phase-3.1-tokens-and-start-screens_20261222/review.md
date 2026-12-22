# Review: 3.1 Tokens and start screens

Pass 1, full sweep, at `e7a03ff`. Read by one fresh `kk:spec-reviewer`.

## Applied

None. Every finding changes a decision, a criterion or a proof.

## Blocker

**B1. Five open questions are unanswered, and AFK tasks depend on them.** Stage A.
- Check: read `spec.md:123-141` and `state.md` § Human approvals. The approvals section is empty.
- Task 1.1 names questions 2, 3 and 4 as inputs. AC-8 depends on question 1, AC-5 on question 3, and AC-2 and task 2.1 on question 5. Kostas can answer all five now.
- Facts to put in front of him:
  - **Question 1:** if he picks photos, the plan must change. No task lists an image file or the credit that `docs/superpowers/specs/2026-12-22-overhead-design.md:67-69` requires.
  - **Question 2:** the recommended message "under the button" has no route in the interface. `onFind` is `() => void`, it lives in `main.ts`, and `StartState` has no field for a message. If he accepts, say who renders it.
  - **Question 3:** see C4.

## Corrections

**C1. AC-8's positions and the safe-area rule disagree in the browser check.** Stage A, check 3; sent to Stage B.
- Check: `spec.md:39` wants the positions of the board at 390 × 844. `Main.dc.html` has `top: 64px` and `bottom: 56px`. `spec.md:85-86` says those numbers include the status bar and home indicator, and to use "safe-area insets plus a margin".
- Desktop Chrome reports insets of 0, so the screenshot in 1.1 shows only the margin, not 64 and 56. If the implementer makes the margin 64 to pass, a phone with insets gets both added together. The spec gives no margin value.
- Not a Blocker, because both can be obeyed. The installed Chrome 159 binary contains `setSafeAreaInsetsOverride`, so a script may be able to fake the insets. I did not run it.
- Fix: state the two margins. Then either set insets in the AC-8 check or exempt the top and bottom offsets from it.

**C2. AC-10 is proved only before the code that could break it exists.** Stage A, check 2.
- Check: task 1.1's proof has "`getCurrentPosition` … never called on load (AC-10)", but `grantedLocation` is connected to `main.ts` in 2.3. The browser proof in 2.3 covers only location granted, and granted but failing. The AC-6 unit tests cover `grantedLocation` alone, not what `main.ts` calls.
- "Asks for nothing before the tap" is a roadmap "Done when" clause for 3.1.
- Fix: repeat the fresh-profile check in 2.3's proof.

**C3. The desktop column has no criterion and no proof.** Stage A, check 1.
- Check: `spec.md:114` promises "a centred column at most 480 px wide", inside Out of scope. A search of `plan.md` for that value finds nothing, and AC-11 stops at 430 px.
- Not a Blocker, because `plan.md:3` sends implementers to `spec.md` for values and 1.1 builds the layout. It is still easy to miss, and desktop visitors see it on the public URL after merge.
- Fix: move it to a rule or AC-11, and add one desktop-width screenshot to 1.1.

**C4. Open question 3 does not say that its answer departs from the approved plan.** Stage A, check 4.
- Check: Review Focus 5 in `docs/superpowers/plans/2026-12-22-overhead.md` says "With no cache at all, show "Can't get the ISS orbit right now. Check your connection."". The recommendation shows "The space station is up there right now. Find it." after a failed fetch. The spec calls the sentence new copy, but never mentions the sentence it replaces.
- Leaving the `NoOrbit` board to 3.3 matches the roadmap. Kostas should know he is approving a temporary departure.
- "Up there" is also untrue whenever the ISS is below the horizon. The product spec calls that "most of the day" and uses "beneath your feet" for it.
- Fix: say both in the question.

## Overspecified

None.

## Recorded

- **R1. Units of `coords.altitude`.** `spec.md:83` covers null but not the unit. The browser gives metres and `Observer` takes `heightKm` (`src/orbit/types.ts:1`). The field name makes the conversion clear, but no planned test or proof would catch a miss. "Divide by 1000" is a cheap addition.
- **R2. AC-12 is only partly proved.** 1.1's proof names focus surviving three updates. It names neither the visible keyboard focus nor the 56 px height, though AC-8's size comparison covers the height.
- **R3. AC-11 gives a height only for 390 px.** The widths 320, 360 and 430 have none, so the implementer picks. Cost: a short screen at 360 px may go unchecked.
- **R4. `main.ts` uses browser APIs** (`localStorage`, loading `places.json`, `navigator.language`), while CLAUDE.md says "browser APIs only in `src/device` and `src/ui`". The 1.1 code review dropped the same point because `main.ts` is the entry point. Accepted on that precedent.
- **R5. The five missing paths from `spec-paths.mjs` mislead nobody.** Three are files this track creates, one is a file the spec excludes, and one is a script inside the design skill.

## UNVERIFIABLE

- **U1. Whether an iPhone answers `granted` to `permissions.query` after location was allowed through `debug.html`.** AC-13's day version on iPhone depends on it. It needs the physical iPhone. `plan.md:31-33` already gives a fallback through Safari's site settings, so nothing needs to change before implementation.

## Confirmed

- Every criterion has a task or `/verify-track` behind it and an input that can pass, subject to C1 and C3.
- Roadmap row 3.1's "Done when" is covered, the Task 11 headlines are quoted correctly, and the out-of-scope owners match the roadmap.
- The task graph is sound: every task has edges and one label, no cycle, no unordered shared file, and phase 1 ends in a visible screen.
- The code the plan reuses in `permissions.ts`, `tle.ts`, `iss.ts`, `places.ts` and `sun.ts` behaves as the spec says.
- The widest word and longest names in AC-11 are the real worst cases (`Mediterranean` measures 310 px at 34 px).
- Not checked: the app, tests and build were not run, CelesTrak was not called, and the 436 px block height was not measured again.

Verdict: FAIL
