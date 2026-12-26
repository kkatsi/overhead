import { expect, test } from 'vitest'
import { createCalibrateHint } from './calibrate'
import { deriveView } from './view'

const ISS = {
  azDeg: 0,
  elDeg: 30,
  rangeKm: 1000,
  latDeg: 35,
  lonDeg: 25,
  altKm: 420,
  speedKmS: 7.66,
  eciKm: { x: 6790, y: 0, z: 0 },
}
const TARGET = { x: 0, y: 0, onScreen: true, edgeAngleDeg: 0 }

function showCalibrateAt(accuracyDeg: number | null): boolean {
  return deriveView(ISS, true, true, TARGET, accuracyDeg, 390, 844).showCalibrate
}

test.each([
  ['accurate', 5, false],
  ['unknown (Android)', null, false],
  ['poor', 25, true],
  ['invalid', Infinity, true],
])('%s accuracy held for 2 s makes the hint due: %s, %s', (_name, accuracyDeg, due) => {
  const hint = createCalibrateHint()
  const showCalibrate = showCalibrateAt(accuracyDeg)
  expect(hint.update(showCalibrate, 0)).toBe(false)
  expect(hint.update(showCalibrate, 1999)).toBe(false)
  expect(hint.update(showCalibrate, 2000)).toBe(due)
  expect(hint.update(showCalibrate, 60_000)).toBe(due)
})

test('a short spike never shows the hint, and the next one starts from zero', () => {
  const hint = createCalibrateHint()
  hint.update(true, 5000)
  expect(hint.update(true, 6500)).toBe(false)
  expect(hint.update(false, 6600)).toBe(false)
  expect(hint.update(true, 6700)).toBe(false)
  expect(hint.update(true, 8699)).toBe(false)
})

test('recovery hides the hint at once, and a second bad spell brings it back after 2 s', () => {
  const hint = createCalibrateHint()
  hint.update(true, 5000)
  expect(hint.update(true, 7000)).toBe(true)
  expect(hint.update(false, 7016)).toBe(false)
  expect(hint.update(true, 7032)).toBe(false)
  expect(hint.update(true, 9031)).toBe(false)
  expect(hint.update(true, 9032)).toBe(true)
})

test('a skipped hint never comes back', () => {
  const hint = createCalibrateHint()
  hint.update(true, 5000)
  expect(hint.update(true, 7000)).toBe(true)
  hint.skip()
  expect(hint.update(true, 7016)).toBe(false)
  hint.update(false, 8000)
  hint.update(true, 9000)
  expect(hint.update(true, 20_000)).toBe(false)
})
