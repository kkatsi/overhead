# 3.4: Video, calibration, desktop

Source: roadmap:3.4 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Tasks 13 and 14
Screen change: yes. Boards `Video`, `Calibrate`, `Desktop`, and the video button on the boards of the camera view

## Summary

The camera view gets a video button beside the status chip. It opens a sheet that says whether the ISS is on the day or
the night side, with NASA's live video. When the iPhone reports a poor compass, a hint asks for a figure 8. A computer,
which has no compass, gets a live readout and a QR code instead of Start.

## Acceptance criteria

Text, numbers and timing, proved by `npm test`:

1. **AC-1** `nightSide` gives the start and end of the current night to within 10 s, and null in sunlight. It returns
   when the orbit has no night at all.
2. **AC-2** `videoContent` gives the badge, sentence, minutes and filled share for the night side (start, middle, last
   minute with "1 minute") and for the day side.
3. **AC-3** `createCalibrateHint` follows the rules under "Calibration hint" for: accurate, unknown (Android), poor, invalid
   (Infinity), a short spike, recovery, a second bad spell, and skipped.
4. **AC-4** `hasCompass` is true when an absolute orientation event arrives within 1 s. It is false when none arrives, or only
   events without a direction do. It removes its listeners in both cases.
5. **AC-5** `desktopContent` gives headline, readouts and next-pass block with and without a location, with and without a place
   name, during a visible pass, with no pass in 10 days, and where the ISS never rises.

Proved in headless Chrome with a fake camera, a faked orbit, location and clock, and synthetic orientation events:

6. **AC-6** At 390 × 844, the open sheet on the night side matches board `Video`, apart from sample values and the answers to
   the open questions. The day side has the same layout.
7. **AC-7** The sheet opens with the video button and closes with its close button, Escape, and a tap outside it. While it is
   open, the focus stays inside it. After it closes, the focus is on the video button.
8. **AC-8** The camera keeps running behind the sheet and after it closes. The phone does not vibrate on lock while it is open.
9. **AC-9** At 390 × 844, 390 × 664, 375 × 553, 320 × 600, 844 × 390, 844 × 330, 740 × 360 and 667 × 375, in every mode, with "the
   Democratic Republic of the Congo" as the place, with and without a camera: the video button is fully on screen and does not
   cover Close, the chip, the card, or the edge arrow and its label. The criteria of 3.3 for the card, chip and arrow still
   hold. In the sheet and in the calibration card, every control can be reached at every size.
10. **AC-10** With a reported accuracy of 24°, the view matches board `Calibrate` at 390 × 844: the ring, the chip "± 24°
    UNSURE" and the card, with no ISS icon, trail, arrow, callout or video button. At 20° or below, or after "Skip for now", the
    normal view comes back.
11. **AC-11** The hint is announced politely and does not take the focus. When it goes away while "Skip for now" has the focus, the
    focus moves to Close.
12. **AC-12** With a fine pointer and no compass, at 1280 × 800, the page matches board `Desktop`, apart from sample values. Start
    never shows. Readouts, place and countdown change without a reload.
13. **AC-13** On that page, the browser asks for the location once per load. When it is refused, or no answer comes, the page shows place and
    speed only, with no FROM YOU, ANGLE or next-pass block, and no error.
14. **AC-14** The QR code on the page decodes to `https://kkatsi.github.io/overhead/`.
15. **AC-15** At 1280 × 800, 1920 × 1080, 1024 × 600 and 500 × 800, nothing on the page is cut off or unreachable, and nothing scrolls sideways.
16. **AC-16** With a coarse pointer, Start shows at once, as before, and no location is asked before the tap.
17. **AC-17** On a computer without an orbit, `NoOrbit` shows, and "Try again" leads back to the desktop page.
18. **AC-18** No uncaught error and no Solid warning on the dev server, in any state above. `npm test`, `npm run typecheck` and
    `npm run build` exit 0.

Proved by hand before merge:

19. **AC-19** On the iPhone and the Android phone, the sheet matches its board, "Open NASA live" opens NASA's page, and the camera
    still shows a picture after coming back.
20. **AC-20** On the iPhone, a disturbed compass (near a magnet or metal) shows the hint, and a figure 8 or "Skip for now" removes it. On
    Android the hint never shows, because Android reports no accuracy.
21. **AC-21** On Kostas's computer the page matches its board, and a phone's camera opens the site from the QR code.
22. **AC-22** The pull request records the video decision, with the finding below.

## Finding: NASA's video, checked 2026-12-23

- NASA's YouTube channel has two official ISS streams, both live: "Live High-Definition Views from the International Space
  Station" (`1NnJYU17ulc`) and "Live Video from the International Space Station" (`-7rurBIgjgw`).
- Both allow embedding. But YouTube gives the broadcasts new ids: these two started on 2026-12-07 and 2026-12-16. A fixed id
  would therefore break without notice.
- YouTube's embed by channel (`embed/live_stream?channel=…`) did not name a video in the page it returned. It was read with
  `curl`, not tried in a browser. It also could not say which of the two streams to show.
- `https://www.nasa.gov/live` redirects to `https://www.nasa.gov/live/`, which answers 200.

By the plan's own test ("a stable embed"), this is the link version. See open question 1.

## Interfaces

```ts
// src/orbit/passes.ts: uses the existing nextSunlit and nextChange
function nightSide(satrec: SatRec, at: Date): { start: Date; end: Date } | null

// src/ui/guidance.ts: pure. `CardContent['next']` gets a `label`, which NextPass shows instead of its fixed text
type VideoContent = { badge: string; sentence: string; countdown: { minutes: number; share: number } | null }
function videoContent(night: { start: Date; end: Date } | null, now: Date): VideoContent
type DesktopContent = { headline: string; readouts: Readout[]; next: CardContent['next']; note: string | null }
function desktopContent(input: DesktopInput, locale: string): DesktopContent   // the implementer defines DesktopInput

// src/state/calibrate.ts (new): pure. Called every frame; true while the hint shows
function createCalibrateHint(): { update(showCalibrate: boolean, time: number): boolean; skip(): void }

// src/device/orientation.ts
function hasCompass(win?: Window): Promise<boolean>

// src/device/permissions.ts: one location request, null when refused
function askLocation(): Promise<GeolocationPosition | null>

// src/ui/video.tsx (new): VideoSheet.  src/ui/calibrate.tsx (new): Calibrate.  src/ui/desktop.tsx (new): Desktop
```

Reused as they are: `computeSky`, `createForecast`, `cardContent` (for the next pass and the orbit explanation), `directions`,
`formatSpeed`, `formatCountdown`, `NextPass`, `NoOrbit`, `View.showCalibrate`, `aimPoint`, the `.glass` and `.button` classes, and the
tokens. New colours become tokens in `src/ui/tokens.css`. `qrcode-generator` is already installed.

## Rules

**Video button**
- Board place: 48 px round, at the right, level with Close and mirroring its margins. Label: "Live video from the ISS".
- The chip stays 8 px clear of it, and wraps when it has to.
- In landscape, a tall card reaches up to where the button sits. The button then moves to 8 px left of the card, and the chip stays
  8 px left of the button. This extends the existing `--status-room`.
- It shows in every mode, also without a camera and with `?target`, but not while the calibration hint shows.

**Video sheet**
- It is a native `<dialog>` opened with `showModal()`. That gives Escape, keeps the focus inside, returns it on close, and keeps the page behind silent.
- 640 px high from the bottom as on the board, never higher than the screen. It scrolls inside when its content is taller. At most 480 px wide, centred.
- Night: the ring fills by the share of the night that has passed, with the minutes left inside. Minutes round up, at least 1.
- Day: the same drawn frame in the day colours, and no ring, because nothing is counted down.
- Values update once per second while it is open. When night turns to day, the sheet changes with it.
- "Open NASA live" opens a new tab with `rel="noreferrer"`.
- Nothing is loaded from NASA or YouTube before that tap.

**Calibration hint**
- `showCalibrate` in `src/state/view.ts` already decides what is poor: above 20°, never for an unknown accuracy.
- While it shows, the card, icon, trail, arrow and callout are hidden, as on the board. The ring is 150 px and centred on the aim point,
  with the small dot in it. Close stays.
- The chip shows the rounded accuracy. The card's text and its button are the board's.
- When the card does not fit, the drawing of the figure 8 goes first, then the tighter card of 3.3 is used. Text and button never go. The card may cover the
  lower part of the ring, as on the board, but not the dot.
- The lock does not vibrate while it shows.

**Desktop**
- `matchMedia('(pointer: fine)')` is read once at load. Only when it matches does the page wait for `hasCompass`, up to 1 s. During that
  wait the drawn night sky shows without text, so Start does not flash. The orbit loads meanwhile.
- The view and `qrcode-generator` come from a dynamic import, so phones do not download them.
- The headline has no "right now", as on the board: "The space station is over the South Atlantic Ocean." While the orbit or the map is
  missing, it is Start's "Where is the space station right now?"
- FROM YOU and ANGLE are `directions`' values: "SW · 212°", "41° down". Speed is mph for en-US.
- Values update once per second. The pass prediction stays at once per minute, through `createForecast`.
- During a pass, `nextVisiblePass` returns a start equal to now, and below 10° it returns the next pass, days later. So the block
  follows the mode, not the pass: while the mode is visible, it has its own wording (open question 7).
- Always the night sky, as on the board, also by day. The two-tone headline is not used here.
- `#at` works as in 3.3. `#from` replaces the location once it is granted, as it does after the tap on a phone.
- The QR code is drawn in the board's colours with an empty margin of 4 modules, which scanners expect. The board's sample has less. The real code is 29 modules
  wide, the sample 21.
- "Source on GitHub" is at least 44 px tall and opens `https://github.com/kkatsi/overhead`.

**Copy** is the boards', word for word, except where an open question says otherwise.

## Known limits

- A tablet or phone with a mouse, whose browser gives no orientation event before a permission, is taken for a computer.
- A computer with a compass (some Windows tablets) shows Start.
- Whether NASA's camera is on, or shows a blank screen, is unknown to the app.

## Out of scope

- An embedded player, unless open question 1 is answered that way.
- The glass lens (3.5). Installing, offline use and the README (3.6).
- Component tests for the UI: decided against in 3.3.
- A correction for true north.

## E2E impact

None: the repo has no `e2e/` folder.

## Open questions

All for Kostas.

1. **Embed NASA's stream, or link to NASA's page?** Recommended: link. Both ids are under three weeks old, so an embed would break
   without notice. It would also bring YouTube's own code into an app that promises no tracking.
2. **What does the sheet say on the day side?** No board has it. Recommended: badge "DAY SIDE · DRAWING" (from the plan) and
   "It's on the day side. Its camera can see Earth in daylight."
3. **The board says the ISS spends "about 35 minutes" of every orbit in shadow. Keep it?** Over 60 days of the test orbit, the nights
   last 12 to 36 minutes. Recommended: "The ISS spends up to 36 minutes of every 92-minute orbit in Earth's shadow. Its camera sees very
   little then."
4. **When does the calibration hint appear, and how long does "Skip for now" last?** Recommended: after 2 s of poor accuracy without a break, so a
   short spike does not hide the ISS. It goes at once at 20° or below, and may come back. Skip lasts until the camera view is closed.
5. **What does the chip say when the iPhone calls its compass invalid, with no number?** Recommended: "COMPASS UNSURE".
6. **Should the computer page ask for the location on load, without a click?** Recommended: yes. The plan says it is asked once, and the
   board has no button for it. The page is useful either way.
7. **What does the next-pass block say during a visible pass?** Recommended: the label "YOU CAN SEE IT NOW" over "For another 3:12", with
   an empty ring.
8. **`Loading` says "Your location stays on this phone.", and "Try again" on a computer leads there. Change it?** Recommended: "on this
   device", everywhere on that screen.
9. **The board's sheet has a drag handle. Can the sheet be dragged closed?** Recommended: no, and leave the handle out: it would promise
   something that does not work. Close, Escape and a tap outside are enough.
