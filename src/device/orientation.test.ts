import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { azimuthDeg, enuFromAzEl, poseFromEuler, type Vec3 } from '../domain/ar/pose'
import { hasCompass, startOrientation, type Heading } from './orientation'

function listen(screenAngle = 0) {
  const target = new EventTarget()
  const win = Object.assign(target, { screen: { orientation: { angle: screenAngle } } })
  const headings: Heading[] = []
  const stop = startOrientation((h) => headings.push(h), win as unknown as Window)
  const send = (type: string, fields: object) =>
    target.dispatchEvent(Object.assign(new Event(type), fields))
  return { headings, send, stop }
}

function expectVec(actual: Vec3, expected: Vec3) {
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 6))
}

const north = { absolute: true, alpha: 0, beta: 90, gamma: 0 }

test('iOS uses webkitCompassHeading', () => {
  const { headings, send } = listen()
  send('deviceorientation', {
    absolute: false,
    alpha: 200,
    beta: 90,
    gamma: 0,
    webkitCompassHeading: 90,
    webkitCompassAccuracy: 12,
  })
  expect(headings).toHaveLength(1)
  expectVec(headings[0].pose.forward, enuFromAzEl(90, 0))
  expect(headings[0].accuracyDeg).toBe(12)
})

test('iOS negative accuracy means invalid', () => {
  const { headings, send } = listen()
  send('deviceorientation', {
    absolute: false,
    alpha: 0,
    beta: 90,
    gamma: 0,
    webkitCompassHeading: 0,
    webkitCompassAccuracy: -1,
  })
  expect(headings[0].accuracyDeg).toBe(Infinity)
})

test.each([
  ['portrait', 0, 100, 0, 0],
  ['landscape, top to the left', 270, 180, 80, 90],
  ['landscape, top to the right', 90, 180, -80, 270],
])('iOS above the horizon does not flip, %s', (_pose, heading, beta, gamma, screenAngle) => {
  const { headings, send } = listen(screenAngle)
  send('deviceorientation', {
    absolute: false,
    alpha: 0,
    beta,
    gamma,
    webkitCompassHeading: heading,
    webkitCompassAccuracy: 10,
  })
  expectVec(headings[0].pose.forward, enuFromAzEl(0, 10))
  expect(headings[0].pose.up[2]).toBeGreaterThan(0.9)
})

test.each([
  ['portrait on the horizon', 266.3, 93.4, 9.8],
  ['portrait, 26° up', 264.3, 116.1, 5],
  ['portrait on the horizon, large gamma', 267.3, 89.2, 53.1],
  ['portrait, 40° up', 263.6, 130.5, 3.4],
  ['portrait, 60° up', 88.9, 149.8, -0.3],
  ['portrait, 21° down', 268.9, 68, -0.1],
  ['top to the left', 178.1, -179.4, 84.8],
  ['top to the right', 351.5, -179.9, -82.9],
])('readings from a real iPhone facing one wall agree, %s', (_pose, heading, beta, gamma) => {
  const { headings, send } = listen()
  send('deviceorientation', {
    absolute: false,
    alpha: 0,
    beta,
    gamma,
    webkitCompassHeading: heading,
    webkitCompassAccuracy: 10,
  })
  expect(Math.abs(azimuthDeg(headings[0].pose.forward) - 265)).toBeLessThan(5)
})

/** An iPhone whose camera faces 265°. Its own alpha is 100° off north. */
function facingWall(beta: number, gamma: number, follows: 'forward' | 'up', accuracy = 10) {
  const alpha = azimuthDeg(poseFromEuler(0, beta, gamma, 0).forward) - 265
  return {
    absolute: false,
    alpha: (alpha + 460) % 360,
    beta,
    gamma,
    webkitCompassHeading: azimuthDeg(poseFromEuler(alpha, beta, gamma, 0)[follows]),
    webkitCompassAccuracy: accuracy,
  }
}

// The angles come from a recording. Which axis the compass followed there is not known.
test.each(['forward', 'up'] as const)(
  'iOS does not jump when tilted 45° to the side, compass follows %s',
  (follows) => {
    const { headings, send } = listen()
    send('deviceorientation', facingWall(90, 0, 'forward'))
    for (let i = 0; i < 30; i++) send('deviceorientation', facingWall(46.6, -81.2, follows))
    for (let i = 0; i < 30; i++) send('deviceorientation', facingWall(39.3, -83.5, follows))
    for (const { pose } of headings) expect(azimuthDeg(pose.forward)).toBeCloseTo(265, 3)
  },
)

test('iOS does not keep the direction of an invalid compass', () => {
  const { headings, send } = listen()
  const upright = facingWall(90, 0, 'forward', -1)
  send('deviceorientation', { ...upright, webkitCompassHeading: 0 })
  for (let i = 0; i < 60; i++) send('deviceorientation', facingWall(46.6, -81.2, 'forward'))
  expect(azimuthDeg(headings.at(-1)!.pose.forward)).toBeCloseTo(265, 1)
})

test('Android uses deviceorientationabsolute alpha', () => {
  const { headings, send } = listen()
  send('deviceorientationabsolute', { ...north, alpha: 270 })
  expectVec(headings[0].pose.forward, enuFromAzEl(90, 0))
  expect(headings[0].accuracyDeg).toBeNull()
})

test('relative-only alpha is rejected', () => {
  const { headings, send } = listen()
  send('deviceorientation', { ...north, absolute: false })
  expect(headings).toEqual([])
})

test('an event without angles is rejected', () => {
  const { headings, send } = listen()
  send('deviceorientationabsolute', { absolute: true, alpha: null, beta: null, gamma: null })
  send('deviceorientation', {
    absolute: false,
    alpha: null,
    beta: null,
    gamma: null,
    webkitCompassHeading: 90,
    webkitCompassAccuracy: 12,
  })
  expect(headings).toEqual([])
})

test('poses are smoothed', () => {
  const { headings, send } = listen()
  send('deviceorientationabsolute', north)
  send('deviceorientationabsolute', { ...north, alpha: 330 })
  const [east, up] = [headings[1].pose.forward[0], headings[1].pose.forward[2]]
  expect(east).toBeGreaterThan(0)
  expect(east).toBeLessThan(0.2)
  expect(up).toBeCloseTo(0, 6)
})

test('stopping ends all calls', () => {
  const { headings, send, stop } = listen()
  send('deviceorientationabsolute', north)
  stop()
  send('deviceorientationabsolute', north)
  send('deviceorientation', north)
  expect(headings).toHaveLength(1)
})

describe('hasCompass', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  function check() {
    const target = new EventTarget()
    const add = vi.spyOn(target, 'addEventListener')
    const remove = vi.spyOn(target, 'removeEventListener')
    const win = Object.assign(target, { screen: { orientation: { angle: 0 } } })
    const settled = vi.fn()
    void hasCompass(win as unknown as Window).then(settled)
    const send = (type: string, fields: object) =>
      target.dispatchEvent(Object.assign(new Event(type), fields))
    const expectNothingLeft = () => {
      expect(add).toHaveBeenCalledTimes(2)
      expect(remove.mock.calls).toEqual(add.mock.calls)
      expect(vi.getTimerCount()).toBe(0)
    }
    return { send, settled, expectNothingLeft }
  }

  test.each([
    ['Android', 'deviceorientationabsolute', north],
    ['iPhone', 'deviceorientation', { ...north, absolute: false, webkitCompassHeading: 90 }],
  ])('is true at the first absolute event, %s', async (_phone, type, fields) => {
    const { send, settled, expectNothingLeft } = check()
    await vi.advanceTimersByTimeAsync(999)
    expect(settled).not.toHaveBeenCalled()
    send(type, fields)
    await vi.advanceTimersByTimeAsync(0)
    expect(settled).toHaveBeenCalledExactlyOnceWith(true)
    expectNothingLeft()
  })

  test.each([
    ['no event', []],
    ['a relative event', [{ ...north, absolute: false }]],
    ['an event without angles', [{ absolute: true, alpha: null, beta: null, gamma: null }]],
  ])('is false after 1 s with %s', async (_case, events) => {
    const { send, settled, expectNothingLeft } = check()
    events.forEach((fields) => send('deviceorientation', fields))
    await vi.advanceTimersByTimeAsync(999)
    expect(settled).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toHaveBeenCalledExactlyOnceWith(false)
    expectNothingLeft()
  })
})
