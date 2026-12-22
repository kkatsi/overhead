import { expect, test } from 'vitest'
import { formatCountdown, formatDistance, formatSpeed } from './format'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

test.each([
  ['en-GB', '1,240 km'],
  ['el-GR', '1.240 km'],
  ['en-US', '771 mi'],
])('distance in %s reads %s', (locale, expected) => {
  expect(formatDistance(1240, locale)).toBe(expected)
})

test.each([
  ['below zero', -1, '0:00'],
  ['zero', 0, '0:00'],
  ['3 min 12 s', 3 * MINUTE + 12 * SECOND, '3:12'],
  ['1 ms under 3 min 13 s', 3 * MINUTE + 13 * SECOND - 1, '3:12'],
  ['one second under an hour', HOUR - SECOND, '59:59'],
  ['1 ms under an hour', HOUR - 1, '59:59'],
  ['exactly one hour', HOUR, 'in 1h 0m'],
  ['one minute under a day', DAY - MINUTE, 'in 23h 59m'],
  ['1 ms under a day', DAY - 1, 'in 23h 59m'],
  ['exactly one day', DAY, 'in 1d 0h'],
  ['2 days 7 hours', 2 * DAY + 7 * HOUR, 'in 2d 7h'],
])('countdown at %s', (_case, ms, expected) => {
  expect(formatCountdown(ms)).toBe(expected)
})

test.each([
  ['en-GB', '27,600 km/h'],
  ['el-GR', '27.600 km/h'],
  ['en-US', '17,100 mph'],
])('speed in %s reads %s', (locale, expected) => {
  expect(formatSpeed(7.66, locale)).toBe(expected)
})
