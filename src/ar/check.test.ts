import { expect, test } from 'vitest'
import { problem, results, STEPS, type Reading } from './check'

const HALF_VIEW_DEG = (Math.atan(0.8 * Math.tan((32.5 * Math.PI) / 180)) * 180) / Math.PI

/** Facing an edge at 350°, so the turns to both marks cross or come near north. */
const GOOD: Reading[] = [
  { headingDeg: 350, elevationDeg: 0, upDeg: 90, screenAngleDeg: 0 },
  { headingDeg: 353, elevationDeg: 30, upDeg: 60, screenAngleDeg: 0 },
  { headingDeg: 347, elevationDeg: -30, upDeg: 60, screenAngleDeg: 0 },
  { headingDeg: 355, elevationDeg: 0, upDeg: 89, screenAngleDeg: 90 },
  { headingDeg: 350 + HALF_VIEW_DEG - 360, elevationDeg: 0, upDeg: 89, screenAngleDeg: 90 },
  { headingDeg: 350 - HALF_VIEW_DEG, elevationDeg: 0, upDeg: 89, screenAngleDeg: 90 },
  { headingDeg: 345, elevationDeg: 0, upDeg: 88, screenAngleDeg: 270 },
]

function withReading(index: number, change: Partial<Reading>): Reading[] {
  return GOOD.map((reading, i) => (i === index ? { ...reading, ...change } : reading))
}

function failed(readings: Reading[]): string[] {
  return results(readings)
    .filter(({ pass }) => !pass)
    .map(({ label }) => label)
}

test('every step accepts its own position', () => {
  expect(STEPS).toHaveLength(GOOD.length)
  expect(STEPS.map((step, i) => problem(step, GOOD[i]!))).toEqual(GOOD.map(() => null))
})

test.each([
  ['level, tilted up', 0, { elevationDeg: 20 }],
  ['up, still level', 1, { elevationDeg: 5 }],
  ['down, tilted up', 2, { elevationDeg: 30 }],
  ['portrait, on its side', 0, { screenAngleDeg: 90 }],
  ['top to the left, upright', 3, { screenAngleDeg: 0 }],
  ['top to the right, but it is to the left', 6, { screenAngleDeg: 90 }],
])('a wrong position is explained: %s', (_case, index, change) => {
  expect(problem(STEPS[index]!, { ...GOOD[index]!, ...change })).toEqual(expect.any(String))
})

test('a good run passes, also across north', () => {
  expect(failed(GOOD)).toEqual([])
  expect(results(GOOD)[0]).toEqual({ label: 'Tilted up', value: '+3.0°', pass: true })
})

test('a heading more than 10° off fails its own row', () => {
  expect(failed(withReading(2, { headingDeg: 337 }))).toEqual(['Tilted down'])
  expect(failed(withReading(6, { headingDeg: 5 }))).toEqual(['Top to the right'])
})

test('a screen that is not upright fails', () => {
  expect(failed(withReading(6, { upDeg: -88 }))).toEqual(['Up, top to the right'])
})

test('a field of view far from 65° fails', () => {
  expect(failed(withReading(4, { headingDeg: 0 }))).toEqual(['Left to right mark'])
})
