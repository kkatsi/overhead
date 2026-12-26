import { twoline2satrec } from 'satellite.js'
import { expect, test } from 'vitest'
import { L1, L2 } from './domain/orbit/fixtures'

test('satellite.js reads the ISS catalogue number', () => {
  expect(twoline2satrec(L1, L2).satnum).toBe('25544')
})
