# Code review: phase-1.1-scaffold-and-deploy_20261222

Diff read: `origin/main...c1e7f1c`, 2026-12-22. This repo is public, so local paths are shortened, and the
readers' reports are condensed: verdicts, evidence and gaps are kept.

## Spec

**Zero Blockers. Pass.** AC-1 and AC-3 can only be proved on GitHub, after the PR and after the merge.

- **AC-1** Code and check in place, CI run pending. On Node 22.24.0 with npm 10.9.11, `npm ci`, `npm run typecheck`, `npm test` (1 passed) and `npm run build` all exit 0. The lockfile includes the linux-x64 bindings.
- **AC-2** Delivered; the phone result rests on Kostas's record in `state.md`, which does not give the value read on each phone. The LAN URL returned 200 over HTTPS, and headless Chrome with certificate errors ignored showed `isSecureContext: true`.
- **AC-3** Code in place, provable only after the merge. The `github-pages` environment allows `main`, and the job's permissions match the deploy-pages v5 README.
- **Plan tasks 1.1 to 2.4:** all done as written. Not provable: that the smoke test failed first, because the scaffold is a single commit.
- **Decisions 1 to 4:** followed. Nothing from the out-of-scope list was built.
- **Remaining risk:** the roadmap already says Done, as task 2.4 ordered, while AC-1 and AC-3 are still unproved.

## Standards

**Blockers: none. Pass.**

- **Candidate dropped:** `src/main.ts` uses `document` and `window.isSecureContext`, while `CLAUDE.md` says "browser APIs only in `src/device` and `src/ui`". The plan prescribes it, the file is the app's entry point with no orbit, AR or state code, and the value does not reach production. A few words in `CLAUDE.md` would stop later reviews raising it again.
- **Runtime dependencies:** exactly the three the Global Constraints allow.
- **Smoke test:** fails when the catalogue number in the fixture changes.
- **Strict TypeScript:** in effect; an untyped parameter fails typecheck.
- **Privacy and secrets:** no analytics, cookies or network calls; no tokens, LAN addresses, home-folder paths or email addresses in the diff.
- **Workflow:** only `deploy` can write to Pages, it runs only on push to `main`, and all four action tags exist.
- **Not checked:** the workflow running on GitHub, and the phones.

Verdict: PASS
