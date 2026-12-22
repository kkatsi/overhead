# Review: 3.2 Camera view and overlay

Pass 2 at f6283de8220a3690bd403949107b0611dec9428d. One fresh reader (`kk:spec-reviewer`): all of Stage A, and Stage B
over the sections changed since pass 1. Findings keep the reader's own text. The pass 1 report is this file at 5b500aa.

## Applied

1. **P2-R1**, `plan.md` 2.3 proof. Before: "except the trail on `Below` (Known limits)". After: "except the trail on
   `Below` (Known limits) and the callout's position (`spec.md` Rules)".
2. **P2-R2**, `spec.md` AC-4. Before: "a second tap while it is pending does nothing". After: "a second tap does nothing
   until the view opens or Start shows a message or error". Decision 2. Before: "If the orbit then fails". After: "If the
   orbit fails before the view opens".
3. **P2-R3**, `spec.md` Rules, Callout. Added the boards' inset for the dot: 50 px from the right screen edge in portrait,
   36 px from the chip's left edge in landscape.
4. **P2-R4**, `spec.md` Known limits and `plan.md` 3.2. Added that the card from 3.3 has to leave room for the callout on
   short screens.

## Blocker

None.

## Correction

None. C1 to C4 from pass 1 are fixed.

## Overspecified

None.

## Recorded

All four are applied.

**P2-R1. Task 2.3 asks for a board match that the callout rule rules out.**
- Stage A, check 3, then the boards (Stage B, reason 1).
- 2.3 says the overlay matches `Locked`, `LockedDim` and `Below` at 390 × 844, "except the trail on `Below`". Those boards put the chip at `top: 480px`. The new rule puts it at 502, and its dot at 492 instead of 470. In landscape the shift is about 4 px (board 334, 306; rule 338, 309).
- The rule is right. At 480 the chip overlaps the solid ring when the icon sits 70 px below the aim point, which AC-16 forbids.
- Cost: the proof can't be met literally, and the implementer has to work out that the spec wins.
- Suggested wording in 2.3: "except the trail on `Below` (Known limits) and the callout's position (`spec.md` § Rules)".

**P2-R2. A second tap while the orbit is still loading is not clearly covered.**
- Stage A, check 1, then `src/main.tsx` and `src/device/permissions.ts` (Stage B, reason 1).
- AC-4 says "The tap calls `requestAll` once, and a second tap while it is pending does nothing". Decision 2 adds a wait after `requestAll` has finished, with Start still on screen. The orbit timeout is 10 s from page load.
- If "it" is read as `requestAll`, a second tap in that wait opens a second camera stream. The first one would then have no owner and stay live after Close.
- Decision 2 also covers only an orbit that fails after access is granted. If it fails while the permission prompts are open, the camera needs the same release.
- Cost: low, because one busy flag over the whole tap handles both. I kept it out of Correction because only one of the two readings causes the fault.
- Suggested wording in AC-4: "a second tap does nothing until the view opens or Start shows a message or error". In Decision 2: "If the orbit fails before the view opens, …".

**P2-R3. The horizontal position of the callout's dot is not stated.**
- Stage B, reason 1.
- The rule gives only "a dot 10 px above the chip". The boards put it 50 px from the right screen edge in portrait (x = 340 of 390) and 36 px in from the chip's left edge in landscape (370 against 334).
- With those insets the dot is 159 px or more from the aim point at every AC-16 size, so it stays outside the solid ring.
- Placed at the chip's left corner in landscape, it would be about 134 px away, and the ring could cover it.
- Cost: small, since an implementer who follows the board gets it right. Adding "at the board's inset" removes the doubt.

**P2-R4. On short screens, the card from 3.3 will cover the callout chip.**
- Stage B, reason 1.
- At 390 × 664 the chip spans y 425 to 482. I estimate the `LockedDim` card at about 235 px tall with a 32 px bottom margin, so its top would be near y 397.
- The board's own chip position (403 at that size) would collide too, so this revision did not cause it.
- Nothing breaks in 3.2, because it has no card. The arrow box already reserves room for the card, and the callout does not.
- Cost: 3.3 has to solve it. A line in Known limits, or in the Task 12b update in 3.2, would pass it on.

## UNVERIFIABLE

**P2-U1 (pass 1's U1, still open). Whether each phone delivers a 4:3 picture that covers 65° on its long side.**
- "Ideal" is a preference, so a browser may return another shape. Decision 5's "With 4:3 both are zero" holds only if 4:3 arrives. Known limits covers a different sensor crop, but not a different shape.
- To resolve it: both phones. The AC-12 check near a screen edge is the right test.
- Suggestion: have 3.1 also record the video's `videoWidth` × `videoHeight` on each phone. If AC-12 fails, that separates a wrong picture shape from a wrong field of view.

## Confirmed

### Stage A

**Prior findings (check 5).** I compared `review.md` with the diff since `cdad288`. All four Corrections are in this revision:

| Finding | Fix now in the documents |
|---|---|
| C1 | 1920 × 1440 in Decision 5, § Rules (Camera image) and task 1.2 |
| C2 | Callout rule in § Rules, plus AC-16, proved in 2.3 |
| C3 | `label` prop on `IssIcon`, and the names in AC-8 |
| C4 | Orbit-wait and orbit-failure outcomes in Decision 2, plus both cases in the proof of 1.3 |

- O1, R1 to R6 and the video part of R7 are also applied.
- The lessons path in R7 is still open. `state.md` § Log defers it on purpose, because `CLAUDE.md` owns it.

**Promise to task.**
- AC-1 is 2.1, AC-2 is 1.1 and AC-3 is 2.2.
- AC-4, 5, 6 and 10 are 1.3. AC-7, 9 and 16 are 2.3. AC-8 and 11 are 1.3 and 2.3.
- AC-12 to 14 are 3.1. AC-15 is 3.1 plus § Ship and after.
- The new promises have owners too: the names and the orbit rules are 1.3, and the rounding is 2.2.

**Graph.**
- Every task has a `blocked-by` and exactly one of AFK or HITL. All ids exist and there is no cycle.
- Tasks that share a file are ordered: `overlay.ts` 1.1, 2.1, 2.2; `camera.tsx` and `tokens.css` 1.3, 2.3.
- Phase 1 ends in observable behaviour. I found no unforced edge.

**Fidelity.**
- Both Kostas quotes match `state.md` § Human approvals, including "4:3, 1920 × 1440 (Recommended)".
- The spec says which rules were added in `/fix-review` and not by Kostas.
- AC-12 to AC-14 match roadmap row 3.2.
- No question is open.

### Stage B

**AC-16 is reachable at all five sizes** (reason 1, recalculated). The board's chip is 56.4 px tall: two 19.2 px lines, 16 px padding and 2 px border.

| View | Chip top | Chip bottom | Screen height |
|---|---|---|---|
| 390 × 844 | 502.4 | 558.8 | 844 |
| 390 × 664 | 425.5 | 481.9 | 664 |
| 320 × 600 | 398.2 | 454.6 | 600 |
| 844 × 390 | 309.0 | 365.4 | 390 |
| 844 × 330 | 268.0 | 324.4 | 330 |

- The chip's nearest point is always 142 px or more from the aim point. The solid ring reaches 140 px at most, because `src/state/view.ts` lines 50-52 lock at 70 px or less.
- The bottom margin at 844 × 330 is only 5.6 px, so a taller chip would break AC-16 there.

**Other checks**
- **Accessible names** (reason 1): `grep aria-label` over the boards gives exactly the three names in AC-8. `Shadow` uses the plain name, as AC-8 implies. `deriveView` returns a null reason below the horizon, so the two suffixes never collide.
- **Crop figures** (reason 1): 16:9 gives 4.4% at 390 × 664 and 20.6% at 375 × 553. A 4:3 picture is not cropped on its long side at either size. Decision 5 is right.
- **`focalPx`, `project`** (reason 2): they use only the element's width and height, never the picture's shape. § Rules states that dependency.
- **`requestAll`** (reason 2): it asks only for `facingMode: 'environment'`, and `permissions.test.ts` line 30 asserts that exact call. Task 1.2 changes both. It does not stop tracks or guard against a second call.
- **`debug.html` line 79** (reason 2): `<video autoplay muted playsinline>`, as the spec says.
- **Orbit failure** (reason 1): `getTle` throws `no-orbit` after a 10 s timeout, and `loadOrbit` sets `'failed'`. Start then shows "Can't get the ISS orbit right now." Decision 2 matches.
- **Copy** (reason 1): "Getting your location." is on board `Loading`, and "We need your location to place the ISS in your sky." is on `Fallbacks`. "Getting the ISS orbit." is on neither of those nor `NoOrbit`, and the spec labels it as new.
- **Project Rules** (reason 3): new colours go to tokens, browser APIs stay in `src/device` and `src/ui`, and there is no new dependency.
- **HITL** (reason 5): 3.1 needs real phones outdoors, so its label is right.

## Not checked

- I did not run `npm test`, the typecheck, the build or a browser.
- I did not measure the chip's rendered width, so "fully on screen" is confirmed vertically by calculation. Horizontally I only judged it to have ample room.
- I did not re-read text that is unchanged since pass 1 against the code.

Verdict: PASS
