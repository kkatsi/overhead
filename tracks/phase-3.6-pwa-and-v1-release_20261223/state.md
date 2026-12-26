track: phase-3.6-pwa-and-v1-release_20261223
source: roadmap:3.6
summary: PWA and v1 release: manifest, generated service worker, icons, README with recording
stage: done
next: merge the second pull request, tag that merge v1.0.0, then /finalize-track phase-3.6-pwa-and-v1-release_20261223
pr: https://github.com/kkatsi/overhead/pull/14
branch: ai/phase-3.6-pwa-and-v1-release_20261223
worktree: .worktrees/ai/phase-3.6-pwa-and-v1-release_20261223
base: main (cut at 0b481cf)

## Human approvals
- 2026-12-23, Kostas, during /fix-review pass 1, by choosing options: updates "At the next opening (Recommended)"; icon "ISS inside the ring (Recommended)"; status bar "Yes, fill the screen (Recommended)"; fake city "Lisbon (Recommended)"; version "Yes, 1.0.0 (Recommended)"; roadmap "Small second PR, then tag (Recommended)"; next step "One more review (Recommended)"
- 2026-12-23, Kostas, after /review-specs pass 2: "SPEC APPROVED phase-3.6-pwa-and-v1-release_20261223"
- 2026-12-23, Kostas, after the guided check on both phones and the lens check on the Android phone: "HITL DONE 3.1"
- 2026-12-23, Kostas, after being shown the icon preview: "HITL DONE 2.3"
- 2026-12-23, Kostas, asked whether the README and the pull request should go ahead now, with the recording following in the second pull request before the tag: "yes, go ahead with the README and pull request now"
- 2026-12-23, Kostas, during /verify-track, asked to look at the README and the "no orbit data" screen, and to say what he would change or "I'm happy": "its ok"

## Log
- 2026-12-23 — accepted from roadmap:3.6
- 2026-12-23 — /review-specs pass 1 at d1c5b5e: FAIL, 0 blockers, 4 corrections, 1 applied
- 2026-12-23 — /fix-review pass 1: fixed C1 to C4, and R1 to R4; deferred none of them. Kostas answered all five open questions and how the roadmap reaches main; recorded as Decisions 1 to 6 in `spec.md`. New task 3.4 works out the recording link. U1: `sw.js` is exempt in AC-3. U2 can only be settled on an installed iPhone app (AC-14). Left as recorded: R5
- 2026-12-23 — /review-specs pass 2 at 03a75bf: PASS, 0 blockers, 0 corrections, 1 applied
- 2026-12-23 — wave 1 done (1.1, 2.1, 3.4, in subagents), then 1.2, 2.2 and 4.1 here. In headless Chrome on the built `dist`, AC-3 to AC-9 hold. The offline copy is 441 kB with icons, the main JS file 106.12 kB. AC-3's "Start names the place" holds while location is not granted yet. With location granted, Start shows the distance instead, as it did before this track
- 2026-12-23 — review U1 settled: no `favicon.ico` request showed up. Not checked: real phones, Safari
- 2026-12-23 — for 3.3: the clip must start after the start page and leave out the iPhone's status bar, because both show the real time zone. The recording link is good until the evening of 26 December
- 2026-12-23 — HITL stop: 2.3: look at the icon preview and approve it, or say what to change
- 2026-12-23 — HITL stop: 3.1: run the guided check on `debug.html` on the iPhone, then on the Android phone, then look at the lens on the Android phone with `?target=0,10`
- 2026-12-23 — 3.1 done, results in `phone-checks.md`. On the Android phone, the first guided check failed on one heading (+149.8°, top to the right) and the second passed. Cause not proved, no code changed
- 2026-12-23 — HITL stop: 3.2: record the lock-on on the iPhone at night, with the steps in `recording.md`, and hand over the video
- 2026-12-23 — 2.3 done: the icon is approved as drawn in 2.1 (AC-11), no change
- 2026-12-23 — plan changed by Kostas after spec approval: the recording (3.2) moved to after the merge, into the second pull request (Decision 7, AC-16). It replaces the HITL stop for 3.2. 3.3 is now the README alone
- 2026-12-23 — phases 1 to 4 done. Self-review of the full diff: nothing to fix. Recorded: `offlineFiles` lists the kinds of files to keep, so a new kind of asset works online only until a pattern is added; after a failed update, an empty `overhead-` cache stays until the next good one; `celestrak.org` did not answer from this computer on the evening of 2026-12-23, so its README link was not confirmed
- 2026-12-23 — shipped: draft PR https://github.com/kkatsi/overhead/pull/14. Code review: spec PASS, standards PASS, no blockers. `celestrak.org` answers again, so every README link is confirmed. Merging is a one-way door: phones keep the service worker after a revert, and taking it back needs a `sw.js` that removes itself
- 2026-12-23 — /verify-track: Kostas was given the README on GitHub, a screenshot of the "no orbit data" screen and the dev server. Issues found: none, so nothing was fixed. He did not say whether he opened the app from the dev server, and no screenshots were supplied. `done` covers the first pull request only: the live checks, the recording, the roadmap row and the tag are still open (Decisions 6 and 7), so /finalize-track comes after them
- 2026-12-26 — recording done (AC-16): `docs/lock-on.gif`, 2.8 MB, in the README with the line about the simulated time and place. Kostas approved the background. Still open: the Android phone in airplane mode, then the second pull request with roadmap row 3.6, and the tag
- 2026-12-26 — all live phone checks done, the last one on the Android phone in airplane mode. Roadmap row 3.6 marked done. Validation before the second pull request: 419 tests passed, typecheck and build exit 0
