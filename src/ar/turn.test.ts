import { expect, test } from 'vitest'
import { poseFromEuler } from './pose'
import { turnAndTilt } from './turn'

/** Alpha runs counter-clockwise, so a phone facing `azDeg` has alpha −azDeg. */
const facing = (azDeg: number, betaDeg = 90) => poseFromEuler(-azDeg, betaDeg, 0, 0)

test.each([
  ['right', 0, 40, 40],
  ['left', 40, 0, -40],
  ['right across north', 350, 10, 20],
  ['left across north', 10, 350, -20],
  ['right, almost behind', 90, 269, 179],
  ['left, almost behind', 90, 271, -179],
])('upright phone turns the short way: %s', (_case, from, to, turnDeg) => {
  expect(turnAndTilt({ azDeg: to, elDeg: 0 }, facing(from)).turnDeg).toBeCloseTo(turnDeg)
})

test('a turn is never more than 180°', () => {
  for (let from = 0; from < 360; from += 15) {
    for (let to = 0; to < 360; to += 15) {
      const { turnDeg } = turnAndTilt({ azDeg: to, elDeg: 0 }, facing(from))
      expect(Math.abs(turnDeg)).toBeLessThanOrEqual(180)
    }
  }
})

test.each([
  ['upright, target above', 90, 30, 30],
  ['upright, target below', 90, -20, -20],
  ['tilted up past the target', 130, 30, -10],
  ['flat, camera down', 0, 30, 120],
  ['pointing straight up', 180, 30, -60],
])('tilt is the target elevation minus the camera elevation: %s', (_case, beta, elDeg, tiltDeg) => {
  expect(turnAndTilt({ azDeg: 0, elDeg }, facing(0, beta)).tiltDeg).toBeCloseTo(tiltDeg)
})

test.each([
  ['44° down', 46],
  ['46° down', 44],
  ['flat, camera down', 0],
  ['tipped past straight down', -5],
  ['44° up', 134],
  ['46° up', 136],
  ['pointing straight up', 180],
  ['tipped past straight up', 185],
])('turn keeps its direction near vertical: %s', (_case, beta) => {
  expect(turnAndTilt({ azDeg: 10, elDeg: 0 }, facing(350, beta)).turnDeg).toBeCloseTo(20)
})

test.each([
  ['up', 1, -90],
  ['down', -1, 90],
])('rounding past vertical is not NaN: %s', (_case, sign, tiltDeg) => {
  const pose = { ...facing(0), forward: [0, 0, sign * (1 + Number.EPSILON)] as [number, number, number] }
  expect(turnAndTilt({ azDeg: 0, elDeg: 0 }, pose).tiltDeg).toBeCloseTo(tiltDeg)
})
