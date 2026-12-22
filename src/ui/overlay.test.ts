import { expect, test } from 'vitest'
import { parseTarget } from './overlay'

test.each([
  ['whole degrees', '?target=120,45', { azDeg: 120, elDeg: 45 }],
  ['decimals and a negative elevation', '?target=200.5,-12.25', { azDeg: 200.5, elDeg: -12.25 }],
  ['zeros', '?target=0,0', { azDeg: 0, elDeg: 0 }],
  ['the zenith', '?target=0,90', { azDeg: 0, elDeg: 90 }],
  ['the nadir', '?target=0,-90', { azDeg: 0, elDeg: -90 }],
  ['another parameter first', '?a=1&target=10,20', { azDeg: 10, elDeg: 20 }],
])('target with %s is read', (_case, search, expected) => {
  expect(parseTarget(search)).toEqual(expected)
})

test.each([
  ['no query', ''],
  ['no target', '?a=1'],
  ['an empty target', '?target='],
  ['one number', '?target=10'],
  ['three numbers', '?target=10,20,30'],
  ['no elevation', '?target=10,'],
  ['no azimuth', '?target=,10'],
  ['a blank azimuth', '?target=%20,10'],
  ['a word', '?target=north,10'],
  ['an infinite azimuth', '?target=Infinity,10'],
  ['an elevation above 90', '?target=10,90.1'],
  ['an elevation below -90', '?target=10,-90.1'],
])('target with %s is null', (_case, search) => {
  expect(parseTarget(search)).toBeNull()
})
