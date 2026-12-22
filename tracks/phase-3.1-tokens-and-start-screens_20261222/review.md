# Review: 3.1 Tokens and start screens

Pass 2 at `b819d61`: all of Stage A, Stage B on what changed since pass 1 (`e7a03ff`). Read by one fresh
`kk:spec-reviewer`. Pass 1's review is in git at `e1d2663`.

## Applied

None.

## Blocker

None.

## Corrections

None.

## Overspecified

None.

## Recorded

**R6. Part of AC-5 has no named proof.** Stage A, check 2.
- Check: `spec.md:23` says AC-3 to AC-5 are proved by `npm test` on a pure function. `startHeadline` returns only the headline, "without "Find it."" (`spec.md:71`). It can't prove that "Find it." is missing on failure, that the paragraph is replaced, or that "LIVE" is hidden.
- Task 1.1's browser proof covers "the failure message shows (AC-5)". No proof names the "LIVE" label while loading or after a failure.
- Cost: a page that says "LIVE" with no orbit could pass every listed proof. AC-5 itself is clear, so an implementer who follows it gets this right.
- Optional fix: in 1.1's proof, write "the failure message shows, without LIVE or "Find it."; no LIVE while loading".

**R7. The AC-11 screenshots don't include the state after the tap.** Stage A, check 2; sent to Stage B.
- Check: calculated from the font widths, assuming a 12 px notice line and the board's 20 px gap. The notice then makes the text block about 39 px taller.
- At 390 × 844 with `the French Southern and Antarctic Lands`, the block top moves from y = 314 to y = 275. The line "station is over" then starts at y = 313 and runs to x = 319. The board's marker covers x 252 to 272 and y 302 to 322, so the two meet.
- With `the South Atlantic Ocean` there is no collision, before or after the tap.
- Cost: small. AC-11 says the marker "never" sits behind text. The longest name at 360 px already forces the marker to move before the tap, so a layout tied to the text block handles both.
- Optional fix: take one of the AC-11 screenshots after the tap.

**R8. Nothing checks the day headline's contrast on short screens.** Stage B, reason 1 (Decision 1 and AC-11).
- Check: `MainDay.dc.html:15` darkens by only 10% between 20% and 30% of the height, and by 80% at 48%. On the 844 px board the distance headline starts at about y = 406 (48%), so it is on the dark part.
- At 360 × 600 with the 24 px bottom offset, the block is about 442 px tall and starts at about y = 134 (22%). The first headline line then sits on nearly undarkened blue. The spec doesn't give the blue.
- Cost: with a light blue, the first line of white text could be hard to read on a small phone. The day screenshots in 2.3 would show it, but no criterion mentions it.
- Optional fix: add "the headline stays readable at 600 px tall" to 2.3's proof, or tie the darkening to the text block.

R2, R4 and R5 from pass 1 stand as recorded:

- **R2.** AC-12's visible keyboard focus has no named proof; the 56 px height is covered by AC-8's comparison.
- **R4.** `main.ts` uses browser APIs, accepted because it is the entry point (1.1 code review).
- **R5.** The paths `spec-paths.mjs` reports missing are new files, an excluded file and a script in the design skill.

## UNVERIFIABLE

**U1 (carried over). Whether an iPhone answers `granted` after location was allowed through `debug.html`.** It needs the physical iPhone. `plan.md:31-33` has the fallback, and it stays with `/verify-track`.

**U2. Whether Kostas saw the exact loading sentence.**
- Check: `state.md` records only the option label, "Neutral, then approved". "Where is the space station right now? Find it." appears in no source document or board I read. It first appears in the pass 1 fix, and differs from the wording that pass 1 reviewed.
- To resolve it: the `/fix-review` session's question text, or one line from Kostas. If the option showed this sentence, nothing changes. If not, only one string changes.
- Resolved by the dispatching session, which also ran `/fix-review`: the option Kostas chose read 'Loading: "Where is the space station right now? Find it." Failure: the approved sentence, in the same Start layout.'

## Confirmed

- B1, C1, C2, C3 and C4 from pass 1, and the recorded R1 and R3, are fixed in the documents.
- Every new promise has a task, no contradiction was found, the task graph is sound and no open question remains.
- The safe-area margins add up to the boards' 64 and 56 px. The star field and the day darkening exist on the cited boards.
- Block heights and word widths match the spec, recalculated from the installed font files.
- Not checked: the app, tests, build and browser were not run; the positions in R7 and R8 are calculated.

Verdict: PASS
