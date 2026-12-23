# 3.3: Cards and fallbacks

Source: roadmap:3.3 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Task 12b
Screen change: yes. Boards `Searching`, `SearchingDown`, `Locked`, `LockedDim`, `Shadow`, `Below`, `NoPass`,
`NeverRises`, `Landscape`, `Loading`, `NoOrbit` and `Fallbacks`

## Summary

The camera view gets its status chip and a glass card that says, per mode, where the ISS is, how to reach it and when
you can next see it. Waiting for a location, a missing orbit and each refused permission get their own screen instead of
a message under the button on Start. The roadmap also asks this track to decide on component tests for the UI.

## Acceptance criteria

Text and numbers, proved by `npm test`:

1. **AC-1** `cardContent` gives the headline, readouts and next-pass block of the matching board for: searching above and
   below the horizon, visible, daylight, shadow, below, no visible pass in 10 days, and never rises. Each is also tested
   with an unknown place name.
2. **AC-2** `turnAndTilt` gives the shortest turn (never more than 180°) and the tilt from where the camera points to the
   target: across north, with the phone upright, flat with the camera down, and pointing straight up.
3. **AC-3** `visibleUntil` ends at the first of: the ISS sets, enters Earth's shadow, or the sky gets light.
4. **AC-4** `formatWait` and `formatWhen` give the forms in Rules, with their edges at 1 minute, 1 hour and 1 day.
5. **AC-5** `directions` gives the sentence, compass point and angle of board `Fallbacks` for all eight compass points and
   every elevation band, above and below the horizon.

Proved in headless Chrome with a fake camera, a faked orbit, location and clock, and synthetic orientation events:

6. **AC-6** In every mode, the chip and card match their board at 390 × 844, and `Landscape` at 844 × 390, apart from the
   sample values and the video button (open question 1).
7. **AC-7** While the ISS is off screen, the card gives turn, tilt and distance, and they change as the phone moves. When
   it comes on screen, the card changes to the card of its mode.
8. **AC-8** At 390 × 844, 390 × 664, 375 × 553, 320 × 600, 844 × 390 and 844 × 330, in every mode and with "the Democratic
   Republic of the Congo" as the place: the card is fully on screen and does not cover the Close button, the chip, the
   solid ring while locked, the callout, or the edge arrow and its label.
9. **AC-9** Between the tap and the last answer, the `Loading` screen shows. While only the orbit is missing, its headline
   is "Getting the ISS orbit."
10. **AC-10** Without an orbit, the `NoOrbit` screen replaces Start. "Try again" fetches again: success leads to Start,
    failure back to `NoOrbit`. A second tap during the fetch starts no second fetch.
11. **AC-11** Location refused: the `NO LOCATION` screen with "Try again", which asks again, and both help links. The camera
    is released.
12. **AC-12** Motion refused: the `NO MOTION` screen with live directions and the button, which asks again. The camera is
    released.
13. **AC-13** Camera refused: the camera view on the drawn night sky with its chip and note. The overlay, arrow and lock
    work as with a camera.
14. **AC-14** The pass prediction runs at most once per minute, plus once when the mode changes. The place name is looked up
    at most once per second.
15. **AC-15** A screen that replaces another one moves the focus to its headline. The card's headline is announced politely
    when it changes; its numbers are not announced.
16. **AC-16** No uncaught error and no Solid warning on the dev server, in any state above.

Proved by hand on the iPhone and the Android phone, before merge:

17. **AC-17** Every mode matches its board, and all three fallbacks match board `Fallbacks`. On Android, only the location
    and camera fallbacks can happen, because it never asks for motion.

## Interfaces

```ts
// src/ar/turn.ts (new): pure. Positive is right and up.
function turnAndTilt(target: { azDeg: number; elDeg: number }, pose: Pose): { turnDeg: number; tiltDeg: number }

// src/orbit/passes.ts
function visibleUntil(satrec: SatRec, obs: Observer, from: Date): Date   // uses the existing nextChange

// src/ui/format.ts
function formatWait(ms: number): string            // "38 min" | "7h 12m" | "2d 7h"
function formatWhen(at: Date, now: Date): string   // "Thu 19:42 · in 2d 7h"

// src/ui/guidance.ts (new): pure, no Solid, no browser API
type Readout = { label: string; value: string }
type CardContent = {
  headline: string
  accent: string | null       // the second sentence, only "Look up."
  readouts: Readout[]
  next: { value: string; share: number | null } | null   // share: the part of the ring that is filled
  note: string | null
}
function cardContent(input: CardInput, locale: string): CardContent   // the implementer defines CardInput
function directions(azDeg: number, elDeg: number): { headline: string; direction: string; angle: string }

// src/ui/card.tsx (new)
function Card(props: { content: CardContent }): JSX.Element

// src/ui/fallbacks.tsx (new): Loading, NoOrbit, NoLocation, NoMotion

// src/ui/camera.tsx: AppContext gets `places: Places | null`
```

Reused as they are: `placeName`, `nextVisiblePass`, `nextRise`, `formatDistance`, `formatCountdown` (for VISIBLE), `requestAll`,
`getTle`, `azimuthDeg`, the `.glass` class, and the tokens. New colours become tokens in `src/ui/tokens.css`.

## Rules

- **Copy** is the boards', word for word. What no board covers is in open question 6.
- **Card per mode, on screen:** visible: DISTANCE, ANGLE, VISIBLE (`formatCountdown` to `visibleUntil`). Daylight and shadow:
  DISTANCE, ANGLE, next pass. Below: RISES IN, ANGLE, next pass. `nextRise` null: board `NeverRises`, whatever the next pass
  is. In landscape the card is 270 px wide on the right, and the visible card drops ANGLE, as on the board.
- **Off screen:** board `Searching`, also for daylight and shadow. Below the horizon: board `SearchingDown`. A turn or tilt
  under 5° is left out of the sentence ("Tilt up until it comes into view."), but its readout stays.
- **Turn near vertical:** the azimuth of `pose.forward` is meaningless when the phone points straight up or down. When
  `forward` is more than 45° from level, take the direction from `pose.up` when pointing down and from its opposite when
  pointing up. People often start with the phone flat.
- **Before the first compass reading,** and on a phone that never sends one, the card of the mode shows without a turn or
  tilt, so the view is never empty. `deriveView` needs a projection, so its mode part becomes a function of its own.
- **`?target`** hides the card, as it already hides the callout: both describe the ISS.
- **Chip:** LOCKED while locked on a visible ISS, NOT VISIBLE in daylight and shadow, BELOW THE HORIZON when below. Otherwise the
  word OVERHEAD without glass, as on the `Searching` boards, including while off screen in any mode.
- **Next-pass ring:** the filled share is the wait divided by the 10 days searched, so it empties as the pass gets closer.
  Board: 2d 7h is about a quarter. "Not in the next 10 days" has no filled part.
- **Prediction cost,** measured on a Mac: a full 10-day scan takes 24 ms, `nextRise` up to 8 ms, `placeName` 0.26 ms. That is
  why the first two run once per minute and the last once per second, never per frame.
- **Close stays** in the camera view, also without a camera. The four full screens have no Close, as on the boards. Their
  chip is centred at the top.
- **Try again and "Allow motion for the arrow"** run the same code as "Find the ISS", inside the tap, because iOS asks only
  from a tap.
- **Start** loses its failure text and the message line under the button: `Loading`, `NoOrbit`, `NoLocation` and `NoMotion`
  replace them, so `notice` and the `failed` headline go, with their tests.
- Location still never leaves the phone. The two help links open Apple's and Google's pages and carry nothing.
- Solid 2: read props inside JSX or a function. The API reference is `node_modules/solid-js/CHEATSHEET.md`.

## Corrections to the source plan

1. **`visibleUntil` is new.** `nextVisiblePass` can't give the VISIBLE time: it starts at 10° and skips windows under 60 s, while
   the card says "visible" from the horizon up. Near the end of a pass it would return the next one, days later.
2. **The card's text is a pure module** (`src/ui/guidance.ts`), not part of `card.tsx`, so every mode is tested without a browser.
3. **`src/main.tsx`, `src/ui/start.tsx`, `src/state/view.ts` and the tokens change too.** Task 12b lists only `camera.tsx`.

## Known limits

- `nextRise` looks 3 days ahead and the pass search 10. A place where the ISS rises only after day 3 reads "won't rise".
- The place names come from a simplified map, so near a coast the name can be the neighbour's.
- The next pass is the first visible one, however low (from 10°). Buildings are unknown to the app.

## Out of scope

- The video sheet, calibration hint and desktop view (3.4). The glass lens (3.5). Offline use of the page (3.6).
- Keeping the screen awake.

## E2E impact

None: the repo has no `e2e/` folder.

## Open questions

All for Kostas. Each has a recommended answer.

1. **Does the video button come now or with its sheet?** Task 12b puts it here, but the sheet is 3.4, and this page is live
   after the merge. Recommended: 3.4 adds the button with the sheet. Reason: a button that does nothing looks broken.
2. **What shows when the ISS is on screen but not locked?** No board covers it. Recommended: the card of its mode at once; for
   a visible ISS the chip becomes LOCKED only on lock. Reason: "until it comes into view" is no longer true.
3. **How does the card fit on a short screen?** An iPhone 390 px wide has about 664 px with Safari's bars, so this is the
   normal case. The callout ends near 481 px and the `Below` card, about 224 px tall by the boards' values, would start near
   408. Recommended: portrait aim point at the smaller of 0.427 h and h − 406, a tighter card (18 px headline, smaller gaps
   and margins) on short screens, and no callout when it still would not fit. Reason: 844 px keeps the board exactly, and the card
   matters more than the callout. The lock area moves with the aim point.
4. **Without a camera, what does the card say when the ISS is not visible?** The board shows only the visible case.
   Recommended: the board's card (sentence and note) when visible, and otherwise the usual card with the note added.
   Reason: otherwise the next-pass time is lost for most of the day.
5. **Without motion, what shows when the ISS is not visible?** Recommended: the board's layout plus the next-pass block, and
   below the horizon the diagram draws the ISS under the line. Reason: same as 4, and the ISS is below the horizon most of the day.
6. **Is this copy right for what no board covers?** Recommended:
   - No place name: "It's in your sky." with "Look up."; "It's up, but the sky is too bright."; "It's up, in Earth's shadow.";
     "It's 11,620 km beneath your feet."
   - No motion, by elevation: under 10° "Face north-east and look just above the horizon."; under 27° "a quarter of the way up"; under
     38° "a third of the way up"; under 53° "halfway up"; under 75° "two thirds of the way up"; from 75° "Look almost straight up."
     Below: "It's below the horizon, to the north-east." No camera uses the same words: "It's above Greece, a third of the way up."
   - Waiting for the orbit: "Getting the ISS orbit." over the same second line as "Getting your location."
7. **How are waits written?** The boards show "38 min", which `formatCountdown` lacks. Recommended: `formatWait` gives "38 min"
   (rounded up, at least 1), "7h 12m" and "2d 7h", with "in" added only after a day and time. VISIBLE keeps "3:12". Reason: matches
   every board, and "RISES IN in 7h" is avoided.
8. **Does `NoOrbit` say "After one successful visit, the app also works offline."?** It is on the board but untrue until 3.6 adds
   the service worker. Recommended: leave that sentence out now, and 3.6 adds it. Reason: the page is live after the merge.
9. **Component tests for the UI (deferred from 3.7)?** Recommended: no. All text and numbers are tested as pure functions, and
   screens are checked in headless Chrome during the work. Reason: component tests need a DOM environment, a new dev dependency.
   Accepted cost: `npm test` does not notice a break in focus, announcements or layout.
10. **How can every mode be seen on a phone?** A visible pass or a place where the ISS never rises can't be had on demand.
    Recommended: `?at={ISO time}` and `?from={lat},{lon}`, next to `?target`. They replace the clock's start and the location after the
    tap, and stay in the live app. Reason: without them AC-17 can't be proved for most modes. The orbit is accurate only
    within some days of today, which is enough to find each mode.
