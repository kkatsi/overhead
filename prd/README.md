# overhead roadmap

Product spec: `docs/superpowers/specs/2026-12-22-overhead-design.md`
Implementation detail (interfaces, tests, values): `docs/superpowers/plans/2026-12-22-overhead.md`
Design boards: `design/boards/` (canvas: https://claude.ai/artifact/QvF6g4mKJMAbzjDfmzrwTV)

Each item is one track and one PR: `/accept roadmap:{id}` → `/review-specs` → `/implement-track`
→ `/verify-track` → `/ship-track` → `/finalize-track`. Do items in the order of the
table, not of the ids, unless **Depends on** says otherwise. Sensors come before orbit code because
compass accuracy is the biggest risk.

## Roadmap

| id | Item | Scope (plan tasks) | Done when | Depends on | Status | PRD |
|---|---|---|---|---|---|---|
| 1.1 | Scaffold and deploy | Plan Task 1: Vite + TS strict + Vitest, deps, HTTPS dev server, `base: '/overhead/'`, PR checks, Pages workflow, MIT licence | `npm test` and `npm run typecheck` pass in CI on the PR; both phones open the LAN dev URL as a secure context; after merge the Pages URL serves the built page | — | ✅ *Done 2026-12-22 (track phase-1.1-scaffold-and-deploy_20261222)* | — |
| 2.1 | AR geometry | Plan Tasks 7–8: `poseFromEuler`, `focalPx`, `project`, pose smoother | Projection and smoothing tests pass, including heading wrap, zenith, and landscape with the same focal length as portrait | 1.1 | ✅ *Done 2026-12-22 (track phase-2.1-ar-geometry_20261222)* | — |
| 2.2 | Sensors and on-device check | Plan Task 9: `startOrientation`, `requestAll`, `debug.html` | Orientation tests pass, including invalid iPhone compass; before merge, on the iPhone and the Android, heading within 15° of a known map bearing and horizon el ≈ 0°, and in portrait and both landscape directions, `pose.up` elevation ≈ +90°; offsets recorded in the PR. If not, stop and rethink | 2.1 | ✅ *Done 2026-12-22 (track phase-2.2-sensors-and-on-device-check_20261222)* | — |
| 1.2 | Orbit core and view state | Plan Tasks 2–4, 10: `issState`, sun elevation, sky darkness, ISS sunlight, `nextVisiblePass`, `nextRise`, `nextSunlit`, `deriveView` | All orbit tests pass against the Skyfield fixtures (az/el within 0.3°, pass times within 60 s); no visible pass in Tromsø midsummer and no rise in Longyearbyen both return `null`; view tests pass | 2.1 | ✅ *Done 2026-12-22 (track phase-1.2-orbit-core-and-view-state_20261222)* | — |
| 1.3 | Place names and orbit data | Plan Tasks 5–6: offline `places.json` (≤ 160 KB) + `placeName`; `getTle` with 12 h cache and stale fallback | Place and TLE tests pass, including offline with stale cache and the `no-orbit` error; a cached TLE so old that `issState` throws `propagation failed` (found in 1.2) also ends in `no-orbit` | 1.1 | ✅ *Done 2026-12-22 (track phase-1.3-place-names-and-orbit-data_20261222)* | — |
| 3.1 | Tokens and start screens | Plan Task 11: tokens, glass, `format.ts`, Start night + day | Format tests pass; Start matches boards `Main` and `MainDay` on a phone; a first visit shows the place headline and asks for nothing before the tap | 1.2, 1.3 | ✅ *Done 2026-12-22 (track phase-3.1-tokens-and-start-screens_20261222)* | — |
| 3.7 | Move the UI to Solid | Decided 2026-12-22, before the screens with many states: Solid 2 (`solid-js` and `@solidjs/web` at runtime, `@solidjs/vite-plugin` for the build) replaces the hand-written DOM code. Convert Start (`src/ui/start.ts`, `src/main.ts`) with no visible change. Orbit, AR, state and device code stay free of Solid. In the product spec and the plan, replace "no framework", add the two runtime dependencies to Global Constraints, and turn the `render…` interfaces of Tasks 11 to 15 into components | `npm test`, `npm run typecheck` and `npm run build` pass; Start looks and behaves as in 3.1, in all its states and on both phones: no permission asked before the tap, and the button keeps focus through live updates; the JS size before and after is recorded in the PR | 3.1 | ✅ *Done 2026-12-22 (track phase-3.7-move-the-ui-to-solid_20261222)* | — |
| 3.2 | Camera view and overlay | Plan Task 12: camera, ISS icon, ring, trail, edge arrow, `?target=az,el`, vibrate on lock | Trail test passes; outdoors, `?target` set to the Moon, a planet or a known star puts the icon on it within the ring (proved on the iPhone; not proved on the Android phone, accepted by Kostas on 2026-12-23); on both phones, the guided check on `debug.html` passes: heading about 30° above and below the horizon and in both landscape directions, `pose.up` ≈ +90° in landscape, and the camera's 65° field of view; decide from the 2.2 offsets whether to correct for true north | 2.2, 3.7 | ✅ *Done 2026-12-23 (track phase-3.2-camera-view-and-overlay_20261223)* | — |
| 3.3 | Cards and fallbacks | Plan Task 12b: status chip (Close was built in 3.2, the video button moved to 3.4), card per mode, landscape, loading, no orbit data, no pass, never rises, camera / motion / location fallbacks | Every mode matches its board on both phones; all three fallbacks match board `Fallbacks`; component tests for the UI (deferred in 3.7): decided against, text and numbers are tested as pure functions | 3.2 | ✅ *Done 2026-12-23 (track phase-3.3-cards-and-fallbacks_20261223)* | — |
| 3.4 | Video, calibration, desktop | Plan Tasks 13–14: video button beside the status chip, live video sheet (inline player, id looked up by a scheduled Action), calibration hint, desktop readout + QR | Each screen matches its board; video decision recorded in the PR | 3.3 | ✅ *Done 2026-12-23 (track phase-3.4-video-calibration-desktop_20261223)* | — |
| 3.5 | Glass lens | Plan Task 15: WebGL lens, magnify 1.3×, refraction, fallback | The magnified area lines up behind the ring (proved on the iPhone; not checked on the Android phone, accepted by Kostas on 2026-12-23); fallback works with `?nolens`, reduced transparency (which Safari doesn't support) and < 45 fps, all in headless Chrome | 3.2 | ✅ *Done 2026-12-23 (track phase-3.5-glass-lens_20261223)* | — |
| 3.6 | PWA and v1 release | Plan Task 16: manifest, generated service worker (never caches `live.json`, which changes between releases), the offline sentence on the `NoOrbit` screen, icons, README with recording | Chrome DevTools shows no installability errors on the live URL; the app opens offline after one visit; Add to Home Screen works on iPhone; the glass lens looks right on the Android phone, and the guided check on `debug.html` passes on both phones at the 1440 × 1080 camera size (both left over from 3.5); spec's "Done (v1)" all ticked; tag `v1.0.0` | 3.4, 3.5 | ✅ *Done 2026-12-26 (track phase-3.6-pwa-and-v1-release_20261223)* | — |

## PRD template

```
# {id}: {title}

## Goal
## Spec references
## In scope
## Out of scope (owner: roadmap id)
## Acceptance criteria (numbered, each with its check)
## Depends on
## Risks / open questions
```
