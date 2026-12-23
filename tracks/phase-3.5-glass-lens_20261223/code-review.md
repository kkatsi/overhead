# Code review: phase-3.5-glass-lens_20261223

Two fresh readers over `git diff origin/main...HEAD` at `80da871`, 2026-12-23. The spec reader then read the fix commit `75695d9`. Their reports
are as returned, apart from local paths.

## Spec

### Round 1, at 80da871

**1 Blocker.** Diff reviewed: `origin/main...HEAD` at 80da871.

#### Blockers

**B1. Class 2, a requirement delivered wrong: slow frames are reported up to 3.9 s after they start, not after 2 s.**

- **Code:** `createFrameWatch().update` in `src/state/frame-watch.ts`
- **Spec lines:**
  - AC-2: "`createFrameWatch` reports too slow after 2 s under 45 fps."
  - AC-6: "The plain ring shows, without an error, in each of these cases: … and under 45 fps for 2 s."
- **What the code does:** it averages over fixed 2 s windows that follow each other. A slow spell that starts inside a window is averaged with the good frames before it. If that average is 45 fps or more, the code throws it away and starts a full new 2 s window. From the same logic, a slow spell of 2 s to about 3.9 s that then recovers can go unreported (read from the code, not run).
- **No approval found:** `state.md` § Log records it as a deviation: "slow frames that start in the middle of one are noticed after up to 4 s, not 2 s". Nothing under § Human approvals accepts it, and `spec.md` was not changed.
- **Existing tests miss it:** in `frame-watch.test.ts`, every slow spell starts on a window boundary or after a reset.
- **Size of the problem:** a lens that is slow from its first frame is reported at 2 s, so AC-11's Low Power Mode case is not affected. The delay only hits a phone that becomes slow later.
- **Two ways to close it:** use a window that slides, or have Kostas accept "up to 4 s" and change AC-2 and AC-6 to say so.

Probe, at `src/state/frame-watch.probe.test.ts` (deleted after the run):

```ts
import { expect, test } from 'vitest'
import { createFrameWatch } from './frame-watch'

/** Steady 60 fps for `goodMs`, then steady `fps`. How long the slow spell lasted when it was reported. */
function reportedAfter(goodMs: number, fps: number): number {
  const watch = createFrameWatch()
  let time = 0
  for (; time < goodMs; time += 1000 / 60) watch.update(true, time)
  const from = time
  for (; time < from + 10_000; time += 1000 / fps) if (watch.update(true, time)) return time - from
  return Infinity
}

test.each([
  [0, 40],
  [1000, 40],
  [600, 40],
  [1000, 30],
  [150, 44],
])('after %s ms at 60 fps, %s fps is too slow after 2 s', (goodMs, fps) => {
  // Two frames of slack.
  expect(reportedAfter(goodMs, fps)).toBeLessThanOrEqual(2000 + 2000 / fps)
})
```

Command: `npx vitest run src/state/frame-watch.probe.test.ts`

```
× after 1000 ms at 60 fps, 40 fps is too slow after 2 s
× after 600 ms at 60 fps, 40 fps is too slow after 2 s
× after 1000 ms at 60 fps, 30 fps is too slow after 2 s
× after 150 ms at 60 fps, 44 fps is too slow after 2 s
AssertionError: expected 3000 to be less than or equal to 2050
AssertionError: expected 3400 to be less than or equal to 2050
AssertionError: expected 3000.000000000007 to be less than or equal to 2066.6666666666665
AssertionError: expected 3886.3636363636197 to be less than or equal to 2045.4545454545455
Tests  4 failed | 1 passed (5)
```

The case that is slow from the first frame passes.

#### Checked

The repo has no browser tests. `state.md` § Log records the author's own headless Chrome checks. I did not rely on them: "my run" below means my own throwaway script in a separate headless Chrome, against the dev server on 5173. It used a fake grid camera, synthetic orientation events and evenly spaced frame times.

**Acceptance criteria**
- **AC-1:** delivered. Code: `lensUv` in `src/ui/overlay.ts`. Test: "lens finds %s in the camera picture" in `overlay.test.ts`, which covers all five named cases.
- **AC-2:** see B1 for the 2 s part. The rest is delivered and tested in `frame-watch.test.ts`: 60 fps, one hiccup, a hidden-page gap, paused, and staying slow once reported.
- **AC-3:** delivered. Code: `lens.frag`, `createLens().draw`.
  - My run covered 12 cases: 390 × 844 and 844 × 390, pixel ratios 1 and 3, three icon positions including one near an edge.
  - The best match with the "Optics" formula was 0.5 px off in every case, for both the middle and the rim. The limit is 2 px.
  - I matched the whole lens area, not single grid lines. The screen angle was 0 in landscape. The author's check had the same two limits.
- **AC-4:** delivered. Code: `--lens-shadow`, `--lens-shade`, `--lens-day` and `.camera .lens` in `tokens.css`. The values match the `.lens` rule on the four boards. My run: the daylight layer is `rgba(255, 255, 255, 0.22)`, and the lens and ring centres were 0 px apart in every state I sampled. Same frame by reading: `setFrame` and `setLensAt` go through one `flush()`.
- **AC-5:** delivered. Code: `inSky` and the `<Show>` around `.lens` in `camera.tsx`. My run: no lens below the horizon, without a camera, off screen, or while the calibration hint shows. Panels stayed glass in all four.
- **AC-6:** delivered, except the timing in B1. Code: `wanted`, `giveUpLens` and the `webglcontextlost` listener in `camera.tsx`, plus `lens` in `main.tsx`. My run: plain ring and no page error for `?nolens`, reduced transparency, no WebGL, a lost context and slow frames. The lens came back on reopening after slow frames, and again on reopening after the lost context.
- **AC-7:** delivered. Code: `.camera.lensless` and the `prefers-reduced-transparency` block in `tokens.css`.
  - My run: panels were solid with no blur in all five AC-6 cases. I also measured the video sheet after a lost context, the calibration view after slow frames, and the card with `?nolens`.
  - Panels stayed glass while the lens worked and while a camera picture that came 4 s late was awaited.
  - Reduced transparency on the other screens is by reading only: the tokens are set on `:root`, and `.glass` is the only class that uses the blur.
- **AC-8:** delivered. Code: `dispose` and `freeLens`. My run: after 20 close-and-reopen rounds, 1 of 21 contexts was live, the lens still drew, and there was no "Too many active WebGL contexts" warning.
- **AC-9:** delivered. No uncaught error and no Solid warning in any state I ran. Chrome's own log showed only blocked `navigator.vibrate` calls (no real tap in the script) and software-WebGL performance messages. `npm test` (408 passed), `npm run typecheck` and `npm run build` all succeed.
- **AC-10, AC-11:** not evaluated. The spec assigns them to the real phones before merge.

**Plan tasks marked `[x]`**
- **1.1:** `lensUv` and its tests are in the diff.
- **1.2:** `lens.ts`, `lens.frag`, `camera.tsx` and `tokens.css` are in the diff.
- **2.1:** `frame-watch.ts` and its tests are in the diff. B1 applies.
- **2.2:** `camera.tsx` and `main.tsx` are in the diff. `lens.ts` needed no change, as `state.md` says. My run: slow frames behind the open video sheet left the lens on.
- **2.3:** the root mark and the media query are in the diff.
- **3.1:** Task 15, the lens fallback in the product spec, and roadmap row 3.5 are updated. `docs` and `prd` have no other changes.

**Scope and rulings:** no behaviour found that nobody asked for. Decisions 1 to 4 are followed. The JS size in `state.md` (106.04 kB, 43.24 kB compressed) matches my build.

**State of the worktree:** the probe and my scripts are deleted, `git status --porcelain` is empty, and the dev server on 5173 still answers 200. I ran `npm run build`, so the git-ignored `dist/` is fresh.

**Not checked:** real phones, Safari, real WebGL speed, and landscape with a turned screen angle. The largest risk left is lens speed on the phones, which only AC-11 covers.

### Round 2, the fix 75695d9

**Round 2, B1 only: zero Blockers, this is a pass. B1 is closed.** I found no break in the rest of AC-2 or in AC-6. I read `git show 75695d9`, which changes only `src/state/frame-watch.ts` and its test.

#### Blockers

None.

#### Checked

**B1, "reports too slow after 2 s under 45 fps":** closed.
- My five probe cases are now in `frame-watch.test.ts`, and all five pass.
- I ran a wider probe: good frames at 50, 60 or 120 fps, then 15, 24, 30, 40 or 44 fps, with the slow spell starting at every 50 ms from 0 to 4 s. Every case was reported within 2 s plus two frames.

**Rest of AC-2:** still delivered.
- **60 fps:** never reported. The same holds for 46, 50, 90 and 120 fps over 60 s.
- **One short hiccup:** never reported, for hiccups of 20 to 500 ms at 60 and 120 fps, placed at many points in the window.
- **Hidden page and pause:** two slow spells of 1.9 s with a 550 ms gap or a pause between them are not added together.
- **While paused, and staying slow once reported:** the existing tests for both pass.

**AC-6:** no break found, by reading. `createFrameWatch` keeps its signature, and `camera.tsx` is unchanged. I did not rerun the browser checks for this fix.

**The removed 45 fps row:** not a regression. With frame times built by repeated addition, the old and the new code both report exactly 45 fps, in 1000 of 1000 start times. The old row passed only because of how its times were calculated. The spec asks for "under 45 fps", so no test now covers that exact limit.

**Validation:** `npm test` passes (411 tests), and so does `npm run typecheck`. I did not rerun the build.

#### For Kostas, not Blockers

1. **A slow spell shorter than 2 s can now turn the lens off every time.** The code compares the average of the last 2 s with 45 fps, so a deep dip counts even if it is short. The old code did this too, but only for some start times. I read "under 45 fps for 2 s" as that average, so this fits the spec. If it should mean slow for the whole 2 s, the code needs a different rule. AC-11's minute of normal use on both phones would show whether it matters, because the lens stays off until the view is reopened.

   | Slow spell between 60 fps | Old code, of 120 start times | New code, of 120 start times |
   |---|---|---|
   | 30 fps for 0.9 s | 0 | 0 |
   | 30 fps for 1.1 s | 67 | 120 |
   | 20 fps for 0.8 s | 79 | 120 |
   | 40 fps for 1.4 s | 0 | 0 |
   | 40 fps for 1.6 s | 37 | 120 |

2. **`state.md` is out of date.** Its phase 2 log line still says slow frames "are noticed after up to 4 s, not 2 s". A new log line should say that 75695d9 fixed this.

**State of the worktree:** HEAD is 75695d9, my probes are deleted, `git status --porcelain` is empty, and the dev server on 5173 still answers 200.

**Not checked:** real phones and Safari. The largest risk left is still lens speed on the phones (AC-11).

## Standards

**Zero Blockers: pass.** Reviewed `git diff origin/main...HEAD` (merge base fc42b87, HEAD 80da871) in the track worktree.

### Checked

**Rule files read**
- `CLAUDE.md`, Project Rules.
- `docs/superpowers/plans/2026-12-22-overhead.md`, Global Constraints and Task 15.
- The track's `plan.md` and `spec.md`. I used the spec for its reasons only, not to judge delivery.
- `../tasks/lessons.md`, which `CLAUDE.md` points to.
- `conventions`. The repo has no `CONSTRAINTS.md` or `context/`.

**Checks that had something to apply to**
- **Colours and tokens:** a grep of added `src` lines finds colour literals only in the token block of `src/ui/tokens.css` (`--lens-shadow`, `--lens-shade`, `--lens-day`, `--glass-solid`, `--glass-solid-sheet`). The lens values match boards `Locked`, `LockedDim`, `Shadow` and `Landscape`. The solid values are the constraint tints without alpha.
- **Glass constraint:** the default blur and tint are unchanged. The product spec's lens fallback allows solid panels. `.camera.lensless` and the reduced-transparency query override the same three tokens, so there is no second glass pattern.
- **Hardcoded 140 px:** `.camera .lens` is 140 × 140 px, which repeats `2 * LENS_RADIUS_PX`. No size token exists for it, and `.icon.below::before` already does the same with 139 px. Dropped.
- **"browser APIs only in `src/device` and `src/ui`":** WebGL and `matchMedia` are in `src/ui`. `src/state/frame-watch.ts` is pure and tested. `src/main.tsx` reads `window.location.search`, as it already did for `parseTarget`.
- **Dependencies:** `package.json` and `package-lock.json` are unchanged.
- **Changed exports:** `AppContext` gains `lens`. Its one constructor, `onFind` in `src/main.tsx`, sets it. `computeSky` omits it, so the callers in `desktop.tsx` and `fallbacks.tsx` still fit. The spec records the change under Interfaces.
- **Compose, don't configure:** `lens: boolean` turns off one part of `Camera`, so I considered it. Dropped: it is the `?nolens` test switch, like `debugTarget`. The lens also depends on `Camera`'s frame loop, so a compound part does not fit.
- **Tests that would survive a break:** I read the tests against the code and ran no mutations. In `frame-watch.test.ts`, removing the gap reset, the pause reset or the latch makes a named case fail. In `overlay.test.ts`, `lensUv` is tested with both crop directions, off-centre points and landscape.
- **Accessibility:** no new interactive element. The lens is `aria-hidden`.
- **No camera picture yet:** `draw` returns false and the plain ring stays.
- **Cleanup:** unmount calls `freeLens()`, which removes the listener and frees the context.
- **Unused code:** every new export, token and class has a user.
- **Privacy, secrets, untrusted HTML, fetches:** no hits in added lines. Camera frames go only to a local WebGL texture.

**Nothing in the diff to apply to:** forms, lists or pagination, cross-feature imports, copy, tap targets.

**Not sure, so not a Blocker**
- In `src/ui/lens.ts`, `createLens` returns null when linking fails, after `getContext` has already succeeded. `Camera` then has no lens to dispose, so that context is not freed on close. The track spec says "Leaving the camera view frees the WebGL context." It matters only if a real device fails to link the shader. To settle it, force a link failure in Chrome and open and close the view 20 times.

**Not checked:** I did not run the validation commands or the app, and I did not touch the dev server. Phone behaviour (AC-10, AC-11) is still open for `/verify-track`, although `prd/README.md` already marks 3.5 as Done; `plan.md` task 3.1 asks for that mark.

Verdict: PASS
