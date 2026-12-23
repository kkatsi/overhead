# Code review: phase-3.4-video-calibration-desktop_20261223

Two fresh readers over `git diff origin/main...HEAD`, first at bf2d6cc, then each over its own Blocker at ef1efcb. Local paths are
shortened, because this repo is public.

## Spec

Reader: `kk:diff-spec`. Round 1: 1 Blocker. Round 2: closed, no new Blocker.

**B1. Class 2 (delivered wrong): with `?target` in landscape, the video button stays moved left for a card that is no longer there.**
Closed by ef1efcb.
- **Where:** `src/ui/camera.tsx`, `cardRoom`, `fitCard` and `measureCard`.
- **Spec lines:** Rules, Video button: "Board place: 48 px round, at the right, level with Close and mirroring its margins." AC-10: "At 20° or
  below, or after "Skip for now", the normal view comes back."
- **What the code did:** the calibration card's position is stored in `corner`. With `?target`, `card()` is null, so once the hint went,
  `fitCard` returned early and `corner` was never cleared. The button and the chip stayed in the middle of the screen until the view closed.
  Before this diff no card was ever measured with `?target`, so the defect was new.
- **No probe:** the repo has no DOM test runner, and this needs real layout. It was run in headless Chrome against the dev server.
- **Round 2:** 24 cases (6 sizes, each with a target on screen, below, to the right, and no target), with a second hint and "Skip for now".
  bf2d6cc: 13 of 24 differ, all with `?target`. ef1efcb: 0 of 24.

| Case | At the start | Old, after the hint | Fixed, after the hint |
|---|---|---|---|
| Button, 667 × 375 | `599,20,647,68` | `292,20,340,68` | `599,20,647,68` |
| Button, 740 × 360 | `672,20,720,68` | `354,20,402,68` | `672,20,720,68` |
| Button, 844 × 330 | `776,20,824,68` | `458,20,506,68` | `776,20,824,68` |
| Arrow, target right, 390 × 844 | `312,383,376,447` | `267,367,331,431` | `312,383,376,447` |
| Arrow, target right, 320 × 600 | `242,204,306,268` | `-34,102,30,166` | `242,204,306,268` |

**Checked:** AC-1 to AC-18 against the code and tests, most of them again in the reader's own headless Chrome run. AC-1 with a throwaway probe
every 97 s over 24 h, within 10 s. AC-14 decoded with Apple Vision. All plan tasks marked `[x]` are in the diff. Decisions 1 to 9 are all
followed. AC-19 to AC-21 are checks by hand before merge. AC-22 belongs to `/ship-track`.

**Not checked:** real phones, Safari, a screen reader, safe-area insets, a pixel comparison with the boards, and turning the phone while the
hint shows.

## Standards

Reader: `kk:diff-standards`. Round 1: 1 Blocker. Round 2: closed, no new Blocker.

**B1. `Calibrate` takes a boolean prop that only shows or hides one part of its card.** Closed by 476d1aa.
- **Where:** `src/ui/calibrate.tsx`, prop `figure`. The only caller is `src/ui/camera.tsx`, fed by `CALIBRATE_FITS`.
- **Rule:** `conventions`, "Compose, don't configure": "A prop that only shows, hides, fills or rearranges one part (`showHeader`, …) is the
  signal: add a part, not a prop."
- **A compound part fits:** the repo already does this for the same problem, where `Card` gets `CameraNote` as a child.
- **Round 2:** `Calibrate` takes `tight`, `ref`, `onSkip` and `children`. `Figure8` is its own part, with an unchanged drawing. No caller was
  missed.

**Checked:** colours and tokens, Global Constraints, copy against the three boards, dependencies, pure code, keyboard and names, untrusted
data, view states, tests, leftovers. All pass.

**Not Blockers, with what would settle each**
- `window.matchMedia` in `src/main.tsx`: the rule says "browser APIs only in `src/device` and `src/ui`". The entry file already used several
  before this diff. Kostas saying whether the rule covers `main.tsx` would settle it.
- `calibrateFits` in `src/ui/overlay.ts` has no unit test, while its neighbour `cardFits` does. The "tested" rule names orbit, AR and state
  code only.
- `prd/README.md` marks 3.4 as Done while AC-19 to AC-21 are open. `/verify-track` before merge settles it.

**Not checked:** rendered screens, contrast, real phones.

Verdict: PASS
