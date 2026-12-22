# Code review: 3.1 Tokens and start screens

Two fresh readers over `git diff origin/main...HEAD` at 12b7126, before the first push.

## Spec

**Zero Blockers. Pass.** Reviewed `git diff origin/main...HEAD` at 12b7126 against spec.md, plan.md and state.md.

**How I checked**
- `npm test`: 159 passed. Typecheck printed no errors. The build succeeded, written to my scratchpad.
- AC-8 to AC-12 and part of AC-5 have no committed test. Their proof is the browser run logged in state.md § Log, so I did not rely on that log alone.
- I ran my own headless Chrome script over DevTools against the built page. The CelesTrak answer was faked with the fixture TLE. For the AC-11 names, `places.json` was faked too.
- I put no probe files in the repo. `git status --porcelain` is empty. The ignored `dist/` was there before my run.

### Checked: acceptance criteria

- **AC-1**: `formatDistance` in `src/ui/format.ts`. Test: "distance in %s reads %s" in `src/ui/format.test.ts`, all three locales.
- **AC-2**: `formatCountdown` in `src/ui/format.ts`. Test: "countdown at %s", covering every value the spec names, plus rounding down and below zero.
- **AC-3**: `startHeadline` in `src/ui/start.ts`, and `locate` in `src/main.ts`, which passes `placeName` through unchanged. Test: "names the place under the space station" in `src/ui/start.test.ts`.
- **AC-4**: `startHeadline` with `formatDistance`. Test: "gives the distance when there is one, also when the place is known". Browser: "The space station is 5,136 km away. | Find it."
- **AC-5**: `startHeadline`, and `renderStart` for "Find it.", the paragraph and "LIVE". The three loading, no-map and failed tests cover the headline only. The rest I saw in the browser:
  - Loading: clock `18:43` without LIVE, neutral headline, "Find it." shown.
  - Failed: "Can't get the ISS orbit right now.", no "Find it.", "Check your connection.", no LIVE.
  - Orbit without the map: neutral headline, with LIVE.
- **AC-6**: `grantedLocation` in `src/device/permissions.ts`. Tests in `src/device/permissions.test.ts` cover granted, prompt, denied, a rejecting query and a missing `navigator.permissions`.
- **AC-7**: `attempt` around `requestLocation`. Test: "a granted location that cannot be read counts as none". Browser: permission granted but position unavailable kept the place headline at night.
- **AC-8**: `src/ui/tokens.css` and `MARKUP`/`INTRO` in `src/ui/start.ts`. Measured at 390 × 844 with 47/34 px insets:
  - Top bar at y = 64, text block ends at 788 (56 px from the bottom), side margins 24 px.
  - Orbit marker centred at (262, 312), button 56 px tall.
  - Headline 34 px, weight 500, line height 1.12. The intro, small text and colours equal the boards.
  - The orbit path is the boards' curve, extended. By my arithmetic it passes through the board's points.
  - The copy matches both boards. The night star field equals boards `Loading` and `NoOrbit`, and day is a gradient (Decision 1).
  - The day shade moves with the text, a choice recorded in state.md § Log.
- **AC-9**: `refresh` in `src/main.ts` (`observer !== null && !isSkyDark(observer, now)`). Browser: granted with the sun up gave day, granted in the dark gave night with a distance, no location gave night.
- **AC-10**: `onFind` in `src/main.ts`. Browser with a fresh profile: spies on location, camera and motion recorded zero calls on load and after the tap. The tap showed "The camera view is coming soon." under the button.
- **AC-11**: `--font-headline`, `.start` and `.start-orbit` in `src/ui/tokens.css`.
  - Tested `the French Southern and Antarctic Lands` and `the Mediterranean Sea` at 320, 360, 390 and 430 px × 844 and 600, plus 1280 × 800. Each ran with and without insets, before and after the tap.
  - No text past the margins, no sideways scroll, and the marker never touched text.
  - Taller content makes the page scroll. The 1280 px column is 480 px wide (x 400 to 880).
  - The day version, after the tap and without insets, also held at 320, 360 and 390 × 600, 430 × 844 and 1280 × 800.
- **AC-12**: a real `<button type="button">`, created once and never re-rendered. Browser: 56 px tall, 2 px focus outline visible, focus kept for 3.3 s of live updates. The notice changed once, and it is the only live region.
- **AC-13**: not proven yet, by design. The spec leaves it to `/verify-track` on real phones. The code side is there: `loadOrbit` calls `getTle` with the live `fetch`.

### Checked: interface rules and out of scope

- `tokens.css` holds the Global Constraints values and `.glass`. `start.ts` has no literal colours or sizes.
- The font is bundled from `@fontsource/unbounded`. In the fresh-visit run the only external request was CelesTrak.
- With `localStorage` throwing, the page worked without an uncaught error.
- `altitude` is divided by 1000 and null becomes 0. An `issState` throw counts as a failed orbit. `viewport-fit=cover` is set. The `isSecureContext` line is gone. There is no new dependency.
- Nothing from the out-of-scope list was built. The unplanned `worker: { format: 'es' }` in `vite.config.ts` is build-only and recorded as a deviation. My build produced no worker or WASM file.

### Checked: plan tasks marked `[x]`

- **1.1**: a3d1198, plus 36387e6 for the worker format. All listed files are in the diff.
- **2.1**: a7b5d12, `src/ui/format.ts` and its test.
- **2.2**: 6dbe42b, `grantedLocation` reuses `requestLocation` and `attempt`. I did not repeat the "remove the state check and see it fail" step. The prompt case does assert that `getCurrentPosition` is not called.
- **2.3**: 29dab29, distance headline, day version and wiring.
- **3.1**: 98e9dd9. Corrections 1 to 3 and Decisions 1 to 5 are in Task 11, with notes in Tasks 12, 12b and 14. Roadmap row 3.1 is marked done. Nothing else in `docs` or `prd` changed.

### Human approvals

The background, tap message, loading and failure wording, once-per-second updates and `in 7h 12m` format all match the recorded rulings. None is reversed.

**Not checked:** Safari, real phones and the live CelesTrak answer (AC-13), and text contrast, where I relied on state.md's figures. **Risk:** AC-8 to AC-12 have no committed regression test, so a later change could break them without `npm test` failing. The spec asks only for browser proof, so this is not a Blocker.

## Standards

Track `phase-3.1-tokens-and-start-screens_20261222`, range `origin/main...HEAD` at 12b7126.

**Blockers: none. This is a pass.**

### Candidates dropped

- **Browser APIs in `src/main.ts`** (`document` at line 22, `localStorage` at 59, `fetch` at 48 and 67).
  - Rule, `CLAUDE.md` Project Rules: "Orbit, AR and state code stays pure and tested; browser APIs only in `src/device` and `src/ui`."
  - Dropped because `main.ts` is the entry file and holds no orbit, AR or state module code. The approved `spec.md` assigns it this wiring, including `places.json` and the blocked-`localStorage` case.
  - The 1.1 code review dropped the same candidate. `tracks/phase-1.1-scaffold-and-deploy_20261222/state.md` (Lessons) says `CLAUDE.md` should name `main.ts` as an exception. That edit was never made, and `main.ts` now uses more browser APIs than it did then. Adding it would stop the question returning.
- **Code with no caller yet:** `formatCountdown`, `.glass`, `--glass-tint-sheet`, `--radius-card`, `--radius-chip`, `--icon-button-size`, `--tap-min`.
  - `spec.md` requires all of them now: `tokens.css` "holds every colour, radius and size from the plan's Global Constraints", plus `.glass`. `formatCountdown` is AC-2.
- **`innerHTML` in `src/ui/start.ts:51`.** `MARKUP` is a constant with no interpolation. The place, distance, clock and notice all go in through `textContent`.
- **`fetch` of `places.json` as a second data-fetching pattern.** It is one same-origin static file. A failure is caught and falls back to the headline without a place. `spec.md` puts it in `main.ts`, and the repo has no shared fetch layer.

### Checked

**Rule files read**
- `CLAUDE.md` Project Rules.
- Global Constraints in `docs/superpowers/plans/2026-12-22-overhead.md`.
- The track's `plan.md`, plus `spec.md`, `state.md` and `review.md` for reasons.
- `tasks/lessons.md`.
- Boards `Main` and `MainDay`, and the star-field line of `NoOrbit`.

**Checks that had something to apply to**
- **Design tokens:** grep finds no colour literal in `src/ui/*.ts`, `src/main.ts` or `index.html`, and none in `tokens.css` below `:root`. The values in `:root` match Global Constraints for accent, button, navy, text, muted, both glass tints, blur, border, radii, 56/48/44 px and the 12 px minimum.
- **Type:** Unbounded 300/400/500 from `@fontsource`, with `tabular-nums` on `body`.
- **Dependencies:** `package.json` and the lockfile are unchanged.
- **Privacy:** location is read only when the permission state is `granted`, and stays in memory. The diff adds no logging, cookie or analytics.
- **Copy:** button, intro and privacy lines match the boards word for word. The two-tone headline is on Start only. Miles only for `en-US`. The other strings come from `spec.md` Decisions 2 and 3.
- **Accessibility:** a real `<button>` with a text name and a `:focus-visible` outline. The orbit SVG is `aria-hidden`. The notice is `role="status"`, and unchanged text is not rewritten.
- **View states:** loading, failed, no-map and no-location states all exist.
- **Tests:** the `prompt`, `denied`, failing and missing-API cases assert that `getCurrentPosition` is not called. Headline and format tests assert exact strings, including the countdown boundaries.
- **Imports:** `src/ui` imports only from `src/ui`. Only the entry file joins the layers.
- **Changed interface:** the plan's Task 11 now records the new `renderStart` signature. `renderStart` did not exist in code before this track.
- **Unplanned change:** `worker: { format: 'es' }` in `vite.config.ts` has a comment, a deviation note in `state.md` and an entry in the plan's Task 11.

**Nothing to apply to:** forms, lists, secrets, props on compound components.

**Not checked**
- I did not run the tests, the build or a browser. Nothing here confirms the rendered layout or contrast.
- I did not reproduce the build failure that the worker option fixes. Removing the line and running `npm run build` would settle it. `satellite.js` does ship a `wasm-build/pthreads-release` folder, which fits the comment.
- I can't tell from the diff whether `design-taste-frontend` was loaded before the UI work, as `CLAUDE.md` requires. `state.md` doesn't mention it; the implementing session's transcript would settle it.
- iPhone and Android behaviour stays with `/verify-track` (AC-13).

I changed no files, and the tree is clean.

Verdict: PASS
