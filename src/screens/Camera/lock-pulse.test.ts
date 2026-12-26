import { expect, test } from 'vitest'
import { createLockPulse } from './lock-pulse'

test('buzzes once per lock, also when it is locked from the start', () => {
  const pulse = createLockPulse()
  expect(pulse.update(true, false, 0)).toBe(true)
  expect(pulse.update(true, false, 16)).toBe(false)
  expect(pulse.update(true, false, 5000)).toBe(false)
})

test('buzzes again only after 1 s without a lock', () => {
  const pulse = createLockPulse()
  pulse.update(true, false, 0)
  pulse.update(false, false, 1000)
  pulse.update(false, false, 1500)
  expect(pulse.update(true, false, 1999)).toBe(false)
  pulse.update(false, false, 3000)
  expect(pulse.update(true, false, 4000)).toBe(true)
})

test('a lock behind the sheet or the hint stays silent, also once they are gone', () => {
  const pulse = createLockPulse()
  expect(pulse.update(true, true, 0)).toBe(false)
  expect(pulse.update(true, false, 2000)).toBe(false)
})
