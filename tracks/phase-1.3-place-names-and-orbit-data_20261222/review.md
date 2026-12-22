# Review: phase-1.3-place-names-and-orbit-data_20261222

Pass 1 (full sweep), read at `HEAD` b21d483 by `kk:spec-reviewer`. Findings keep the reviewer's own text.

`state.md` gained Kostas's answers to all three open questions while the reviewer was reading. B1 and C1 take that into
account.

## Applied

None. Every open finding changes a rule or an acceptance criterion, so all of them go to `/fix-review`.

## Blocker

**B1. The answers to Open questions 1 and 2 are in no acceptance criterion.** (Stage A, check 2 and Open questions)
- Check: read `spec.md:55` and `spec.md:140-150`, `plan.md:13`, and `state.md` § Human approvals.
- Output:
  - `spec.md:55` says the questions "add to these if the recommendations are accepted". They are now accepted, but no AC states either behaviour.
  - Task 2.1 must test "the accepted answers to Open questions 1 and 2", which the spec still lists as open.
  - As written, AC-5 contradicts answer 2. A copy dated in the future is "younger than 12 h", so AC-5 returns it without fetching.
- Fix:
  - Move the three answers into a Decisions section.
  - Add an AC for the 10 s limit. Say whether it covers reading the body as well as the response headers, because a weak connection can stall in either.
  - Add an AC for the future-dated copy: fetch, and keep the copy as the fallback.
  - Limit AC-5 to `0 ≤ now − fetchedAt < 12 h`.
  - Update `plan.md:13` to cite the new ACs.
- Precedent: pass 1 of tracks 1.2 and 2.1 classed unanswered open questions as Blockers.

## Correction

**C1. `NAME_EN` needs five fixes, not three: it has "The Bahamas" and "The Gambia".** (Stage B, reason 1, sent by AC-2)
- Check: listed all 177 `NAME_EN` values from the pinned file.
- Output: `('Bahamas', 'The Bahamas')` as `NAME_LONG` against `NAME_EN`, plus `'The Gambia'`. `spec.md:85-89` lists them as "Bahamas" and "Gambia", and gives only three replacements.
- Effect:
  - Matching the list by exact name leaves "The Bahamas", and the script then rejects its own output.
  - Adding "the" to the raw value gives "the The Bahamas". That passes the script's rule, because AC-2 only rejects names that **start** with "The ". Only the "read exactly as listed" half of AC-2 could catch it.
- Fix:
  - Add `The Bahamas` → `the Bahamas` and `The Gambia` → `the Gambia`.
  - Correct "three replacements" in § Names, in Correction 1 and in Open question 3.
- For Kostas: he accepted Open question 3 on the reason "so only three names are ours to maintain". The true number is five. The recommendation still holds, but tell him.

**C2. The spec drops `keep-shapes`, and without it two countries vanish with no test failing.** (Stage B, reason 1, sent by "What was measured")
- Check: `grep` for the setting in the track documents, then built the map with and without it.
- Output:
  - `spec.md:95` gives "the plan's settings" as "(countries 60%, seas 10%, precision 0.1)". Task 5, step 1 also says `keep-shapes`. Neither `spec.md` nor `plan.md` mentions it, and `plan.md:3-4` says `spec.md` holds the values.
  - With it: 123,646 bytes and no empty features. Without it: 123,513 bytes, and `empty [ 'Vanuatu', 'Solomon Islands' ]`.
- Effect: both countries keep their names but have no outline, so the app names the sea there instead. The size check, AC-2 and AC-3 all still pass.
- Fix: state the simplification settings as a rule in § Names, including `keep-shapes`. Add to AC-1 or AC-2 that every feature has at least one ring.

## Overspecified

None.

## Recorded

**R1. Half of AC-1 has no proof.** (Stage A, check 2)
- Check: compared `spec.md:19-20` with the Proof in `plan.md:9`.
- Output: the plan forces a failure only by lowering the size limit. Nothing shows that a bad name also stops the write.
- Cost: low, because the AC-2 test still catches a bad name in the committed file. Removing one replacement for a moment would prove it.

**R2. One proof in task 2.1 depends on how the HTML test page is written.** (Stage B, reason 1, sent by the Proof in `plan.md:13`)
- Check: ran `twoline2satrec` on what the code would see with the shape check removed.
- Output: `['<html>', '<head>']` gives `NaN` with no error, so the test fails as the plan expects. `['<!DOCTYPE html>', undefined]` throws `Cannot read properties of undefined (reading 'substring')`, which counts as a failed fetch, so the test still passes.
- Cost: with a one-line HTML page, the plan's removal check would wrongly suggest the test guards nothing. Use a page of at least three lines.

**R3. After its first failure, an old TLE fails on and off, not for good.** (Stage B, reason 1, sent by AC-10 and Known limits)
- Check: scanned the fixture hour by hour after `2039-12-08T18:00Z`.
- Output: it works again at 19:00, fails at `12-09T11:00`, works at 12:00, and so on past 12-19.
- Cost: `getTle` can accept such a copy and `issState` can throw an hour later. `spec.md:125` covers only the days before the TLE "stops propagating". This needs a copy about 13 years old, so it is harmless. AC-10 must keep its exact time.

## UNVERIFIABLE

None. The reviewer did not call CelesTrak (it read the sample saved while the spec was written) or check the Pages URL,
which exists only after the merge.

## Confirmed

- **Promises and tasks:** every promise maps to a task. AC-1 to AC-4 go to 1.1, AC-5 to AC-12 go to 2.1, and the corrections go to 3.1.
- **Graph:** every task has `blocked-by` and exactly one of AFK/HITL. There are no cycles, and no two tasks write the same file. Phase 1 ends in a working, tested `placeName`, so it is not a horizontal phase.
- **Fidelity:** the interfaces match Tasks 5 and 6 word for word. Row 1.3's "Done when" is covered, including `propagation failed` ending in `no-orbit` (AC-10). The deferrals to 3.1, 3.3 and 3.6 match those rows and Tasks 11, 12b and 16.
- **Size and counts:** 177 countries, 29 seas and 123,646 bytes. South Africa is the only country with a hole, and 12 seas have holes. 4.75% of the area is uncovered.
- **AC-3:** all 8 points give the listed feature, rebuilt from the pinned files with the reviewer's own ray casting.
- **Fixture TLE:** both lines are 69 characters, and `propagate` first returns `null` at `2039-12-08T18:00Z`, so AC-10 can be met.
- **Nonsense input:** gives `NaN` positions with no error. `propagateAt` (`src/orbit/iss.ts:23-27`) throws only on `null`, so the separate shape check is needed.
- **JSON import:** passes Vitest, typecheck and build. It needs `as Places`: without the cast, `tsc` fails with TS2345 because `kind` is read as `string`.
- **Location timeout:** the 10 s in `src/device/permissions.ts:28` is as quoted.
- **Project rules:** `src/orbit` stays pure, storage and fetch stay in `src/device`, and there is no new dependency.

Verdict: FAIL
