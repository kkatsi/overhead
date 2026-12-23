# 3.6: PWA and v1 release

Source: roadmap:3.6 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Task 16
Screen change: small. One more sentence on board `NoOrbit`, an app icon, and the installed app without browser bars

## Summary

The app can be installed on the home screen and opens offline after one visit. The repo gets a README with a recording of the lock-on.
Two phone checks left over from 3.5 are done. Once the live site passes its checks, the release is tagged `v1.0.0`.

## Acceptance criteria

Proved by `npm test`:

1. **AC-1** The list of files to keep offline holds `./`, the app's scripts and styles, the Latin `.woff2` fonts, `places.json`, the manifest and the icons.
   It leaves out `debug.html` and its script, `live.json`, `sw.js`, every `.woff`, and the fonts of other alphabets.
2. **AC-2** The cache name changes when the content of any listed file changes, also when no file name does. It does not change with `live.json`.

Proved in headless Chrome, with the built `dist` served at `http://localhost:{port}/overhead/`:

3. **AC-3** After one online visit that got the orbit, the app opens with the network off: Start names the place, and "Find the ISS" leads to the camera view. This also holds for
   `?nolens`, `?target=0,10` and `/overhead/index.html`. The desktop page also opens, with its headline, readouts and QR code. The only failed requests to the app's own address are for
   `live.json` and the browser's own check for a new `sw.js`.
4. **AC-4** `debug.html`, `live.json` and CelesTrak are never answered by the service worker and never in its cache.
5. **AC-5** After a second build with a changed file, the first opening may show the old version and the next one shows the new version. The old cache is gone. A
   cache of another app on the same address, `other-app`, is still there. If one listed file of the second build can't be loaded, the old version stays and still opens offline.
6. **AC-6** The service worker fetches its files past the browser's HTTP cache, so a new version never keeps an old `index.html`.
7. **AC-7** `Page.getInstallabilityErrors` returns none, and every icon has the size the manifest gives it.
8. **AC-8** `NoOrbit` says "Check your connection. After one successful visit, the app also works offline."
9. **AC-9** No uncaught error, also when the service worker can't be registered. The dev server registers none.
   `npm test`, `npm run typecheck` and `npm run build` exit 0.

Proved by hand before merge:

10. **AC-10** On both phones, the guided check on `debug.html` passes at the 1440 × 1080 camera size. On the Android phone, the glass lens looks right
    with `?target=0,10`. Both can run on today's live site, because this track doesn't change them.
11. **AC-11** Kostas approves the icon, seen at home screen size with Android's round crop and Apple's rounded square.
12. **AC-12** `README.md` has a one-line pitch, how it works (SGP4 on the device, data from CelesTrak),
    "Your location never leaves your device.", browser support, and the MIT licence. The recording follows in AC-16 (Decision 7).

Proved on `https://kkatsi.github.io/overhead/` after merge, before the tag:

13. **AC-13** Chrome DevTools, Application, Manifest shows no installability errors.
14. **AC-14** On both phones, the app opens in airplane mode after one visit. "Add to Home Screen" works on the iPhone: icon, name, no browser bars, nothing hidden under
    the clock or the home bar, and the camera view works. After one online opening from the icon, it also opens from there in airplane mode.
15. **AC-15** Every item of the product spec's "Done (v1)" is ticked in the pull request, and `v1.0.0` tags the merge that marks row 3.6 done (Decision 6).
16. **AC-16** Before the tag, the README shows the recording of the lock-on (GIF under 5 MB). It shows the bright, visible ISS being locked, and not where Kostas lives. A line under it says
    that time and place are simulated.

## Findings, 2026-12-23

- **The phones can't test offline use before merge.** The LAN dev server has a self-signed certificate, and browsers are expected to refuse a service worker there (general knowledge,
  not tested). `http://localhost` is allowed, so headless Chrome proves it before merge and the phones after.
- **GitHub Pages lets browsers keep files for 10 minutes** (`cache-control: max-age=600`, read from the live site). Without AC-6, a new service worker could store the old
  `index.html`, whose script names no longer exist.
- **`kkatsi.github.io` is one address for all of Kostas's project pages.** They share cache storage, so this app may only delete caches that start with `overhead-`.
- **Builds are repeatable:** two builds with different `live.json` files gave the same bytes elsewhere. The scheduled deploys therefore don't make phones download the app again.
- **Only the Latin fonts are needed.** `places.json` is plain ASCII. All fonts are about 596 KB, the three Latin `.woff2` files 61 KB. The whole offline copy is about 355 KB before icons.
- **An iPhone keeps the installed app's storage apart from Safari's,** according to [WebKit bug 181849](https://bugs.webkit.org/show_bug.cgi?id=181849), from 2018 and read as a search summary. So
  AC-14 opens the app from its icon once while online.
- Before this track, `npm test` passes 411 tests, and the main JS file is 106.00 kB.

## Interfaces

```js
// scripts/build-sw.mjs (new): runs after `vite build`, writes dist/sw.js
/** The files to keep offline, from all paths in `dist`. */
export function offlineFiles(paths) // string[] → string[]
/** `overhead-` and a hash over names and contents. */
export function cacheName(files) // { path: string, content: Buffer }[] → string

// scripts/sw.js (new): the service worker itself. build-sw.mjs puts the cache name and the file list in front
```

`package.json`: `"build": "tsc && vite build && node scripts/build-sw.mjs"`.

## Rules

**Service worker**
- Listed files come from the cache first, and from the network if they are missing there. Everything else is left to the browser: other addresses, other files, and anything but GET.
- Opening `/overhead/` or `/overhead/index.html`, with any query, gives the stored page. Opening `debug.html` does not.
- Installing fails as a whole if one file can't be loaded. The old version then stays.
- Phones store the desktop view too (23 kB), because one list serves every device. They still don't run it.
- `src/main.tsx` registers it, in production builds only. A failure is ignored: the app works without it.

**Manifest and page head**
- Name "overhead", `display: fullscreen`, `orientation: any`, theme and background `#0E1220`, `start_url` and `scope` `/overhead/`.
- Icons: 192, 512, maskable 512, and a 180 px `apple-touch-icon` without transparency. The maskable icon keeps its drawing inside the middle 80%.
- `index.html` links the manifest and icons and sets `theme-color`. `debug.html` stays as it is.
- `apple-mobile-web-app-status-bar-style` is `black-translucent`, so the camera fills the iPhone's screen. It was documented to work only together with
  `apple-mobile-web-app-capable`, so `index.html` sets both. Whether current iPhones still need the second is unknown. Only AC-14 can show the result.

**README recording**
- Distance, direction and time together give away where the phone is. The recording therefore uses
  `#at={time}&from=38.72,-9.14`, which already exists. `#at` is needed too: without a visible pass at that minute, the video would show "BELOW THE HORIZON" or "NOT VISIBLE".
- The clock starts at `#at` when the page loads and runs on. So `#at` lies early in a pass that stays visible for at least 3 more minutes and is between 20° and 60° up.
- The GIF lies in `docs/`, not in `public/`, so that phones don't download it.

## Corrections to the source plan

1. **The hash covers contents, not only the file list.** `index.html`, `places.json` and the icons keep their names when they change.
2. **`tsc` stays in the build script.** Task 16 drops it.
3. **Live checks come after the merge,** so the pull request is ticked and the tag set then.
4. **Phones do download the desktop view,** as part of the offline copy. Task 14 and a comment in `src/main.tsx` say they don't.

## Known limits

- An orbit from weeks ago is used offline without a warning, as decided in 1.3. The icon can then be well off.
- Safari may delete a site's data after 7 days without a visit. The installed app has its own counter.
- iPhones are expected to ignore `fullscreen` and show the clock.
- `NoMotion` says "close this tab", which isn't quite right in the installed app.
- The live video needs a connection.

## Out of scope

- An install button or prompt, push messages, and a notice that a new version is ready.
- App stores, screenshots in the manifest, and a preview picture for shared links.
- GitHub release notes, and the description and website fields of the repo.

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-23, during `/fix-review` pass 1, by choosing options. No question is open.

1. **A new version takes over at the next opening,** without asking. Not from Kostas: the page that is open meanwhile is safe, because the only app file it loads late is the desktop view,
   right after loading, and without that Start shows.
2. **The icon shows the ISS inside the ring:** the silhouette of `src/ui/iss-icon.tsx`, simplified, in the red-orange ring on navy. There is no board for it, so he also approves the result (AC-11).
3. **The camera picture runs under the iPhone's clock** in the installed app.
4. **The recording pretends to be in Lisbon** (38.72, -9.14), at a time with a visible pass there. The question told him that the ISS is then not really at that spot in the filmed sky.
5. **`package.json` goes to 1.0.0,** to match the tag. The package is private, so nothing is published.
6. **A small second pull request marks row 3.6 done** after the live checks, and the tag goes on its merge. So `v1.0.0` holds a finished roadmap.
7. **The recording comes later, in the second pull request,** before the tag. The README and the first pull request don't wait for it. Decided by Kostas on 2026-12-23, during
   `/implement-track`, after the spec was approved: "yes, go ahead with the README and pull request now".
