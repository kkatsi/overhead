import { expect, test } from 'vitest'
import { formatCountdown, formatDistance, formatSpeed, formatWait, formatWhen } from './format'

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

test.each([
  ['below zero', -1, '1 min'],
  ['zero', 0, '1 min'],
  ['exactly one minute', MINUTE, '1 min'],
  ['1 ms over a minute', MINUTE + 1, '2 min'],
  ['37 min 1 s', 37 * MINUTE + SECOND, '38 min'],
  ['59 minutes', 59 * MINUTE, '59 min'],
  ['1 ms over 59 minutes', 59 * MINUTE + 1, '1h 0m'],
  ['exactly one hour', HOUR, '1h 0m'],
  ['1 ms over an hour', HOUR + 1, '1h 1m'],
  ['7 hours 12 minutes', 7 * HOUR + 12 * MINUTE, '7h 12m'],
  ['one minute under a day', DAY - MINUTE, '23h 59m'],
  ['1 ms under a day', DAY - 1, '1d 0h'],
  ['exactly one day', DAY, '1d 0h'],
  ['2 days 7 hours', 2 * DAY + 7 * HOUR, '2d 7h'],
])('wait at %s', (_case, ms, expected) => {
  expect(formatWait(ms)).toBe(expected)
})

test.each([
  ['2 days 7 hours ahead', new Date(2026, 11, 24, 19, 42), 2 * DAY + 7 * HOUR, 'Thu 19:42 · in 2d 7h'],
  ['7 hours 12 minutes ahead', new Date(2026, 11, 24, 19, 42), 7 * HOUR + 12 * MINUTE, 'Thu 19:42 · in 7h 12m'],
  ['38 minutes ahead, just after midnight', new Date(2026, 11, 25, 0, 5), 38 * MINUTE, 'Fri 00:05 · in 38 min'],
])('when %s', (_case, at, wait, expected) => {
  expect(formatWhen(at, new Date(at.getTime() - wait))).toBe(expected)
})
