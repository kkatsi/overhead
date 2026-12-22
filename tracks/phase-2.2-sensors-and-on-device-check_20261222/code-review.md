# Code review: 2.2 Sensors and on-device check

Range `origin/main...HEAD`, HEAD `d72a3b3`. Two fresh readers, lightly shortened. "Orientation tests" are in
`src/device/orientation.test.ts`, "permissions tests" in `src/device/permissions.test.ts`.

## Spec

Zero Blockers. Ran `npm test` (43 passed), `npm run typecheck` (clean), a build outside the worktree (both pages
written) and one throwaway probe (5 passed, deleted).

- **AC-1 to AC-4**: met, each by its named orientation test. The probe also sent Android's relative and absolute
  events together: only the absolute one emitted.
- **AC-5**: met. The probe reproduced the "Now" column of Correction 1 within 0.3°. The wording is loose: the test
  holds each reading within 5° of 265°, while two readings can differ by 7.4°.
- **AC-6**: met, `stopping ends all calls`.
- **AC-7**: met. The repo does not test one API missing on its own; the probe did, and each cleared only its own
  field.
- **AC-8**: met, both pages are built.
- **AC-9**: met by the outdoor readings: iPhone +1.0°, Android −10.2°. With the 6° uncertainty of the bearing,
  Android could reach about 16° at the very worst, so its margin is thin.
- **AC-10**: met. The loosest reading is Android el −5.7 indoors; the criterion has no tolerance.
- **AC-11**: met, except Android landscape with the top to the right, which moved to 3.2.
- **AC-12**: moved to 3.2, backed by Kostas's words in `state.md`. Row 3.2 of the roadmap carries it.
- **AC-13**: pending until the pull request is written. The values are in the last lines of `state.md`.
- **Plan tasks**: every task marked done is in the diff. No unit test covers `src/debug.ts`; its evidence is the
  headless Chrome check and the phone visits.
- **Scope**: no decision is contradicted, and `index.html` is unchanged. The exports the plan did not name are
  logged. The edits to `spec.md` after approval follow its own rule that the phone wins, or Kostas's quote.

Not checked: the phones themselves, and `debug.html` in a browser.

## Standards

Zero Blockers. By reading only; no tests or build were run.

- **Rules that hold**: no dependency change; every colour, font, size and radius on `debug.html` is a Global
  Constraints value; `src/ar` stays pure; `src/debug.ts` is the entry-file exception `plan.md` states; the button
  is native with a visible focus outline; readouts use `textContent`; no secrets, LAN addresses or coordinates;
  no unused exports or duplicate patterns; docs changes stay in Task 9 and rows 2.2 and 3.2.
- **Not Blockers, for the owner to settle if wanted**:
  - `debug.html` shows nothing between the tap and the last permission answer, up to 10 s for location.
  - It says "Elevation" with a signed number, where the product copy says ANGLE and "34° up". `spec.md` applies
    only the colour, font, text size and button constraints to this page.
  - `copy-lint.mjs` had not been run. Run afterwards: 0 FAIL, 0 WARN, but it read only the visible button text,
    not the hidden readout labels.

Verdict: PASS
