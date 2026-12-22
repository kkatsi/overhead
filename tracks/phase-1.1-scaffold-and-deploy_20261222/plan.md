# Plan: 1.1 Scaffold and deploy

Paths are relative to the worktree root. Exact values: Task 1 of
`docs/superpowers/plans/2026-12-22-overhead.md`.

## Phase 1: A tested, built page that phones can open

- [x] **1.1** Scaffold the app, test first. Generate the `vanilla-ts` template in a temporary folder and copy in only what is needed, so existing files are never overwritten. Name the package `overhead`, install the dependencies from the spec, and add the `test` and `typecheck` scripts. Write `src/orbit/fixtures.ts` with placeholder strings and `src/smoke.test.ts`, see the test fail, then put in the real TLE. Set `strict` in `tsconfig.json`. In `vite.config.ts` set `base`, `basicSsl()` and `test.include: ['src/**/*.test.ts']`, so tests in `.worktrees/` are never collected from the repo root. Remove the demo files and the favicon link. Copy the template's `.gitignore`, which covers `node_modules`, `dist` and `*.local`, and add `.worktrees/` to it. The page shows "overhead" and "Coming soon.", unstyled, and prints `isSecureContext` only when `import.meta.env.DEV` is true. Files: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`, `src/orbit/fixtures.ts`, `src/smoke.test.ts`, `.gitignore`. Proof: `npm test` (1 passed), `npm run typecheck` and `npm run build` exit 0; `dist/index.html` loads its script from `/overhead/assets/`; the built script does not contain `isSecureContext`; `git check-ignore node_modules/x dist/x .worktrees/x` prints all three · blocked-by: none · AFK
- [x] **1.2** Prove the dev server on the LAN. Files: none. Proof: with `npm run dev -- --host` running, `curl -sk` on the printed `https://{LAN IP}` URL returns 200 for `/overhead/` · blocked-by: 1.1 · AFK
- [x] **1.3** Check both phones (AC-2). Open the LAN URL on the iPhone and the Android phone, accept the certificate warning, and read the secure-context value. If a phone refuses the certificate, use an HTTPS tunnel and record it in `CLAUDE.md`. Files: `CLAUDE.md` (only for the tunnel). Proof: Kostas reports `true` on both phones; log it in `state.md` · blocked-by: 1.2 · HITL

## Phase 2: Checks, deployment and licence

- [x] **2.1** Write the workflow. Job `check` runs on `pull_request` and on push to `main`: Node 22, `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, then uploads `dist` with `actions/upload-pages-artifact` on push to `main` only. Job `deploy` needs `check`, runs only on push to `main`, uses `actions/deploy-pages` with the `github-pages` environment, and is the only job with `pages: write` and `id-token: write`. Current majors: checkout v7, setup-node v7, upload-pages-artifact v5, deploy-pages v5. Files: `.github/workflows/deploy.yml`. Proof: the file parses as YAML, and the four `check` commands pass on Node 22 in a clean clone, which also proves the lockfile works with that Node's npm · blocked-by: 1.1 · AFK
- [x] **2.2** Enable GitHub Pages with GitHub Actions as its source; Kostas approved this on 2026-12-22 (`spec.md` Decision 2): `gh api -X POST repos/kkatsi/overhead/pages -f build_type=workflow`. Files: none. Proof: `gh api repos/kkatsi/overhead/pages` returns `build_type: workflow` · blocked-by: none · AFK
- [x] **2.3** Add the MIT licence, "Copyright (c) 2026 Kostas Katsinaris", and `"license": "MIT"` in the package file. Files: `LICENSE`, `package.json`, `package-lock.json`. Proof: `npm pkg get license` prints `"MIT"`, and `npm ci` still passes · blocked-by: 1.1 · AFK
- [x] **2.4** Mark row 1.1 done in the roadmap, with ✅ and a `*Done {date} (track phase-1.1-scaffold-and-deploy_20261222)*` line. Files: `prd/README.md`. Proof: `git diff origin/main -- prd/README.md` changes only that row · blocked-by: 1.3, 2.1, 2.2, 2.3 · AFK

## Ship and after

- Kostas pushes the branch and opens the pull request on GitHub; the agent prepares the description. The `check` job is green on it (AC-1).
- After the merge, the `deploy` job is green and `https://kkatsi.github.io/overhead/` returns 200 with its
  script loading from `/overhead/assets/` (AC-3).
