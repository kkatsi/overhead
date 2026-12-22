# Code review: phase-1.3-place-names-and-orbit-data_20261222

Two fresh readers over `git diff origin/main...HEAD` at f07e5bc.

## Spec

**Zero Blockers. Pass.** Reviewed `git diff origin/main...HEAD` at f07e5bc against `spec.md`, `plan.md` and `state.md`.

### Checked

Runs: `npm test` gave 134 passed in 11 files, and `npm run typecheck` exited 0. `npx vite build` into the scratchpad succeeded, and its `places.json` is identical to the one in `public/`.

**Acceptance criteria.** Place tests are in `src/orbit/places.test.ts`; orbit data tests are in `src/device/tle.test.ts`.

- **AC-1**: `scripts/build-places.mjs`, where every check runs before `writeFile`. I ran temporary copies of the script that wrote to the scratchpad.
  - Unmodified: exit 0, 177 countries, 29 seas, 123754 bytes, byte-identical to the committed `public/places.json`.
  - Size limit lowered to 100,000: exit 1, `123754 bytes, over the limit of 100000`, nothing written.
  - `INDIAN OCEAN` replacement removed: exit 1, `bad names: the INDIAN OCEAN`, nothing written.
  - `keep-shapes` removed: exit 1, `no rings: Vanuatu, the Solomon Islands`, nothing written.
- **AC-2**: `RENAMED`, `COUNTRIES_WITH_ARTICLE` and `SEAS_WITHOUT_ARTICLE` in the script. Tests: "every name reads well in a sentence", "every feature has a ring", "only the listed countries take an article", "countries have their everyday names", "every sea takes an article except the two bays". I also read all 206 names against § Names; they match.
- **AC-3**: `placeName` and `isInside` in `src/orbit/places.ts`. The `test.each` table has all 8 spec points with the exact names.
- **AC-4**: the land-first `find` in `placeName`. Test: "a country wins over a sea, whatever their order", which tries both orders.
- **AC-5**: the freshness condition in `getTle` (`src/device/tle.ts`). Test: "a copy %d ms old is returned without a fetch", at 0 and 12 h − 1 ms.
- **AC-6**: `fetchTle` and `setItem` in `getTle`. Test: "%s: fetches and stores new lines", for no copy and for exactly 12 h. It checks the URL, the key and the stored value, with a name line and CRLF in the answer.
- **AC-7**: the `catch` in `getTle` returns `stored`. Test: "%s falls back to the stored copy and keeps it", with a 30-day-old copy and its original `fetchedAt`.
- **AC-8**: `throw new Error('no-orbit')` in `getTle`. Test: "%s with no copy throws no-orbit".
- **AC-9**: the `response.ok` check and `checkTle`. The `failures` table covers a rejection, a 503, a 4-line HTML page, a missing line 1 and a missing line 2. `setItem` is asserted not called.
- **AC-10**: `propagateAt` inside `checkTle`. Test: "a copy too old to propagate is not usable", at `2039-12-08T18:00Z`.
- **AC-11**: `readStored` and `checkTle`. Test: "a stored value with %s counts as no copy", 8 cases.
- **AC-12**: the `try/catch` around the read and around the write. Test: "storage that throws on %s does not lose the fetched lines".
- **AC-13**: one `AbortController` timer in `fetchTle` covers both the answer and the body. Test: "a stall %s fails after 10 s in total", before the answer and in the body after a 6 s wait, with and without a stored copy.
  - The repo test uses fakes, so I also probed with real `fetch` against a local server, once with no answer and once with a stalled body. Both gave `no-orbit` between 9.9 and 10.5 s. The probe passed (3 tests).
- **AC-14**: `stored.fetchedAt <= now` in `getTle`. Tests: the "a copy from the future" case of the AC-6 test, and "a failed fetch falls back to a copy from the future".

**Tasks marked `[x]`**

- **1.1**: all four files are in the diff (commit b227156). I reran the proof: script exit 0 with identical output, the failure paths above, tests, typecheck and build.
- **2.1**: both files are in the diff (commit 6f881ea). I reran the mutation proof on temporary copies. Without `propagateAt`, only the AC-10 test fails. Without the shape check, 8 tests fail, including both HTML tests.
- **3.1**: Corrections 1 to 5 and Decisions 1 to 3 are applied in Tasks 5 and 6 of `docs/superpowers/plans/2026-12-22-overhead.md`. Row 1.3 in `prd/README.md` has the ✅ and the Done line. Nothing else in `docs` or `prd` changed.

**Unasked behaviour and rulings**

- The interfaces match the spec. No page loads `places.json` or calls `getTle`, no dependency was added, and nothing listed as out of scope was touched.
- `state.md` logs three choices the spec left open: a numeric `fetchedAt` is required, an answer without the name line is a failed fetch, and a fake `fetchFn` must honour `signal`. None contradicts a criterion.
- Kostas's three decisions hold: the 10 s limit, future-dated copies, and `NAME_EN` names.

**Cleanup**: all probe files are deleted and `git status --porcelain` is empty.

**Not checked**: `getTle` against the live CelesTrak, or in a phone browser. `state.md` already records both as left to 3.1. The post-merge check that the deployed `places.json` answers 200 is also still to do.

## Standards

**Blockers:** none. Zero Blockers is a pass.

Reviewed `git diff origin/main...HEAD` at f07e5bc. I read the code and tests. I did not run the tests, typecheck, build or `scripts/build-places.mjs`.

### Checked

**Rule files read**
- `CLAUDE.md`, Project Rules
- `docs/superpowers/plans/2026-12-22-overhead.md`, Global Constraints and Review Focus
- `tracks/phase-1.3-place-names-and-orbit-data_20261222/plan.md`, and `spec.md`, which it defers to
- No `CONSTRAINTS.md` or `context/` (per the brief). `spec.md` records that Kostas decided against `context/conventions.md` in 1.1.

**Rules the diff gave me something to apply to**
- **"Orbit, AR and state code stays pure and tested; browser APIs only in `src/device` and `src/ui`"**: holds. `src/orbit/places.ts` has no imports and takes the map as an argument. A grep for `window|document|navigator|fetch|localStorage` in it returned nothing. Fetch, timer and storage code is in `src/device/tle.ts`.
- **"Runtime dependencies only: ..."**: holds. `package.json` and `package-lock.json` are not in the diff. `mapshaper` was already a devDependency, and only the build script imports it.
- **Orbit data URL, "cached on device 12 h"**: holds. `TLE_URL` matches the constraint exactly, and `FRESH_MS` is 12 h. Tests cover 12 h minus 1 ms and exactly 12 h.
- **"Location never leaves the device", no analytics**: holds. The only app request is the fixed CelesTrak URL, with no user data in it.
- **"`places.json`, which knows countries and seas only"**: holds. It has 177 `land` and 29 `sea` features.
- **Offline or CelesTrak down (Review Focus 5)**: holds for the data layer. A stale copy of any age is the fallback, otherwise `no-orbit`. The message on screen is out of scope (3.3).
- **Imports and reuse**: `src/device/tle.ts` imports `propagateAt` from `src/orbit/iss.ts`. `plan.md` task 2.1 requires that reuse, and no written rule forbids device importing orbit. I found no second data-fetching pattern.
- **Untrusted data**: fetched and stored lines go through the same `checkTle` (shape, `fetchedAt`, propagation) before use. Nothing is rendered as HTML or put in a URL.
- **Unbounded fetch**: one 10 s abort covers both the answer and the body read. The request is for a single satellite.
- **Tests that would pass on broken behaviour**: I found none by reading.
  - The Lesotho test does exercise the hole. South Africa comes before Lesotho in `places.json` (features 26 and 27), so ignoring the hole would return South Africa.
  - The stored copy in the TLE tests has a different line 1, so the tests can tell stored from fetched.
  - The body-stall test waits 6 s first, so a separate limit per phase would fail it.
- **Unused code, public exports**: no existing export changed. `getTle` and `placeName` are used only by tests so far. `spec.md` says screens first use them in roadmap 3.1, so I did not count them as unused.
- **Secrets and logs**: none. The only `console` call is the build script's summary line.

**Nothing in the diff to apply these to:** colours and tokens, forms and styling, keyboard access and accessible names, view loading/empty/error states, compound components. The track changes no UI.

**Not checked:** I did not compare `public/places.json` with a fresh run of the build script. A rerun that leaves `git status` clean would settle it; `plan.md` task 1.1 lists that as its proof.

Verdict: PASS
