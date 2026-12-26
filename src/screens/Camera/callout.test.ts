import { expect, test } from 'vitest'
import { aimPoint, LENS_RADIUS_PX } from '../../domain/view'
import { calloutShape } from './callout'

test('hangs on the right in portrait, and beside the ring in landscape', () => {
  expect(calloutShape(aimPoint(390, 844), 390, 844).side).toEqual({ right: 16 })
  const { side } = calloutShape(aimPoint(844, 390), 844, 390)
  expect((side as { left: number }).left).toBeGreaterThan(aimPoint(844, 390).x + LENS_RADIUS_PX)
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
