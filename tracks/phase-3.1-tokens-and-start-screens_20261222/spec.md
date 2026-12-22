# 3.1: Tokens and start screens

Source: roadmap:3.1 (`prd/README.md`), detail in `docs/superpowers/plans/2026-12-22-overhead.md` Task 11
Screen change: yes. The Start screen replaces the "Coming soon." page, on the public URL too once merged

## Summary

The first real screen. It says where the space station is right now and offers one button, "Find the ISS". A first
visit names the place under the ISS ("over the South Atlantic Ocean"), which needs no permission. A visitor who has
already allowed location sees the distance instead, and a day version of the screen when their sky is not dark. The
track also adds the shared design tokens, the glass style and the number formatting that 3.2 to 3.4 use.

## Acceptance criteria

Number formatting, proved by `npm test`:

1. **AC-1** `formatDistance(1240, …)` gives `1,240 km` for `en-GB`, `1.240 km` for `el-GR` and `771 mi` for `en-US`.
   Only `en-US` gets miles.
2. **AC-2** `formatCountdown` gives `3:12` for 3 min 12 s, `59:59` for one second under an hour, `in 1h 0m` for exactly
   one hour, `in 23h 59m` for one minute under a day, and `in 2d 7h` for 2 days 7 hours. It rounds down, and anything
   below zero gives `0:00`.

What the screen says, proved by `npm test` on a pure function:

3. **AC-3** With an orbit and no location: "The space station is over {place} right now. Find it." The place comes from
   `placeName`, unchanged.
4. **AC-4** With an orbit and a location: "The space station is {distance} away. Find it."
5. **AC-5** While the orbit loads, or with an orbit but neither a location nor the map: "Where is the space station right
   now? Find it." When no orbit can be had: "Can't get the ISS orbit right now.", without "Find it.", and "Check your
   connection." in place of the paragraph under the headline. The "LIVE" label shows only with an orbit.

Location, proved by `npm test` with a fake `navigator`:

6. **AC-6** `getCurrentPosition` is called on load only when `permissions.query({ name: 'geolocation' })` answers
   `granted`. It is not called when the answer is `prompt` or `denied`, when `query` rejects, or when
   `navigator.permissions` is missing.
7. **AC-7** If the location was granted but cannot be read, the result is the same as having no location.

The screen, proved in a real browser:

8. **AC-8** At 390 × 844, Start matches board `Main` at night and `MainDay` by day: copy word for word, sizes, colours
   and positions, measured with safe-area insets of 47 px at the top and 34 px at the bottom. The headline and the
   sample numbers follow AC-3 to AC-5, and the background follows Decision 1.
9. **AC-9** The day version shows only when there is a location and `isSkyDark` is false there. Otherwise night.
10. **AC-10** A first visit shows the place headline and no permission prompt before the tap. The tap shows "The camera view is coming
    soon." under the button, and asks for nothing either (Decision 2).
11. **AC-11** With the longest name (`the French Southern and Antarctic Lands`) and the longest word (`Mediterranean`),
    nothing is cut off or overlaps at 320, 360, 390 and 430 px wide, each at 844 and at 600 px tall. When the content is
    taller than the screen, the page scrolls. At 1280 × 800 the content is a centred column at most 480 px wide. The orbit line's marker never sits behind text.
12. **AC-12** The button is a real `<button>`, 56 px tall, with a visible keyboard focus. Live updates do not take the
    focus away from it.
13. **AC-13** On an iPhone and an Android phone, Start matches both boards side by side, and `getTle` gets the orbit from
    the live CelesTrak (left open by 1.3). Checked in `/verify-track`.

## Interfaces

```ts
// src/ui/format.ts
function formatDistance(km: number, locale: string): string
function formatCountdown(ms: number): string

// src/ui/start.ts
type StartState = {
  orbit: 'loading' | 'ready' | 'failed'
  day: boolean
  now: Date
  distanceKm: number | null   // null without an orbit or a location
  place: string | null        // null without an orbit or the map
  notice: string | null       // the line under the button after the tap
}
function startHeadline(state: Pick<StartState, 'orbit' | 'distanceKm' | 'place'>, locale: string): string   // without "Find it."
function renderStart(root: HTMLElement, onFind: () => void): (state: StartState) => void

// src/device/permissions.ts, next to requestAll
function grantedLocation(): Promise<GeolocationPosition | null>
```

Rules:

- `src/ui/tokens.css` holds every colour, radius and size from the plan's Global Constraints as custom properties, plus
  the `.glass` class. Other UI code uses the properties, never a literal copy. Start has no glass panel; 3.3 is the
  first to use one.
- Type is `@fontsource/unbounded`, weights 300, 400 and 500, as `src/debug.ts` imports it. No Google Fonts request.
- `src/main.ts` only connects the parts: `getTle`, `places.json` (from `import.meta.env.BASE_URL`), `grantedLocation`,
  `issState`, `isSkyDark`, `placeName`, `renderStart`. The place needs no real location: `issState` gives the same
  `latDeg` and `lonDeg` for any observer.
- `issState` can throw on an orbit that `getTle` accepted (1.3, Known limits). That counts as a failed orbit.
- `src/main.ts` sets `notice` in `onFind` and keeps it through later updates. `renderStart` draws it and makes it the one
  part a screen reader announces.
- The screen shows at once, at night and with the loading headline. The place replaces it when the orbit arrives, then
  the distance and the day version when the location arrives.
- Reading `window.localStorage` can itself throw when site data is blocked. The page must still work, without a cache.
- `coords.altitude` is in metres and `Observer.heightKm` in kilometres, so divide by 1000. It can be null: use 0 then.
- The headline size is 34 px, and shrinks below 390 px wide so `Mediterranean` still fits.
- The board's 64 px top and 56 px bottom include the iPhone status bar and home indicator. The top
  offset is the inset plus 17 px, at least 24 px. The bottom offset is the inset plus 22 px, at least 24 px. This needs
  `viewport-fit=cover`.
- The headline, the clock and other text that changes every second are not announced by screen readers (no `aria-live`).
- The development-only `isSecureContext` line leaves `src/main.ts` with the placeholder page.
- No new dependency.

## What was measured

Throwaway runs on 2026-12-22, in desktop Chrome with the real font files:

- At 34 px, `Mediterranean` is 309 px wide. It just fits at 360 px (312 px of room) and not at 320 px (272 px).
- The text block, headline to privacy line, is 436 px tall at 390 px wide for `the South Atlantic Ocean`, and 534 px at
  360 px wide for the longest names. A phone browser with its bars showing has far less than the board's 844 px.
- CelesTrak still answers with `access-control-allow-origin: *`.
- All names in `places.json` are plain ASCII, so the font covers them.
- Chrome's DevTools protocol can fake safe-area insets: `Emulation.setSafeAreaInsetsOverride` with 47 and 34 px gave the
  page exactly those values.

## Corrections to the source plan

1. **`renderStart` cannot show the place headline (Task 11, Interfaces).** Its options have a distance and no place, and
   it has no way to update. The interface above replaces it.
2. **The boards' photos are not in the repo.** They point at files on the design canvas, and the product spec calls them
   stand-ins. Decision 1 replaces them.
3. **`formatCountdown` does not cover every time on the boards.** Boards `Below` and `NoPass` show "RISES IN 38 min",
   which is neither of its two forms. 3.3 builds those boards and decides.

## Out of scope

- The camera view and what follows the tap (3.2).
- The `NoOrbit` screen with "Try again" (Start only shows its message, Decision 3), the `Loading` screen, the cards and the refused-permission screens (3.3).
- The desktop readout (3.4). Until then a computer shows Start (AC-11).
- A landscape layout: no board has one for Start. It scrolls.
- The manifest, icons and offline use (3.6).
- `context/conventions.md`: Kostas decided against it in 1.1.

## E2E impact

None: the repo has no `e2e/` folder.

## Decisions

Answered by Kostas on 2026-12-22, during `/fix-review` pass 1. No question is open.

1. **Background: drawn in CSS, no photos.** Night uses the star field already on boards `Loading` and `NoOrbit`. Day is a
   blue gradient with the same darkening as `MainDay`. Day loses its clouds, so it matches the board less closely.
2. **The tap says it's coming.** Until 3.2, "Find the ISS" shows "The camera view is coming soon." under the button and
   asks for no permission. 3.2 replaces it with `requestAll`.
3. **No orbit yet:** while loading, "Where is the space station right now? Find it." After a failed fetch with nothing
   cached, the approved sentence from the plan's Review Focus 5, in the Start layout. The full `NoOrbit` screen with
   "Try again" still comes in 3.3.
4. **Live updates:** Start updates once per second while open. The clock is the phone's local time, 24-hour.
5. **Countdown between one hour and one day:** `in 7h 12m`.
