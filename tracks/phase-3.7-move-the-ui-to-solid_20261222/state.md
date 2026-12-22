track: phase-3.7-move-the-ui-to-solid_20261222
source: roadmap:3.7
summary: Move the UI to Solid: Solid 2 replaces the hand-written DOM code, Start converted with no visible change
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/9
branch: ai/phase-3.7-move-the-ui-to-solid_20261222
worktree: .worktrees/ai/phase-3.7-move-the-ui-to-solid_20261222
base: main (cut at d9a931f)

## Human approvals
- 2026-12-22, Kostas, answering open question 1 during /fix-review pass 1, by choosing an option: component tests for Start "No, reconsider in 3.3"
- 2026-12-22, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-3.7-move-the-ui-to-solid_20261222"
- 2026-12-23, Kostas, /verify-track, after being asked to check both phones and sign off or report problems: "everything looking good"

## Log
- 2026-12-22 — accepted from roadmap:3.7
- 2026-12-22 — /review-specs pass 1 at 1589428: FAIL, 0 blockers, 1 corrections, 4 applied
- 2026-12-22 — /fix-review pass 1: fixed C1; deferred none; U1 needs real phones and stays with /verify-track; Kostas answered open question 1: no component tests in this track, reconsider in 3.3
- 2026-12-22 — /review-specs pass 2 at 655b7c6: PASS, 0 blockers, 0 corrections, 2 applied
- 2026-12-22 — phase 1 done (1.1, 1.2). JS size, main file, from `npm run build`: 25.68 kB (12.54 kB gzip) at d9a931f, 54.62 kB (24.31 kB gzip) at 6360d7a. Headless Chrome, both builds side by side with a faked orbit, location and clock: elements, attributes, positions, sizes, computed text styles and text are the same in all six states and after the tap, at 390 × 844 and 320 × 600 (AC-5). No permission call on a first visit, before or after the tap (AC-6). Across 5 live headline updates the button stayed the same element with focus, and the notice changed once (AC-7). No uncaught error in any state, none with `localStorage` blocked, and no Solid warning on the dev server; a deliberately broken copy did raise one (AC-8). Screenshots matched too, except the failed state at 390 × 844 in two of three runs: the odd image came once from the new build and once from the old one, and 16 further shots of that state were identical, so it is Chrome's rendering and not the change. Deviation: none
- 2026-12-22 — phase 2 done (2.1). Deviation: none
- 2026-12-22 — all three tasks ran one after another in the main session. `design-taste-frontend` was loaded, but its page plan, checker and gate were not used, because the look had to stay the same. Self-review of the full diff: no findings to fix. Known and accepted: the main JS file is about twice as large, and Start's focus and announcements have no committed test (Decision 1). Not checked: Safari and real phones (AC-11, `/verify-track`)
- 2026-12-23 — shipped: draft PR https://github.com/kkatsi/overhead/pull/9. Code review: spec PASS, standards PASS, 0 blockers
- 2026-12-23 — verified: Kostas checked the page served over the LAN from the list in /verify-track (look, first load, live updates, tap, rotate and reload, optional screen reader) and reported no issues, so none were fixed. The answer did not say which phones were used or whether the screen reader step was done. `check` passed on pull request 9. No screenshots were added
