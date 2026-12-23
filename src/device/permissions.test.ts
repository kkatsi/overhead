import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { askLocation, grantedLocation, requestAll } from './permissions'

const stream = { id: 'camera' }
const position = { coords: {} }
const refuse = () => Promise.reject(new Error('refused'))

const getUserMedia = vi.fn()
const enumerateDevices = vi.fn()
const getCurrentPosition = vi.fn()
const requestPermission = vi.fn()
const query = vi.fn()

beforeEach(() => {
  getUserMedia.mockReset().mockResolvedValue(stream)
  enumerateDevices.mockReset().mockResolvedValue([])
  getCurrentPosition.mockReset().mockImplementation((ok) => ok(position))
  requestPermission.mockReset().mockResolvedValue('granted')
  query.mockReset().mockResolvedValue({ state: 'granted' })
  vi.stubGlobal('navigator', {
    mediaDevices: { getUserMedia, enumerateDevices },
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

test('asks for the location once, without a permission query', async () => {
  expect(await askLocation()).toBe(position)
  expect(getCurrentPosition).toHaveBeenCalledOnce()
  expect(getCurrentPosition.mock.calls[0][2]).toEqual({ timeout: 10_000 })
  expect(query).not.toHaveBeenCalled()
})

test('a refused location request gives null', async () => {
  getCurrentPosition.mockImplementation((_ok, fail) => fail(new Error('refused')))
  expect(await askLocation()).toBeNull()
})

test('a missing geolocation API gives null', async () => {
  vi.stubGlobal('navigator', {})
  expect(await askLocation()).toBeNull()
})

const SIZE = { width: { ideal: 1920 }, height: { ideal: 1440 } }
const REAR = { video: { facingMode: 'environment', ...SIZE } }

function cameraStream(label: string) {
  const track = { label, stop: vi.fn() }
  return { track, getTracks: () => [track], getVideoTracks: () => [track] }
}

function listCameras(...labels: string[]) {
  enumerateDevices.mockResolvedValue(
    labels.map((label) => ({ kind: 'videoinput', deviceId: `id of ${label}`, label })),
  )
}

test('swaps an ultra-wide Android camera for the main one', async () => {
  const wide = cameraStream('camera2 2, facing back')
  const main = cameraStream('camera2 0, facing back')
  listCameras('camera2 1, facing front', 'camera2 2, facing back', 'camera2 0, facing back')
  getUserMedia.mockResolvedValueOnce(wide).mockResolvedValueOnce(main)

  expect((await requestAll()).camera).toBe(main)
  expect(wide.track.stop).toHaveBeenCalledOnce()
  expect(getUserMedia.mock.calls).toEqual([
    [REAR],
    [{ video: { deviceId: { exact: 'id of camera2 0, facing back' }, ...SIZE } }],
  ])
})

test.each([
  ['the main Android camera', 'camera2 0, facing back', 'camera2 2, facing back'],
  ['an iPhone camera', 'Back Camera', 'Back Ultra Wide Camera'],
])('keeps %s', async (_case, open, other) => {
  const camera = cameraStream(open)
  listCameras(other, open)
  getUserMedia.mockResolvedValue(camera)

  expect((await requestAll()).camera).toBe(camera)
  expect(getUserMedia).toHaveBeenCalledOnce()
  expect(camera.track.stop).not.toHaveBeenCalled()
})

test('keeps the camera when the list of cameras fails', async () => {
  enumerateDevices.mockImplementation(refuse)
  expect((await requestAll()).camera).toBe(stream)
})

test('goes back to the first camera when the main one does not open', async () => {
  const wide = cameraStream('camera2 2, facing back')
  const again = cameraStream('camera2 2, facing back')
  listCameras('camera2 0, facing back', 'camera2 2, facing back')
  getUserMedia.mockResolvedValueOnce(wide).mockImplementationOnce(refuse).mockResolvedValueOnce(again)

  expect((await requestAll()).camera).toBe(again)
  expect(getUserMedia).toHaveBeenLastCalledWith(REAR)
})
