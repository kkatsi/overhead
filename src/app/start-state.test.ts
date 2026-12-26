import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import json from '../../public/places.json'
import { HERAKLION, L1, L2, REF } from '../domain/orbit/fixtures'
import type { Places } from '../domain/orbit/places'
import { startState } from './start-state'

const satrec = twoline2satrec(L1, L2)
const places = json as Places
const NOON = new Date(REF[2]!.at)
const NIGHT = new Date(REF[0]!.at)

test('without an orbit there is no state, and while it loads there is only the time', () => {
  expect(startState('failed', HERAKLION, places, NOON)).toBeNull()
  expect(startState('loading', null, places, NOON)).toEqual({
    orbit: 'loading',
    day: false,
    now: NOON,
    distanceKm: null,
    place: null,
  })
})

test('the distance needs a location, and the place needs the map', () => {
  const both = startState(satrec, HERAKLION, places, NOON)!
  expect(both.distanceKm).toBeCloseTo(REF[2]!.rangeKm, -1)
  expect(both.place).toEqual(expect.any(String))
  expect(startState(satrec, null, places, NOON)).toMatchObject({ distanceKm: null, place: both.place })
  expect(startState(satrec, HERAKLION, null, NOON)).toMatchObject({ place: null })
})

test('it is day only where you are known to be', () => {
  expect(startState('loading', HERAKLION, null, NOON)!.day).toBe(true)
  expect(startState('loading', HERAKLION, null, NIGHT)!.day).toBe(false)
  expect(startState('loading', null, null, NOON)!.day).toBe(false)
})

test('an orbit that cannot be computed counts as none', () => {
  expect(startState(twoline2satrec(L1, L2.replace('0006854', '9999999')), null, places, new Date('2036-01-01'))).toBeNull()
})
