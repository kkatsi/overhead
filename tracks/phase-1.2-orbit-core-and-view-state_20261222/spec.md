# 1.2: Orbit core and view state

Source: roadmap:1.2 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Tasks 2, 3, 4 and 10
Screen change: no. Pure modules; nothing on the page uses them yet

## Summary

Pure, tested functions that say where the ISS is for an observer, whether it can be seen, when it can next be
seen, when it next rises, and when it next leaves Earth's shadow. `deriveView` turns that, plus the projection
and the compass accuracy, into the state the screens will draw. Roadmap 3.1 to 3.4 build on them.

## Acceptance criteria

All proved by `npm test`, with the fixture TLE in `src/orbit/fixtures.ts`. "Skyfield" means the reference
values under Fixtures. Heraklion is (35.3387, 25.1442, 0.05 km).

ISS state:

1. **AC-1** At each of the four reference times, `issState` for Heraklion matches Skyfield: az and el within
   0.3°, range within 5 km, sub-point within 0.2°, altitude within 2 km. `speedKmS` is between 7.6 and 7.7.
2. **AC-2** `issState` throws `Error('propagation failed')` when `propagate` returns `null`.

Sun:

3. **AC-3** `sunElevationDeg` at Heraklion at `2026-06-21T10:24Z` is within 1° of 78.1.
4. **AC-4** `isSkyDark` at Heraklion is true at `2026-12-22T22:00Z` and false at `2026-12-22T10:30Z`.
5. **AC-5** `isIssSunlit` equals Skyfield's `is_sunlit` at each of the four reference times.

Predictions:

6. **AC-6** `nextVisiblePass` from `2026-12-22T00:00Z` for Heraklion skips the 34 s window on 2026-12-25 and
   returns the pass on 2026-12-27: `start`, `peak` and `end` within 60 s of Skyfield, `maxElDeg` within 1°.
7. **AC-7** `nextVisiblePass` returns `null` from `2026-06-15T00:00Z` over 10 days in Tromsø (69.65, 18.96, 0)
   and in Tórshavn (62.01, −6.77, 0). It finds a pass in Tórshavn from `2026-12-22T00:00Z` (see Correction 1).
8. **AC-8** `nextRise` from `2026-12-22T00:00Z` for Heraklion is within 60 s of Skyfield's first rise.
9. **AC-9** `nextRise` returns `null` in Longyearbyen (78.22, 15.65, 0).
10. **AC-10** `nextSunlit` returns the input time when the ISS is already sunlit. From `2026-12-22T18:00Z`, on the
    night side, it is within 60 s of Skyfield.

View state:

11. **AC-11** `mode` is `below` when el < 0; `visible` when el ≥ 0, the sky is dark and the ISS is sunlit;
    otherwise `notVisible`. `notVisibleReason` is `daylight` when the sky is not dark, `shadow` when it is dark
    but the ISS is not sunlit, and `null` in the other two modes.
12. **AC-12** On a 390×844 screen, `ringRadiusPx` is 88 for an accuracy of 5°, about 141 for 12°, and 150 for
    24°, for `null` (counted as 15°) and for `Infinity`. It is never `NaN` or negative (see Correction 2).
13. **AC-13** `locked` is true only when the target is on screen and within `LENS_RADIUS_PX` (70) of the aim
    point, whatever the ring size. `aimPoint(390, 844)` is about (195, 360) and `aimPoint(844, 390)` about
    (253, 195).
14. **AC-14** `showCalibrate` is true when the accuracy is above 20°, including `Infinity`, and false at 20° and
    for `null`.

Pass already under way (Decision 2):

15. **AC-15** `nextVisiblePass` for Heraklion from `2026-12-27T04:57:00Z` returns that pass with `start` equal to
    `from`. From `2026-12-27T04:58:00Z`, with about 35 s left, it returns the pass on 2026-12-28.

## Interfaces

From the plan, unchanged.

- `src/orbit/types.ts`: `Observer { latDeg, lonDeg, heightKm }`, and `IssState { azDeg, elDeg, rangeKm, latDeg,
  lonDeg, altKm, speedKmS, eciKm }`
- `src/orbit/iss.ts`: `issState(satrec, obs, at): IssState`
- `src/orbit/sun.ts`: `sunElevationDeg(obs, at)`, `isSkyDark(obs, at)`, `isIssSunlit(issEciKm, at)`
- `src/orbit/passes.ts`: `Pass { start, peak, end, maxElDeg }`,
  `nextVisiblePass(satrec, obs, from, days = 10): Pass | null`, `nextRise(satrec, obs, from, days = 3): Date | null`,
  `nextSunlit(satrec, from): Date`
- `src/state/view.ts`: `Mode`, `View`, `LENS_RADIUS_PX`, `aimPoint(w, h)`,
  `deriveView(iss, skyDark, sunlit, projection, accuracyDeg, w, h): View`

Rules:

- Orbit maths comes from the installed `satellite.js` 7.2.0: `propagate`, `gstime`, `eciToEcf`,
  `ecfToLookAngles`, `eciToGeodetic`, `jday`, `sunPos`, `shadowFraction`. `deriveView` reuses `focalPx` and the
  `Projection` type from `src/ar/project.ts`. No new dependency.
- Azimuth is 0 to 360, clockwise from north. `satellite.js` takes and returns radians.
- `sunPos().rsun` is in AU. `shadowFraction` wants it in AU; the sun's look angles want it in km.
- Sky dark means the sun is below −6°. Sunlit means `shadowFraction` is below 0.5.
- A visible window means el ≥ 10°, sky dark and ISS sunlit, all at once. A window counts as a pass when at least
  60 s of it lie at or after `from` (Decisions 1 and 2). `peak` is the highest point inside that
  window, so when dawn or Earth's shadow cuts a pass short, `peak` can equal `start` or `end`.
- When the ISS is already up, `nextRise` gives the following rise, not the current one.

## Fixtures

`scripts/fixtures.py` computes these with Skyfield, an independent SGP4 implementation. It is run by hand, never
in CI, and its output is pasted into `src/orbit/fixtures.ts`, which already holds the TLE. Skyfield downloads the
`de421.bsp` ephemeris (17 MB), so `.gitignore` gets both `.venv` and `*.bsp`.

Values from a throwaway run on 2026-12-22 (Skyfield 1.55). The script must reproduce them.

| UTC on 2026-12-22 | az | el | range km | sub-point | altitude km | sunlit |
|---|---|---|---|---|---|---|
| 00:00 | 27.005 | −81.475 | 13035.0 | −20.650, −162.781 | 419.7 | yes |
| 06:00 | 100.930 | −21.977 | 5723.0 | 13.792, 77.332 | 412.3 | yes |
| 12:00 | 303.971 | −25.759 | 6408.3 | 43.888, −52.236 | 417.5 | yes |
| 18:00 | 32.563 | −39.310 | 8726.8 | 49.054, 150.648 | 421.7 | no |

- First rise at Heraklion after 00:00: `2026-12-22T00:47:10Z`.
- First sunlight after 18:00: `2026-12-22T18:04:20Z`.
- First visible windows at Heraklion:
  - `2026-12-25T04:57:15Z` to `04:57:49Z`: 34 s, peak 10.97° at the end. Too short to count.
  - `2026-12-27T04:56:03Z` to `04:58:35Z`: 152 s, peak 22.63° at the end.
  - `2026-12-28T04:08:29Z` to `04:12:18Z`: 229 s, peak 15.36° at `04:10:14Z`.

A throwaway `satellite.js` version of the same maths agreed with every value here: angles within 0.01°, times
within 2 s, and `maxElDeg` within 0.03°. Its 10-day scan took about 30 ms.

## Corrections to the source plan

1. **The Tromsø test does not test the midnight sun (Task 4, step 1).** From Tromsø the ISS never climbs above
   2.8°, in any season, so the test passes even if the sky-dark check is missing. Keep it, because the roadmap
   names it, and add Tórshavn: in June the ISS reaches 14.8° there in sunlight, but the sun never drops below
   −4.7°, so only the sky-dark check makes the answer `null`. In December the same place has passes.
2. **Ring size for a bad compass (Task 10, step 1).** `f·tan(acc)` is `NaN` for `Infinity` and negative above 90°.
   Clamping afterwards does not repair `NaN`. Limit the angle before taking the tangent.
3. **A 30 s scan can miss short windows (Task 4, step 3).** Heraklion has a 23 s window on 2026-12-29. Of ten
   different scan start times tried, two missed it, so the answer could change from one minute to the next.
   With the 60 s minimum (Decision 1), a 30 s scan is enough.
4. **`src/orbit/fixtures.ts` already exists (Task 2, Files).** Roadmap 1.1 created it with the TLE. Extend it.
5. **Looser wording in Task 4 (steps 1 and 3).** `peak` is the highest point of the refined window, edges
   included, not the highest scan sample. `end` and `nextSunlit` are checked within 60 s of Skyfield, where the
   plan does not test `end` and allows `nextSunlit` 40 minutes.

## Known limits

- `mode` is `visible` from el 0°, while a predicted pass starts at el 10°. Both come from the source, so the app
  can say "visible" shortly before a predicted `start`. It can also say "visible" in a window under 60 s that
  was never predicted (Decision 1).
- A rise that lasts under 30 s above the horizon can be missed by `nextRise`.

## Out of scope

- Fetching and caching the TLE, and place names (1.3).
- Formatting distances, speed and countdowns (3.1).
- The trail, icon and any drawing (3.2), cards per mode (3.3), the video sheet and calibration screen (3.4).
- Correcting the compass to true north (3.2).
- `context/conventions.md`: Kostas decided against it in 1.1.

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-22 ("go with your recommendations on both open questions"). No question is open.

1. **Minimum length:** a visible window shorter than 60 s does not count as a pass. Without a minimum, the first
   answer for Heraklion would be 34 seconds at 11° in the dawn. It also means a 30 s scan can never miss a pass.
2. **Pass already under way at `from`:** return that pass with `start` equal to `from`, as long as 60 s of it
   remain; otherwise return the next one. The phone's `Locked` board does not show the next pass, but the
   `Desktop` board always does, so its countdown would read zero during a pass. Roadmap 3.4 decides what the
   desktop view says then; task 3.2 leaves a note for it in Task 14 of the plan document.
