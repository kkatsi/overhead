# Plan: 3.7 Move the UI to Solid

Paths are relative to the worktree root. Rules, interfaces and document changes: `spec.md`.

Before 1.1, load the `design-taste-frontend` skill, read `/Users/kostas/Desktop/personal/tasks/lessons.md` and read
`node_modules/solid-js/CHEATSHEET.md` once installed. The look is fixed: the skill must not restyle anything.

No behaviour changes, so no new failing test comes first. The existing `src/ui/start.test.ts` and the comparison in 1.2
are the guard.

## Phase 1: Start runs on Solid, unchanged

- [x] **1.1** Convert Start. Install `solid-js@2`, `@solidjs/web@2` and, as a dev dependency, `@solidjs/vite-plugin@3`. Set up `tsconfig.json` and `vite.config.ts`. Use `git mv` for `src/ui/start.ts` to `src/ui/start.tsx` and `src/main.ts` to `src/main.tsx`, replace `renderStart` with the `Start` component, hold the state in one signal, and point `index.html` at `main.tsx`. Commit as `refactor(ui): move Start to Solid`. Files: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/ui/start.tsx`. Proof: `npm test`, `npm run typecheck` and `npm run build` exit 0 with `src/ui/start.test.ts` unchanged (AC-1); `grep -rn "innerHTML\|renderStart" src` finds nothing (AC-2); `git diff origin/main -- package.json` adds only the three packages (AC-3); `git diff --stat origin/main -- src/orbit src/ar src/state src/device` is empty (AC-4) · blocked-by: none · AFK
- [ ] **1.2** Compare with `origin/main` in a real browser, using a throwaway script outside the repo that drives headless Chrome over its DevTools protocol against both builds, and against the new version on `npm run dev` for the Solid warnings in AC-8 (they exist only there; Chrome must accept the self-signed certificate). Use a fresh browser profile or cleared storage per state: a cached orbit hides the loading and failed states. Fake the CelesTrak answer, `places.json`, location and time so both builds see the same input. Fix any difference in the files of 1.1. Stop only the processes the script started. Record the results and both JS sizes in the log. Files: `tracks/phase-3.7-move-the-ui-to-solid_20261222/state.md`, `src/main.tsx`, `src/ui/start.tsx`. Proof: AC-5 to AC-8 hold in every listed state and size, and the log has the AC-9 numbers from `npm run build` on both commits · blocked-by: 1.1 · AFK

## Phase 2: Docs

- [ ] **2.1** Apply "Document changes" from `spec.md` to the product spec, the plan and roadmap row 3.3. In the roadmap, mark row 3.7 with `✅ *Done {date} (track phase-3.7-move-the-ui-to-solid_20261222)*`. Commit as `docs: describe the Solid UI`. Files: `docs/superpowers/specs/2026-12-22-overhead-design.md`, `docs/superpowers/plans/2026-12-22-overhead.md`, `prd/README.md`. Proof: `grep -rn "No framework\|renderStart\|renderCamera\|plain DOM" docs` finds nothing, Tasks 11 to 14 of the plan name no `main`, `start`, `camera`, `iss-icon`, `card`, `fallbacks`, `video`, `calibrate` or `desktop` file as `.ts`, `solid-js` and `@solidjs/web` are in the plan's Global Constraints, the plan's Tech Stack and the product spec name Solid 2, and `git diff origin/main -- docs prd` changes only the listed places (AC-10) · blocked-by: 1.2 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request, with the JS sizes in its description.
- `/verify-track`: Kostas compares Start with the live 3.1 page on the iPhone and the Android phone (AC-11).
- After merge, `https://kkatsi.github.io/overhead/` shows Start with a live place.
