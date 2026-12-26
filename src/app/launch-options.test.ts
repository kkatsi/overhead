import { expect, test } from 'vitest'
import { parsePreview, parseTarget, wantsLens } from './launch-options'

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

const TODAY = new Date('2026-12-23T12:00:00Z')

test('preview reads a time and a place', () => {
  expect(parsePreview('#at=2026-12-27T04:57:00Z&from=78.22,-15.65', TODAY)).toEqual({
    at: new Date('2026-12-27T04:57:00Z'),
    from: { latDeg: 78.22, lonDeg: -15.65, heightKm: 0 },
  })
})

test('preview reads one without the other', () => {
  expect(parsePreview('#at=2026-12-27T04:57:00Z', TODAY).from).toBeNull()
  expect(parsePreview('#from=0,0', TODAY)).toEqual({
    at: null,
    from: { latDeg: 0, lonDeg: 0, heightKm: 0 },
  })
})

test.each([
  ['no hash', ''],
  ['an empty hash', '#'],
  ['empty values', '#at=&from='],
  ['a time that is not one', '#at=tomorrow'],
  ['a time more than 30 days ahead', '#at=2027-01-22T12:00:01Z'],
  ['a time more than 30 days back', '#at=2026-11-23T11:59:59Z'],
  ['one number', '#from=10'],
  ['a word', '#from=here,10'],
  ['a latitude above 90', '#from=90.1,10'],
  ['a longitude below -180', '#from=10,-180.1'],
])('preview ignores %s', (_case, hash) => {
  expect(parsePreview(hash, TODAY)).toEqual({ at: null, from: null })
})

test('preview reaches exactly 30 days', () => {
  expect(parsePreview('#at=2027-01-22T12:00:00Z', TODAY).at).not.toBeNull()
})

test('the lens is on unless the address says no', () => {
  expect(wantsLens('')).toBe(true)
  expect(wantsLens('?target=0,10')).toBe(true)
  expect(wantsLens('?nolens')).toBe(false)
})
