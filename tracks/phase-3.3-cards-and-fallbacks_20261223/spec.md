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
4. **AC-4** `formatWait` and `formatWhen` give the forms in Decision 7, with their edges at 1 minute, 1 hour and 1 day.
5. **AC-5** `directions` gives the sentence, compass point and angle of board `Fallbacks` for all eight compass points and
   every elevation band, above and below the horizon.

Proved in headless Chrome with a fake camera, a faked orbit, location and clock, and synthetic orientation events:

6. **AC-6** In every mode, the chip and card match their board at 390 × 844, and `Landscape` at 844 × 390, apart from the
   sample values and the video button (Decision 1).
7. **AC-7** While the ISS is off screen, the card gives turn, tilt and distance, and they change as the phone moves. When
   it comes on screen, the card changes to the card of its mode.
8. **AC-8** At 390 × 844, 390 × 664, 375 × 553, 320 × 600, 844 × 390, 844 × 330, 740 × 360 and 667 × 375, in every mode and with "the Democratic
   Republic of the Congo" as the place, with and without a camera: the card is fully on screen and does not cover the Close
   button, the chip, the solid ring while locked, the callout, or the edge arrow and its label. The chip is fully on screen
   and does not cover Close. The arrow and its label are fully on screen, and the arrow is on the target's side of the aim point.
9. **AC-9** Between the tap and the last answer, the `Loading` screen shows. While only the orbit is missing, its headline
   is "Getting the ISS orbit."
10. **AC-10** Without an orbit, the `NoOrbit` screen replaces Start. "Try again" fetches again: success leads to Start,
    failure back to `NoOrbit`. A second tap during the fetch starts no second fetch.
11. **AC-11** Location refused: the `NO LOCATION` screen with "Try again", which asks again, and both help links. The camera
    is released.
12. **AC-12** Motion refused: the `NO MOTION` screen with live directions and the button, which asks again. In daylight, in
    shadow and below the horizon it also shows the next-pass block, and below the horizon the diagram draws the ISS under
    the line. The camera is released.
13. **AC-13** Camera refused: the camera view on the drawn night sky with its chip and note. The overlay, arrow and lock
    work as with a camera, and the icon, trail and callout line use the night version in daylight too.
14. **AC-14** (`npm test`) `createForecast` runs the pass prediction at most once per minute, plus once when the mode changes, and
    looks up the place name at most once per second.
15. **AC-15** `Loading`, `NoOrbit`, `NoLocation` and `NoMotion` move the focus to their headline when they appear, the camera view
    to Close, and Start, when it comes back, to "Find the ISS". Start's first appearance moves no focus. The camera view announces its
    spoken headline politely when the mode, the place or the direction words change, and not while only numbers change.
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
  note: string | null         // the orbit explanation of board `NeverRises`
  cameraNote: string | null   // "The camera is off, ...", without a camera
  spoken: string              // the headline without live numbers, for screen readers
}
function cardContent(input: CardInput, locale: string): CardContent   // the implementer defines CardInput
function directions(azDeg: number, elDeg: number): { headline: string; direction: string; angle: string }

// src/ui/forecast.ts (new): pure. Shared by Camera and NoMotion, holds the timing of AC-14
type Forecast = { place: string | null; pass: Pass | null; rise: Date | null; visibleUntil: Date | null }
function createForecast(satrec: SatRec, obs: Observer): (now: Date, iss: IssState, mode: Mode, places: Places | null) => Forecast

// src/ui/overlay.ts: `#at=` and `#from=`; the arrow box now depends on the card
function parsePreview(hash: string, now: Date): { at: Date | null; from: Observer | null }
function edgePoint(edgeAngleDeg: number, w: number, h: number, card: { left: number; top: number } | null): { x: number; y: number }

// src/ui/card.tsx (new)
function Card(props: { content: CardContent }): JSX.Element

// src/ui/fallbacks.tsx (new): Loading, NoOrbit, NoLocation, NoMotion

// src/ui/camera.tsx: AppContext gets `places: Places | null`
```

Reused as they are: `placeName`, `nextVisiblePass`, `nextRise`, `formatDistance`, `formatCountdown` (for VISIBLE), `requestAll`,
`getTle`, `azimuthDeg`, the `.glass` class, and the tokens. New colours become tokens in `src/ui/tokens.css`.

## Rules

- **Copy** is the boards', word for word. What no board covers is in Decision 6.
- **Card per mode, on screen:** visible: DISTANCE, ANGLE, VISIBLE (`formatCountdown` to `visibleUntil`). Daylight and shadow:
  DISTANCE, ANGLE, next pass. Below: RISES IN, ANGLE, next pass. `nextRise` null: board `NeverRises`, whatever the next pass
  is. In landscape the card is 270 px wide on the right, and the visible card drops ANGLE, as on the board.
- **Off screen:** board `Searching`, also for daylight and shadow. Below the horizon: board `SearchingDown`. A turn or tilt
  under 5° is left out of the sentence ("Tilt up until it comes into view."), but its readout stays.
- **Turn near vertical:** the azimuth of `pose.forward` is meaningless when the phone points straight up or down. When
  `forward` is more than 45° from level, take the direction from `pose.up` when pointing down and from its opposite when
  pointing up. People often start with the phone flat.
- **Before the first compass reading,** and on a phone that never sends one, the card of the mode shows without a turn or
  tilt, so the view is never empty.
- **Aim point,** portrait: y is the smaller of 0.427 h and h − 406. The lock area moves with it. On the shortest screens the ring
  may pass behind Close and the chip, which stay on top.
- **When the card doesn't fit,** in this order, by its measured height: the tighter card (18 px headline, smaller gaps, padding and
  margins), then no callout, then no camera note. The readouts, the next-pass block and the orbit
  explanation of `NeverRises` never go. It fits when it is fully on
  screen and, in portrait, starts below the solid ring at its lowest locked place (140 px under the aim point) and below the
  callout when that shows. In landscape it also stays clear of the ring at its rightmost locked place (140 px right of the aim
  point) and of the callout.
- **Landscape card margin:** 60 px on the right as on the board, less on narrow screens to keep the card 8 px clear of that
  ring, but never under 16 px or the safe area.
- **Arrow box,** portrait: its top is the smaller of 150 and the aim point's y − 32, and its bottom is 82 px above the card, which
  leaves room for the label. Without a card it stays 0.63 h. Landscape: its right side is
  the smaller of 0.55 w and 40 px left of the card. The rest stays as it is.
- **Chip position** in the camera view: centred on the screen, but at least 8 px right of Close and 16 px from the right edge. Text
  that is too wide wraps to a second line. In landscape it moves left as far as needed to stay 8 px clear of the card. 3.4
  makes room for the video button.
- **Spoken headline:** a live region out of sight, separate from the visible headline. Only the card of boards
  `Below` and `NoPass` has a live number in its headline, so only there it differs: "It's over Chile, below the horizon.", or
  without a place "It's below the horizon." Every other card speaks its visible headline, with the directions of
  `SearchingDown` included.
- **Drawn sky:** it is always the night one, and the day trail is the colour of its background. So without a camera the view
  never uses the day colours.
- **`?target`** hides the card, as it already hides the callout: both describe the ISS.
- **Chip:** LOCKED while locked on a visible ISS, NOT VISIBLE in daylight and shadow, BELOW THE HORIZON when below. Otherwise the
  word OVERHEAD without glass, as on the `Searching` boards, including while off screen in any mode.
- **Next-pass ring:** the filled share is the wait divided by the 10 days searched, so it empties as the pass gets closer.
  Board: 2d 7h is about a quarter. "Not in the next 10 days" has no filled part.
- **Preview:** `#at` shifts the clock of the app from that moment on, and `#from` replaces the location after the tap (it is still
  asked for). Values that are malformed, out of range, or more than 30 days from now are ignored. `getTle` keeps the real
  time, so its 12-hour cache is not disturbed.
- **Start stops refreshing** while the camera view is open, so the place name is not looked up twice.
- **Prediction cost,** measured on a Mac: a full 10-day scan takes 24 ms, `nextRise` up to 8 ms, `placeName` 0.26 ms. That is
  why the first two run once per minute and the last once per second, never per frame.
- **Close stays** in the camera view, also without a camera. The four full screens have no Close, as on the boards. Their
  chip is centred at the top.
- **"Try again" on `NoLocation` and "Allow motion for the arrow"** run the same code as "Find the ISS", inside the tap, because iOS asks only
  from a tap.
- **Start** loses its failure text and the message line under the button: `Loading`, `NoOrbit`, `NoLocation` and `NoMotion`
  replace them, so `notice` and the `failed` headline go, with their tests.
- Location still never leaves the phone, also with `#from`. The two help links open Apple's and Google's pages and carry nothing.

## Corrections to the source plan

1. **`visibleUntil` is new.** `nextVisiblePass` can't give the VISIBLE time: it starts at 10° and skips windows under 60 s, while
   the card says "visible" from the horizon up. Near the end of a pass it would return the next one, days later.
2. **The card's text is a pure module** (`src/ui/guidance.ts`, new), not part of `card.tsx` (new), so every mode is tested without a browser.
3. **The next-pass ring empties.** The product spec takes a "filling arc" from its reference. The boards' arc fits the share that is
   left, about a quarter at 2d 7h, so that is what it shows.
4. **`src/main.tsx`, `src/ui/start.tsx`, `src/state/view.ts` and the tokens change too.** Task 12b lists only `camera.tsx`.

## Known limits

- `nextRise` looks 3 days ahead and the pass search 10. A place where the ISS rises only after day 3 reads "won't rise".
- The place names come from a simplified map, so near a coast the name can be the neighbour's.
- The next pass is the first visible one, however low (from 10°). Buildings are unknown to the app.

## Out of scope

- The video button and sheet, calibration hint and desktop view (3.4). The glass lens (3.5). Offline use of the page (3.6).
- Keeping the screen awake.

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

During fix pass 2, the same day, Kostas chose how to fix the four corrections of review pass 2: the spoken directions, the
separate camera note, the callout and arrow clear of the card in landscape, and "Try again" on `NoOrbit` (AC-10). The pixel values
in the landscape rules are not from him.

Answered by Kostas on 2026-12-23, by choosing options during `/fix-review` pass 1. No question is open. The aim point
formula, the order in Rules "When the card doesn't fit", the arrow box, the chip position, the focus targets and the spoken
headline were added in that pass, not by Kostas.

1. **The video button comes in 3.4, with its sheet.** A button that does nothing looks broken.
2. **On screen but not locked:** the card of the mode shows at once. For a visible ISS the chip becomes LOCKED only on lock.
3. **Short screens:** the aim point moves up, the card gets tighter, and the callout is hidden when it doesn't fit. An iPhone
   390 px wide has about 664 px with Safari's bars, so this is the normal case. At 390 × 844 the aim point stays where the boards
   have it.
4. **Without a camera,** a visible ISS gets the board's card (sentence and note). In the other modes the usual card gets the note
   added, and the note is dropped when there is no room: the chip already says that the camera is off.
5. **Without motion,** the board's layout gets the next-pass block when the ISS is not visible. Below the horizon, the diagram
   draws the ISS under the line.
6. **Copy for what no board covers.** It can still change when Kostas sees it on the phones.
   - No place name: "It's in your sky." with "Look up."; "It's up, but the sky is too bright."; "It's up, in Earth's shadow.";
     "It's 11,620 km beneath your feet."
   - No motion, by elevation: under 10° "Face north-east and look just above the horizon."; under 27° "a quarter of the way up"; under
     38° "a third of the way up"; under 53° "halfway up"; under 75° "two thirds of the way up"; from 75° "Look almost straight up."
     Below: "It's below the horizon, to the north-east." No camera uses the same words: "It's above Greece, a third of the way up."
   - Waiting for the orbit: "Getting the ISS orbit." over the same second line as "Getting your location."
7. **Waits:** `formatWait` gives "38 min" (rounded up, at least 1), "7h 12m" and "2d 7h", with "in" added only after a day and
   time. VISIBLE keeps "3:12". "RISES IN in 7h" is avoided.
8. **`NoOrbit` does not say "After one successful visit, the app also works offline."** It is untrue until 3.6 adds the service
   worker. 3.6 adds the sentence.
9. **No component tests for the UI** (deferred from 3.7). Text and numbers are tested as pure functions, and screens are checked in
   headless Chrome during the work. Accepted cost: `npm test` does not notice a break in focus, announcements or layout.
10. **Preview links:** `#at={ISO time}` and `#from={lat},{lon}`, in the live app too. The part after `#` is never sent to the server,
    so a typed location stays on the phone. Without them AC-17 can't be proved for most modes.
