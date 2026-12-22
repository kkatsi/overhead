import { expect, test } from 'vitest'
import { enuFromAzEl, poseFromEuler } from './pose'
import { focalPx, project } from './project'

const W = 390
const H = 844
const TEN_DEG_PX = focalPx(W, H) * Math.tan((10 * Math.PI) / 180)
const uprightNorth = poseFromEuler(0, 90, 0, 0)

function expectWithin1px(actual: number, expected: number) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1)
}

test('upright phone facing north centres a target at az 0 el 0', () => {
  const p = project(enuFromAzEl(0, 0), uprightNorth, W, H)
  expectWithin1px(p.x, 195)
  expectWithin1px(p.y, 422)
  expect(p.onScreen).toBe(true)
})

test('target 10° east lands right of centre by f·tan(10°)', () => {
  const p = project(enuFromAzEl(10, 0), uprightNorth, W, H)
  expectWithin1px(p.x, 195 + TEN_DEG_PX)
  expectWithin1px(p.y, 422)
})

test('target behind is off screen with an edge angle', () => {
  const p = project(enuFromAzEl(180, 0), uprightNorth, W, H)
  expect(p.onScreen).toBe(false)
  expect(Number.isFinite(p.edgeAngleDeg)).toBe(true)
})

test('edge angle points towards the target: 0 is right, 90 is up', () => {
  expect(project(enuFromAzEl(90, 0), uprightNorth, W, H).edgeAngleDeg).toBeCloseTo(0)
  expect(project(enuFromAzEl(0, 60), uprightNorth, W, H).edgeAngleDeg).toBeCloseTo(90)
})

test.each([
  ['right', 30, 0],
  ['left', -30, 0],
  ['top', 0, 40],
  ['bottom', 0, -40],
])('target in front but past the %s edge is off screen', (_edge, az, el) => {
  expect(project(enuFromAzEl(az, el), uprightNorth, W, H).onScreen).toBe(false)
})

test('zenith target projects to centre when phone points up', () => {
  const p = project(enuFromAzEl(0, 90), poseFromEuler(0, 180, 0, 0), W, H)
  expectWithin1px(p.x, 195)
  expectWithin1px(p.y, 422)
  expect(p.onScreen).toBe(true)
})

test.each([
  ['left', poseFromEuler(90, 0, -90, 90)],
  ['right', poseFromEuler(-90, 0, 90, 270)],
])('landscape rotates screen axes, phone top to the %s', (_side, pose) => {
  const east = project(enuFromAzEl(10, 0), pose, H, W)
  expectWithin1px(east.x, 422 + TEN_DEG_PX)
  expectWithin1px(east.y, 195)

  const above = project(enuFromAzEl(0, 10), pose, H, W)
  expectWithin1px(above.x, 422)
  expectWithin1px(above.y, 195 - TEN_DEG_PX)
})

test('focal length follows the long side', () => {
  expect(focalPx(844, 390)).toBe(focalPx(390, 844))
  expectWithin1px(focalPx(390, 844), 662.4)
})
