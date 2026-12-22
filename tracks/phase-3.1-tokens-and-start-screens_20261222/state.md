track: phase-3.1-tokens-and-start-screens_20261222
source: roadmap:3.1
summary: Tokens and start screens: tokens, glass, format.ts, Start night and day
stage: done
next: —
pr: https://github.com/kkatsi/overhead/pull/7
branch: ai/phase-3.1-tokens-and-start-screens_20261222
worktree: .worktrees/ai/phase-3.1-tokens-and-start-screens_20261222
base: main (cut at 1537822)

## Human approvals
- 2026-12-22, Kostas, answering the open questions during /fix-review pass 1, by choosing options: background "Drawn in CSS"; tap "Say it's coming"; no orbit yet "Neutral, then approved"; live updates and "in 7h 12m" "Yes to both"
- 2026-12-22, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-3.1-tokens-and-start-screens_20261222"
- 2026-12-22, Kostas, /verify-track, after being asked for problems or a sign-off: "i cross checked eveything"

## Log
- 2026-12-22 — accepted from roadmap:3.1
- 2026-12-22 — /review-specs pass 1 at e7a03ff: FAIL, 1 blockers, 4 corrections, 0 applied
- 2026-12-22 — /fix-review pass 1: fixed B1 and C1 to C4, and the recorded R1 and R3; deferred none; U1 needs the iPhone and stays with /verify-track; Kostas answered open questions 1 to 5
- 2026-12-22 — /review-specs pass 2 at b819d61: PASS, 0 blockers, 0 corrections, 0 applied
- 2026-12-22 — phase 1 done (1.1). Deviation: `vite.config.ts` was not in the plan. Start is the first page to bundle `satellite.js`, whose worker uses top-level await, and `npm run build` fails without `worker: { format: 'es' }`. No worker or WASM file ends up in `dist`. Choices the spec left open: without an orbit the clock stays and only "LIVE" goes; the orbit marker moves up as the text grows; Start's layout rules live in `tokens.css`
- 2026-12-22 — phase 2 done (2.1, 2.2, 2.3). Choice the spec left open: the day version's dark band moves with the text instead of sitting at the board's fixed height, which settles review R8. The lowest text contrast measured was 4.8:1 for "Find it." and 6.5:1 for the rest. Location is read once, on load. Deviation: none
- 2026-12-22 — phase 3 done (3.1). Deviation: none
- 2026-12-22 — 1.1, 2.1 and 2.2 ran as one wave in three subagents; 2.3 and 3.1 ran in the main session. Headless Chrome checks covered both boards, every AC-11 size before and after the tap, and the loading, failed, no-map, no-storage and location states. Self-review of the full diff: no findings to fix. Known and accepted: after a failed fetch, Start does not try again until it is reloaded (3.3 adds "Try again"). Not checked: Safari and real phones (AC-13, `/verify-track`)
- 2026-12-22 — shipped: preflight green at 12b7126 (159 tests, typecheck, build; main has not moved). Readers PASS (spec 0 blockers, standards 0 blockers). Kostas ran /ship-track; the agent pushed the branch and opened a draft pull request, https://github.com/kkatsi/overhead/pull/7
- 2026-12-22 — verified: Kostas checked the page served over the LAN from the list in /verify-track (first visit, live orbit, tap, distance, layout; day version by screenshot or the next day) and reported no issues, so none were fixed. The answer did not say which phones were used or how the day version was judged. `check` passed on pull request 7. The dev server is stopped. No screenshots were added
