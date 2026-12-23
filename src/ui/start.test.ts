import { expect, test } from 'vitest'
import { startHeadline } from './start'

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
