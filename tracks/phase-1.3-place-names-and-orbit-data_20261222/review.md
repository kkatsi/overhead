# Review: phase-1.3-place-names-and-orbit-data_20261222

Pass 2 (all of Stage A, Stage B on the rewritten text), read at `HEAD` bbea102 by `kk:spec-reviewer`. Pass 1 read
b21d483; its review is in the history at cd1daaf. Findings keep the reviewer's own text.

## Applied

- **O1**, moved from `spec.md` § Interfaces, Rules, to task 1.1 in `plan.md`.
  - Before, `spec.md`: "TypeScript reads `kind` in the imported JSON as `string`, so a test that imports the file needs
    `as Places`."
  - After, `plan.md` 1.1: "importing `../../public/places.json` (it needs `as Places`)".

## Blocker

None.

## Correction

None.

## Overspecified

**O1. The `as Places` note is test-writing detail.** (Stage A, check 7) Applied.
- Check: read `spec.md:84`, then compiled a test with and without the cast.
- Output: the note is true, but `tsc` reports TS2345 at once without the cast, and task 1.1 already requires `npm run typecheck` to exit 0. Nothing outside that test file depends on it.
- Cut: `spec.md:84`. If it is worth keeping as a hint, it belongs in task 1.1 in `plan.md`.

## Recorded

**R1. The new "no ring" exit in the script has no proof of its own.** (Stage A, check 2)
- Check: compared `spec.md:19-20` with the Proof in `plan.md:9`.
- Output: the plan forces a failure for size and for a bad name, but not for a missing ring.
- Cost: low, because the AC-2 test catches a missing ring in the committed file. Removing `keep-shapes` for a moment would prove it, since that leaves two features without rings.

**R2. No AC states what a successful fetch returns when the stored copy is dated in the future.** (Stage A, check 2)
- Check: read AC-6 and AC-14 together.
- Output: AC-6 covers only "12 h or older, or none". AC-14 says "it fetches" and then describes only the failure.
- Cost: very low. Returning and storing the new lines, as in AC-6, is the only sensible reading.

**R3. `AbortSignal.timeout` does not work with Vitest's fake timers.** (Stage B, reason 1, sent by AC-13)
- Check: ran `vi.useFakeTimers()`, advanced 10 s, then read `AbortSignal.timeout(10_000).aborted`.
- Output: `expected false to be true`. A `setTimeout` limit works in the same setup.
- Cost: an implementer who picks `AbortSignal.timeout` loses a few minutes to a test that visibly fails. Nothing wrong ships.

**R4. The measured size is 108 bytes under what the finished script is likely to write.** (Stage B, reason 1, sent by "What was measured")
- Check: my build with final names is 123,754 bytes. `spec.md:104` says 123,646.
- Output: the difference equals 27 seas × 4 bytes for "the ", so the measurement was probably taken before the articles were added to the seas.
- Cost: none. The limit is 160,000 bytes.

## UNVERIFIABLE

None. Not checked: CelesTrak was not called; the Pages URL exists only after the merge; unchanged text was not re-checked
against the code.

## Confirmed

- **Promises and tasks:** AC-1 to AC-4 go to task 1.1, AC-5 to AC-14 to 2.1, Corrections 1 to 5 and Decisions 1 to 3 to 3.1. No promise lacks a task.
- **Contradictions:** none. AC-5, AC-6 and AC-14 do not overlap.
- **Fidelity:** the Decisions quote matches `state.md:11` word for word. Interfaces and map settings match Tasks 5 and 6. "Any age" is kept.
- **Pass 1 findings:** B1, C1, C2, R1, R2 and R3 are all applied.
- **Graph:** every task has a `blocked-by` and one label, no cycles, no file written by two tasks, and phase 1 ends in a working `placeName`.
- **Map:** 177 countries, 29 seas, no feature without a ring, no bad name. All five replacements and all 15 "the" names match. All 8 AC-3 points return the listed name. Without `keep-shapes`, only the new ring rule catches the loss of Vanuatu and the Solomon Islands. Without the `INDIAN OCEAN` replacement the script's name check fails, as the plan's proof needs.
- **AC-5, AC-6, AC-14:** ages 0 and 12 h − 1 ms made no fetch; 12 h and −1 ms made one. A future-dated copy came back with its original `fetchedAt` when the fetch failed.
- **AC-13:** stalls before the answer, in the body, and split across both all ended at 10 s of fake time, with the `getTle` signature unchanged.
- **Task 2.1 removal proofs:** both checks, removed in turn, make the named test fail. The three-line HTML note is needed.
- **Known limits, TLE entry:** the fixture alternates between working and failing after `2039-12-08T18:00Z`, and `nextVisiblePass` can throw as stated.
- **Project rules:** `src/orbit` stays pure, storage and fetch stay in `src/device`, and there is no new dependency.

Verdict: PASS
