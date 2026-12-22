# Review: 3.7 Move the UI to Solid

Pass 2 at 655b7c649090448e000deed03adea355086af040. One fresh reader (`kk:spec-reviewer`): all of Stage A, and Stage B
over the sections changed since pass 1. The pass 1 report is this file at 8491d40. Line numbers refer to 655b7c6.

## Applied

1. **R3**, `spec.md` Document changes. Before: no roadmap item. After: "**Roadmap, row 3.3:** a note to decide on
   component tests for the UI, deferred in 3.7 (Decision 1)." `plan.md` 2.1 now names roadmap row 3.3 too. This carries
   out Kostas's recorded answer and decides nothing new.
2. **R4**, `plan.md` 2.1 proof. Added: "`solid-js` and `@solidjs/web` are in the plan's Global Constraints, the plan's
   Tech Stack and the product spec name Solid 2".

## Blocker

None.

## Correction

None. C1 from pass 1 is fixed: Kostas answered the question, and `spec.md` records it as Decision 1.

## Overspecified

None.

## Recorded

**R3. "Reconsider in 3.3" is written only inside this track, so 3.3 will probably not see it.** Stage A check 1,
confirmed in Stage B (reason 1). **Applied.**
- Check: I searched `prd`, `docs` and `tracks` for `component test|jsdom|happy-dom|reconsider`.
- Output: the only hits are in this track's own `spec.md` (87, 99, 102), `state.md` (11, 16) and `review.md` (32). Row 3.3
  of `prd/README.md` and Task 12b do not mention component tests.
- Why no task fixes it: 2.1 edits only row 3.7 of the roadmap, and its proof says `git diff origin/main -- docs prd`
  "changes only the listed places". An implementer who added the note to row 3.3 would fail that proof.
- Precedent: the roadmap already carries follow-ups in the receiving row. Row 3.2 has "the readings moved from 2.2", and
  row 1.3 has "(found in 1.2)".
- Cost if left: 3.7 still ships correctly. 3.3 is accepted from its roadmap row, so the second half of Kostas's answer
  depends on someone remembering it.
- Class: I did not call this a Correction, because nothing wrong ships to a user from this track.

**R4. The rest of pass 1's R2 remains: AC-10's proof does not detect a missed Tech Stack, Global Constraints or product
spec edit.** Stage A check 2, confirmed in Stage B (reason 1). **Applied.**
- Check: I compared 2.1's three proofs with the "Document changes" list.
- Output: the two searches cover plan lines 7 and 321 to 395. The third proof says the diff changes "only the listed
  places", which catches extra edits but not missing ones. Nothing checks plan line 9 (Tech Stack), plan line 16 ("Runtime
  dependencies only: ... Nothing else at runtime."), or the product spec's row C and first Tech line.
- Cost if left: small. If line 16 were missed, the plan would forbid the two packages this track installs.

## UNVERIFIABLE

**U1. Start on Safari and on both phones (AC-11).** Stage A check 2. Unchanged from pass 1.
- Reason: no phone or Safari run is possible here, and `spec.md` lists both as not measured.
- What would resolve it: the iPhone and the Android phone in `/verify-track`, where the plan already puts it.

## Confirmed by the reader

- Every criterion maps to a task or a named later step and can be evaluated. The task graph is sound.
- Kostas's answer is recorded with both halves, and Decision 1 agrees with AC-3 and task 1.1.
- The file-name check in 2.1 fails today on all nine names and can pass once they are renamed. The other grep hits only
  lines that "Document changes" covers.
- The dev server loads Solid's development build, so the added run in 1.2 can show the warnings AC-8 asks about. This was
  read from the package's export conditions, not run.
- Not re-read, because unchanged since pass 1: the measured JS sizes, the focus result and the Solid API claims.

Verdict: PASS
