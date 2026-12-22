import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { HERAKLION, L1, L2, REF } from './fixtures'
import { issState } from './iss'
import { isIssSunlit, isSkyDark, sunElevationDeg } from './sun'

const satrec = twoline2satrec(L1, L2)

test('sunElevationDeg is within 1 degree at midsummer noon', () => {
  const elDeg = sunElevationDeg(HERAKLION, new Date('2026-06-21T10:24:00Z'))
  expect(Math.abs(elDeg - 78.1)).toBeLessThanOrEqual(1)
})

test('isSkyDark is true at night and false at midday', () => {
  expect(isSkyDark(HERAKLION, new Date('2026-12-22T22:00:00Z'))).toBe(true)
  expect(isSkyDark(HERAKLION, new Date('2026-12-22T10:30:00Z'))).toBe(false)
})

test.each(REF)('isIssSunlit matches Skyfield at $at', (ref) => {
  const at = new Date(ref.at)
  expect(isIssSunlit(issState(satrec, HERAKLION, at).eciKm, at)).toBe(ref.sunlit)
})
