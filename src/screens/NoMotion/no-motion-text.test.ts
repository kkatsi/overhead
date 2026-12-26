import { expect, test } from 'vitest'
import { diagramLabel } from './no-motion-text'

test('the label reads the direction in whole degrees', () => {
  expect(diagramLabel(120.4, 45.6)).toBe('ISS at 120 degrees, 46 degrees above the horizon')
  expect(diagramLabel(359.7, -12.2)).toBe('ISS at 0 degrees, 12 degrees below the horizon')
})
