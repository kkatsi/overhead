import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { grantedLocation, requestAll } from './permissions'

const stream = { id: 'camera' }
const position = { coords: {} }
const refuse = () => Promise.reject(new Error('refused'))

const getUserMedia = vi.fn()
const getCurrentPosition = vi.fn()
const requestPermission = vi.fn()
const query = vi.fn()

beforeEach(() => {
  getUserMedia.mockReset().mockResolvedValue(stream)
  getCurrentPosition.mockReset().mockImplementation((ok) => ok(position))
  requestPermission.mockReset().mockResolvedValue('granted')
  query.mockReset().mockResolvedValue({ state: 'granted' })
  vi.stubGlobal('navigator', {
    mediaDevices: { getUserMedia },
    geolocation: { getCurrentPosition },
    permissions: { query },
  })
  vi.stubGlobal('DeviceOrientationEvent', { requestPermission })
})

afterEach(() => vi.unstubAllGlobals())

test('grants everything, with the rear camera and a 10 s location timeout', async () => {
  expect(await requestAll()).toEqual({ camera: stream, location: position, motion: true })
  expect(getUserMedia).toHaveBeenCalledWith({
    video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1440 } },
  })
  expect(getCurrentPosition.mock.calls[0][2]).toEqual({ timeout: 10_000 })
})

test('starts all three requests inside the tap', async () => {
  const pending = requestAll()
  expect(getUserMedia).toHaveBeenCalledOnce()
  expect(getCurrentPosition).toHaveBeenCalledOnce()
  expect(requestPermission).toHaveBeenCalledOnce()
  await pending
})

test('a refused camera only clears the camera', async () => {
  getUserMedia.mockImplementation(refuse)
  expect(await requestAll()).toEqual({ camera: null, location: position, motion: true })
})

test('a refused location only clears the location', async () => {
  getCurrentPosition.mockImplementation((_ok, fail) => fail(new Error('refused')))
  expect(await requestAll()).toEqual({ camera: stream, location: null, motion: true })
})

test.each([
  ['denied', () => Promise.resolve('denied')],
  ['failing', refuse],
])('%s motion only clears motion', async (_how, answer) => {
  requestPermission.mockImplementation(answer)
  expect(await requestAll()).toEqual({ camera: stream, location: position, motion: false })
})

test('Android grants motion without asking', async () => {
  vi.stubGlobal('DeviceOrientationEvent', {})
  expect((await requestAll()).motion).toBe(true)
})

test('missing APIs count as refused', async () => {
  vi.stubGlobal('navigator', {})
  vi.stubGlobal('DeviceOrientationEvent', undefined)
  expect(await requestAll()).toEqual({ camera: null, location: null, motion: false })
})

test('reads the location when it is already granted', async () => {
  expect(await grantedLocation()).toBe(position)
  expect(query).toHaveBeenCalledWith({ name: 'geolocation' })
})

test.each([
  ['prompt', () => Promise.resolve({ state: 'prompt' })],
  ['denied', () => Promise.resolve({ state: 'denied' })],
  ['failing', refuse],
])('a %s permission query never asks for the location', async (_how, answer) => {
  query.mockImplementation(answer)
  expect(await grantedLocation()).toBeNull()
  expect(getCurrentPosition).not.toHaveBeenCalled()
})

test('a missing permissions API never asks for the location', async () => {
  vi.stubGlobal('navigator', { geolocation: { getCurrentPosition } })
  expect(await grantedLocation()).toBeNull()
  expect(getCurrentPosition).not.toHaveBeenCalled()
})

test('a granted location that cannot be read counts as none', async () => {
  getCurrentPosition.mockImplementation((_ok, fail) => fail(new Error('unavailable')))
  expect(await grantedLocation()).toBeNull()
})
