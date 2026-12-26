import { expect, test } from 'vitest'
import { calloutText, issLabel, statusText } from './camera-text'

test.each([
  [{ code: 'compassUnsure', accuracyDeg: 34.6 }, null, '± 35° UNSURE'],
  [{ code: 'compassUnsure', accuracyDeg: null }, null, 'COMPASS UNSURE'],
  [{ code: 'noCamera' }, null, 'NO CAMERA · DRAWN SKY'],
  [{ code: 'below' }, '↓', 'BELOW THE HORIZON'],
  [{ code: 'notVisible' }, '○', 'NOT VISIBLE'],
  [{ code: 'locked' }, '●', 'LOCKED'],
] as const)('%o reads as %s %s', (status, mark, text) => {
  expect(statusText(status)).toEqual({ mark, text })
})

const ISS = { altKm: 417.2, rangeKm: 8726.8, speedKmS: 7.66 }

test('the callout gives the height and speed, or the way through the Earth', () => {
  expect(calloutText(ISS, { mode: 'visible' }, 'en-GB')).toEqual({ distance: '417 km up', detail: '27,600 km/h' })
  expect(calloutText(ISS, { mode: 'below' }, 'en-GB')).toEqual({ distance: '8,727 km', detail: 'through the Earth' })
})

test.each([
  ['visible', null, 'International Space Station'],
  ['notVisible', 'daylight', 'International Space Station, not visible'],
  ['notVisible', 'shadow', 'International Space Station'],
  ['below', null, 'International Space Station, below the horizon'],
] as const)('a screen reader calls it, when %s (%s): %s', (mode, notVisibleReason, label) => {
  expect(issLabel({ mode, notVisibleReason })).toBe(label)
})
