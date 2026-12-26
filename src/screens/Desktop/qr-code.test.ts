import { expect, test } from 'vitest'
import { qrCode } from './qr-code'

test('draws the smallest code with a margin of 4 modules on each side', () => {
  const { path, viewBox } = qrCode('overhead')
  // The smallest QR code has 21 modules on a side.
  expect(viewBox).toBe('-4 -4 29 29')
  // The marker in the top left corner starts with 7 dark modules and a light one.
  expect(path.startsWith('M0 0h1v1h-1zM1 0h1v1h-1z')).toBe(true)
  expect(path).toContain('M6 0h')
  expect(path).not.toContain('M7 0h')
})
