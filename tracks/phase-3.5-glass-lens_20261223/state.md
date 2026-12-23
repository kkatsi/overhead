track: phase-3.5-glass-lens_20261223
source: roadmap:3.5
summary: Glass lens: WebGL lens, magnify 1.3×, refraction, fallback
stage: spec-approved
next: /implement-track phase-3.5-glass-lens_20261223
branch: ai/phase-3.5-glass-lens_20261223
worktree: .worktrees/ai/phase-3.5-glass-lens_20261223
base: main (cut at fc42b87)

## Human approvals
- 2026-12-23, Kostas, during /fix-review pass 1, by choosing options: panels "All three cases (Recommended)"; Low Power Mode "Yes, plain ring (Recommended)"; rim "Smooth, then tune (Recommended)"; lens return "No, only on reopening (Recommended)"
- 2026-12-23, Kostas, after /review-specs pass 2, by choosing options: C1 "Listen for the loss (Recommended)"; C2 "Measure frame rate first (Recommended)"; next step "Fix, then approve (Recommended)"
- 2026-12-23, Kostas, after /fix-review pass 2: "SPEC APPROVED phase-3.5-glass-lens_20261223"

## Log
- 2026-12-23 — accepted from roadmap:3.5
- 2026-12-23 — /review-specs pass 1 at 13ff6d6: FAIL, 3 blockers, 1 corrections, 1 applied
- 2026-12-23 — /fix-review pass 1: fixed B1 to B3 and C1; deferred none of them. Kostas answered all four open questions; recorded as Decisions 1 to 4 in `spec.md`. U1 and U2 can only be settled on the phones: AC-11 says what happens either way for U1, and U2 is a known limit with a check in /verify-track. Left as recorded: R1 and R3
- 2026-12-23 — /review-specs pass 2 at 5c5dc8d: FAIL, 0 blockers, 2 corrections, 0 applied
- 2026-12-23 — /fix-review pass 2: fixed C1 and C2 with the answers Kostas gave after pass 2; deferred none. Left as recorded: R1 to R3. U1 and U2 wait for the phones in /verify-track. These fixes get no third review, as Kostas chose ("Fix, then approve")
