import { expect, test } from 'vitest'
import { loadingHeadline } from './app-text'

test('says what the app is waiting for', () => {
  expect(loadingHeadline('location')).toBe('Getting your location.')
  expect(loadingHeadline('orbit')).toBe('Getting the ISS orbit.')
})
