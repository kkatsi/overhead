import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { enuFromAzEl, poseFromEuler } from '../../domain/ar/pose'
import { project } from '../../domain/ar/project'
import { HERAKLION, L1, L2, VISIBLE_WINDOWS } from '../../domain/orbit/fixtures'
import { issState } from '../../domain/orbit/iss'
import { aimPoint, LENS_RADIUS_PX } from '../../domain/view'
import { calloutShape, cardFits, cardRoom, edgePoint, trailPoints } from './overlay-layout'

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

// The close button ends at 64 px.
test.each([
  ['a tall card in landscape pushes the bar to its left', { left: 500, top: 40 }, 844, 390, 352],
  ['a card just within 8 px of the bar still does', { left: 500, top: 72 }, 844, 390, 352],
  ['a low card in landscape leaves the bar alone', { left: 500, top: 73 }, 844, 390, null],
  ['no card in portrait moves the bar', { left: 16, top: 40 }, 390, 844, null],
])('%s', (_case, card, w, h, room) => {
  expect(cardRoom(card, w, h, 64)).toBe(room)
})

test('the callout hangs on the right in portrait, and beside the ring in landscape', () => {
  expect(calloutShape(aimPoint(390, 844), 390, 844).style).toMatchObject({ right: '16px' })
  const { style } = calloutShape(aimPoint(844, 390), 844, 390)
  expect(parseFloat(style.left!)).toBeGreaterThan(aimPoint(844, 390).x + LENS_RADIUS_PX)
})

test.each([
  [390, 844],
  [844, 390],
])('at %s × %s the leader runs from the edge of the ring to the dot', (w, h) => {
  const icon = aimPoint(w, h)
  const { leader, dot } = calloutShape(icon, w, h)
  const [x, y, bendX, bendY, endX] = leader.match(/-?[\d.]+/g)!.map(Number)
  expect(Math.hypot(x! - icon.x, y! - icon.y)).toBeCloseTo(LENS_RADIUS_PX, 6)
  expect([bendX, bendY, endX]).toEqual([dot.x - 36, dot.y, dot.x])
})
