import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { HERAKLION, L1, L2 } from './orbit/fixtures'
import { computeSky, type Target } from './sky'

const satrec = twoline2satrec(L1, L2)

function skyAt(at: string, debugTarget: Target | null = null) {
  return computeSky({ satrec, obs: HERAKLION, clock: () => new Date(at), debugTarget })
}

test.each([
  ['visible', '2026-12-27T04:57:00Z', 'visible', null, true, true],
  ['in daylight', '2026-12-22T07:21:30Z', 'notVisible', 'daylight', false, true],
  ["in Earth's shadow", '2026-12-22T00:50:00Z', 'notVisible', 'shadow', true, false],
  ['below the horizon', '2026-12-22T04:56:30Z', 'below', null, false, true],
])('the ISS is %s', (_case, at, mode, notVisibleReason, skyDark, sunlit) => {
  expect(skyAt(at)).toMatchObject({ mode, notVisibleReason, skyDark, sunlit, now: new Date(at) })
})

test('a debug target replaces only the direction', () => {
  const at = '2026-12-22T04:56:30Z'
  const { iss, mode } = skyAt(at, { azDeg: 120, elDeg: 45 })
  expect(iss).toEqual({ ...skyAt(at).iss, azDeg: 120, elDeg: 45 })
  expect(mode).toBe('notVisible')
})
