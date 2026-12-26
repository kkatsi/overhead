# Review, pass 2

HEAD reviewed: 51ca523. Reader: `kk:spec-reviewer`, fresh context. Pass 1 (at e36b649) is in the git history of this file. Its nine findings are fixed, apart from the remains listed here.

## Applied

- **B1. The import table forbids an import that `src/device` already has, so 1.3 can't end with a clean lint.** (Stage A, check 3; Stage B, reason 1) `grep -rn "satellite.js" src/device` gives `src/device/tle.ts:1:import { twoline2satrec } from 'satellite.js'`. Mechanical: the table left out an import that exists. Before: `device` may import "`domain`, `device`". After: "`domain`, `device`, `satellite.js`".
- **C3. 1.2 breaks `scripts/fixtures.py`.** (Stage A, check 1) `scripts/fixtures.py:11` reads `Path("src/orbit/fixtures.ts")`, and nothing would report the failure. Mechanical: a moved path. Before: 1.2 named only `scripts/build-places.mjs`. After: it names both scripts.

## Corrections

**C1. 2.4 puts words in a service, against Decision 4.** (Stage A, check 3; Stage B, reason 1)
- 2.4 says "the diagram's points and label have a test", and the only non-hook files it creates there are `diagram.ts` and `diagram.test.ts`. By the second table, `diagram.ts` is a service. Decision 4: "rules return codes, never words".
- Check: `src/ui/fallbacks.tsx:156-158` builds the label as `ISS at … degrees, … degrees above/below the horizon`. These words depend on facts.
- The linter can't see this, so it would ship.
- Fix: add `no-motion-text.ts` with its test to 2.4 and to the target structure. `diagram.ts` keeps the points.

**C2. The heading of `Loading` has no legal home.** (Stage A, check 3; Stage B, reason 1)
- Check: `src/ui/fallbacks.tsx:37` is `props.waitingFor === 'orbit' ? 'Getting the ISS orbit.' : 'Getting your location.'`, so the words depend on a code.
- The spec says that such words "go to a text file" and that only hooks use text files. It also says the `messages` screens are "props in, JSX out, no hook". No task names a text file for them.
- As written, the implementer will keep the choice in the view, and the linter won't notice.
- Fix, one of: `Loading` gets its heading as a prop, from `useApp` and a text file in `app` (`main.tsx` passes it until 4.1); or the judgement call "Fixed words in a view" names this case as allowed.

## Recorded

- **R1. `check.ts` keeps its sentences in `domain`.** `src/ar/check.ts:25-58` returns text such as `'Tilt up a little.'`, and `check.test.ts:40` compares it. Only the sensor check page uses it. Decision 4 read strictly forbids it, while AC-7 forbids changing the test cases. One sentence in the judgement calls would settle it.
- **R2. "Browser globals" isn't defined.** `launch-options.ts` will be a service and needs `URLSearchParams` (`overlay.ts:29,35`), which also exists in Node. 1.3's list has to leave it out, or 3.1 fails lint.
- **R3. The spoken calibration text isn't assigned.** `CALIBRATE_SPOKEN` is exported from a view (`calibrate.tsx:7`) and used by camera logic (`camera.tsx:183`). 3.1's `camera-text.ts` covers only the chip, the callout and the ISS label.
- **R4. The 106.12 kB in 5.1 is an older measurement.** 1.1 builds the baseline anyway, so its measured size is the safer reference.

## UNVERIFIABLE

- **U1. Whether Kostas approved the detail of Decision 4** ("only hooks use them", "`guidance.ts` and `format.ts` stay as they are"). `state.md` records only the option's title. The option's full text from that session resolves it.
- **U2. The baseline's real JS size** (R4). `npm run build` at 437ce87 resolves it.

Verdict: FAIL
