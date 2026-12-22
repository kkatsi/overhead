track: phase-1.1-scaffold-and-deploy_20261222
source: roadmap:1.1
summary: Scaffold and deploy: Vite, strict TypeScript, Vitest, HTTPS dev server, PR checks, GitHub Pages, MIT licence
stage: implemented
next: Kostas pushes and opens the pull request, then /verify-track phase-1.1-scaffold-and-deploy_20261222
branch: ai/phase-1.1-scaffold-and-deploy_20261222
worktree: .worktrees/ai/phase-1.1-scaffold-and-deploy_20261222
base: main (cut at ed307e3)

## Human approvals
- 2026-12-22, Kostas, answers to the open questions during /fix-review:
  - Page content: "Name and Coming soon"; the secure-context value shows only in development.
  - GitHub Pages: "Yes, enable it"; the agent runs the call at task 2.2 without asking again.
  - Shipping: Kostas pushes the branch and opens the pull request; the agent prepares the description.
  - `context/conventions.md`: "No".
- 2026-12-22, Kostas: "SPEC APPROVED phase-1.1-scaffold-and-deploy_20261222"
- 2026-12-22, Kostas: "HITL DONE 1.3"

## Log
- 2026-12-22 — accepted from roadmap:1.1
- 2026-12-22 — /review-specs pass 1 at 51efd17: FAIL, 1 blockers, 3 corrections, 1 applied
- 2026-12-22 — /fix-review pass 1: fixed B1, C1, C2, C3; deferred none (U1 is proved by task 1.3, U2 by the PR and the first deployment); Kostas answered open questions 1 to 4
- 2026-12-22 — /review-specs pass 2 at 57a68dd: PASS, 0 blockers, 0 corrections, 0 applied
- 2026-12-22 — wave 1 (1.1, 2.2) and wave 2 (1.2, 2.1, 2.3) done. Deviation: both waves ran in the main session, not in subagents, because the tasks were tiny and wrote no common file. The `npm ci` proof ran in a clean clone on Node 22.24.0 with npm 10.9.11, so it could not break the dev server (review R2). GitHub Pages is enabled with `build_type: workflow`
- 2026-12-22 — HITL stop: 1.3: open the LAN dev URL on the iPhone and the Android phone and confirm `isSecureContext: true` on both
- 2026-12-22 — 1.3 done: Kostas confirmed the phone check (AC-2); no tunnel was needed, so `CLAUDE.md` is unchanged
- 2026-12-22 — walk skipped: `spec.md` says `Screen change: no`
- 2026-12-22 — phase 1 done (1.1 to 1.3). Deviation: none beyond the wave note above
- 2026-12-22 — phase 2 done (2.1 to 2.4). Self-review of the full diff: no findings. No i18n in this repo. Still to prove: AC-1 on the pull request, AC-3 after the merge. Shipping is manual on GitHub (`spec.md` Decision 3)
- 2026-12-22 — /ship-track: readers PASS (spec, standards), 0 blockers. Not pushed: Kostas pushes and opens the pull request (`spec.md` Decision 3), so the stage stays `implemented` until it exists
