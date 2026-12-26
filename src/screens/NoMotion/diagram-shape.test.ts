import { expect, test } from 'vitest'
import { diagramLabel, diagramShape } from './diagram-shape'

test('an ISS above the horizon is drawn over a low horizon', () => {
  const { horizon, iss, degrees, you, dome } = diagramShape(30)
  expect(horizon).toBe(150)
  expect(iss.x).toBeCloseTo(171 + 119.5 * Math.cos(Math.PI / 6), 6)
  expect(iss.y).toBeCloseTo(150 - 59.75, 6)
  expect(degrees!.value).toBe(30)
  expect(degrees!.y).toBeLessThan(horizon)
  expect(you.y).toBeGreaterThan(horizon)
  expect(dome).toBe('M40 150A131 131 0 0 1 302 150')
})

test('an ISS below the horizon is drawn under a high one', () => {
  const { horizon, iss, degrees, you, dome } = diagramShape(-90)
  expect(horizon).toBe(20)
  expect(iss.x).toBeCloseTo(171, 6)
  expect(iss.y).toBeCloseTo(139.5, 6)
  expect(degrees!.value).toBe(90)
  expect(degrees!.y).toBeGreaterThan(horizon)
  expect(you.y).toBeLessThan(horizon)
  expect(dome).toBe('M40 20A131 131 0 0 0 302 20')
})

test.each([
  [19.9, false],
  [20, true],
  [-19.9, false],
  [-20, true],
])('at %s° the number fits: %s', (elDeg, fits) => {
  expect(diagramShape(elDeg).degrees !== null).toBe(fits)
})

test('the label reads the direction in whole degrees', () => {
  expect(diagramLabel(120.4, 45.6)).toBe('ISS at 120 degrees, 46 degrees above the horizon')
  expect(diagramLabel(359.7, -12.2)).toBe('ISS at 0 degrees, 12 degrees below the horizon')
})
