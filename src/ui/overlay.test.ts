import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { enuFromAzEl, poseFromEuler } from '../domain/ar/pose'
import { project } from '../domain/ar/project'
import { HERAKLION, L1, L2, VISIBLE_WINDOWS } from '../domain/orbit/fixtures'
import { issState } from '../domain/orbit/iss'
import { cardFits, edgePoint, lensUv, parsePreview, parseTarget, trailPoints } from './overlay'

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

const TODAY = new Date('2026-12-23T12:00:00Z')

test('preview reads a time and a place', () => {
  expect(parsePreview('#at=2026-12-27T04:57:00Z&from=78.22,-15.65', TODAY)).toEqual({
    at: new Date('2026-12-27T04:57:00Z'),
    from: { latDeg: 78.22, lonDeg: -15.65, heightKm: 0 },
  })
})

test('preview reads one without the other', () => {
  expect(parsePreview('#at=2026-12-27T04:57:00Z', TODAY).from).toBeNull()
  expect(parsePreview('#from=0,0', TODAY)).toEqual({
    at: null,
    from: { latDeg: 0, lonDeg: 0, heightKm: 0 },
  })
})

test.each([
  ['no hash', ''],
  ['an empty hash', '#'],
  ['empty values', '#at=&from='],
  ['a time that is not one', '#at=tomorrow'],
  ['a time more than 30 days ahead', '#at=2027-01-22T12:00:01Z'],
  ['a time more than 30 days back', '#at=2026-11-23T11:59:59Z'],
  ['one number', '#from=10'],
  ['a word', '#from=here,10'],
  ['a latitude above 90', '#from=90.1,10'],
  ['a longitude below -180', '#from=10,-180.1'],
])('preview ignores %s', (_case, hash) => {
  expect(parsePreview(hash, TODAY)).toEqual({ at: null, from: null })
})

test('preview reaches exactly 30 days', () => {
  expect(parsePreview('#at=2027-01-22T12:00:00Z', TODAY).at).not.toBeNull()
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
  const point = edgePoint(angle, w, h, null)
  expect(point.x).toBeCloseTo(x, 0)
  expect(point.y).toBeCloseTo(y, 0)
})

test.each([
  ['down to the label above the card', 390, 844, -90, { left: 16, top: 600 }, 195, 518],
  ['right on a short screen', 375, 553, 0, { left: 12, top: 400 }, 329, 147],
  ['2° above right on a short screen', 375, 553, 2, { left: 12, top: 400 }, 329, 142],
  ['10° above right on a short screen', 375, 553, 10, { left: 12, top: 400 }, 329, 122],
  ['up on a short screen', 375, 553, 90, { left: 12, top: 400 }, 187.5, 115],
  ['right, beside the card', 667, 375, 0, { left: 348, top: 60 }, 308, 187.5],
  ['2° above right, beside the card', 667, 375, 2, { left: 348, top: 60 }, 308, 183.8],
  ['10° above right, beside the card', 667, 375, 10, { left: 348, top: 60 }, 308, 168.5],
  ['right, far from the card', 844, 390, 0, { left: 514, top: 60 }, 464.2, 195],
])('edge arrow with a card: %s', (_case, w, h, angle, card, x, y) => {
  const point = edgePoint(angle, w, h, card)
  expect(point.x).toBeCloseTo(x, 0)
  expect(point.y).toBeCloseTo(y, 0)
})

test.each([
  ['under the callout', 390, 664, { left: 12, top: 457 }, true, true],
  ['over the callout', 390, 664, { left: 12, top: 456 }, true, false],
  ['under the ring', 390, 664, { left: 12, top: 398 }, false, true],
  ['over the ring', 390, 664, { left: 12, top: 397 }, false, false],
  ['beside the callout', 844, 390, { left: 514, top: 60 }, true, true],
  ['over the callout beside it', 740, 360, { left: 410, top: 60 }, true, false],
  ['beside the ring', 667, 375, { left: 348, top: 60 }, false, true],
  ['close to the top edge', 844, 390, { left: 514, top: 11 }, false, false],
  ['taller than the screen', 844, 330, { left: 514, top: -5 }, false, false],
])('a card %s at %s × %s fits or not', (_case, w, h, card, withCallout, expected) => {
  expect(cardFits(card, w, h, withCallout)).toBe(expected)
})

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
