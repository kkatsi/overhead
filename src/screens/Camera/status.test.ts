import { expect, test } from 'vitest'
import { statusOf } from './status'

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
  ['a lock', { locked: true }, { code: 'locked' }],
  ['an ISS below the horizon, even when locked', { mode: 'below', locked: true }, { code: 'below' }],
  ['an ISS that cannot be seen, even when locked', { mode: 'notVisible', locked: true }, { code: 'notVisible' }],
  ['nothing off screen', { mode: 'below', offScreen: true }, null],
  ['nothing before the first sky', { mode: null }, null],
  ['a missing camera first', { camera: false, offScreen: true, locked: true }, { code: 'noCamera' }],
  ['an unsure compass before all else', { calibrating: true, camera: false, accuracyDeg: 35 }, { code: 'compassUnsure', accuracyDeg: 35 }],
  ['an invalid compass without a number', { calibrating: true, accuracyDeg: Infinity }, { code: 'compassUnsure', accuracyDeg: null }],
  ['a compass that gives no accuracy without a number', { calibrating: true, accuracyDeg: null }, { code: 'compassUnsure', accuracyDeg: null }],
] as const)('the chip reports %s', (_case, change, expected) => {
  expect(statusOf({ ...FOUND, ...change })).toEqual(expected)
})
