# 1.1: Scaffold and deploy

Source: roadmap:1.1 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Task 1
Screen change: no — placeholder page only; the first real screen is roadmap 3.1

## Summary

Set up Vite, strict TypeScript and Vitest, with an HTTPS dev server that phones can open on the LAN,
checks on every pull request, and deployment to GitHub Pages at `https://kkatsi.github.io/overhead/`.
MIT licence.

## Acceptance criteria

1. **AC-1** `npm test` and `npm run typecheck` pass in CI on the pull request.
2. **AC-2** An iPhone (Safari) and an Android phone (Chrome) open the LAN dev URL, and
   `window.isSecureContext` is `true` on both.
3. **AC-3** After the merge, `https://kkatsi.github.io/overhead/` serves the built page. This can only
   be proved after the merge.

## Requirements from the plan

- Runtime dependencies: `satellite.js` 7, `@fontsource/unbounded`, `qrcode-generator`. Nothing else.
- Dev dependencies added to the template's: `vitest` 5, `mapshaper`, `@vitejs/plugin-basic-ssl`.
- Vite `base: '/overhead/'`. TypeScript `"strict": true`, written out explicitly.
- Scripts: `dev`, `build`, `test` (`vitest run`), `typecheck` (`tsc --noEmit`).
- A smoke test proves that `satellite.js` parses the fixture TLE (`satnum` is `'25544'`). The TLE lives in
  `src/orbit/fixtures.ts`, because every later orbit test uses it.
- CI runs on Node 22: `npm ci`, typecheck, test, build. It runs on `pull_request` and on push to `main`.
  Deployment needs those checks and runs only on push to `main`.
- `LICENSE`: MIT, "Kostas Katsinaris".
- The template's demo files are deleted.
- The page shows "overhead" and "Coming soon.", unstyled (Decision 1).
- `.gitignore` covers `node_modules`, `dist`, `*.local` and `.worktrees/`. The repo has none today.
- No analytics, no backend, no cookies.

## Checked while accepting (2026-12-22)

A throwaway scaffold outside the repo, on Node 24.19.0, passed the smoke test, typecheck and build, and
served `https://localhost:5199/overhead/` with status 200.

- Resolved versions: vite 8.4.5, vitest 5.1.2, typescript 7.1.2, satellite.js 7.2.0,
  @vitejs/plugin-basic-ssl 2.3.0. Their peer ranges agree.
- The template sets no `strict` and has no `test` or `typecheck` script.
- The template's `index.html` links `/favicon.svg`, so deleting the demo files means removing that link.
- Not checked: Node 22, real phones, GitHub Actions.
- GitHub Pages is not enabled on the repo yet (the API returns 404).

## Out of scope

- Tokens, fonts on the page and the Start screen (3.1).
- `debug.html` and sensor code (2.2).
- Manifest, service worker, icons, README (3.6).
- Orbit code beyond the fixture (1.2).
- A linter: neither the roadmap nor the plan asks for one.
- `context/conventions.md` (Decision 4).

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-22. No question is open.

1. **Page content until 3.1:** the word "overhead" and "Coming soon.", unstyled. The `isSecureContext`
   value is printed only in development (`import.meta.env.DEV`), for the phone check.
2. **GitHub Pages:** the agent may enable it on `kkatsi/overhead`, with GitHub Actions as the source, at
   task 2.2, without asking again.
3. **Shipping:** Kostas pushes the branch and opens the pull request on GitHub. The agent only prepares the
   description. `/ship-track` drives GitLab through `glab`, so it does not fit this repo.
4. **`context/conventions.md`:** not added. `CLAUDE.md` and the plan's Global Constraints hold the rules.
