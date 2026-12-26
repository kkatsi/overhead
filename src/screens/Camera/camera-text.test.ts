import { expect, test } from 'vitest'
import { calloutText, issLabel, statusText } from './camera-text'

const FOUND = {
  calibrating: false,
  accuracyDeg: 8,
  camera: true,
  offScreen: false,
  mode: 'visible',
  locked: false,
} as const

test.each([
  ['nothing before it is locked', {}, null],
  ['a lock', { locked: true }, { mark: '●', text: 'LOCKED', accent: true }],
  ['an ISS below the horizon, even when locked', { mode: 'below', locked: true }, { mark: '↓', text: 'BELOW THE HORIZON' }],
  ['an ISS that cannot be seen, even when locked', { mode: 'notVisible', locked: true }, { mark: '○', text: 'NOT VISIBLE' }],
  ['nothing off screen', { mode: 'below', offScreen: true }, null],
  ['nothing before the first sky', { mode: null }, null],
  ['a missing camera first', { camera: false, offScreen: true, locked: true }, { text: 'NO CAMERA · DRAWN SKY' }],
  ['an unsure compass before all else', { calibrating: true, camera: false, accuracyDeg: 34.6 }, { text: '± 35° UNSURE' }],
  ['an invalid compass without a number', { calibrating: true, accuracyDeg: Infinity }, { text: 'COMPASS UNSURE' }],
  ['a compass that gives no accuracy without a number', { calibrating: true, accuracyDeg: null }, { text: 'COMPASS UNSURE' }],
] as const)('the chip reports %s', (_case, change, expected) => {
  expect(statusText({ ...FOUND, ...change })).toEqual(expected)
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
