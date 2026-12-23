# Plan: 3.6 PWA and v1 release

Paths are relative to the worktree root. Rules and interfaces: `spec.md`. No question is open.

Tasks with a test file start with the failing test. Before 1.2 and 2.1, load the `design-taste-frontend` skill and read the shared `../tasks/lessons.md` that
`CLAUDE.md` points to (relative to the main checkout, not to this worktree). Run the skill's `copy-lint.mjs` on the README.

Browser checks run headless Chrome from a throwaway script outside the repo. It serves the built `dist` at `http://localhost:{port}/overhead/` with
`cache-control: max-age=600`, as GitHub Pages does, and fakes the camera, location, CelesTrak answer and orientation events. Requests made by the service worker need their own
interception. "Network off" means that the server is stopped too. Stop only the processes the script started.

## Phase 1: The app opens offline

- [x] **1.1** `offlineFiles` and `cacheName`, test first, then the service worker and the build step. Files: `scripts/build-sw.mjs` (new), `scripts/build-sw.test.mjs` (new), `scripts/sw.js` (new), `package.json`. Proof: `npm test -- scripts/build-sw.test.mjs` passes (AC-1, AC-2); `npm run build` writes `dist/sw.js` with the expected list · blocked-by: none · AFK
- [x] **1.2** Register the service worker in production builds, add the offline sentence to `NoOrbit`, and correct the comment that phones never download the desktop view. Files: `src/main.tsx`, `src/ui/fallbacks.tsx`. Proof: in headless Chrome, AC-3 to AC-6, AC-8 and AC-9 hold; `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 1.1 · AFK

## Phase 2: The app can be installed

- [x] **2.1** Draw the icon as SVG and render the PNG files from it with headless Chrome. Files: `design/icon.svg` (new), `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `public/icons/apple-touch-icon.png` (all new). Proof: `file public/icons/*` shows the right sizes; a preview picture outside the repo shows each at home screen size, with the round crop and the rounded square · blocked-by: none · AFK
- [x] **2.2** Manifest and page head. Files: `public/manifest.webmanifest` (new), `index.html`. Proof: in headless Chrome, AC-7 holds, and AC-1 and AC-3 still hold with the manifest and icons in the list; `npm test` and `npm run build` exit 0 · blocked-by: 1.2, 2.1 · AFK
- [x] **2.3** Kostas approves the icon from the preview of 2.1, or says what to change. After a change, `npm run build` runs again. Files: those of 2.1, and `tracks/phase-3.6-pwa-and-v1-release_20261223/state.md`. Proof: his words in `state.md` (AC-11) · blocked-by: 2.1 · HITL

## Phase 3: Phone checks and README

- [x] **3.1** Kostas runs the guided check on `https://kkatsi.github.io/overhead/debug.html` on both phones, and looks at the lens on the Android phone with `?target=0,10`. One check per message. If one fails, stop and plan the fix before 3.2, because it would change the recording. Files: `tracks/phase-3.6-pwa-and-v1-release_20261223/phone-checks.md` (new). Proof: the results in that file (AC-10) · blocked-by: none · HITL
- [x] **3.4** Work out the recording link: with today's orbit and `nextVisiblePass`, find a pass over Lisbon that fits the rule in `spec.md`, and write the full link and the compass direction to face. Files: `tracks/phase-3.6-pwa-and-v1-release_20261223/recording.md` (new). Proof: in headless Chrome, the live site opened with that link locks on a bright, visible ISS, and still does 3 minutes later · blocked-by: none · AFK
- [x] **3.3** Write the README, without the recording (`spec.md` Decision 7). Files: `README.md` (new). Proof: every point of AC-12 is in the README; every link in it answers · blocked-by: none · AFK

## Phase 4: Documents

- [x] **4.1** Set the version to 1.0.0, and update the documents with the answers and corrections from `spec.md`. Plan: Tasks 14 (phones do store the desktop view) and 16, and Review Focus 5. Product spec: the service worker line. Row 3.6 of the roadmap is not marked done yet. Files: `package.json`, `package-lock.json`, `docs/superpowers/plans/2026-12-22-overhead.md`, `docs/superpowers/specs/2026-12-22-overhead-design.md`. Proof: `git diff origin/main -- docs/superpowers` changes only those places; `npm ci`, `npm test`, `npm run typecheck` and `npm run build` exit 0 · blocked-by: 2.2 · AFK

## Ship and after

- `/ship-track` pushes the branch and opens the pull request, with the "Done (v1)" list and the size of the offline copy.
- `/verify-track`: Kostas looks at the README on GitHub and at `NoOrbit`. Offline use and installing can't be checked on the phones yet.
- After merge and deploy: AC-13, then AC-14 on both phones, one check per message. Then tick "Done (v1)" in the pull request.
- The recording (was 3.2; `spec.md` Decision 7): Kostas opens the link in `recording.md` on the iPhone at night, records the lock-on, about 10 s, and hands over the video. If the link
  has expired, work out a new one as in 3.4. `ffmpeg` turns the video into `docs/lock-on.gif`, under 5 MB, without the start page and the iPhone's status bar. Its frames are looked at for anything private. It goes into the README
  with the line that time and place are simulated (AC-16).
- If the live checks pass, `/finalize-track` marks row 3.6 of the roadmap done in a small second pull request, which also brings the recording. Kostas merges it.
- Then, with his go-ahead, tag that merge `v1.0.0` and push the tag (AC-15).
- If the live checks fail, fix first: a new deploy replaces the service worker on every phone at its next openings.
