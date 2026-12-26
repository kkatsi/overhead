# overhead: design

Date: 2026-12-22 · Owner: kkatsi · Status: approved 2026-12-22

## Intent

A small, elegant, free open-source showcase on Kostas's personal GitHub. Inspired by single-purpose
"just a compass" apps. Not a product, nothing to sell: people find it, enjoy it, use it if they like it.
It also shows steady activity on GitHub, and could become the first of a series ("point at things you
can't see": sea, sunset, moon), each a small separate release.

**What it is:** a PWA that points your phone at the International Space Station. Hold the phone up,
follow the arrow, and a ring locks onto the real spot in the sky where the ISS is right now.

## Goals

- One screen, no menus, understood in seconds.
- Uses phone hardware from the browser: camera, compass/tilt (DeviceOrientation), motion, GPS.
- Works on iPhone Safari and Android Chrome.
- Repo itself reads as careful work: typed, tested orbit math, clean README with a screen recording.

## Non-goals

- Native app, app stores.
- Sky map, planetarium, multiple satellites (later releases, separate repos).
- Accounts, backend, analytics.
- Android-only hardware (NFC, Bluetooth, torch) in the core experience.

## Anti-goals (failure even if it technically works)

- Looks broken when a permission is denied or the compass is off.
- Shows nothing useful when the ISS is below the horizon (most of the day).
- Busy HUD chrome over the camera image.
- Location leaves the device.

## Prior art (checked 2026-12-22)

- "Nearest X" compass (toilet, beer, water): taken (Compiss, Fontavio). Not pursued.
- Seismograph, tuner, decibel meter: crowded. Not pursued.
- ISS pointer: native apps (SkyView etc.) do it among much else; only web version found is an
  abandoned 2015 hackathon project (SGT-LaRC/iss-pathfinder). Slot open.

## Approaches

| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | Plain HTML/JS, no build, CDN deps | Tiny, readable; no types, no real tests for fragile orbit math | Rejected |
| B | Vite + TypeScript + Vitest, GitHub Actions to Pages | ~10 min more setup; typed, tested core | **Picked**: math needs tests, repo is the showcase |
| C | React/Svelte | Overkill for one screen | Dropped. On 2026-12-22, before the screens with many states, Solid 2 was picked for the UI |

## Decisions

### Experience

- **Camera view (core):** rear camera fills the screen. An ISS icon is drawn pinned to the ISS's real
  position in the camera image (projected from azimuth/elevation using device orientation and an
  assumed camera field of view, ~65°), moving as the ISS moves. A short dotted trail shows its path
  over the next ~minute. When the ISS is off-screen, an arrow at the screen edge points to it. When
  the icon is near the centre it "locks": shows distance and speed.
- **Same model in every state:** visible → icon bright; above horizon but not visible (daylight or
  Earth's shadow) → icon dimmed, "Too bright to see. Next time you can see it: Thu 19:42" (or
  "In Earth's shadow"); below horizon → icon pinned under the floor, point the phone down to find it.
- **The ISS icon** is a slim, accurate silhouette (long truss, 8 narrow solar wings with panel lines,
  radiators, central modules), not a dot or clip art. Night: translucent blue wings, white outline, small
  glow. Day: dark navy with a thin white outline and white halo.
- **Start screen has a night and a day variant** (picked by whether the sky is dark at the user's location).
- **Design-board photos are stand-ins** (Wikimedia Commons; credit them if reused): night sky "Barcelona
  night stars" (Nacho MG, CC BY-SA 4.0); day sky "Blue Sky (Summer season)" (Banashri Sarma, CC BY 4.0);
  floor "Cobblestones and shadow of photographer" (John Samuel, CC BY-SA 4.0).
- **Icon contrast follows the sky:** light filled icon over a dark sky; dark outline icon over a
  bright sky (never a light icon at low opacity, which vanishes in daylight). Callout labels sit in a
  small glass chip so they read over any sky.
- **Dashed ring around the lens, size = compass uncertainty,** kept between 88 and 150 px so it never
  runs off screen; the glass lens inside it is always 70 px. iPhone reports compass accuracy (`webkitCompassAccuracy`);
  Android does not, so it gets a generous default. Show a "move your phone in a figure 8" hint when
  accuracy is poor.
- **Below horizon:** still aim-and-lock (camera on, icon under the floor), with one human line
  ("11,620 km beneath your feet") plus countdown to the next visible pass.
- **Next pass = visible passes only:** observer's sky dark, ISS sunlit, peak elevation ≥ 10°,
  all for at least 60 s.
  Label: "Next time you can see it".
- **No visible pass soon** (builder's call, Claude): search 10 days ahead. If none (e.g. high-latitude
  summer), say "No visible passes in the next 10 days" and still show the next above-horizon pass time.
- **Where it is:** place-name line ("over the South Atlantic", "above Egypt") from an offline
  country + ocean outline dataset (~100–150 KB), looked up on device.
- **Live video (bonus, one tap):** official NASA feed only. The sheet says whether the ISS is on
  the day or the night side, and on the night side when daylight returns (computed). NASA's stream plays
  in the sheet, and a link opens NASA's live page. The stream's video id changes every few weeks,
  so a scheduled GitHub Action looks it up.
- **Desktop:** QR code "open on your phone" + live readout (place line, azimuth/elevation from viewer,
  next-pass countdown).
- **Permissions:** one "Find the ISS" button triggers camera, location and motion (iOS needs the tap).
  Fallbacks: camera denied → dark sky background, arrow still works; motion denied → text readout only;
  location denied → plain explanation of why it can't work.
- **Lock feedback:** vibration pulse on Android; silent on iPhone; no sound.
- **Units:** km, miles for en-US locale. **Language:** English only.

### Look

- Quiet minimal: deep navy-black, thin outlines, single **red-orange accent** (subtle dark halo on
  icon and text so they stay legible over sunset/bright skies).
- **Type:** one wide geometric sans for everything (free font picked on the canvas), with
  `font-variant-numeric: tabular-nums` so live numbers don't jitter (replaces a separate monospace font).
- **References** (`design/refs/`): "Interplanetary Travel App" and "Space Tour website" (Dribbble).
  Taken: glowing red ring with dashed ticks → lock ring/lens; dashed orbit lines → ISS trail; target
  marker + leader line + label → ISS callout (`ISS · 408 km · 27,600 km/h`); filling arc ("2/4") →
  next-pass countdown (it empties as the pass gets closer); round outline buttons → round glass buttons; two-tone headline (last line in
  accent) → "It's above Greece. **Look up.**"; small uppercase label over value → info card.
  Left out: planet/astronaut imagery (the camera is the background), nav bars, lists, dense layout.
  Refs use solid dark fills; we keep their outlines with frosted-glass fills.
- **Glass (simulated Liquid Glass), all in v1:**
  - All panels (info card, live-video sheet, buttons, desktop readout): frosted glass via CSS
    (`backdrop-filter: blur() saturate()`, bright edge highlight, soft inner shadow, slight dark tint for
    legibility over bright sky). Works on all target browsers.
  - Hero: a fixed 70 px glass lens around the icon, inside the uncertainty ring: the camera image is drawn through WebGL and
    refracted/magnified inside the lens by a shader. Works on iPhone too, because we own the camera
    pixels (CSS SVG-filter refraction is Chromium-only, so not used).
  - Build order: lens comes after the pinned icon is accurate and smooth.
  - Fallback: solid dark panels and a plain ring when WebGL is unavailable, the browser reports
    reduced transparency, or the lens drops frames (under 45 fps for 2 s). The lens then returns only when the
    camera view is opened again. An iPhone in Low Power Mode may show the plain ring.
- One editorial sentence per state for voice ("It's above Greece. Look up.").
- Screens designed in Claude Design before code, one board each:
  1. Start  2. Searching (edge arrow)  3. Locked (bright icon, plus dimmed "can't see it" variant)
  4. Below horizon (icon under the floor)  5. Live video sheet (incl. night-side state)
  6. Desktop  7. Fallbacks (camera / motion / location denied)  8. Calibration hint  9. Getting location
  10. No orbit data. Variants: searching below the horizon, Earth's shadow, landscape, no visible pass,
  never rises
- Kostas will gather Dribbble/Behance references first; they feed the boards.
- **Order of work** (Claude's call): orbit math, sensors, permissions and PWA setup can start before the
  boards exist; UI code waits for approved boards. Boards hand over exact values: accent colour,
  font(s), spacing, and the copy for each state. Accent colour and font are decided on the canvas.

### Tech

- Vite + TypeScript, Vitest, oxlint. UI in Solid 2, split into views, hooks and services. Orbit propagation with `satellite.js`.
- Orbit data: browser fetches ISS TLE from CelesTrak directly
  (`https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE`, verified
  `access-control-allow-origin: *`), cached on device ~12 h to respect CelesTrak's limits.
  Fallback if ever blocked: daily GitHub Action commits the TLE into the repo.
- Installable PWA: manifest + minimal service worker caching app files only. After one visit the app opens offline, and a new version
  takes over at the next opening.
- No analytics. All computation on device.
- Deploy: GitHub Actions to GitHub Pages at `kkatsi.github.io/overhead`.
- Repo: `kkatsi/overhead` (name verified free), public from the first commit, MIT.

## Done (v1)

- Works on Kostas's iPhone and one Android device.
- README with a short screen recording of the lock-on and a privacy line (location never leaves device).
- Live on GitHub Pages. MIT licence.

## Left to the builder

- Edge-arrow geometry for 3D guidance (how turn + tilt are shown).
- Sensor smoothing for the pinned icon (no jitter, no lag); field-of-view assumption, checked on the
  two test phones.
- Exact orbit-math test fixtures (reference look angles / pass times for a fixed TLE, location and time).
- Sun position / twilight threshold for "sky dark" (civil vs nautical) and ISS-sunlit test.
- Choice and simplification of the offline outline dataset.
- Service worker strategy details.
