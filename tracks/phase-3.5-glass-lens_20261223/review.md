# Review: phase-3.5-glass-lens_20261223

Pass 2 at `5c5dc8d`, 2026-12-23 (pass 1 read `13ff6d6`). One fresh reader (`kk:spec-reviewer`): all of Stage A. Stage B covered only the
rewritten sections, the newly relied-on root mark and glass tokens, and U1 and U2. Pass 1's report is in this file's git history.

## Applied

None in this pass.

## Blockers

None.

## Corrections

**C1. Stage A, check 3, confirmed in Stage B (reason 1: AC-7, `spec.md:99`). The `createLens` interface can't tell a harmless wait from a fallback, and the new panel rule now depends on that difference.**
- Check: `spec.md:67` against `spec.md:28`, `:31` and `:99`. Output:
  - `:67`: "`draw` returns false when there is nothing to show: no picture yet, or a lost context."
  - `:28`: after a lost context the ring "stays plain until the camera view is opened again".
  - `:99`: "Whenever the plain ring replaces a lens that could not be used, `Camera` marks its root element".
  - `:31`: "While the lens works, no panel changes."
- In pass 1 this did not matter, because both cases only meant "show the plain ring". Now a lost context must mark the root for good, while "no picture yet" must not. `false` means both. The camera starts playing only after the view opens (`src/ui/camera.tsx:260-266`), so the first frames can have no picture.
- Cost: the obvious code (`false` means fallback) either flashes solid panels each time the view opens, or disables the lens for good before the first picture. The first is visible to users, and 2.3's proof could miss it, because it measures "while the lens works".
- Fix (author's choice): add a rule that "no picture yet" is not a fallback, so panels stay glass and nothing becomes permanent. Then say how a lost context is reported: `Camera` owns the canvas and can listen for `webglcontextlost`, or `draw` returns distinct values. Adding "the panels do not change while the view opens" to 2.3's proof would catch it.

**C2. Stage A, check 2. The iPhone slow-frame part of AC-11 can't fail.**
- Check: `spec.md:41-42`. Output: "On the iPhone in Low Power Mode, both also appear after about 2 s. If the lens stays on there, Safari no longer limits the frame rate: then the pull request says that slow frames are proved in Chrome only, and nothing else changes."
- The second sentence states a cause as fact. "The lens stays on" is also exactly what a fallback that is broken on the iPhone looks like. Both outcomes pass, so a real defect would ship with a pull request note blaming Safari. This is the only check of the "< 45 fps" fallback on a real phone, and the roadmap row asks for it on both.
- Stage B (reason 1): nothing in the repo would tell the two apart today. A grep for `fps`, `requestAnimationFrame` and `frame` in `debug.html` and `src/debug.ts` returns nothing.
- Fix: if the lens stays on, measure the page's frame rate on the iPhone first, for example through Safari's remote inspector. At 45 fps or more, the existing sentence applies. Below 45 fps, AC-11 fails.

## Overspecified

None.

## Recorded

**R1. Stage A, check 3.** AC-7 says "In every case of AC-6" the camera view's panels are solid. `spec.md:101` says that without a camera they stay glass unless reduced transparency is on. For `?nolens` or missing WebGL with the camera denied, the two disagree if read literally. The rule is the more specific text and gives its reason, so an implementer will follow it. Cost: a tester reading only AC-7 may report a false failure.

**R2. Stage A, check 3.** Reduced transparency is "read once, when the camera view opens" for the lens (`spec.md:97`), but the panels follow a live media query (`:99-100`). Turning the setting on while the camera view is open gives solid panels beside a working lens until the view is reopened. Cost: a rare, harmless mix.

**R3. Stage A, check 4.** The plan's Global Constraints define glass only as `blur(18px)` with a 78% tint, and `CLAUDE.md` applies them to every item. The solid variant is authorised by the product spec, so there is no violation. Task 3.1 limits its edit of that file to Task 15, so the Glass line won't mention the exception. Cost: a later reader of the constraints alone won't know about it.

## UNVERIFIABLE

**U1 (carried over). Stage A.** Whether a current iPhone caps animation at 30 fps in Low Power Mode. It can't be resolved from the repo, and `spec.md:50-52` still says "not checked on a current iPhone". Resolved by: the iPhone, in `/verify-track`, with a frame-rate reading (see C2).

**U2 (carried over). Stage B, reason 1.** Whether any Android setting makes Chrome report reduced transparency. Nothing new resolves it. `spec.md:116-117` states it as a limit, and `plan.md:32-33` sends Kostas to look. Resolved by: the Android phone.

## Confirmed

- **Pass 1 findings:** B1, B2, B3 and C1 are fixed, and R2 was applied.
- **Promise and mechanism:** each new promise has a task or belongs to `/verify-track`.
- **Graph:** labels, ids and edges are complete, there is no cycle, and tasks that share a file have a path between them.
- **The mark on `Camera`'s root can make all its panels solid.** Every glass panel takes its look from the `--glass-*` tokens, and the video sheet and the calibration card both render inside the root. There are two tint tokens, so overriding only `--glass-tint` would leave the sheet at 82%. 2.3's proof measures the sheet and would catch that.
- **The media query reaches the other screens,** which use the same class.

Not checked: no tests, build or browser were run. Text unchanged since pass 1 was not checked against the code again. The largest risk left is WebGL speed on
the real phones, which only AC-11 covers.

Verdict: FAIL
