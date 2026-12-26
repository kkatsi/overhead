import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { poseFromEuler } from '../../domain/ar/pose'
import { HERAKLION, L1, L2, VISIBLE_WINDOWS } from '../../domain/orbit/fixtures'
import { computeSky, type Target } from '../../domain/sky'
import { LENS_RADIUS_PX } from '../../domain/view'
import { computeFrame } from './camera-frame'

const now = new Date(VISIBLE_WINDOWS[1]!.start)

/** The frame while the camera points `right` degrees to the right of the ISS, or of the target. */
function frameAt(right: number, debugTarget: Target | null = null) {
  const input = { satrec: twoline2satrec(L1, L2), obs: HERAKLION, clock: () => now, debugTarget }
  const sky = computeSky(input)
  const pose = poseFromEuler(-(sky.iss.azDeg + right), 90 + sky.iss.elDeg, 0, 0)
  return computeFrame(input, sky, { pose, accuracyDeg: 8 }, 390, 844)
}

test('an ISS in front of the camera is in the middle of the screen', () => {
  const { projection, turn, accuracyDeg } = frameAt(0)
  expect(projection.onScreen).toBe(true)
  expect(projection.x).toBeCloseTo(195, 3)
  expect(projection.y).toBeCloseTo(422, 3)
  expect(turn.turnDeg).toBeCloseTo(0, 3)
  expect(accuracyDeg).toBe(8)
})

test('the trail leaves out what the ring covers', () => {
  const { projection, trail } = frameAt(0)
  expect(trail.length).toBeGreaterThan(0)
  for (const { x, y } of trail) {
    expect(Math.hypot(x - projection.x, y - projection.y)).toBeGreaterThan(LENS_RADIUS_PX)
  }
})

test('an ISS to the left is off screen, and the phone has to turn left', () => {
  const { projection, turn } = frameAt(90)
  expect(projection.onScreen).toBe(false)
  expect(turn.turnDeg).toBeLessThan(0)
})

test('a debug target has no trail', () => {
  const { trail, iss } = frameAt(0, { azDeg: 120, elDeg: 45 })
  expect(iss).toMatchObject({ azDeg: 120, elDeg: 45 })
  expect(trail).toEqual([])
})
