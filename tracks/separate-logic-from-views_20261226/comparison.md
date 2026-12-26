# Comparison with the baseline

The scripts are in the main checkout's git-ignored folder `.worktrees/comparison`. `baseline` there is a detached worktree of commit 437ce87. Run them from that folder, after `npm run build` in this branch's worktree (`$W`):

```sh
node looks.mjs $W/dist     # AC-8: DOM and screenshot of 57 states, about 40 s. A second argument filters by name
node acts.mjs $W/dist      # AC-9: 23 behaviours, about 30 s
node dev.mjs $W            # AC-10: uncaught errors and console warnings on the dev server, about 40 s
```

`--record` in place of the path stores the baseline's results again.

**How it works.** Headless Chrome with a fixed clock and frame time, a fixed orbit, a set place and phone direction, a still camera picture, and a log of every permission request, camera stop and vibration. The states are listed in `lib.mjs`.

**Tolerance.** Numbers in the DOM are rounded to 4 decimals. Pictures may differ by at most 30 of 255 at any point and 0.15 on average, because Chrome draws gradients and text edges a little differently each time. A state that differs is tried three times.

**Not covered.** Safari, real sensors and the real YouTube player. AC-13 covers the phones.

## Proof that it works

2026-12-26: the baseline against itself is the same in 57 of 57 states and 23 of 23 behaviours, with no uncaught error and no console warning. With one word changed in the baseline's build ("off-screen" to "offscreen"), the state that shows it is reported and five others are not.

Baseline build: main JS file 106.12 kB, 43.31 kB compressed.

## Results

2026-12-26, after 4.1 and 4.2: 57 of 57 states and 23 of 23 behaviours are the same as in the baseline. The dev server shows no uncaught error and no warning in any state. Earlier runs, after each task, caught three things that were then fixed: a degree sign a quarter of a pixel off, 7 kB of extra Solid code from one spread, and an order of attributes that means nothing (the script now ignores it).

`noMotionBelow` and its siblings sometimes differ by a faint background shade. The baseline's own build does the same, so a repeat decides.
