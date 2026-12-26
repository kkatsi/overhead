import { expect, test } from 'vitest'
import { lensUv } from './lens-uv'

const UPRIGHT = { w: 400, h: 800 }
const TURNED = { w: 800, h: 400 }

// Cover draws these pictures at 600 × 800, 400 × 1600 and 800 × 600 CSS px.
test.each([
  ['the centre', 200, 400, { w: 1200, h: 1600 }, UPRIGHT, 0.5, 0.5, 1 / 600, 1 / 800],
  ['a point off the centre, sides cropped', 100, 200, { w: 1200, h: 1600 }, UPRIGHT, 1 / 3, 0.25, 1 / 600, 1 / 800],
  ['the corner, sides cropped', 0, 0, { w: 1200, h: 1600 }, UPRIGHT, 1 / 6, 0, 1 / 600, 1 / 800],
  ['a point off the picture', -400, 400, { w: 1200, h: 1600 }, UPRIGHT, -0.5, 0.5, 1 / 600, 1 / 800],
  ['a point off the centre, top and bottom cropped', 100, 200, { w: 500, h: 2000 }, UPRIGHT, 0.25, 0.375, 1 / 400, 1 / 1600],
  ['a point off the centre in landscape', 200, 100, { w: 1600, h: 1200 }, TURNED, 0.25, 1 / 3, 1 / 800, 1 / 600],
])('lens finds %s in the camera picture', (_case, x, y, video, screen, u, v, du, dv) => {
  const uv = lensUv({ x, y }, video, screen)
  expect(uv.u).toBeCloseTo(u, 6)
  expect(uv.v).toBeCloseTo(v, 6)
  expect(uv.du).toBeCloseTo(du, 6)
  expect(uv.dv).toBeCloseTo(dv, 6)
})
