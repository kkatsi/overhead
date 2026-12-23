import { expect, test } from 'vitest'
import { createFrameWatch } from './frame-watch'

type FrameWatch = ReturnType<typeof createFrameWatch>

/** Counts frames at a steady `fps` from `from` to `to` (ms), both included. Returns the last answer. */
function run(watch: FrameWatch, fps: number, from: number, to: number): boolean {
  let tooSlow = false
  const frames = Math.round(((to - from) * fps) / 1000)
  for (let i = 0; i <= frames; i++) tooSlow = watch.update(true, from + (i * 1000) / fps)
  return tooSlow
}

test.each([
  [30, true],
  [44, true],
  [45, false],
  [46, false],
  [60, false],
])('%s fps for 10 s is too slow: %s', (fps, tooSlow) => {
  expect(run(createFrameWatch(), fps, 5000, 15_000)).toBe(tooSlow)
})

test('a low frame rate is reported after 2 s, not before', () => {
  const watch = createFrameWatch()
  expect(run(watch, 40, 5000, 6975)).toBe(false)
  expect(watch.update(true, 7000)).toBe(true)
})

test('a slow spell after a good window is reported at the end of the next one', () => {
  const watch = createFrameWatch()
  expect(run(watch, 50, 0, 2000)).toBe(false)
  expect(run(watch, 40, 2025, 3975)).toBe(false)
  expect(watch.update(true, 4000)).toBe(true)
})

test('one 300 ms hiccup at 60 fps is not too slow', () => {
  const watch = createFrameWatch()
  expect(run(watch, 60, 0, 1000)).toBe(false)
  expect(run(watch, 60, 1300, 6300)).toBe(false)
})

test('a gap of more than 500 ms starts a new window', () => {
  const watch = createFrameWatch()
  run(watch, 40, 0, 1500)
  expect(run(watch, 40, 2100, 4075)).toBe(false)
  expect(watch.update(true, 4100)).toBe(true)
})

test('a gap of exactly 500 ms still counts', () => {
  const watch = createFrameWatch()
  run(watch, 40, 0, 1500)
  expect(watch.update(true, 2000)).toBe(true)
})

test('a pause in a slow spell starts a new window', () => {
  const watch = createFrameWatch()
  run(watch, 40, 0, 1500)
  expect(watch.update(false, 1525)).toBe(false)
  expect(run(watch, 40, 1550, 3525)).toBe(false)
  expect(watch.update(true, 3550)).toBe(true)
})

test('slow frames while paused are never too slow', () => {
  const watch = createFrameWatch()
  for (let time = 0; time <= 10_000; time += 100) expect(watch.update(false, time)).toBe(false)
})

test('once too slow, it stays too slow', () => {
  const watch = createFrameWatch()
  expect(run(watch, 30, 0, 2000)).toBe(true)
  expect(watch.update(false, 2016)).toBe(true)
  expect(watch.update(true, 9000)).toBe(true)
  expect(run(watch, 60, 9016, 15_016)).toBe(true)
})
