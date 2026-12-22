# Review: phase-1.1-scaffold-and-deploy_20261222

Pass 1 · HEAD reviewed: `51efd17`

This repo is public, so home-folder paths in the reviewer's text are shortened and the LAN address is
left out. The findings are otherwise the reviewer's own.

## Applied

- **O1 (Overspecified)** `plan.md` task 1.1, file list.
  - Before: `src/main.ts`, `src/vite-env.d.ts` (only if `types: ["vite/client"]` does not cover it), `src/orbit/fixtures.ts`
  - After: `src/main.ts`, `src/orbit/fixtures.ts`
  - Evidence: the template's `tsconfig.json` has `"types": ["vite/client"]`, and typecheck passed with `import.meta.env.DEV` in `main.ts` and no such file.

## Blocker

**B1. Task 1.1 is AFK but depends on an unanswered question.** (Stage A, checks 2 and 3, open questions)
- `plan.md:8` says "Page content follows Open question 1" and is marked `AFK`, `blocked-by: none`.
- `spec.md:60-62` has only a recommendation, "Answers: Kostas". `state.md` § Human approvals is empty.
- Every other task depends on 1.1, directly or through others. An unattended run would either stop there or guess the copy on a public page.
- **Needed:** Kostas's answer, written into the spec as a requirement. The recommended answer works technically (with the value behind `import.meta.env.DEV`, the bundle has 0 matches for `isSecureContext`).

## Correction

**C1. Open question 3 rests on a false premise, and its recommended fix would have no effect.** (Stage A sent me)
- `spec.md:65-69` says the default Stop-hook patterns will be a problem and recommends adding `repos/overhead/validation-patterns` to the plugin before `/implement-track`.
- The pattern facts are right: `npm run typecheck` matches neither `lint` nor `type-check|tsc`.
- But the hook never runs its checks in this repo. The plugin's `hooks/require-evidence.sh` contains `w8_in_workspace || { cat >/dev/null; exit 0; }`, and its header says "Outside the WeAre8 workspace it does nothing".
- I sourced `lib.sh` from this worktree and called `w8_in_workspace`. It returned "out" for both the plugin clone and the installed copy.
- As written, the question sends Kostas to edit an unrelated work repo for nothing.
- **Fix:** drop the hook half of the question. Keep the GitLab half, which is real: `/ship-track` Preflight 2 and 4 call `glab auth status` and `glab mr list`.
- **Add who pushes.** "Push and open the pull request" (`plan.md:21`) names nobody, and the user's Claude Code settings deny `Bash(git push)` and `Bash(git push *)`. The answer should say that Kostas pushes, or what else he decides.

**C2. The plan never says to ignore `node_modules` and `dist`.** (Stage A sent me)
- `plan.md:8` says "Add `.worktrees/` to `.gitignore`" and "copy in only what is needed", which reads as if a `.gitignore` already exists.
- It does not: `cat .gitignore` gives "No such file or directory". `git check-ignore` on `node_modules/x` and `dist/x` matches nothing. Only `.worktrees/` is ignored, through the user's global `.gitignore`.
- Followed literally, the new file holds one line, and `git add -A` would stage `node_modules` for a public repo.
- **Fix:** say "copy the template's `.gitignore` (it covers `node_modules`, `dist` and `*.local`) and add `.worktrees/`".

**C3. Plan as a graph: two edges that no read or write forces.** (Stage A, check 6f)
- `2.3 blocked-by 2.1`: 2.3 writes `LICENSE`, `package.json` and `package-lock.json`; 2.1 writes only `deploy.yml`. The real dependency is 1.1, which creates `package.json`.
- `2.2 blocked-by 2.1`: the Pages call reads nothing that 2.1 writes.
- **If these edges change, add 2.1 to 2.4's `blocked-by`.** Today 2.1 reaches 2.4 only through 2.2 and 2.3, and `/accept` requires a path from every task to the roadmap task.
- This is the author's decision. The cost of leaving it is only lost parallelism.

## Recorded

**R1. Open question 2 (enable Pages) is unanswered.** Task 2.2 is HITL and asks for the approval itself, so nothing is guessed. Cost: one extra stop. If Kostas answers now, log it in `state.md` § Human approvals.

**R2. Open question 4 (`context/conventions.md`) is unanswered.** The plan has no task for it, so it already follows the recommended "no". Only a "yes" would need a new task.

**R3. AC-2 does not cover its own fallback.** `spec.md:15` requires both phones to open "the LAN dev URL", while 1.3 allows an HTTPS tunnel if a phone refuses the certificate. In that case AC-2 is not met as worded. The roadmap row and Task 1 have the same mismatch, so the spec is faithful to its source. Cost: if the tunnel is used, someone must accept it as meeting AC-2.

**R4. The placeholder page and the UI rules.**
- `CLAUDE.md` says "Before any UI work, load the `design-taste-frontend` skill and read `../tasks/lessons.md`", and that the Global Constraints (colours, type) apply to every item.
- Task 1.1 writes a public page and mentions neither. The spec moves tokens and fonts to 3.1, which matches the roadmap.
- Cost: an unstyled public page until 3.1.
- `../tasks/lessons.md` resolves only from the main checkout. From the worktree, `../tasks` does not exist.

**R5. `spec-paths` "missing" entries.** None misleads an implementer:
- `satellite.js` is an npm package.
- `src/orbit/fixtures.ts` and `.github/workflows/deploy.yml` are files this track creates.
- `index.html` at `spec.md:42` is the template's file.
- `debug.html` is out of scope, owned by 2.2.

## UNVERIFIABLE

**U1. Whether iPhone Safari and Android Chrome accept the self-signed certificate and report `isSecureContext === true`.** This needs the two phones. Task 1.3 is the right place, and it has a fallback.

**U2. The workflow on GitHub's Linux runner, and the first Pages deployment.** I ran the four commands only on macOS. The lockfile does contain the linux-x64 bindings for rolldown, lightningcss and typescript. The PR's `check` run resolves the first part; the deployment can be proved only after the merge, as AC-3 says.

## Confirmed

- Every promised behaviour has a task, every criterion has an evaluator, and the documents match roadmap row 1.1, Task 1 and the Global Constraints.
- The graph has no missing ids and no cycles; phase 1 ends with AC-2 proved.
- On Node 22.23.2 with npm 10.9.8, `npm ci`, typecheck, test and build all passed with a lockfile written by npm 11.17.0. `dist/index.html` loads from `/overhead/assets/`.
- The smoke test fails with placeholder strings and passes with the real TLE.
- Without `test.include`, Vitest also collects tests under `.worktrees/`.
- `npm run dev -- --host` answered 200 over HTTPS on the LAN address. A tunnel needs no Vite config change.
- The action majors named in the plan exist and are the latest; the split between `check` and `deploy` is supported.

Verdict: FAIL
