# overhead roadmap

Product spec: `docs/superpowers/specs/2026-12-22-overhead-design.md`
Implementation detail (interfaces, tests, values): `docs/superpowers/plans/2026-12-22-overhead.md`
Design boards: `design/boards/` (canvas: https://claude.ai/artifact/QvF6g4mKJMAbzjDfmzrwTV)

Each item is one track and one PR: `/accept roadmap:{id}` → `/review-specs` → `/implement-track`
→ `/verify-track` → `/ship-track` → `/finalize-track`. Do items in order unless **Depends on** says
otherwise.

## Roadmap

| id | Item | Scope (plan tasks) | Done when | Depends on | Status | PRD |
|---|---|---|---|---|---|---|
| 1.1 | Scaffold and deploy | Plan Task 1: Vite + TS strict + Vitest, deps, `base: '/overhead/'`, Pages workflow, MIT licence | `npm test` and `npm run typecheck` pass in CI; the Pages URL serves the built page | — | not written | — |
| 1.2 | Orbit core | Plan Tasks 2–4: `issState`, sun elevation, sky darkness, ISS sunlight, `nextVisiblePass`, `nextRise`, `nextSunlit` | All orbit tests pass against the Skyfield fixtures (az/el within 0.3°, pass times within 60 s); Tromsø midsummer returns `null` | 1.1 | not written | — |
| 1.3 | Place names and orbit data | Plan Tasks 5–6: offline `places.json` (≤ 160 KB) + `placeName`; `getTle` with 12 h cache and stale fallback | Place and TLE tests pass, including offline with stale cache and the `no-orbit` error | 1.1 | not written | — |
| 2.1 | AR geometry and view state | Plan Tasks 7, 8, 10: `poseFromEuler`, `project`, pose smoother, `deriveView` | Projection, smoothing and view tests pass, including heading wrap, zenith and landscape | 1.2 | not written | — |
| 2.2 | Sensors and on-device check | Plan Task 9: `startOrientation`, `requestAll`, `debug.html` | Orientation tests pass; on the iPhone and the Android, heading within 15° of a known map bearing and horizon el ≈ 0°, offsets recorded in the PR | 2.1 | not written | — |
| 3.1 | Tokens and start screens | Plan Task 11: tokens, glass, `format.ts`, Start night + day | Format tests pass; Start matches boards `Main` and `MainDay` on a phone | 1.3 | not written | — |
| 3.2 | Camera view | Plan Task 12: camera, ISS icon, ring, trail, edge arrow, cards per mode, fallbacks, vibrate on lock | Trail test passes; outdoors on both phones the icon sits on a known star or the Moon within the ring; all three fallbacks match board `Fallbacks` | 2.2, 3.1 | not written | — |
| 3.3 | Video, calibration, desktop | Plan Tasks 13–14: live video sheet (embed or NASA link, recorded), calibration hint, desktop readout + QR | Each screen matches its board; video decision recorded in the PR | 3.2 | not written | — |
| 3.4 | Glass lens | Plan Task 15: WebGL lens, magnify 1.3×, refraction, fallback | On both phones the magnified area lines up behind the ring; fallback works with `?nolens`, reduced transparency and < 45 fps | 3.2 | not written | — |
| 3.5 | PWA and v1 release | Plan Task 16: manifest, service worker, icons, README with recording | Installable check passes on the live URL; Add to Home Screen works on iPhone; spec's "Done (v1)" all ticked; tag `v1.0.0` | 3.3, 3.4 | not written | — |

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
