# Review: 3.7 Move the UI to Solid

Pass 1 at 1589428b5e78ea9c8cc364a2769faf5a1950c4a1. One fresh reader (`kk:spec-reviewer`), full sweep. Citations of
`spec.md` and `plan.md` lines refer to that commit.

## Applied

1. **Path scan**, `spec.md` AC-2: `src/ui/start.tsx` and `src/main.tsx` are now marked "(new)". The other four paths the
   scan listed need no change: a file that exists after `npm install`, two bare extensions, and `context/conventions.md`,
   which is named as out of scope.
2. **O1**, `spec.md` Interfaces. Before: "The day class uses Solid 2's array form:
   `class={['start', { day: props.state.day }]}`. `classList` no longer exists." After: "`classList` no longer exists."
3. **R1**, `plan.md` 1.2. Before: "against both builds." After: "against both builds, and against the new version on
   `npm run dev` for the Solid warnings in AC-8 (they exist only there; Chrome must accept the self-signed certificate)."
4. **R2**, `spec.md` Document changes. Before: "UI files that hold markup become `.tsx`." After: "UI files that hold
   markup, and `src/main.ts`, become `.tsx`." In `plan.md` 2.1, the proof also checks the old file names in Tasks 11 to 14.

## Blocker

None.

## Correction

**C1. Open question 1 is unanswered, and the plan already assumes the answer.** Stage A. **Open.**
- Check: read `spec.md:95-100` and `state.md` § Human approvals. The question is addressed to Kostas, and the approvals
  section is empty.
- AC-3 ("the only new packages") and 1.1's package and file list hold only if the answer is "no". A "yes" adds a DOM test
  environment, a fourth package and a test file.
- It does not fit the Correction definition exactly. I did not call it a Blocker because the plan is complete and
  consistent with the recommended answer, so implementation would not stop. In 3.1, B1 was a Blocker because tasks named
  the open questions as inputs, and here none does.
- The stated reason holds: the plugin README says DOM component tests need `jsdom` or `happy-dom`.
- Fix: get Kostas's answer and record it as a decision.

## Overspecified

**O1. The exact class expression.** Stage A, check 7. **Applied.**
- Check: `spec.md:46-47` prescribes `class={['start', { day: props.state.day }]}`. CHEATSHEET lines 559-561 also allow
  the object form, and nothing outside `start.tsx` can tell the difference.

## Recorded

**R1. 1.2's method names only the two builds, but part of AC-8 needs the dev server.** Stage A, check 2. **Applied.**
- Check: `plan.md` 1.2 says the script runs "against both builds". AC-8 (`spec.md:27-28`) says "the dev server shows no
  Solid warning". The cheat sheet lists these warnings under "Diagnostics (dev mode)", so a run against production builds
  would pass without testing anything.
- Cost if left: a dead reactive read could go unreported.

**R2. AC-10's proof cannot detect a missed `.ts` to `.tsx` rename.** Stage A, check 2; confirmed by grep. **Applied.**
- Check: the pattern is `No framework\|renderStart\|renderCamera\|plain DOM`. UI file names appear on plan lines 321,
  354, 370, 371, 383 and 395, and `src/main.ts` on lines 322 and 363. If all of them stayed `.ts`, the grep would still
  find nothing. The grep also misses the Tech Stack, Global Constraints and product spec edits.
- `spec.md:59` says "UI files that hold markup", which leaves `src/main.ts` in Tasks 11 and 12 unclear.
- Cost if left: a 3.2 implementer may create `camera.ts`, and JSX there fails to compile, so the error shows itself early.

## UNVERIFIABLE

**U1. Start on Safari and on both phones (AC-11).** Stage A, check 2.
- Reason: no phone or Safari run is possible from here, and `spec.md:74-75` lists both as not measured.
- What would resolve it: the iPhone and the Android phone in `/verify-track`, where the plan already puts it.

## Confirmed by the reader

- Every promise has a task or a named later step, every criterion can be evaluated and passed, and the task graph is
  sound. Headless Chrome has no `DeviceOrientationEvent.requestPermission`, so the AC-6 script must define a fake one.
- The proofs of AC-2 and AC-10 can pass, and AC-1 needs no DOM: 159 tests and the typecheck passed on the trial copy.
- An unchanged notice is not rewritten (`insertExpression` in `@solidjs/web`), which covers AC-7.
- The spec's claims about Solid 2.0.6 and plugin 3.0.1 hold. CI ran Node v22.24.0, and the plugin needs 22.12 or later.
- Quotations match their sources, and the new dependencies are authorised by roadmap row 3.7.
- Not checked by the reader: the JS sizes and the focus result in "What was measured". Task 1.2 measures them again.

Verdict: FAIL
