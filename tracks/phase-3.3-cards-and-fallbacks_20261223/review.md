# Review: phase-3.3-cards-and-fallbacks_20261223

Pass 2 (all of Stage A, scoped Stage B), HEAD reviewed: 624a879. Reader: `kk:spec-reviewer`, fresh context. Line numbers refer to
that HEAD. Pass 1 is in this file's history at 3593786.

## Applied

None. Every open finding changes what gets built or how it behaves.

## Confirmed

Card heights and text widths are the reader's own calculation from the glyph widths in `node_modules/@fontsource/unbounded` (latin,
300/400/500, no kerning), with pass 1's values for the tighter card: 18 px headline, padding 16, gaps 10, margin 12. Expect an error
of about one text line. The reader did not run the app or any test, and did not render the boards.

**Stage A**
- **Prior findings (check 5):** B1, C1 to C7 and R1 to R5 of pass 1 are all carried into this revision. C3's new rule has a defect,
  see C1 below.
- **Fidelity:** Decisions 1 to 10, compared with the ten questions and recommendations at `0e4480d` and with `state.md` § Human
  approvals, keep every operative clause. Decision 4 carries "Drop the camera line". Decision 10 carries the `#` form.
- **Graph:** all 11 tasks have one `blocked-by` and one AFK label. All ids exist and there is no cycle. Every pair of tasks that
  shares a file has a path. Phase 1 ends with a working card.
- **Criteria:** AC-1 to AC-16 each have a task that proves them. AC-17 is in `/verify-track`.
- **Open questions:** none left.

**Stage B**
- **`createForecast`:** the interface is enough for AC-1, AC-12 and AC-14. `Mode` in `view.ts:4` has the three values it needs.
  `places` null covers "unknown place", because `placeName` never returns null (`places.ts:22`).
- **Aim point and arrow box:** the new formula, run for 360 angles at every AC-8 size with the shortest and tallest card that fits,
  never puts the arrow on the wrong side and gives no NaN. The label always ends 8 px or more above the card.

| Size | Aim y | Arrow y range (tallest card) | Arrow at 0° / 2° / 10° |
|---|---|---|---|
| 390 × 844 | 360 | 150 to 491 | (344, 360) (344, 355) (344, 334) |
| 390 × 664 | 258 | 150 to 316 | (344, 258) (344, 253) (344, 232) |
| 375 × 553 | 147 | 115 to 205 | (329, 147) (329, 142) (329, 122) |
| 320 × 600 | 194 | 150 to 252 | (274, 194) (274, 190) (274, 174) |

- **Fit order:** AC-8 can now be met. With the Congo name and without the camera note, the tallest tight card is about 247 px in
  portrait (266 available) and 268 px in landscape (330 available). With the note it reaches 295 and 336, so dropping the note is
  needed and enough.
- **At 390 × 844** the board-style cards are at most about 269 px and 285 px are free under the callout, so AC-6 holds.
- **Chip position:** at 320 px, `NO CAMERA · DRAWN SKY` (237 px) has 228 px and wraps, as the rule says. At 844 px,
  `BELOW THE HORIZON` (213 px) and the camera chip both fit between Close and the card.
- **Preview:** `getTle(Date.now(), …)` is called in one place, `main.tsx:103`. The other clock reads are `main.tsx:79` and
  `camera.tsx:33`, both in files task 2.1 lists.
- **Focus:** Close is at `camera.tsx:246`, "Find the ISS" at `start.tsx:58`. Tasks 1.6 and 3.2 list the right files.
- **Night colours:** `day()` at `camera.tsx:126` feeds both the `day` class (171) and `IssIcon` (208), so one condition fixes the
  icon, trail and callout line.
- **Rules:** the design skill and lessons are loaded before each UI task. No new dependency, new colours become tokens, and the pure
  modules use no browser API.

## Blocker

None.

## Correction

**C1. The spoken headline loses the directions below the horizon.** Stage A check 3, in text new since pass 1.
- Spec 129-130: "Below the horizon it says "It's over Chile, below the horizon."; without a place, "It's below the horizon." In the
  other cases it is the visible headline."
- AC-15 requires an announcement when "the direction words change". Board `SearchingDown` is also below the horizon, and its headline
  is "It's below the horizon. Turn left and tilt down."
- Read literally, a screen reader user never hears "Turn left and tilt down" while the ISS is below the horizon, which is most of the
  day. Board `NeverRises` ("The ISS won't rise here in the next 3 days.") would be replaced too.
- Only the on-screen `Below` headline contains a live number. Limit the rule to that card (boards `Below` and `NoPass`), and let
  `SearchingDown` and `NeverRises` speak their visible headline.

**C2. `CardContent.note` holds one note, but `NeverRises` without a camera needs two.** Stage A check 3, then board `NeverRises`.
- The board already has a paragraph: "Its orbit doesn't come far enough north or south. You can still find it below the horizon."
- Decision 4 adds the camera note to "the usual card" in every other mode. The interface has `note: string | null` (spec 80).
- The fit rule drops the "camera note", but `Card` cannot tell which note that is. An implementer either loses the orbit explanation
  or drops both together.
- Both notes fit in portrait (about 259 of 266 px), so this case will show. Give the camera note its own field, and say that the orbit
  paragraph never goes.

**C3. In landscape, the callout and the arrow go under the card on phones narrower than 844 px.** Stage B reason 1. The landscape half
of the fit rule was rewritten in this revision.
- In landscape, "fits" only means "fully on screen" (spec 122-123). The callout is therefore never dropped for touching the card.
  "Landscape stays as it is" also keeps the arrow box at 0.55 w (`overlay.ts:44`).
- Calculated from `calloutPlace` (`camera.tsx:60-70`) with a 270 px card. The callout is 141 px wide, or 158 px below the horizon:

| Screen | Callout right edge | Arrow right edge | Card left edge (60 px margin / 20 px margin) |
|---|---|---|---|
| 667 × 375 | 426 to 443 | 399 | 337 / 377 |
| 740 × 360 | 448 to 465 | 439 | 410 / 450 |
| 780 × 360 | 460 to 477 | 461 | 450 / 490 |
| 812 × 375 | 469 to 486 | 479 | 482 / 522 |
| 844 × 390 | 479 to 496 | 496 | 514 / 554 |

- 360 px wide Android phones and the smaller iPhones land in this range. AC-8 only checks 844 px wide in landscape, so nothing would
  catch it.
- In landscape, also require the card to be clear of the callout, limit the arrow box's right side by the card's left edge, and add one
  narrower size to AC-8, such as 740 × 360. At 667 px the locked ring's far edge (340) also meets a card with a 60 px margin (337).

**C4. "Try again" on `NoOrbit` has two contradictory definitions.** Stage A check 3. This text is unchanged since pass 1, which missed
it.
- Spec 146: "**Try again and "Allow motion for the arrow"** run the same code as "Find the ISS"". Boards `NoOrbit` and `Fallbacks` both
  have a button called "Try again".
- AC-10 says the `NoOrbit` button fetches the orbit and leads to Start.
- "Find the ISS" is `onFind`. It returns at once when the orbit has failed (`main.tsx:36`), and otherwise asks for all permissions and
  opens the camera view.
- Not a Blocker, because the AC-10 proof in 3.2 would catch the wrong version. Fix: say "Try again on `NoLocation`" in the rule.

## Overspecified

None.

## Recorded

**R1. Preview links in an open tab.** Changing only the part after `#` does not reload a page, unlike `?target`. No `hashchange` handling
exists in `src` (grep: no match), and the spec does not say when the hash is read. Cost: during AC-17, typing a second link into the
same tab can leave the previous mode on screen. Reloading avoids it. If the hash is parsed with `URLSearchParams`, as `parseTarget`
does, a `+02:00` offset becomes a space and the time is ignored. Links that end in `Z` avoid that.

**R2. `places` is a snapshot in `AppContext`.** `main.tsx:54` passes a plain object at the moment the view opens. If `places.json`
(124 kB) is still loading then, the card shows no place name until the view is closed and reopened. This needs a slow network and
permissions that are already granted.

**R3. No copy for a visible ISS with neither a camera nor a place name.** Decision 6 covers each case alone. The implementer will probably
combine them as "It's in your sky, a third of the way up."

**R4. First load without an orbit.** AC-15 says `NoOrbit` moves the focus when it appears, and also that the first page load moves no
focus. When the first fetch fails, both apply. The sensible reading is that only Start's first appearance is exempt.

**R5. The product spec keeps the old wording.** `docs/superpowers/specs/2026-12-22-overhead-design.md:105` still says "filling arc", which
Corrections 3 departs from. Task 4.1 updates only the implementation plan and the roadmap. Cost: a later reader sees two versions.

**R6. Provenance of the aim point formula.** Spec 178-180 says the formula was added in the fix pass, "not by Kostas". The formula was
already in open question 3's recommendation at `0e4480d`, and `state.md` records question 3 as accepted. Nothing depends on it.

## UNVERIFIABLE

**U1. Measured prediction costs** (spec 142). Still not re-run. It needs a benchmark, and nothing depends on the exact values.

**U2. Both help links answer 200.** Not requested, because the reader made no outside requests. Task 3.2 checks it.

**U3. Exact card heights.** Not resolvable until the card exists. The figures agree with pass 1 to within a few px in portrait. In portrait
the tightest cases have about 19 px to spare (Congo) and 7 px (`NeverRises` with both notes). The measured boxes in 2.2 and 3.3 will
settle it.

Verdict: FAIL
