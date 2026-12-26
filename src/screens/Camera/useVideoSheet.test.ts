import { expect, test } from 'vitest'
import { dragCloses } from './useVideoSheet'

test.each([
  ['a long, slow drag', 121, 2000, true],
  ['a drag that stops short', 120, 2000, false],
  ['a quick flick', 40, 60, true],
  ['the same way, slowly', 40, 80, false],
  ['a twitch', 24, 1, false],
  ['a drag upwards', -200, 100, false],
])('%s: closes %s', (_case, distancePx, ms, closes) => {
  expect(dragCloses(distancePx, ms)).toBe(closes)
})
