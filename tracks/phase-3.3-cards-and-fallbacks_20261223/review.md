# Review: phase-3.3-cards-and-fallbacks_20261223

Pass 1 (full sweep), HEAD reviewed: 0e4480d. Reader: `kk:spec-reviewer`, fresh context. Line numbers refer to that HEAD.

## Applied

1. **O1**, `spec.md` Rules. Before: "Solid 2: read props inside JSX or a function. The API reference is
   `node_modules/solid-js/CHEATSHEET.md`." After: cut. The plan's introduction already points to the cheat sheet.
2. **O2**, `spec.md` Rules, "Before the first compass reading". Before: a second sentence, "`deriveView` needs a projection, so
   its mode part becomes a function of its own." After: cut. Task 1.5 already says it.
3. **Path scan.** `src/ar/turn.ts`, `src/ui/guidance.ts`, `src/ui/card.tsx` and `src/ui/fallbacks.tsx` were named without a
   mark. After: "(new)" where `plan.md` first lists them and in `spec.md` Corrections 2. The other two paths in the scan,
   the shared `tasks/lessons.md` and the design skill's `copy-lint.mjs`, live outside the repo and stay as they are.

## Confirmed

**Stage A**
- **Task lines:** every task has one `blocked-by` and one AFK label. All ids exist and there is no cycle. Tasks that share a
  file (`camera.tsx`, `guidance.ts`, `tokens.css`, `overlay.ts`, `view.ts`, `main.tsx`) all have a path between them.
- **Phase 1** is a vertical slice: it ends with a working card in the camera view.
- **No HITL task.** AC-17 is a phone check in `/verify-track`, which the plan names.
- **Copy** quoted in the spec matches the boards: `NO CAMERA · DRAWN SKY`, "Allow motion for the arrow", "Not in the next 10
  days", "RISES IN 38 min", and the offline sentence on `NoOrbit`.
- **Departures from Task 12b** are raised as open questions 1, 3, 7 and 8, not made silently.
- **`state.md` § Human approvals** is empty, so no ruling can be misquoted.

**Stage B**
- **`visibleUntil` really is needed.** `passes.ts:10-12,40,70`: `nextVisiblePass` starts at 10° and skips windows under 60 s.
  `nextChange` fits, because it stops at the first change to 1 s. The planned test (elevation ≥ 0, dark, sunlit) matches the
  mode test in `view.ts:44-48`.
- **`nextRise`** looks 3 days ahead and returns null after that, as the spec and board `NeverRises` say.
- **Turn near vertical:** the rule (`up` when pointing down, its opposite when pointing up) is right for the axes in `pose.ts`.
- **Android never asks for motion:** `permissions.ts:73-76` returns true without `requestPermission`.
- **Open question 3's callout figure:** 0.427 × 664 + 142 + 56 ≈ 482, as stated.
- **`placeName`** never returns null (it falls back to "the ocean"). "Unknown place" can therefore only mean `places` is null,
  which the interface allows.
- `CHEATSHEET.md` and the shared `tasks/lessons.md` exist. The plan loads the design skill before each UI task, as `CLAUDE.md`
  requires. No new dependency.
- A missing `context/` folder is not a finding: earlier specs record that Kostas decided against it in 1.1.

The reader estimated text heights from glyph widths in `node_modules/@fontsource/unbounded` (no kerning), accurate to about
one text line. It did not run the app.

## Blocker

**B1. AC-8 can't pass without a camera on short screens.** Stage A check 2, then Stage B reason 1.
- AC-8 covers "every mode" with "the Democratic Republic of the Congo", and task 3.3 says "AC-8 still holds with the added
  note".
- With open question 3's aim point (h − 406), a ring locked at the edge of the lock area reaches aim + 140. That leaves 266 px
  at the bottom, at all three short portrait sizes.
- Estimated `Below` card with the next-pass block and the camera note, including its bottom margin:

| Setting | 390 × 664 | 375 × 553 | 320 × 600 | Landscape |
|---|---|---|---|---|
| Space available | 266 | 266 | 266 | 330 at 844 × 330 |
| 18 px headline (the spec's tighter card), padding 16, gaps 10, margin 12 | 276 | 276 | 297 | 354, taller than the screen |
| 16 px headline, padding 14, gaps 8, margin 12 | 258 | 258 | 278 | 313 |

- At 390 × 844 in the board's own style the card needs about 372 px, and 344 px are free under a ring locked at the edge. So the
  tighter card is needed there too, not only on "short screens".
- Without the note, the same card fits at the tighter setting (226 to 248 px in portrait).
- The spec only says the callout gives way. It must also say what the card drops when it doesn't fit (the note, the next-pass
  block or the long name), or narrow AC-8.

## Correction

**C1. The recommended aim point breaks the edge arrow at 375 × 553.** Stage A sent me to `edgePoint`, `overlay.ts:42-52`.
- Its portrait box is y from 150 to 0.63 h. With h − 406 the aim point is at y = 147, above the box.
- I ran the existing formula with the new aim point at 375 × 553:
  - target directly right: `[-Infinity, NaN]`
  - 2° above right: x = 102, on the left half
  - 10° above right: x = 170
- AC-8 would not catch this, because an arrow that is off screen is not "covered".
- The bottom of the box is also wrong. At 390 × 664 the arrow's label ends near y = 492, but a searching card in the board's
  style starts near 449. At 390 × 844 without a camera, the added note puts the `SearchingDown` card at about 599 and the label
  ends at 606.
- Task 2.2 lists `overlay.ts` but names only the aim point, the cards and the callout. It needs: the arrow box follows the aim
  point and the card's top edge, with tests at 375 × 553, and AC-8 requires the arrow to be fully on screen and on the target's
  side.

**C2. The status chip has no position, and it collides.** Stage A check 1, then widths.
- The boards centre the chip between Close and the video button. Open question 1 removes the video button, and the spec places
  the chip only for the four full screens.
- Estimated widths: `NO CAMERA · DRAWN SKY` 237 px, `↓ BELOW THE HORIZON` 213 px. Close spans x = 20 to 68.
- At 320 px wide, centred chips start at x = 42 and 53, so both overlap Close.
- At 844 px wide, a centred `BELOW THE HORIZON` ends at x = 528 and the card starts at 514. A plain `space-between` row would push
  the chip right over the card.
- AC-8 checks the card against the chip, but never the chip against Close. State the position and add that check.

**C3. AC-15 contradicts itself for the `Below` card.** Stage A check 3.
- It says the headline is announced when it changes and the numbers are not. That headline contains a number: "It's over Chile,
  11,620 km beneath your feet."
- `camera.tsx:33-34` recomputes the range every frame, so a live region holding that text would announce continuously for most of
  the day.
- Say what triggers an announcement (a change of mode, place or direction) or announce a version without the distance.

**C4. Without a camera in daylight, the trail and callout line are invisible.** Stage B reason 1, AC-13 "work as with a camera".
- `camera.tsx:126,171` adds the `day` class whenever the reason is daylight.
- `--trail-day` is `rgba(14,18,32,.55)` and `--navy` is `#0e1220`, the same colour. The leader line and its dot use it too. The
  drawn sky is always the night one.
- The product spec says "Icon contrast follows the sky". AC-13 and task 3.3 should require the night versions of icon, trail and
  callout on the drawn sky.

**C5. `NoMotion` needs logic that task 1.5 builds inside `Camera`.** Stage A check 1.
- Live directions plus the next-pass block (open question 5) need the ISS state, the mode, and the once-per-minute prediction
  from AC-14.
- Task 1.5 puts these in `camera.tsx`. Task 3.2 does not list that file and does not mention the next-pass block or the diagram
  below the horizon.
- As written, the prediction gets duplicated or the block is forgotten. No criterion covers the block or the below-horizon
  diagram: AC-12 says only "live directions". Name where the shared code lives and extend AC-12.

**C6. AC-15's focus rule has no task for the camera view.** Stage A check 1.
- "A screen that replaces another one moves the focus to its headline" includes Loading to camera and Close to Start.
- AC-15 is proved only in 3.2, whose files don't include `camera.tsx` or `card.tsx`.
- In the camera view the headline is also the announced one, so it could be read twice. With `?target` there is no card, so no
  headline to focus. Say whether the camera view counts and what gets the focus.

**C7. Ten open questions are unanswered.** Reviewer contract.
- The plan assumes every recommended answer.
- Answers to 1, 2, 3, 4, 5, 6, 7 and 10 change tasks or tests. 8 changes one sentence. 9 is a roadmap "Done when" item.
- Question 3 should not be accepted as written, because of B1 and C1. Question 4's recommendation is what makes B1 fail.

## Overspecified

None open. O1 and O2 are under Applied.

## Recorded

**R1. AC-14, place name.** `main.tsx:155` runs `refresh` every second even while the camera is open, and `refresh` calls
`placeName`. With the card's own lookup that makes two per second. Cost about 0.26 ms, but a literal check of AC-14 fails. Pause the
interval or limit the criterion to the camera view.

**R2. `?at`.** The spec should say `getTle` keeps the real time. With a shifted clock, its 12-hour check (`tle.ts:18`) would refetch
from CelesTrak and store a wrong `fetchedAt`. A date the orbit can't reach makes `locate()` return `failed`, so `NoOrbit` would say
"Check your connection."

**R3. `?from`.** `spec.md:119` says location never leaves the phone, but a query string is sent to GitHub Pages with the page
request. Made-up test places are harmless; someone typing their own position would send it. A `#` fragment would avoid this.

**R4. The ring empties as the pass gets closer.** The product spec takes a "filling arc" for the next-pass countdown, and Task 13's
arc fills. The boards fit either reading. If intended, list it under Corrections to the source plan.

**R5. Two-tone headline.** Global Constraints allow it "only on Start and Locked". Open question 2 also shows it for a visible ISS
that is on screen but not locked. Task 4.1 should update that line if the answer is yes.

## UNVERIFIABLE

**U1. Measured costs at `spec.md:111`** (24 ms, 8 ms, 0.26 ms). Not re-run; it needs a benchmark. Nothing depends on the exact values.

**U2. Both help links answer 200.** Not requested, because this review makes no outside requests. Task 3.2 already checks it.

**U3. Exact card heights in B1, C1 and C2.** Estimates from font widths. Headless Chrome with the built card would settle them. In B1
the 18 px landscape case (354 against 330) and the 320 × 600 case (297 against 266) are more than one line over; the 390 × 664 and
375 × 553 cases (276 against 266) are within the margin of error.

Not checked: how the app looks on real phones, and the SVG details of the boards beyond layout and copy.

Verdict: FAIL
