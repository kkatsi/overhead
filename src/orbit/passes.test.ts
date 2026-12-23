import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { FIRST_RISE, FIRST_SUNLIGHT, HERAKLION, L1, L2, VISIBLE_WINDOWS } from './fixtures'
import { issState, propagateAt } from './iss'
import { nextRise, nextSunlit, nextVisiblePass, nightSide, visibleUntil, type Pass } from './passes'
import { isIssSunlit, isSkyDark } from './sun'
import type { Observer } from './types'

const satrec = twoline2satrec(L1, L2)
const FROM = new Date('2026-12-22T00:00:00Z')
const MIDSUMMER = new Date('2026-06-15T00:00:00Z')

const TROMSO: Observer = { latDeg: 69.65, lonDeg: 18.96, heightKm: 0 }
const TORSHAVN: Observer = { latDeg: 62.01, lonDeg: -6.77, heightKm: 0 }
const LONGYEARBYEN: Observer = { latDeg: 78.22, lonDeg: 15.65, heightKm: 0 }
const SYDNEY: Observer = { latDeg: -33.87, lonDeg: 151.21, heightKm: 0 }

const [, SECOND_WINDOW, THIRD_WINDOW] = VISIBLE_WINDOWS

function expectWithin60s(actual: Date | undefined, expected: string) {
  expect(Math.abs(Number(actual) - Date.parse(expected))).toBeLessThanOrEqual(60_000)
}

function expectPass(pass: Pass | null, expected: (typeof VISIBLE_WINDOWS)[number]) {
  expectWithin60s(pass?.start, expected.start)
  expectWithin60s(pass?.peak, expected.peak)
  expectWithin60s(pass?.end, expected.end)
  expect(Math.abs(pass!.maxElDeg - expected.maxElDeg)).toBeLessThanOrEqual(1)
}

test('next visible pass matches Skyfield and skips a window under 60 s', () => {
  expectPass(nextVisiblePass(satrec, HERAKLION, FROM), SECOND_WINDOW)
})

test('a pass already under way starts now', () => {
  const from = new Date('2026-12-27T04:57:00Z')
  const pass = nextVisiblePass(satrec, HERAKLION, from)
  expect(pass?.start).toEqual(from)
  expectWithin60s(pass?.end, SECOND_WINDOW.end)
})

test('a pass with under 60 s left gives the next one', () => {
  const from = new Date('2026-12-27T04:58:00Z')
  expectPass(nextVisiblePass(satrec, HERAKLION, from), THIRD_WINDOW)
})

test('a pass that starts just before the search ends is reported whole', () => {
  const from = new Date('2026-12-26T04:57:00Z')
  expectPass(nextVisiblePass(satrec, HERAKLION, from, 1), SECOND_WINDOW)
})

test('returns null in Tromsø midsummer, where the ISS stays too low', () => {
  expect(nextVisiblePass(satrec, TROMSO, MIDSUMMER)).toBeNull()
})

test('returns null in Tórshavn midsummer, where the sky never gets dark', () => {
  expect(nextVisiblePass(satrec, TORSHAVN, MIDSUMMER)).toBeNull()
  expect(nextVisiblePass(satrec, TORSHAVN, FROM)).not.toBeNull()
})

test('nextRise matches Skyfield', () => {
  expectWithin60s(nextRise(satrec, HERAKLION, FROM)!, FIRST_RISE)
})

test('nextRise gives the following rise when the ISS is already up', () => {
  const up = new Date('2026-12-22T00:50:00Z')
  const rise = nextRise(satrec, HERAKLION, up)!
  expect(rise.getTime() - up.getTime()).toBeGreaterThan(60 * 60_000)
})

test('nextRise returns null in Longyearbyen', () => {
  expect(nextRise(satrec, LONGYEARBYEN, FROM)).toBeNull()
})

test('nextSunlit is now in sunlight, otherwise the end of the shadow', () => {
  expect(nextSunlit(satrec, FROM)).toEqual(FROM)
  expectWithin60s(nextSunlit(satrec, new Date('2026-12-22T18:00:00Z')), FIRST_SUNLIGHT)
})

function conditions(obs: Observer, time: number) {
  const at = new Date(time)
  const { elDeg, eciKm } = issState(satrec, obs, at)
  return { up: elDeg >= 0, dark: isSkyDark(obs, at), sunlit: isIssSunlit(eciKm, at) }
}

test.each([
  { cause: 'the ISS sets', obs: HERAKLION, from: '2026-12-22T04:09:00Z', ended: { up: false } },
  { cause: "the ISS enters Earth's shadow", obs: SYDNEY, from: '2026-12-23T10:25:00Z', ended: { sunlit: false } },
  { cause: 'the sky gets light', obs: HERAKLION, from: '2026-12-27T04:57:00Z', ended: { dark: false } },
])('visibleUntil ends when $cause', ({ obs, from, ended }) => {
  const visible = { up: true, dark: true, sunlit: true }
  const start = Date.parse(from)
  const end = visibleUntil(satrec, obs, new Date(from)).getTime()

  expect(end).toBeGreaterThan(start)
  for (let time = start; time < end; time += 1000) expect(conditions(obs, time)).toEqual(visible)
  expect(conditions(obs, end - 1000)).toEqual(visible)
  expect(conditions(obs, end)).toEqual({ ...visible, ...ended })
})

test('visibleUntil is now when the ISS is not visible, also where it never is', () => {
  expect(visibleUntil(satrec, HERAKLION, FROM)).toEqual(FROM)
  expect(visibleUntil(satrec, LONGYEARBYEN, FROM)).toEqual(FROM)
})

test('nightSide gives the whole night around now', () => {
  const at = new Date('2026-12-22T18:00:00Z')
  const sunlit = (time: number) => {
    const date = new Date(time)
    return isIssSunlit(propagateAt(satrec, date).position, date)
  }
  let start = at.getTime()
  while (!sunlit(start - 1000)) start -= 1000
  let end = at.getTime()
  while (!sunlit(end)) end += 1000

  const night = nightSide(satrec, at)
  expect(Math.abs(Number(night?.start) - start)).toBeLessThanOrEqual(10_000)
  expect(Math.abs(Number(night?.end) - end)).toBeLessThanOrEqual(10_000)
})

test('nightSide is null in sunlight, also where the orbit has no night', () => {
  const noNight = twoline2satrec(L1, `${L2.slice(0, 17)}180.0000${L2.slice(25)}`)
  expect(nightSide(satrec, FROM)).toBeNull()
  expect(nightSide(noNight, FROM)).toBeNull()
})
