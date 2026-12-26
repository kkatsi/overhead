track: separate-logic-from-views_20261226
source: none
summary: Separate the business logic from the Solid views: views render, hooks orchestrate, services decide, enforced by a linter
stage: spec-approved
next: /implement-track separate-logic-from-views_20261226
branch: ai/separate-logic-from-views_20261226
worktree: .worktrees/ai/separate-logic-from-views_20261226
base: main (cut at 437ce87)

## Human approvals
- 2026-12-26, Kostas, by choosing options before the spec was written: scope "Component pattern (Recommended)"; enforcement "Yes, oxlint in CI (Recommended)"; naming "useCamera.ts (Recommended)". The text of the chosen scope named the folders "app, screens, domain (orbit, AR, view rules), device, ui, with imports in one direction. No modules folder, because the app has one business capability"
- 2026-12-26, Kostas, after /review-specs pass 1, by choosing options: UI text "Codes, then text files (Recommended)"; view rule "Yes, stricter (Recommended)"; the seven technical findings and the next step "Fix, then one more review (Recommended)". The text of the chosen UI text option: "Rules return codes such as 'locked' or 'compassUnsure'. Separate text files turn codes into words, and only hooks use them. guidance.ts and format.ts stay as they are, as part of that text layer with their tests."
- 2026-12-26, Kostas, after /review-specs pass 2, by choosing options: the diagram label and the Loading heading "Follow the rule (Recommended)"; next step "Fix, then approve (Recommended)"
- 2026-12-26, Kostas, after /review-specs pass 2 and its fixes: "merged PR 16, SPEC APPROVED separate-logic-from-views_20261226"

## Log
- 2026-12-26 — accepted from an ad-hoc request through /implement-prompt
- 2026-12-26 — /review-specs pass 1 at e36b649: FAIL, 3 blockers, 6 corrections, 0 applied
- 2026-12-26 — /fix-review pass 1: fixed B1 to B3, C1 to C6 and R1 to R5; none deferred. C5 and C6 as answered by Kostas (Decisions 4 and 5). U1 settled: `npm test` on this branch, where `src` equals 437ce87, passes 419 tests. U2 settled: the text of the option he chose is now under Human approvals. The stricter view rule was tried with oxlint 1.78.0 on a scratch file: 7 forbidden imports reported, 6 allowed ones not
- 2026-12-26 — /review-specs pass 2 at 51ca523: FAIL, 0 blockers, 2 corrections, 2 applied (one of them reported as a blocker)
- 2026-12-26 — /fix-review pass 2: fixed C1, C2 and R1 to R4 as answered by Kostas; none deferred. U1 settled: the text of the option he chose is under Human approvals. U2 is settled by the baseline build in 1.1
