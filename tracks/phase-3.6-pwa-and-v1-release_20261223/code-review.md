# Code review: 3.6 PWA and v1 release

Two fresh readers over `git diff origin/main...HEAD` at c4d53bc, 2026-12-23. Paths on the reviewer's computer are shortened to paths in this repo.

## Spec

**Blockers: none. This is a pass.** AC-13 to AC-16 are still open and get proved after the merge (`spec.md` "Proved on ... after merge, before the tag", and Decision 7).

### How I checked

- `npm test`: 22 files, 419 tests passed. `npm run build` (runs `tsc` first) succeeded and printed "dist/sw.js keeps 15 files offline".
- I wrote my own headless Chrome script, separate from the implementer's, and ran it on a copy of the built `dist`.
  - It served `http://localhost:47813/overhead/` with `max-age=600`, and faked the camera, location, orientation and CelesTrak answer.
  - For "offline", the HTTP cache was cleared and the server stopped.
- My first run landed on "NO MOTION" because the probe lacked the motion permission. That was a probe fault. After I fixed it, the camera view opened.

### Checked: acceptance criteria

- **AC-1**: `offlineFiles` in `scripts/build-sw.mjs`; test "keeps the page as ./ and what the app needs, and nothing else" in `scripts/build-sw.test.mjs`. The real `dist/sw.js` lists the expected 15 files.
- **AC-2**: `cacheName`; tests "changes the cache name with ..." (5 cases) and the order test. `live.json` can't affect the name, because `offlineFiles` leaves it out.
- **AC-3**: `answer` and the fetch listener in `scripts/sw.js`; registration in `src/main.tsx`.
  - Offline, `./`, `?nolens`, `?target=0,10` and `index.html` all showed "The space station is over the South Atlantic Ocean right now".
  - "Find the ISS" then opened the camera view with a running 1440 x 1080 video. `?target=0,10` reached "LOCKED".
  - All responses came from the service worker. There were no failed requests and no errors.
  - The desktop page showed its headline, readouts and QR code.
- **AC-4**: the `URLS` allow-list in `scripts/sw.js`. `live.json` and `debug.html` were answered by the network, and neither is in the cache. Offline, `debug.html` fails with `ERR_CONNECTION_REFUSED`. CelesTrak is not in the cache; that the worker never answers it I take from the code (only listed URLs on its own address).
- **AC-5**: `install` and `activate` in `scripts/sw.js`.
  - With `places.json` returning 404 in the second build, the old version stayed and opened offline.
  - After a good second build, the first opening showed the old title and the next showed the new one. The old cache was gone and `other-app` was still there.
- **AC-6**: `cache: 'reload'` in `install`. The update requested all 15 files from the server again despite `max-age=600`, and the new `index.html` was served next.
- **AC-7**: `public/manifest.webmanifest`, `index.html`. `Page.getInstallabilityErrors` returned `[]`. The three manifest icons decode to their stated sizes, and the Apple icon is 180 x 180 RGB without alpha.
- **AC-8**: `NoOrbit` in `src/ui/fallbacks.tsx`. The exact sentence was rendered in Chrome.
- **AC-9**: `src/main.tsx`, `navigator.serviceWorker?.register(...).catch(() => {})` inside `import.meta.env.PROD`. There were no uncaught errors when registering was rejected or when `serviceWorker` was missing. "The dev server registers none" is confirmed by reading that guard only. Test and build exit 0.
- **AC-10**: `phone-checks.md`. The iPhone passed with values. The Android phone failed once (heading, top to the right, +149.8°), then passed on the second run. The lens was reported as right on Android. `state.md` records "HITL DONE 3.1". The file openly says that the Android values were not sent and that the cause of the first failure is not proved.
- **AC-11**: `design/icon.svg`, `public/icons/*`; `state.md` records "HITL DONE 2.3". The ring ends at radius 203, inside the maskable limit of 204.8.
- **AC-12**: `README.md` has the pitch, SGP4 and CelesTrak, the exact privacy sentence, browser support and the MIT licence. `LICENSE` exists. The missing recording is allowed by Decision 7.
- **AC-13 to AC-16**: not due yet. The tags and safe-area padding that AC-14 relies on are in `index.html` and `src/ui/tokens.css`. Their effect on an iPhone is not proved.

### Checked: `[x]` tasks

- **1.1**: `scripts/build-sw.mjs`, `scripts/build-sw.test.mjs`, `scripts/sw.js`, and the build script in `package.json`.
- **1.2**: registration and corrected comment in `src/main.tsx`; sentence in `src/ui/fallbacks.tsx`.
- **2.1**: `design/icon.svg` and four PNG files of the right sizes.
- **2.2**: manifest and page head match § Rules, including both Apple tags. `debug.html` is unchanged.
- **2.3**: approval in `state.md`.
- **3.1**: results in `phone-checks.md`.
- **3.4**: `recording.md` has the full link, the directions and the proof it reports. Its stated heights (22.8° to 37.1°) fit the 20° to 60° rule. I did not recompute the pass.
- **3.3**: `README.md`. I did not confirm that its links answer; see below.
- **4.1**: version 1.0.0 in `package.json` and `package-lock.json`. The docs diff touches only Review Focus 5, Tasks 14 and 16, and the product spec's service worker line. Roadmap row 3.6 is unchanged, as required.

No behaviour outside the spec and no reversed ruling found. Decisions 1, 2, 3, 5 and 7 match the diff; 4 and 6 concern later steps.

### Not checked

- **README links and the recording pass.** One combined command was denied by the permission check, with no reason given. I did not retry it. `state.md` already says that `https://celestrak.org/` did not answer on the evening of 2026-12-23.
- Real phones, Safari, the live site, and `npm ci` (dependencies were already installed).

Remaining risk: how the installed app behaves on an iPhone (status bar, offline from the icon) stays unproved until AC-14.

## Standards

**Blockers: none. This is a pass.**

### Not sure, so not a Blocker

- **`src/main.tsx:221-224`, service worker registration.**
  - Rule, CLAUDE.md → Project Rules: "Orbit, AR and state code stays pure and tested; browser APIs only in `src/device` and `src/ui`."
  - Read literally, `navigator.serviceWorker?.register(...)` in `src/main.tsx` is outside both folders.
  - Not flagged for two reasons. The entry file already used browser APIs before this diff (`window.location`, `matchMedia`, `localStorage`, `fetch`). The approved `spec.md` (Rules → Service worker) also names the place: "`src/main.tsx` registers it, in production builds only."
  - What would settle it: Kostas saying whether the rule covers the entry file. If it does, the fix is to move the call into `src/device`.

### Checked

- **Colours:** the literals are in `index.html`, `public/manifest.webmanifest` and `design/icon.svg`, which can't read CSS variables. `#0e1220`, `#ff4d1f` and `#f2f4f8` equal `--navy`, `--accent` and `--text` in `src/ui/tokens.css`. `#7891dc` is `--iss-wing-night` (120,145,220) without transparency, as its comment says. No new colour in `src/`.
- **Dependencies:** none added. `package.json` changes only the version and the build script; the lockfile changes only the version.
- **Copy:** the new `NoOrbit` sentence matches `design/boards/NoOrbit.dc.html:23` word for word. No new two-tone headline.
- **Privacy:** no analytics, cookies or new outside requests. The generated `dist/sw.js` list has no `live.json`, `debug.html` or TLE. The worker answers only GET requests for listed URLs. The README's two outside services, CelesTrak and YouTube, match the request URLs in `src/device/tle.ts` and `src/ui/video.tsx`. The recording link uses Lisbon.
- **Base path:** manifest `start_url` and `scope` are `/overhead/`; registration uses `BASE_URL`.
- **Secrets, untrusted data:** none found in the diff. No data goes into HTML or a URL. A search of the strings in the icon PNGs for names, paths and EXIF/XMP markers found nothing.
- **Tests:** `scripts/build-sw.test.mjs` compares the exact file list, including left-out files. It also checks that the cache name changes with content, name, name/content border, pairing and file count. These would fail if the behaviour broke.
- **Unused code:** none. Both exports of `scripts/build-sw.mjs` are used by its `main()` and the tests.
- **README facts:** Skyfield comparisons are in the orbit tests, Natural Earth is the source in `scripts/build-places.mjs`, the pass search defaults to 10 days, and Node 22.12 fits Vite's `engines`.
- **Phone rule:** "Sensor behaviour is only proven on real phones" is met by the track's record. `phone-checks.md` has both phones passing, and it records the failed first Android run (+149.8°, cause not proved).

**Nothing to apply to:** cross-feature imports, public exports or props, new interactive elements, data-driven views, lists, forms, compound parts.

**Not checked:**
- I did not run tests, typecheck or build. `dist` was already there from an earlier build.
- `scripts/sw.js` has no unit test for install, activate or fetch. The plan proves those in headless Chrome with a script outside the repo, so I could not verify that run. No written rule requires a unit test there.
- README links were not opened.
- I could not confirm from the diff that `design-taste-frontend` was loaded before the UI work.
- Offline use and home screen install on real phones wait until after the merge (AC-14).

Verdict: PASS
