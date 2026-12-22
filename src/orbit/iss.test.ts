import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { HERAKLION, L1, L2, REF } from './fixtures'
import { issState } from './iss'

const satrec = twoline2satrec(L1, L2)

function expectWithin(actual: number, expected: number, tolerance: number) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance)
}

test.each(REF)('issState matches Skyfield at $at', (ref) => {
  const iss = issState(satrec, HERAKLION, new Date(ref.at))
  expectWithin(iss.azDeg, ref.azDeg, 0.3)
  expectWithin(iss.elDeg, ref.elDeg, 0.3)
  expectWithin(iss.rangeKm, ref.rangeKm, 5)
  expectWithin(iss.latDeg, ref.latDeg, 0.2)
  expectWithin(iss.lonDeg, ref.lonDeg, 0.2)
  expectWithin(iss.altKm, ref.altKm, 2)
  expect(iss.speedKmS).toBeGreaterThan(7.6)
  expect(iss.speedKmS).toBeLessThan(7.7)
})

test('issState throws when the orbit can no longer be propagated', () => {
  const longDecayed = new Date('2040-12-22T00:00:00Z')
  expect(() => issState(satrec, HERAKLION, longDecayed)).toThrow('propagation failed')
})
