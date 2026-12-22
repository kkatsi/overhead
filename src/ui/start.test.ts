import { expect, test } from 'vitest'
import { startHeadline } from './start'

const LOADING = 'Where is the space station right now?'

test('names the place under the space station', () => {
  const headline = (place: string) =>
    startHeadline({ orbit: 'ready', distanceKm: null, place }, 'en-GB')
  expect(headline('the South Atlantic Ocean')).toBe(
    'The space station is over the South Atlantic Ocean right now.',
  )
  expect(headline('Greece')).toBe('The space station is over Greece right now.')
})

test('asks where it is while the orbit loads', () => {
  expect(startHeadline({ orbit: 'loading', distanceKm: null, place: null }, 'en-GB')).toBe(LOADING)
})

test('asks where it is with an orbit but neither a location nor the map', () => {
  expect(startHeadline({ orbit: 'ready', distanceKm: null, place: null }, 'en-GB')).toBe(LOADING)
})

test('says when no orbit can be had', () => {
  expect(startHeadline({ orbit: 'failed', distanceKm: null, place: null }, 'en-GB')).toBe(
    "Can't get the ISS orbit right now.",
  )
})

test('gives the distance when there is one, also when the place is known', () => {
  const headline = (locale: string) =>
    startHeadline({ orbit: 'ready', distanceKm: 1240, place: 'Greece' }, locale)
  expect(headline('en-GB')).toBe('The space station is 1,240 km away.')
  expect(headline('en-US')).toBe('The space station is 771 mi away.')
})
