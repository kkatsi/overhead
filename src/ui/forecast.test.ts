import { twoline2satrec } from 'satellite.js'
import { beforeEach, expect, test, vi } from 'vitest'
import { HERAKLION, L1, L2 } from '../domain/orbit/fixtures'
import { issState } from '../domain/orbit/iss'
import { nextRise, nextVisiblePass, visibleUntil } from '../domain/orbit/passes'
import { placeName, type Places } from '../domain/orbit/places'
import { createForecast } from './forecast'

vi.mock('../domain/orbit/passes', async (importOriginal) => {
  const real = await importOriginal<typeof import('../domain/orbit/passes')>()
  return {
    ...real,
    nextVisiblePass: vi.fn(real.nextVisiblePass),
    nextRise: vi.fn(real.nextRise),
    visibleUntil: vi.fn(real.visibleUntil),
  }
})
vi.mock('../domain/orbit/places', async (importOriginal) => {
  const real = await importOriginal<typeof import('../domain/orbit/places')>()
  return { ...real, placeName: vi.fn(real.placeName) }
})

const satrec = twoline2satrec(L1, L2)
const FRAME = 100
const MINUTE = 60_000
/** The ISS is below the horizon at first, and visible at VISIBLE. */
const BELOW = new Date('2026-12-27T04:40:00Z')
const VISIBLE = new Date('2026-12-27T04:57:00Z')

const square = (name: string, west: number, east: number): Places['features'][number] => ({
  name,
  kind: 'land',
  rings: [[[west, -90], [east, -90], [east, 90], [west, 90], [west, -90]]],
})
const PLACES: Places = { features: [square('West', -180, 0), square('East', 0, 180)] }

const iss = issState(satrec, HERAKLION, BELOW)
const west = { ...iss, latDeg: 10, lonDeg: -20 }
const east = { ...iss, latDeg: 10, lonDeg: 20 }

const after = (from: Date, ms: number) => new Date(from.getTime() + ms)

beforeEach(() => {
  vi.clearAllMocks()
})

test('two minutes of frames predict twice and look up the place once per second', () => {
  const forecast = createForecast(satrec, HERAKLION)
  for (let ms = 0; ms < 2 * MINUTE; ms += FRAME) forecast(after(BELOW, ms), iss, 'below', PLACES)
  expect(nextVisiblePass).toHaveBeenCalledTimes(2)
  expect(nextRise).toHaveBeenCalledTimes(2)
  expect(visibleUntil).not.toHaveBeenCalled()
  expect(placeName).toHaveBeenCalledTimes(120)
})

test('a mode change predicts once more, and the next minute counts from there', () => {
  const forecast = createForecast(satrec, HERAKLION)
  const start = after(VISIBLE, -MINUTE / 2)
  for (let ms = 0; ms < MINUTE; ms += FRAME) {
    forecast(after(start, ms), iss, ms < MINUTE / 2 ? 'notVisible' : 'visible', PLACES)
  }
  expect(nextVisiblePass).toHaveBeenCalledTimes(2)
  expect(nextRise).toHaveBeenCalledTimes(2)
  expect(visibleUntil).toHaveBeenCalledTimes(1)
  expect(placeName).toHaveBeenCalledTimes(60)
})

test('the prediction holds the pass, the rise and, only when visible, the end', () => {
  const forecast = createForecast(satrec, HERAKLION)
  expect(forecast(BELOW, iss, 'below', null)).toEqual({
    place: null,
    pass: nextVisiblePass(satrec, HERAKLION, BELOW),
    rise: nextRise(satrec, HERAKLION, BELOW),
    visibleUntil: null,
  })
  expect(forecast(VISIBLE, iss, 'visible', null)).toEqual({
    place: null,
    pass: nextVisiblePass(satrec, HERAKLION, VISIBLE),
    rise: nextRise(satrec, HERAKLION, VISIBLE),
    visibleUntil: visibleUntil(satrec, HERAKLION, VISIBLE),
  })
  expect(forecast(after(VISIBLE, FRAME), iss, 'below', null).visibleUntil).toBeNull()
})

test('the place follows the ISS each second, and appears once the places arrive', () => {
  const forecast = createForecast(satrec, HERAKLION)
  const placeAt = (ms: number, state: typeof iss, places: Places | null) =>
    forecast(after(BELOW, ms), state, 'below', places).place
  expect(placeAt(0, west, null)).toBeNull()
  expect(placeAt(FRAME, west, PLACES)).toBe('West')
  expect(placeAt(2 * FRAME, east, PLACES)).toBe('West')
  expect(placeAt(FRAME + 1000, east, PLACES)).toBe('East')
})
