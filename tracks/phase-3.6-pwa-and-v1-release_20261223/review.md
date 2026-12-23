# Review: 3.6 PWA and v1 release

Pass 2 · `HEAD` reviewed: 03a75bf · Pass 1 (at d1c5b5e) is in the git history of this file

## Applied

- `spec.md` § Decisions 4, from finding R2: "He knows that the ISS is then not really at that spot in the filmed sky." is now "The question told him that the ISS is then not really at that spot in the filmed sky." That sentence was in the question put to him in `/fix-review` pass 1.

## Blocker

None.

## Correction

None.

## Overspecified

None.

## Recorded

**R1. Stage A check 2, then Stage B reason 1. The 20° to 60° rule can be read two ways** (`spec.md` § Rules, README recording).
- "stays visible for at least 3 more minutes and is between 20° and 60° up" can mean the height at `#at`, or the height for all 3 minutes.
- Check: the run below. The pass of 2026-12-28 07:14 UTC fits the first reading but peaks at 67.9°.
- Cost: small. Both readings have passes, and 3.4's proof tests the lock at both ends.
- For 3.4: the next pass often doesn't fit, so call `nextVisiblePass` again from the end of each pass. The first two passes in the run peak at 15.0° and 12.0°.

**R2. Stage A check 4. Decision 4 says "He knows that the ISS is then not really at that spot in the filmed sky", and `state.md` has no record of that.** (Applied, see above.)
- Check: § Human approvals records only `fake city "Lisbon (Recommended)"`. The option's description may have said it, but I can't see it.
- Cost: none for the implementer. Decision 1 marks its own addition "Not from Kostas"; this one could be marked the same way, or confirmed.

**R3. Stage B reason 2. The recording link is read only when the page loads.**
- Check: `main.tsx:20-21` computes the preview once, and there is no `hashchange` listener in that file.
- If the app is already open in the same tab, opening the link may change only the hash, and the real time and place stay in use. A second take also needs a reload to restart the clock.
- Cost: one failed take. "Open it in a new tab, and reload before each take" in the message to Kostas avoids it.

**R4. Stage A check 2. No proof before merge would notice missing status bar tags.**
- Check: 2.2's proof is AC-7, AC-1 and AC-3, plus the test and build commands. None of them reads the two Apple tags. Only AC-14 shows their effect, after merge.
- Cost: if 2.2 forgets them, the fix needs another deploy. The rule itself is explicit in "Manifest and page head".

## UNVERIFIABLE

**U1 (new). Stage A check 2. The page icon may be one more failed request in AC-3.**
- The old U1 is settled in the text: AC-3 now exempts the check for a new `sw.js`.
- Check: `index.html` has no icon link and `public/` has no favicon. 1.2 proves AC-3 before 2.2 adds the icons.
- As I know it, Chrome asks for `/favicon.ico` by itself when no icon is linked, and it doesn't send icon requests through the service worker. Whether headless Chrome does this, or reports it, I didn't test.
- Access that would resolve it: the throwaway Chrome script of 1.2. If the request shows up, it is the browser's own, like `sw.js`, and not an app fault.

**U2 (still open). Stage A check 1. Whether current iPhones need `apple-mobile-web-app-capable` for the status bar style.**
- The spec now sets both tags and says that the need is unknown, so the implementer isn't blocked.
- Access that would resolve it: the app installed on the iPhone, which is AC-14.

**U3 (new). Stage A check 1. Whether `/finalize-track` can close a track in a second pull request after the first is merged.**
- Check: "Ship and after" relies on it. The skill lies outside the worktree I was told to stay in, so I didn't read it.
- The repo has no example of this. 3.5 was closed on its branch before merge (7b7f60d, then 0b481cf), and 1.1 and 2.1 by commits that sit directly on `main` (65a19dd, 50ce2d6).
- Access that would resolve it: reading that skill. If it can't, the same documents-only pull request can be made by hand.

## Confirmed by the reviewer

- C1 to C4 and R1 to R4 of pass 1 are fixed. R5 stays accepted.
- Every rewritten promise has a task, and every rewritten criterion can pass. The graph has no cycle, unknown id or shared file without a path.
- The recording rule can be met. With the fixture orbit of 2026-12-21, the first fitting pass over Lisbon is 2026-12-26 07:16 UTC if only the starting height counts, and 2026-12-29 06:27 UTC if the ISS must stay between 20° and 60° for all 3 minutes. 3.4 must recompute this with today's orbit.
- `#at` and `#from` work on the live site, up to 30 days ahead or back.
- The only app file loaded late is the desktop view, and Start shows if that fails.

Not checked: real phones, headless Chrome, the live site, WebKit bug 181849 and Safari's 7-day limit.

Verdict: PASS
