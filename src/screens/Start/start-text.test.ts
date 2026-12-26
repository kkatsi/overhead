import { expect, test } from 'vitest'
import { startClock, startHeadline, startIntro } from './start-text'

test('names the place under the space station', () => {
  const headline = (place: string) =>
    startHeadline({ distanceKm: null, place }, 'en-GB')
  expect(headline('the South Atlantic Ocean')).toBe(
    'The space station is over the South Atlantic Ocean right now.',
  )
  expect(headline('Greece')).toBe('The space station is over Greece right now.')
})

test('asks where it is without a location or the map', () => {
  expect(startHeadline({ distanceKm: null, place: null }, 'en-GB')).toBe(
    'Where is the space station right now?',
  )
})

test('gives the distance when there is one, also when the place is known', () => {
  const headline = (locale: string) =>
    startHeadline({ distanceKm: 1240, place: 'Greece' }, locale)
  expect(headline('en-GB')).toBe('The space station is 1,240 km away.')
  expect(headline('en-US')).toBe('The space station is 771 mi away.')
})

const NOON = new Date(2026, 11, 26, 12, 5)

test('the clock says LIVE only with an orbit', () => {
  expect(startClock({ now: NOON, orbit: 'loading' })).toBe('12:05')
  expect(startClock({ now: NOON, orbit: 'ready' })).toBe('LIVE · 12:05')
})

test('only by day, the intro warns that you cannot see it', () => {
  expect(startIntro({ day: true })).toContain("In daylight you can't see it")
  expect(startIntro({ day: false })).not.toContain('daylight')
})
