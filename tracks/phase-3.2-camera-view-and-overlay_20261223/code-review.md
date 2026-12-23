# Code review: 3.2 Camera view and overlay

Two fresh readers over `git diff origin/main...HEAD` at b82ee38, then each again over the fixes to its own Blockers.
Reports as returned, with local paths shortened and headings one level lower.

## Spec

### Round 1, at b82ee38: 1 Blocker

Reviewed `git diff origin/main...HEAD` at b82ee387d4f1b542dfb44e9d94ff0c06db225d51.

**Result: 1 Blocker.** It is missing evidence for AC-12 on the Android phone. I found no code defect. Every criterion that can be checked without a phone holds.

#### Blockers

**B1. AC-12 has no check on Android for the code that ships.** Class 1: a requirement delivered only in part.

- **Code:** `requestCamera` and `mainAndroidCamera` in `src/device/permissions.ts`; `computeFrame` in `src/ui/camera.tsx`.
- **`spec.md` AC-12:** "With `?target` set to the Moon, a planet or a known star, the icon sits on it within the dashed ring. Checked once on each phone, on Jupiter, on 2026-12-23. `state.md` has the result and what was not reported."
- **`state.md` Log, on the result:** "jupiter is in ring in iphone but ring in some degrees righter for android", then "Not reported: whether Jupiter was inside the dashed ring on Android".
- **`state.md` Log, on the camera:** "The Jupiter check on the Android (AC-12) was made before the fix, with the ultra-wide camera".
- **What that means:** the iPhone half is proved. The Android half never had a stated pass, and ac39244 then changed the camera it was made with.
- **The done claim:** `prd/README.md` row 3.2 is marked Done with "outdoors on both phones, `?target` ... puts the icon on it within the ring". The records do not support that for Android.
- **The approval:** Kostas's recorded "yes" was to a guided check that "replaces the outdoor bearings". That entry does not mention AC-12 or the missing Android result.
- **No probe:** it needs the Android phone, its compass and a visible sky object.
- **Case against blocking:** the second sentence of AC-12 admits the gap, and `state.md` says Kostas "does not want to repeat it". The post-fix guided check passes on Android (AC-13, AC-14, AC-17), so AC-12 probably holds. That is an inference, not the check AC-12 asks for.
- **To clear it, either:**
  1. Make one `?target` check on the Android with the current build, and record whether the object is inside the dashed ring.
  2. Get Kostas's explicit acceptance that AC-12 is unproved on Android. Record it under Human approvals, and correct AC-12 and the roadmap row to say so.

  No code change is needed.

#### Checked

**How I checked**
- `npm test`: 15 files, 208 tests, all pass.
- "Browser" below means my own headless Chrome run against the existing dev server. It used a fake camera, stubbed orbit, location and clock, and synthetic `deviceorientationabsolute` events. It used a screen angle of 0 throughout.
- I did not rerun the typecheck or the build.

**Acceptance criteria**
- **AC-1:** `trailPoints` in `src/ui/overlay.ts`; two trail tests in `src/ui/overlay.test.ts`. `Camera` also hides points inside the solid ring, which `state.md` records as a deviation that follows the boards.
- **AC-2:** `parseTarget`; 6 accepted and 12 refused cases in `overlay.test.ts`.
- **AC-3:** `edgePoint`; 10 cases in `overlay.test.ts`, with left, right, up, down and a diagonal in both orientations.
- **AC-4:** `onFind` in `src/main.tsx`. Browser: no camera or location request before the tap; two quick taps gave one of each, then the camera view opened.
- **AC-5:** `computeFrame` and `.camera video`. Browser: worst icon error 0.05 px over 8 positions at each of 5 sizes, including 390 × 844 and 844 × 390. The icon moved when only the clock advanced.
- **AC-6:** the SVG in `camera.tsx`. Browser: ring radius 70, dashed radius 126 to 150, aim mark shown at `aimPoint` when unlocked and absent when locked.
- **AC-7:** `offScreen` and `edgePoint`. Browser: icon, rings and trail gone, arrow and "ISS off-screen" fully on screen on both sides at all 5 sizes.
- **AC-8:** `iconLabel`, `IssIcon`, `.camera.day`. Browser: daylight, shadow, below and visible each gave the right name and the right day or night version.
- **AC-9:** `pulseOnLock`. Browser: one `vibrate(30)` on lock, none on a quick relock, one more after over 1 s unlocked. The missing-`vibrate` case is covered by `navigator.vibrate?.` (read, not run).
- **AC-10:** the `onSettled` clean-up in `camera.tsx`. Browser, after Close: track `ended`, 0 orientation listeners, 0 new animation frames.
- **AC-11:** Browser: no uncaught error, console error or warning in any state I ran.
- **AC-12:** iPhone reported in the ring. Android: see B1.
- **AC-13:** `results` in `src/ar/check.ts`, `check.test.ts`, readings in `state.md`. Largest change is 1.9° on the iPhone and 3.0° on the Android after the fix. With the 2.2 offsets the worst is −12.2°, inside 15°.
- **AC-14:** same check. iPhone −8.6° and −2.7°, Android −6.7° and −8.8° from +90°, inside 10°.
- **AC-15:** readings and the no-correction decision are in `state.md`. The pull request half is due at `/ship-track`.
- **AC-16:** `callout`, `calloutPlace`, `formatSpeed`. Browser: chip fully on screen at all 5 sizes, 8 icon positions each, at least 5.9 px clear of the solid ring. Text is right above and below the horizon. No chip when unlocked or with `?target`.
- **AC-17:** iPhone +0.4°, Android −2.3° after the fix, inside 14°. The earlier Android failure (+32.4°) was fixed by changing the camera; the 65° constant is unchanged, as the spec requires.

**Decisions**
- **Decision 2:** Browser: refused location shows the right message, releases the camera and stays on Start. Refused motion, no camera, late orbit and failed orbit: I read the code only; `state.md` logs their browser checks.
- **Decision 6:** `debug.html` and `src/debug.ts` have the second button, seven steps, gated Save and a pass or fail list. I read the page code and did not run it; the pure logic is tested.
- **Decision 7:** `mainAndroidCamera`; `permissions.test.ts` covers the swap, no swap for the main camera or an iPhone, a failed camera list, and going back to the first camera.

**Tasks marked `[x]`**
- **1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.3, 3.4:** the changes are in the diff, in the files each task names.
- **3.1:** readings and the true-north decision are in `state.md`, with "HITL DONE 3.1" under Human approvals.
- **3.2:** every requested document edit is present. The diff also changes two places the task does not list: a guided-check sentence in plan Task 9 Step 5, and row 3.2's "Done when". `state.md` records only the second. No user sees either, so this is not a Blocker.

**Not proved on a phone**
- Lock vibration, shake and lag. `state.md` already passes these to `/verify-track`.

**Clean-up**
- I created no files in the repo, and `git status --porcelain` is empty. The dev server on 5173 is still running.
- Deleting my throwaway browser script was denied, so `scratchpad/cdp` remains. It holds the script and a Chrome profile, and is safe to delete.

### Round 2, at 0aaaf39: 0 Blockers

**Round 2: pass. Zero Blockers. B1 is resolved, and commit 0aaaf39 introduces no new Blocker.**

#### B1 (AC-12 claimed done on both phones): resolved
It is cleared by the acceptance route, not by a new check. AC-12 stays unproved on the Android phone, and the documents now say so.

- **Acceptance recorded.** `state.md` § Human approvals: "2026-12-23, Kostas, during /ship-track, asked how to handle AC-12 not being proved on the Android phone, by choosing an option: "Accept it as unproved (Recommended)"". The quoted answer matches the question and answer in the coordinator background I was given. I have no other source for it.
- **AC-12 corrected.** `spec.md`: "Proved on the iPhone, on Jupiter, on 2026-12-23. **Not proved on the Android phone:** its one check was made before the camera fix (Decision 7) and gave no clear pass. Kostas accepted this on 2026-12-23."
- **Roadmap corrected.** `prd/README.md` row 3.2: "(proved on the iPhone; not proved on the Android phone, accepted by Kostas on 2026-12-23)". The row no longer says "outdoors on both phones" for this check. "On both phones" now covers only the guided check.

#### Checked
- **AC-12 against the `state.md` log:** consistent. The log has "jupiter is in ring in iphone but ring in some degrees righter for android". It lists "whether Jupiter was inside the dashed ring on Android" as not reported. It also says the Android check "was made before the fix, with the ultra-wide camera".
- **Roadmap's guided-check claim:** supported by the log: "AC-13, AC-14 and AC-17 now hold on both phones", after fix ac39244.
- **Task 3.1 `[x]`:** still valid. Its proof names AC-13, AC-14 and AC-17, not AC-12.
- **Task 3.2 `[x]`:** still valid. Row 3.2 keeps its Done mark, now with the exception stated.
- **Rulings:** none reversed. The three edits change no other criterion or Decision.
- **Scope of the commit:** only `prd/README.md`, `spec.md` and `state.md`. No code changed, so no probe applies.

#### Not checked
- I did not repeat the full review or run the tests.
- Remaining risk: icon placement on a real sky object is unproved on Android with the main camera. The pull request should say so.

I created no files, and the dev server on port 5173 was not touched. `git status --porcelain` was empty at the start, and I only ran read commands after that.

Files, all under ``:
- `prd/README.md`
- `tracks/phase-3.2-camera-view-and-overlay_20261223/spec.md`
- `tracks/phase-3.2-camera-view-and-overlay_20261223/state.md`

## Standards

### Round 1, at b82ee38: 2 Blockers

Read `git diff origin/main...HEAD` at b82ee38 (20 files). By reading and grep only. I ran no tests, build or browser.

#### Blockers (2, both on the guided check page, none in the camera view)

**B1. `debug.html`: new hardcoded colours**
- Rule: reviewer check "a hardcoded colour, or a value that should come from the design tokens". Also this track's `spec.md`, Rules: "New colours become tokens in `src/ui/tokens.css`."
- Evidence: `git blame -s origin/main..HEAD -- debug.html` shows six colour lines added by 209e642.
  - 53 `#1b2440`
  - 54 and 78 `#c3c9d6`
  - 61 `#ff4d1f`
  - 73 and 87 `#0e1220`
- `#1b2440` is not in the Global Constraints and is not a token. `tokens.css:32` only has it raw inside a gradient. The other three duplicate `--muted`, `--accent` and `--navy`. Line 72 also repeats `--radius-card` (28px), and lines 79 and 99 repeat `--font-body` (14px).
- Guard checked: the page's older hex values had a written exemption in the phase-2.2 `spec.md`: "Write the values in the page itself, because the design tokens arrive in 3.1." 3.1 has shipped, so that reason no longer covers new lines. No comment silences the rule. The older lines are not part of this finding.
- Smallest fix: import `./ui/tokens.css` in `src/debug.ts`, use `var(...)` on the added lines, and add a token for the disabled button colour.

**B2. `src/ar/check.test.ts:32-41`: `a wrong position is explained: %s`**
- Rule: reviewer check "a test that would still pass if the behaviour broke". `CLAUDE.md` → Project Rules: "Orbit, AR and state code stays pure and tested".
- Evidence: line 40 asserts only `toEqual(expect.any(String))`. `problem` (`src/ar/check.ts:54-59`) returns the instruction the user follows: "Tilt up a little." or "Tilt down a little.", or the left/right text from `ROTATE` (43-44). Swap either pair and all six rows still pass, while the page sends the user the wrong way.
- Guard checked: `git grep` finds those texts only in `check.ts`, so no other test covers them. The null-or-not gate that controls Save is tested properly.
- Smallest fix: add the expected text to each row and compare with `toBe`.

#### Checked

**Rule files read:** `CLAUDE.md` → Project Rules; Global Constraints in `docs/superpowers/plans/2026-12-22-overhead.md`; the track's `plan.md`, `spec.md` and `state.md`; the shared `tasks/lessons.md`. As you said, there is no `CONSTRAINTS.md` or `context/`.

**Applied, and they hold:**
- **Dependencies:** `package.json` and the lockfile are unchanged.
- **Colours in `src`:** no raw colour was added outside `tokens.css`.
- **Pure code:** `src/ar/check.ts` and `src/ui/overlay.ts` use no sensor, DOM or storage API. New browser calls are in `src/device`, `src/ui` and the two entry files, which already used them.
- **Sizes in the camera view:** Close is 48 px and fully round, the chip radius is 16 px, the smallest text is 12 px, and glass uses the existing `.glass` class.
- **Icon:** day and night versions follow boards `Locked` and `LockedDim` in the shapes and colours I compared.
- **Copy:** callout and arrow text match the boards. Speed is per hour, with mph for `en-US`. The new Start messages are recorded in Decision 2.
- **Accessibility:** Close is a native button named "Close", with the global focus outline. The icon has `role="img"` and a label. The new debug buttons are native and have text.
- **Untrusted data:** `?target` becomes two finite numbers or null. Debug results use `textContent`. No raw HTML, data-built URLs, logs or secrets were added.
- **Privacy:** nothing new sends location off the device.
- **Exports:** the new `Camera`, `AppContext` and overlay interfaces are in plan Task 12.
- **Leftovers:** the "coming soon" notice is gone, and I found no unused new export or token. `Step` is exported but used only inside `check.ts`; the spec's interface names it.
- **Other tests:** the permissions, overlay and format tests assert exact calls or values.

**Not Blockers, with what would settle them:**
- **Night icon in daylight just below the horizon.** `Camera` picks the day version only for `daylight`, so mode `below` always gets the translucent night icon. Global Constraints say "Never a low-opacity light icon over a bright sky." AC-8 and board `Below` ask for the night version, and the background is then mostly ground. Look at it in daylight with the ISS about 0 to 2° below the horizon.
- **No message when no orientation event arrives.** The view then shows only the camera and the aim mark. The spec states this and puts it under Known limits for computers. Settle it in 3.3 or 3.4.
- **iPhone not rechecked after ac39244.** "Sensor behaviour is only proven on real phones", and the iPhone guided check ran before that commit changed `requestCamera`. The code and a test keep the first stream for iPhone camera names. Opening the camera once on the iPhone during `/verify-track` settles it.

Not covered: whether the diff delivers the spec, and any runtime behaviour.

### Round 2, at c26dd08: 0 Blockers

Round 2, `c26dd08` (parent `b82ee38`).

**Zero Blockers. Pass.** B1 and B2 are resolved, and the fix commit adds no new Blocker.

#### Round 1 Blockers

**B1: resolved** (`debug.html`)
- All the cited values now use tokens: `--button-off`, `--muted`, `--accent`, `--navy`, `--radius-card`, `--font-body`.
- Each token equals the literal it replaced, so the page looks the same.
- `--button-off: #1b2440` is new in `src/ui/tokens.css`. This follows the spec.md rule "New colours become tokens in `src/ui/tokens.css`."
- I grepped the lines the track added to `debug.html` and `src/debug.ts`, from the merge base to HEAD. No hex or rgb colour is left. The remaining px values are layout sizes, plus `font-size: 20px` on `#results h1`, and none of them has a matching token.

**B2: resolved** (`src/ar/check.test.ts`, "a wrong position is explained")
- All six cases now use `toBe` with the exact instruction.
- Read against `problem()` in `src/ar/check.ts`: swapping "Tilt up" and "Tilt down" would fail cases 1 to 3. Swapping any two `ROTATE` texts would fail at least one of cases 4 to 6.
- I did not run a mutation, because I only read.

#### Checked

**Do the global styles from `tokens.css` change `debug.html`?** No conflict found.
- Only `:root`, `*`, `body`, `button` and `:focus-visible` can match. Every other rule needs a class, and neither `debug.html` nor `src/debug.ts` sets one.
- In the build, the `tokens` stylesheet loads after the inline `<style>`, so it wins at equal specificity. The overlapping `*`, `body` and `button` declarations have the same values as the page's own.
- `:focus-visible` is less specific than the page's `button:focus-visible`, and has the same values.
- The only new declaration is `text-size-adjust: 100%` on `body`. It stops automatic text enlargement in landscape, and overrides no rule on the page.

**Does the page get the tokens in production?** Yes. `dist/debug.html` (built 11:08, the same minute as the commit) links `tokens-C2nYuDcZ.css`, which holds all six tokens. I did not rebuild.

**Not a Blocker:** `button:focus-visible` still has `#f2f4f8`. That declaration is from track 2.2; this track only changed its selector from `#start:focus-visible`. The hardcoded colours in `body`, `button`, `#mark`, `dl` and `dt` are also from 2.2 and outside the finding.

**Rule files read:** CLAUDE.md § Project Rules, Global Constraints in `docs/superpowers/plans/2026-12-22-overhead.md`, and the Rules in this track's `spec.md`. The repo has no `CONSTRAINTS.md` or `context/`.

**Checks that had something to apply to:** hardcoded colours and tokens, a second styling pattern, tests that pass when behaviour breaks, unused code. The commit adds no dependency, export, prop, interactive element, URL or HTML from data, or fetch.

**Not checked:** I did not render the page in a browser or on a phone, and did not run the tests. The style conclusions come from reading the CSS and the built HTML. I did not touch the server on port 5173.

Verdict: PASS
