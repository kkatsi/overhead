# 1.3: Place names and orbit data

Source: roadmap:1.3 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Tasks 5 and 6
Screen change: no. Nothing on the page uses these yet

## Summary

Two pieces the screens need. `placeName` turns the point below the ISS into words ("Greece", "the South Atlantic
Ocean") from an outline map stored with the app, so it works offline. `getTle` gets the ISS orbit data from CelesTrak,
keeps it on the device for 12 hours, and falls back to the stored copy when the network fails. Roadmap 3.1 is the
first to use both.

## Acceptance criteria

All proved by `npm test`, except AC-1, which is the script itself.

Place names:

1. **AC-1** `node scripts/build-places.mjs` writes `public/places.json` in the `Places` shape. It exits with an error
   and writes nothing if the output is over 160,000 bytes or a name breaks the rule in AC-2.
2. **AC-2** No name in `public/places.json` contains a full stop or a slash, two capitals in a row, or starts with
   "The ". The names under Names below read exactly as listed there.
3. **AC-3** `placeName` returns:

   | Point (lat, lon) | Name | What it proves |
   |---|---|---|
   | 35.34, 25.14 | `Greece` | Crete survives simplification |
   | 39.0, −98.0 | `the United States` | article |
   | −29.5, 28.3 | `Lesotho` | the hole in South Africa is respected |
   | 39.0, 125.7 | `North Korea` | plain name, not the official one |
   | −30, −15 | `the South Atlantic Ocean` | sea |
   | 0, −160 | `the South Pacific Ocean` | sea, on the equator |
   | −20, 80 | `the Indian Ocean` | not `INDIAN OCEAN` |
   | 38.5, 25.2 | `the ocean` | covered by no polygon |

4. **AC-4** Where a country and a sea overlap, the country wins, whatever their order in the file. Proved with a small
   made-up `Places` value.

Orbit data (`now` and `fetchedAt` are milliseconds since 1970):

5. **AC-5** With a stored copy younger than 12 h, `getTle` returns it and does not call `fetchFn`.
6. **AC-6** With a stored copy of 12 h or older, or none, it fetches the CelesTrak URL, returns the new lines with
   `fetchedAt` equal to `now`, and stores them under `overhead.tle`. The CelesTrak answer has a name line and CRLF
   line endings; the returned lines have neither.
7. **AC-7** When the fetch fails and a stored copy of any age is usable, it returns that copy with its original
   `fetchedAt`.
8. **AC-8** When the fetch fails and there is no usable stored copy, it throws `Error('no-orbit')`.
9. **AC-9** Each of these counts as a failed fetch: `fetchFn` rejects; a status that is not 2xx; an HTML page; a
   missing line 1 or line 2. A failed fetch never overwrites the stored copy.
10. **AC-10** A stored copy so old that it cannot be propagated to `now` is not usable. With the fixture TLE and `now` at
    `2039-12-08T18:00Z`, a failed fetch ends in `no-orbit`.
11. **AC-11** A stored value that is not valid JSON, or does not hold two valid lines, is treated as no copy.
12. **AC-12** If `storage` throws on read or write, a successful fetch still returns its TLE.

Open questions 1 and 2 add to these if the recommendations are accepted.

## Interfaces

From the plan, unchanged.

```ts
// src/orbit/places.ts
type Places = { features: { name: string; kind: 'land' | 'sea'; rings: number[][][] }[] }
function placeName(latDeg: number, lonDeg: number, places: Places): string

// src/device/tle.ts
type Tle = { line1: string; line2: string; fetchedAt: number }
function getTle(now: number, storage: Pick<Storage, 'getItem' | 'setItem'>, fetchFn: typeof fetch): Promise<Tle>
```

Rules:

- `placeName` is pure. It takes the map as an argument; loading `places.json` belongs to the screens (3.1).
- Names in `places.json` are final, article included. `placeName` adds nothing except the fallback `the ocean`.
- `rings` holds every ring of a feature, outer rings and holes together, as `[lon, lat]` pairs. A point is inside when a
  ray crosses the rings an odd number of times in total, so holes need no marking.
- A TLE is usable when both lines have the right shape (69 characters, starting `1 25544` and `2 25544`) and
  `propagateAt` (`src/orbit/iss.ts`) does not throw at `now`. The same check covers fetched and stored lines.
- No new dependency: `mapshaper` and `satellite.js` are installed.

## Names

- Source: Natural Earth 1:110m, tag `v5.1.2` of `nvkelso/natural-earth-vector` (public domain):
  `ne_110m_admin_0_countries` and `ne_110m_geography_marine_polys`. The tag is pinned so a rerun gives the same file.
- Countries use `NAME_EN` (Correction 1), with three replacements: `United States of America` → `the United States`,
  `People's Republic of China` → `China`, `Turkish Republic of Northern Cyprus` → `Northern Cyprus`.
- Countries with "the": Bahamas, Central African Republic, Czech Republic, Democratic Republic of the Congo, Dominican
  Republic, Falkland Islands, French Southern and Antarctic Lands, Gambia, Netherlands, Philippines, Republic of the
  Congo, Solomon Islands, United Arab Emirates, United Kingdom, United States.
- Seas use `name`, with `INDIAN OCEAN` → `the Indian Ocean` and `SOUTHERN OCEAN` → `the Southern Ocean`. All take
  "the" except Baffin Bay and Hudson Bay.

## What was measured

Throwaway runs on 2026-12-22, with the plan's settings (countries 60%, seas 10%, precision 0.1):

- 177 countries and 29 seas, 123,646 bytes (about 37 KB gzipped).
- South Africa is the only country with a hole; 12 of the seas have holes too.
- About 4.8% of the area between 51.5° S and 51.5° N is covered by no polygon (the Aegean, parts of Indonesia, some
  open Atlantic near Bermuda). There the app says "the ocean".
- CelesTrak answered 200 with 168 bytes: a name line, then lines 1 and 2, each ending in CRLF.
- The fixture TLE first fails to propagate at `2039-12-08T18:00Z`, 13 years after its epoch.
- `satellite.js` accepts nonsense: for `hello` / `world`, empty lines or HTML it reports no error and returns `NaN`
  positions.
- A test in `src/` can import `../../public/places.json` directly: Vitest, `npm run typecheck` and `npm run build` all
  pass, and the build copies the file to `dist/places.json`.

## Corrections to the source plan

1. **`NAME_LONG` gives official names, not everyday ones (Task 5, step 1).** It has "Republic of Korea", "Russian
   Federation", "Lao PDR", "Brunei Darussalam" and "Falkland Islands / Malvinas". The plan repairs only "Dem. Rep.
   Korea". `NAME_EN` has the everyday name for all of these and needs three replacements.
2. **Two seas are in capitals (Task 5, step 1).** `INDIAN OCEAN` and `SOUTHERN OCEAN`. The full-stop check does not
   catch them, so the script also checks for capitals and slashes.
3. **"Ray casting over each ring" puts Lesotho in South Africa (Task 5, step 4).** Count crossings over all rings of a
   feature together.
4. **Checking for `propagation failed` is not enough (roadmap 1.3).** Bad lines propagate to `NaN` without an error, so
   the shape of the lines is checked too.
5. **`(0, −160)` has one answer (Task 5, step 2).** It is `the South Pacific Ocean`.

## Known limits

- A stored copy of any age is used when offline (plan, Review Focus 5). An old orbit drifts, so the icon can be well off
  after weeks offline, long before `no-orbit`. `fetchedAt` is returned so a screen can say so.
- `getTle` checks the orbit at `now` only. In the last 10 days before a TLE stops propagating, `nextVisiblePass` can
  still throw.
- Small islands missing from the 1:110m map read as the sea around them (Malta reads as the Mediterranean Sea).

## Out of scope

- Loading `places.json` and calling `getTle` from the page, and the words "over {name}" (3.1).
- The "no orbit data" screen and its Try again button (3.3).
- Caching `places.json` for offline use in the service worker (3.6).
- `context/conventions.md`: Kostas decided against it in 1.1.

## E2E impact

None: the repo has no `e2e/` folder.

## Open questions

1. **Should `getTle` give up on a slow fetch?** The source sets no limit, so on a weak connection the app could wait a
   long time with a usable copy already stored. Recommended: yes, after 10 s, counted as a failed fetch. It matches the
   10 s location timeout in `src/device/permissions.ts`. Who answers: Kostas.
2. **What if the stored copy is dated in the future?** This happens when the phone's clock was wrong and then corrected.
   By the plan's rule (`now - fetchedAt < 12 h`) it stays "fresh" until the clock catches up. Recommended: treat it as
   not fresh and fetch, keeping it as the fallback. Who answers: Kostas.
3. **Are the everyday names from `NAME_EN` right (Correction 1)?** They include "Ivory Coast", "East Timor", "Eswatini"
   and "the Czech Republic". Recommended: yes, take them as they are, so only three names are ours to maintain. Who
   answers: Kostas.
