# Review: phase-3.4-video-calibration-desktop_20261223

Pass 1 (full sweep), HEAD reviewed: 29334f0. Reader: `kk:spec-reviewer`, fresh context. Line numbers refer to that HEAD.

## Applied

- `spec.md:99` (from R1): "Reused as they are: … `formatCountdown`, `NextPass`, `NoOrbit`" → "… `formatCountdown`, `NoOrbit`". The
  same document changes `NextPass` at line 81, and task 3.2 does the work.

## Confirmed

**Stage A**
- **Promise ↔ mechanism:** every behaviour in the spec has a task, except the camera picture after returning from NASA's page (U1).
  AC-1 to AC-5 map to 1.1, 1.2, 2.1, 3.1 and 3.2. AC-6 to AC-18 map to 1.3, 2.2 and 3.3. AC-19 to AC-22 are done by hand or at
  ship, before merge.
- **Plan as a graph:** all tasks have `blocked-by` and exactly one label (all AFK). Every id exists and there is no cycle. Shared
  files are always ordered: `guidance.ts` 1.2 → 3.2; `camera.tsx` 1.3 → 2.2; `tokens.css` 1.3 → 2.2 → 3.3. Phase 1 is a vertical
  slice: it ends with a working sheet. (The reader counted 8 tasks. The plan has 9.)
- **Fidelity:** the text the spec quotes from boards `Video`, `Calibrate` and `Desktop` matches. The changed sentences are open
  questions 2, 3, 5 and 7. Task 14's rule "During a pass … needs its own wording" is carried over.
- **Over-specification:** looked for, nothing worth cutting.

**Stage B**
- **Night and day lengths** (reason 1): the repo's `isIssSunlit` over 60 days of the fixture orbit in 2 s steps. Nights last 12.57 to
  36.07 min and days 56.83 to 80.50 min. So "12 to 36", "no night longer than 37", "no day shorter than 56" and the 45-minute
  search all hold.
- **AC-1's "no night" case is reachable:** the same TLE with RAAN 180° had no night in 2 days.
- **QR code** (reason 1): the URL gives 29 modules at error levels L and M, and 33 at Q and H. "29 modules" therefore requires L or M.
- **Reused code** (reason 2), bodies read: `showCalibrate` is above 20°, true for `Infinity`, false for null. `nextVisiblePass` starts at
  10° and returns `from` during a pass, as the spec says. `nextChange` and `nextSunlit` fit `nightSide`. `visibleUntil`, `directions`
  and `formatSpeed` give what the desktop page needs. A null `share` already draws an empty ring. `--status-room` and
  `--glass-tint-sheet` exist.
- **Geometry of AC-9** (reason 1), calculated and not rendered: in landscape the arrow's box starts at y = 108, so its top edge is at 76.
  The button ends at 68. At 667 × 375 the button lands at x = 292 to 340, which leaves the chip about 208 px. At 320 × 600 the chip
  keeps about 168 px and wraps.
- **NASA** (reason 1): both video ids answer YouTube's oEmbed as official NASA streams. `https://www.nasa.gov/live` redirects with a 301
  to `/live/`.
- **Rules** (reason 3): the new state code is pure, browser APIs stay in `src/device`, `src/ui` and `src/main.tsx`, no dependency is
  added, and location stays on the device.
- **The two "missing" paths exist outside the repo:** the shared `tasks/lessons.md`, and `scripts/copy-lint.mjs` in the
  `design-taste-frontend` skill.
- **Baseline:** `npm test` passes, 351 tests.

## Blocker

**B1. Nine open questions are unanswered** (Stage A, open questions)
- Check: `spec.md:165-186` lists 9 questions "All for Kostas", and `state.md` § Human approvals is empty.
- `plan.md:3-4` builds on the recommended answers, and another answer to question 1 changes 1.2 and 1.3. Questions 2, 3, 5, 7 and 8 set
  text that users read. Question 4 decides when all guidance disappears.
- Kostas can answer all nine now.

## Correction

**C1. Nothing says what happens when the compass turns poor while the sheet is open, or while the video button has the focus** (Stage A
check 3, confirmed in Stage B, reason 1)
- `spec.md:110` hides the video button while the hint shows. AC-7 says that after the sheet closes "the focus is on the video button".
  Both can't hold if the hint starts while the sheet is open.
- AC-11's announcement would also be silent then, because `showModal()` makes the page behind inert.
- If the button has the focus when the hint appears, removing it drops the focus. AC-11 only covers "Skip for now".
- Check: the loop in `src/ui/camera.tsx:210-226` computes `view` every frame whatever is on top, so this state can happen.
- Needed: a rule, for example that the hint waits until the sheet is closed, and that the focus moves to Close when the button goes.

**C2. `showModal()` does not return the focus to the video button in Safari, which is a target browser** (Stage B, reason 1: AC-7 and
`spec.md:113`)
- The spec says the native dialog "returns it on close". The dialog restores whatever had the focus before it opened.
- Check: MDN's `<button>` page says "Most browsers do give focus to a button being clicked, but Safari does not, by design". After a tap
  on an iPhone, the button never had the focus.
- AC-7 is only proved in headless Chrome, so it would pass there and fail on the iPhone.
- Needed: say that the code focuses the video button itself on close.

**C3. The desktop page has no focus rule when it comes back from `NoOrbit`** (Stage A check 1 against the 3.3 decisions, confirmed in
Stage B, reason 1)
- AC-15 of 3.3 is still in force: every screen moves the focus when it appears, and Start does so when it comes back. AC-17 here sends
  "Try again" to the desktop page and says nothing about focus.
- Check: `Headline` in `src/ui/fallbacks.tsx:18-26` focuses the `Loading` headline. That element is then removed, so the focus falls to
  the page body. `Start` handles this with `focused={away}` (`src/main.tsx:173`).
- Needed: the headline of the desktop page takes the focus when it comes back, and not on the first load.

## Overspecified

None.

## Recorded

- **R1. `NextPass` and `computeSky` are not reused "as they are"** (`spec.md:99`; Stage B, reason 2). The `NextPass` half is applied above.
  - `spec.md:81` and task 3.2 change `NextPass`. Its label is fixed text in `src/ui/card.tsx:66`.
  - `computeSky` takes a full `AppContext`, including `grants` and an observer (`src/ui/camera.tsx:44`). The desktop page has no grants, and
    no observer until the location arrives.
  - Cost: a small signature change or dummy values.
- **R2. AC-1 does not say what "within 10 s" is measured against.** The Skyfield fixtures have no start of a night, and the existing
  `nextSunlit` test allows 60 s. A 1 s scan with `isIssSunlit` can serve as the reference.
- **R3. The hint also shows with `?target`,** because `deriveView` sets `showCalibrate` there too. It then hides the pinned icon that the
  accuracy check needs, until "Skip for now".
- **R4. "A tap outside" has almost no room on a normal iPhone.** The sheet is 640 px high and full width. At 390 × 664 that leaves 24 px,
  and at 375 × 553 nothing. The close button and Escape still work.
- **R5. A failed download of the desktop chunk is not covered.** The visitor would keep the empty night sky, and the failed import could be
  an uncaught error.
- **R6. Where the ISS never rises, the desktop page shows only the note.** It comes from `cardContent`: "Its orbit doesn't come far enough
  north or south. You can still find it below the horizon." The sentence that it won't rise is the card's headline, which this page does
  not show.
- **R7. Task 14 says the desktop page replaces Start, "which a computer shows until then".** The spec shows an empty sky during the wait
  instead. If "until then" meant the 1 s wait, this is a change of the plan. If it meant "until this task is built", it is not. Task 4.1
  can reword it.

## UNVERIFIABLE

**U1. AC-19: "the camera still shows a picture after coming back" from NASA's page** (Stage A check 1, then Stage B, reason 1)
- No task names a mechanism for it. `grep` for `visibilitychange`, `pageshow` and `unmute` in `src` finds nothing, and `video.play()` runs
  once, when the view opens (`src/ui/camera.tsx:188`).
- Whether iPhone Safari resumes the picture by itself can only be seen on the phone. If it does not, 1.3 needs to resume the video when
  the page is visible again.
- Would resolve it: an iPhone with the current live app. Open the camera view, switch to another tab, come back.

## Not checked

No screen was rendered: layout findings come from the CSS and formulas. The YouTube embed by channel was not tried in a browser, which only
matters if question 1 is answered "embed". No phone, Safari or screen reader was available.

Verdict: FAIL
