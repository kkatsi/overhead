# Review: 3.6 PWA and v1 release

Pass 1 · `HEAD` reviewed: d1c5b5e

## Applied

- `spec.md` § Findings, from finding R6: "All fonts are about 630 KB" is now "All fonts are about 596 KB". Check: the `.woff` and `.woff2` files in `dist` total 595,636 bytes.

## Blocker

None.

## Correction

**C1. Stage A check 5 contract, open questions. All five are unanswered.** (`spec.md` § Open questions)
- Check: `spec.md:115-124`; `state.md` § Human approvals is empty; `plan.md:3` says "The plan assumes the recommended answers".
- Kostas can answer all five now. Two shape the work directly. Question 1 is already assumed by AC-5 (the new version shows at the second opening). Question 4 must name a real city before 3.2 can start.

**C2. Stage A check 2, then Stage B reason 1. AC-3 asks the desktop page for a button it doesn't have.** (`spec.md` § Acceptance criteria)
- Text: "Start names the place, and 'Find the ISS' leads to the camera view. This also holds for … the desktop page."
- Check: read `src/ui/desktop.tsx` in full. It has a headline, readouts, next pass, QR code and a GitHub link. `main.tsx:200-205` passes it no `onFind`.
- Read literally, the desktop part can't pass. I didn't class it as a Blocker because the intent is clear and one sentence fixes it. For example: "The desktop page also opens offline, with its headline, readouts and QR code."

**C3. Stage A check 2, then Stage B reason 1. The recording link in 3.2 can't be relied on to show the hero state.** (`plan.md` task 3.2, `spec.md` § Rules and question 4)
- Check: `main.tsx:88-93` and `camera.tsx:64-65` compute the ISS position and the sky darkness from the `#from` place and the clock.
- With `#from` alone, the lock shows the bright visible state only if the ISS is making a visible pass over that city at the minute of filming. At most other moments the video shows "BELOW THE HORIZON" or "NOT VISIBLE". If it is day in that city, the card and icon also contradict the real night sky behind them.
- The app already has the fix: `#at={time}&from={lat},{lon}`, up to 30 days from now (`overlay.ts:14`, `parsePreview`). Neither document mentions `#at`.
- Suggested change: 3.2 gets a full link with `#at` set during a visible pass, and an agent works that time out beforehand. Question 4 should also say that the ISS is not really at that spot in the filmed sky.

**C4. Stage A check 6. `Plan as a graph:` (f) 4.1 is blocked by 3.3, but nothing forces it.** (`plan.md` task 4.1)
- Check: 3.3 writes `docs/lock-on.gif` and `README.md`. 4.1 writes `package.json`, `package-lock.json` and two files in `docs/superpowers/`. 4.1's proof reads neither 3.3 file.
- Cost: the document task waits for a night-time phone recording.

## Overspecified

None.

## Recorded

**R1. Stage B reason 1. Phones will now download the desktop view, which two texts deny.**
- AC-3 needs the desktop page offline, so `desktop-*.js` (23,196 bytes, 8.53 kB gzipped) is in the list that every phone stores.
- Check: `main.tsx:36` says "Undefined on a phone, which never downloads it". Task 14 in the source plan (line 406) says "so phones don't download it".
- 1.2 already edits `main.tsx`. But 4.1's proof allows changes only to Task 16, Review Focus 5 and the service worker line, so Task 14 would stay wrong. Add both to the tasks, or say the cost is accepted.

**R2. Stage A check 6(d). 2.3 and 3.1 both write `state.md` with no path between them.**
- 2.3's proof is "his words in `state.md`", but its Files line doesn't list the file. 3.1 lists it.
- By the letter of check (d) this is a `Plan as a graph:` Blocker. I recorded it because `state.md` is the track's own log, and both tasks are answers from one person, one message at a time. You decide whether the letter applies.
- Dispatching session: kept in the reviewer's class, Recorded.

**R3. Stage A check 1. The plan doesn't say how the roadmap change reaches `main` after the tag.**
- `/finalize-track` marks row 3.6 done "only after the tag", when the pull request is already merged. In 3.5 the closing commit (7b7f60d) was on the branch before merge (0b481cf).
- Cost: a second pull request or a direct commit, and `v1.0.0` then holds a roadmap that says 3.6 is open. One sentence in "Ship and after" would settle it.

**R4. Stage A check 2. Two service worker rules have no criterion.**
- They are "Installing fails as a whole if one file can't be loaded. The old version then stays." and the `/overhead/index.html` opening.
- An implementation could break either and still pass every proof. Both are cheap to add to the Chrome script of 1.2.

**R5. Stage B reason 3. Registering in `src/main.tsx` is outside the letter of a project rule.**
- `CLAUDE.md`: "browser APIs only in `src/device` and `src/ui`".
- `main.tsx` already uses `localStorage`, `matchMedia`, `fetch` and `window.location` (lines 20, 35, 132, 140), so this follows the file as it is. No change needed.

**R6. Two small inaccuracies that change nothing for the implementer.**
- `spec.md:55` says all fonts are about 630 KB. The build has 595,636 bytes. (Applied, see above.)
- `spec.md:118` calls the desktop view the page's "only late download". `live.json` also loads late, when the video sheet opens, but it is never cached, so the conclusion holds.

## UNVERIFIABLE

**U1. Stage A check 2. "The only failed requests to the app's own address are for `live.json`" (AC-3) may be too strict.**
- By the service worker standard, as I know it, a browser checks for a new `sw.js` after a page opening that the worker controls. With the server stopped, that request fails too.
- I didn't run it, because it needs a service worker and a script, and I write nothing. The throwaway Chrome script of task 1.2 would settle it.
- Suggested change: exempt `sw.js` in the criterion as well.

**U2. Stage A check 1. The status bar setting of question 3 may need a second tag.**
- `apple-mobile-web-app-status-bar-style` was documented as working only together with `apple-mobile-web-app-capable`. I don't know whether a manifest is enough on current iOS.
- No rule in `spec.md` mentions either tag; only question 3 names the first.
- It needs an installed app on the iPhone, so only AC-14 can show it, after merge. If question 3 is answered yes, add the setting to "Manifest and page head" so that 2.2 can't miss it.

## Confirmed by the reviewer

- Every promise in `spec.md` has a task, and every "Done when" clause of row 3.6 has a criterion. No ruling is misquoted.
- The graph has no missing label, unknown id or cycle, and phase 1 is an end-to-end slice.
- AC-1 can be met from paths alone. The listed files total 352,941 bytes, and `npm test` passes 411 tests.
- AC-8 matches board `NoOrbit` word for word. `#from` works in production and hides the real place.
- The live site serves the same hashed files as this build, so 3.1 can run there. `max-age=600` is confirmed.

Not checked: headless Chrome (AC-7 on `http://localhost`), WebKit bug 181849 and Safari's 7-day limit.

Verdict: FAIL
