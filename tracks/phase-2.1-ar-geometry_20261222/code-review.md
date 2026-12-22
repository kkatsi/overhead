# Code review: phase-2.1-ar-geometry_20261222

Diff read: `origin/main...ebf1be2`, then the fix `d72e09b`, 2026-12-22. This repo is public, so local paths are
left out, and the readers' reports are condensed: verdicts, evidence and gaps are kept.

## Spec

**Zero Blockers. Pass.**

- **AC-1 to AC-9:** each has its code and a named test; 11 tests pass. Typecheck and build pass.
- **Plan tasks 1.1, 2.1, 2.2:** done as written, with the ordered files and commit messages. The docs diff
  touches only Tasks 7 and 8, Task 9 step 5, and roadmap rows 2.1 and 2.2.
- **Deviation** (`up` not renormalised separately): holds. A temporary probe found the axes orthonormal
  within 1e-6 over 5,000 large, erratic pose jumps.
- **Probe, also passed:** `poseFromEuler` equals an independently multiplied rotation over a grid of angles
  and all four screen angles; negating the screen angle puts the 10° east target on the wrong side; the edge
  angle direction and the viewport bounds are correct today, but no committed test covers them (R3 in
  `review.md`).
- **Not checked:** the browser's `screen.orientation.angle` convention, which roadmap 2.2 proves on phones.

## Standards

**Round 1: one Blocker. Round 2, scoped to its fix: zero Blockers. Pass.**

- **S1, fixed in `d72e09b`.** The smoother tests still passed when `createPoseSmoother` was replaced by
  `return (p) => p`, because nothing asserted that the output lags the input. The convergence test now
  requires the first sample after a 30° step to be more than 20° behind. The no-op, `k = 1`, `k = 0.5` and
  `k = 0.05` all fail; `k = 0.15` passes.
- **Known test gaps, not Blockers:**
  - Swapping the `atan2` arguments, or reducing `onScreen` to `depth > 0`, still passes (R3, accepted with the
    spec).
  - The lag assertion covers `forward` only; losing the smoothing on `up` (phone roll) would go unnoticed.
- **Rules:** `src/ar` uses no browser API, no dependency was added, and every helper is used.
- **Secrets and private data:** none in the file contents. The commits carry the author's work email address,
  as earlier commits on `main` do.

Verdict: PASS
