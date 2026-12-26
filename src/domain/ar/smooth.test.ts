import { expect, test } from 'vitest'
import { dot, poseFromEuler, type Pose, type Vec3 } from './pose'
import { createPoseSmoother } from './smooth'

const DEG = 180 / Math.PI

function uprightFacing(headingDeg: number): Pose {
  return poseFromEuler(360 - headingDeg, 90, 0, 0)
}

function angleBetween(a: Vec3, b: Vec3): number {
  return Math.acos(Math.min(1, dot(a, b))) * DEG
}

test('smoothing does not swing on heading wrap', () => {
  const smooth = createPoseSmoother()
  for (const heading of [358, 359, 0, 1]) {
    const [east, north] = smooth(uprightFacing(heading)).forward
    const fromNorth = Math.atan2(east, north) * DEG
    expect(fromNorth).toBeGreaterThanOrEqual(-4)
    expect(fromNorth).toBeLessThanOrEqual(3)
  }
})

test('converges within 30 frames to a held pose', () => {
  const smooth = createPoseSmoother()
  smooth(uprightFacing(0))
  const held = uprightFacing(30)
  let last = smooth(held)
  expect(angleBetween(last.forward, held.forward)).toBeGreaterThan(20)
  for (let frame = 2; frame <= 30; frame++) last = smooth(held)
  expect(angleBetween(last.forward, held.forward)).toBeLessThan(0.5)
})

test('phone roll is smoothed too', () => {
  const smooth = createPoseSmoother()
  smooth(poseFromEuler(0, 90, 0, 0))
  const rolled = poseFromEuler(0, 90, 0, 30)
  expect(angleBetween(smooth(rolled).up, rolled.up)).toBeGreaterThan(20)
})

test('output axes stay orthonormal', () => {
  const smooth = createPoseSmoother()
  for (let i = 0; i <= 30; i++) {
    const { forward, up, right } = smooth(poseFromEuler(-3 * i, 90 + 2 * i, i, 0))
    for (const axis of [forward, up, right]) {
      expect(Math.abs(Math.hypot(...axis) - 1)).toBeLessThan(1e-6)
    }
    expect(Math.abs(dot(forward, up))).toBeLessThan(1e-6)
    expect(Math.abs(dot(forward, right))).toBeLessThan(1e-6)
    expect(Math.abs(dot(up, right))).toBeLessThan(1e-6)
  }
})
