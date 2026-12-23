import { expect, test } from 'vitest'
import type { Projection } from '../ar/project'
import type { IssState } from '../orbit/types'
import { aimPoint, deriveView, LENS_RADIUS_PX } from './view'

const W = 390
const H = 844
const AIM = aimPoint(W, H)

function issAt(elDeg: number): IssState {
  return {
    azDeg: 0,
    elDeg,
    rangeKm: 1000,
    latDeg: 35,
    lonDeg: 25,
    altKm: 420,
    speedKmS: 7.66,
    eciKm: { x: 6790, y: 0, z: 0 },
  }
}

function targetAt(x: number, y: number, onScreen = true): Projection {
  return { x, y, onScreen, edgeAngleDeg: 0 }
}

function viewWith(accuracyDeg: number | null, target = targetAt(AIM.x, AIM.y)) {
  return deriveView(issAt(30), true, true, target, accuracyDeg, W, H)
}

test.each([
  { elDeg: 30, skyDark: true, sunlit: true, mode: 'visible', reason: null },
  { elDeg: 0, skyDark: true, sunlit: true, mode: 'visible', reason: null },
  { elDeg: 30, skyDark: false, sunlit: true, mode: 'notVisible', reason: 'daylight' },
  { elDeg: 30, skyDark: false, sunlit: false, mode: 'notVisible', reason: 'daylight' },
  { elDeg: 30, skyDark: true, sunlit: false, mode: 'notVisible', reason: 'shadow' },
  { elDeg: -0.1, skyDark: true, sunlit: true, mode: 'below', reason: null },
  { elDeg: -30, skyDark: false, sunlit: false, mode: 'below', reason: null },
])(
  'el $elDeg, dark sky $skyDark, sunlit $sunlit is $mode ($reason)',
  ({ elDeg, skyDark, sunlit, mode, reason }) => {
    const view = deriveView(issAt(elDeg), skyDark, sunlit, targetAt(0, 0), 10, W, H)
    expect(view.mode).toBe(mode)
    expect(view.notVisibleReason).toBe(reason)
  },
)

test.each([
  [0, 88],
  [5, 88],
  [12, 140.8],
  [24, 150],
  [90, 150],
  [120, 150],
  [180, 150],
  [Infinity, 150],
  [null, 150],
])('accuracy %s gives a ring of about %s px', (accuracyDeg, radius) => {
  expect(viewWith(accuracyDeg).ringRadiusPx).toBeCloseTo(radius, 1)
})

test.each([
  [W, H, 195, 360.4],
  [H, W, 253.2, 195],
  [390, 664, 195, 258],
  [375, 553, 187.5, 147],
])('aim point on a %s×%s screen is clear of the card', (w, h, x, y) => {
  expect(aimPoint(w, h).x).toBeCloseTo(x, 1)
  expect(aimPoint(w, h).y).toBeCloseTo(y, 1)
})

test.each([5, 12, 24, null])('lock follows the lens, not the ring, at accuracy %s', (accuracyDeg) => {
  const inside = targetAt(AIM.x + LENS_RADIUS_PX - 1, AIM.y)
  const outside = targetAt(AIM.x + LENS_RADIUS_PX + 1, AIM.y)
  const diagonal = targetAt(AIM.x + 60, AIM.y + 60)
  expect(viewWith(accuracyDeg, inside).locked).toBe(true)
  expect(viewWith(accuracyDeg, outside).locked).toBe(false)
  expect(viewWith(accuracyDeg, diagonal).locked).toBe(false)
})

test('a target that is off screen never locks', () => {
  expect(viewWith(5, targetAt(AIM.x, AIM.y, false)).locked).toBe(false)
})

test.each([
  [20, false],
  [20.1, true],
  [Infinity, true],
  [null, false],
])('accuracy %s sets showCalibrate to %s', (accuracyDeg, expected) => {
  expect(viewWith(accuracyDeg).showCalibrate).toBe(expected)
})
