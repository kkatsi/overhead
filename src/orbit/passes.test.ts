import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { FIRST_RISE, FIRST_SUNLIGHT, HERAKLION, L1, L2, VISIBLE_WINDOWS } from './fixtures'
import { nextRise, nextSunlit, nextVisiblePass, type Pass } from './passes'
import type { Observer } from './types'

const satrec = twoline2satrec(L1, L2)
const FROM = new Date('2026-12-22T00:00:00Z')
const MIDSUMMER = new Date('2026-06-15T00:00:00Z')

const TROMSO: Observer = { latDeg: 69.65, lonDeg: 18.96, heightKm: 0 }
const TORSHAVN: Observer = { latDeg: 62.01, lonDeg: -6.77, heightKm: 0 }
const LONGYEARBYEN: Observer = { latDeg: 78.22, lonDeg: 15.65, heightKm: 0 }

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
