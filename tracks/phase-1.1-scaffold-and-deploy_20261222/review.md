# Review: phase-1.1-scaffold-and-deploy_20261222

Pass 2 · HEAD reviewed: `57a68dd` · Pass 1 is in this file's git history (`a543803`).

This repo is public, so home-folder paths in the reviewer's text are shortened. The findings are otherwise
the reviewer's own.

## Applied

None.

## Blocker

None.

## Correction

None.

## Recorded

**R1. Part of the new `.gitignore` proof cannot fail on this machine.** (Stage B, reason 1; `plan.md:8`)
- Check: I ran the proof command in a throwaway repo with the template's `.gitignore` and **without** the `.worktrees/` line. It still printed all three paths.
- `git check-ignore -v` shows why: `~/.gitignore:1:.worktrees/`. The user's global ignore file already covers it.
- Cost: if the implementer forgets the line, the proof still passes, and other clones of the public repo would not ignore `.worktrees/`. The instruction itself is explicit, so the risk is low.
- Cheap fix if wanted: use `git check-ignore -v` and require `.gitignore:` as the source of all three.

**R2. The new edge lets 2.3 run while the dev server is needed.** (Stage A, check 6)
- 2.3 is now blocked only by 1.1, so it can overlap 1.2 and 1.3. Its proof runs `npm ci`.
- `npm help ci`: "If a node_modules is already present, it will be automatically removed before npm ci begins its install."
- Cost: run in the same worktree during the phone check, it can break the dev server, which then needs a restart. No file conflict and no wrong result, so the edge is still right. 2.1 is unaffected because it uses a clean clone.

**R3. AC-2 still does not cover the tunnel fallback.** (Stage A, check 2; `spec.md:15`, task 1.3)
- This is pass 1's R3, unchanged and faithful to the source.
- Cost: if a phone refuses the certificate, someone must accept the tunnel as meeting AC-2.

**R4. `spec-paths` "missing" entries.** (From the brief)
- None misleads an implementer. The six are an npm package, two files this track creates, the template's `index.html`, and two out-of-scope files. `context/conventions.md` is new since pass 1, and `spec.md:55` names it only to exclude it.

## UNVERIFIABLE

**U1. Whether both phones accept the certificate and report `isSecureContext === true`.** Not resolvable yet. It needs the two phones; task 1.3 is the right place.

**U2. The workflow on GitHub's Linux runner, and the first Pages deployment.** Not resolvable yet: there is no workflow file and Pages is off. The pull request's `check` run settles the first part, and the first run after the merge settles the second.

**U3. Whether Kostas approved the word "unstyled".** (Stage A, check 4)
- `spec.md:63-65` lists "unstyled" under "Answered by Kostas". `state.md:12` records only "Name and Coming soon" and the development-only value.
- Pass 1's recommended answer (`spec.md` at `51efd17`) did not say "unstyled" either. A grep of the repo's Markdown finds the word only in this track's files.
- It changes nothing the implementer needs to decide: tokens and fonts are out of scope until 3.1 anyway. The only question is whether the word is his or the author's.
- What would resolve it: the text of the option Kostas picked during `/fix-review`, which the dispatching session may have, or one word from him.
- Dispatching session's note: the option Kostas picked read "The word "overhead" and "Coming soon.", unstyled. The secure-context value for the phone check shows only in development." So the word was part of the answer.

## Confirmed

- All pass 1 fixes (B1, C1, C2, C3, O1) are present.
- Every requirement has a task, every criterion has an evaluator, and there are no contradictions. The spec matches roadmap row 1.1, Task 1 and the Global Constraints.
- The graph has no unknown ids and no cycles; every task has one label and reaches 2.4; phase 1 ends with AC-2 proved.
- With vite 8.4.5, a page whose text is in `index.html` and one whose text is written by `main.ts` both build to a script under `/overhead/assets/` with 0 matches for `isSecureContext`.
- The Pages call accepts a body with only `build_type`, and the active `gh` account has the permission it needs. Pages is still off. The call itself was not run.
- Actions is enabled on the repo.
- Not rechecked: Node 22, the full test run and the dev server over the LAN. Pass 1 covered them and the rewritten sections do not change them.

Verdict: PASS
