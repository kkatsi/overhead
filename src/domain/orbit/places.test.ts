import { expect, test } from 'vitest'
import json from '../../../public/places.json'
import { placeName, type Places } from './places'

const places = json as Places

function names(kind: 'land' | 'sea') {
  return places.features.filter((feature) => feature.kind === kind).map((feature) => feature.name)
}

test('every name reads well in a sentence', () => {
  const broken = places.features.filter(({ name }) => /[./]|[A-Z]{2}|^The /.test(name))
  expect(broken).toEqual([])
})

test('every feature has a ring', () => {
  const missing = places.features.filter(({ rings }) => rings.length === 0)
  expect(missing).toEqual([])
})

test('only the listed countries take an article', () => {
  const withArticle = names('land').filter((name) => name.startsWith('the '))
  expect(withArticle.sort()).toEqual([
    'the Bahamas',
    'the Central African Republic',
    'the Czech Republic',
    'the Democratic Republic of the Congo',
    'the Dominican Republic',
    'the Falkland Islands',
    'the French Southern and Antarctic Lands',
    'the Gambia',
    'the Netherlands',
    'the Philippines',
    'the Republic of the Congo',
    'the Solomon Islands',
    'the United Arab Emirates',
    'the United Kingdom',
    'the United States',
  ])
})

test('countries have their everyday names', () => {
  expect(names('land')).toEqual(
    expect.arrayContaining(['China', 'Northern Cyprus', 'Ivory Coast', 'East Timor', 'Eswatini']),
  )
})

test('every sea takes an article except the two bays', () => {
  const seas = names('sea')
  expect(seas).toEqual(expect.arrayContaining(['the Indian Ocean', 'the Southern Ocean']))
  expect(seas.filter((name) => !name.startsWith('the ')).sort()).toEqual(['Baffin Bay', 'Hudson Bay'])
})

test.each([
  [35.34, 25.14, 'Greece'],
  [39.0, -98.0, 'the United States'],
  [-29.5, 28.3, 'Lesotho'],
  [39.0, 125.7, 'North Korea'],
  [-30, -15, 'the South Atlantic Ocean'],
  [0, -160, 'the South Pacific Ocean'],
  [-20, 80, 'the Indian Ocean'],
  [38.5, 25.2, 'the ocean'],
])('placeName at %d, %d is %s', (latDeg, lonDeg, expected) => {
  expect(placeName(latDeg, lonDeg, places)).toBe(expected)
})

test('a country wins over a sea, whatever their order', () => {
  const rings = [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]]
  const land = { name: 'Land', kind: 'land' as const, rings }
  const sea = { name: 'the Sea', kind: 'sea' as const, rings }
  expect(placeName(5, 5, { features: [sea, land] })).toBe('Land')
  expect(placeName(5, 5, { features: [land, sea] })).toBe('Land')
})
