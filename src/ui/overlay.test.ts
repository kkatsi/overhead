import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { enuFromAzEl, poseFromEuler } from '../ar/pose'
import { project } from '../ar/project'
import { HERAKLION, L1, L2, VISIBLE_WINDOWS } from '../orbit/fixtures'
import { issState } from '../orbit/iss'
import { edgePoint, parseTarget, trailPoints } from './overlay'

test.each([
  ['whole degrees', '?target=120,45', { azDeg: 120, elDeg: 45 }],
  ['decimals and a negative elevation', '?target=200.5,-12.25', { azDeg: 200.5, elDeg: -12.25 }],
  ['zeros', '?target=0,0', { azDeg: 0, elDeg: 0 }],
  ['the zenith', '?target=0,90', { azDeg: 0, elDeg: 90 }],
  ['the nadir', '?target=0,-90', { azDeg: 0, elDeg: -90 }],
  ['another parameter first', '?a=1&target=10,20', { azDeg: 10, elDeg: 20 }],
])('target with %s is read', (_case, search, expected) => {
  expect(parseTarget(search)).toEqual(expected)
})

test.each([
  ['no query', ''],
  ['no target', '?a=1'],
  ['an empty target', '?target='],
  ['one number', '?target=10'],
  ['three numbers', '?target=10,20,30'],
  ['no elevation', '?target=10,'],
  ['no azimuth', '?target=,10'],
  ['a blank azimuth', '?target=%20,10'],
  ['a word', '?target=north,10'],
  ['an infinite azimuth', '?target=Infinity,10'],
  ['an elevation above 90', '?target=10,90.1'],
  ['an elevation below -90', '?target=10,-90.1'],
])('target with %s is null', (_case, search) => {
  expect(parseTarget(search)).toBeNull()
})

const SIZE = 800
const satrec = twoline2satrec(L1, L2)
const now = new Date(VISIBLE_WINDOWS[1]!.start)
const iss = issAfter(0)

function issAfter(seconds: number) {
  return issState(satrec, HERAKLION, new Date(now.getTime() + seconds * 1000))
}

function facing(azDeg: number, elDeg: number) {
  return poseFromEuler(360 - azDeg, 90 + elDeg, 0, 0)
}

function projectedAfter(seconds: number, pose: ReturnType<typeof facing>) {
  const { azDeg, elDeg } = issAfter(seconds)
  const { x, y } = project(enuFromAzEl(azDeg, elDeg), pose, SIZE, SIZE)
  return { x, y }
}

test("trail has 12 points spaced 5 s apart and moves in the ISS's direction", () => {
  const pose = facing(iss.azDeg, iss.elDeg)
  const points = trailPoints(satrec, HERAKLION, pose, now, SIZE, SIZE)

  expect(points).toHaveLength(12)
  expect(points).toEqual(
    [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((s) => projectedAfter(s, pose)),
  )

  // The camera faces the ISS, so a rising azimuth moves right from the centre.
  const direction = Math.sign(issAfter(60).azDeg - iss.azDeg)
  const steps = points.map(({ x }, i) => (x - (points[i - 1]?.x ?? SIZE / 2)) * direction)
  expect(Math.min(...steps)).toBeGreaterThan(0)
})

test('trail leaves out the points that are off screen', () => {
  // The ISS starts 26° from the centre, so it crosses the edge at 32.5° during the minute.
  const direction = Math.sign(issAfter(60).azDeg - iss.azDeg)
  const pose = facing(iss.azDeg - 26 * direction, iss.elDeg)
  const points = trailPoints(satrec, HERAKLION, pose, now, SIZE, SIZE)

  expect(points).toEqual([5, 10, 15, 20, 25, 30, 35].map((s) => projectedAfter(s, pose)))
})

test.each([
  ['portrait, right', 390, 844, 0, 344, 360.4],
  ['portrait, up', 390, 844, 90, 195, 150],
  ['portrait, left', 390, 844, 180, 46, 360.4],
  ['portrait, down', 390, 844, -90, 195, 531.7],
  ['portrait, up and right', 390, 844, 45, 344, 211.4],
  ['landscape, right', 844, 390, 0, 464.2, 195],
  ['landscape, up', 844, 390, 90, 253.2, 108],
  ['landscape, left', 844, 390, 180, 92, 195],
  ['landscape, down', 844, 390, -90, 253.2, 302],
  ['landscape, down and left', 844, 390, -135, 146.2, 302],
])('edge arrow in %s sits on its box', (_case, w, h, angle, x, y) => {
  const point = edgePoint(angle, w, h)
  expect(point.x).toBeCloseTo(x, 0)
  expect(point.y).toBeCloseTo(y, 0)
})
