import { expect, test } from 'vitest'
import type { IssState } from '../domain/orbit/types'
import {
  cardContent,
  desktopContent,
  directions,
  howHigh,
  videoContent,
  type CardInput,
  type DesktopInput,
} from './guidance'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const PASS_START = new Date(2026, 11, 24, 19, 42)
const NOW = new Date(PASS_START.getTime() - 2 * DAY - 7 * HOUR)

function after(ms: number): Date {
  return new Date(NOW.getTime() + ms)
}

function passAt(start: Date): CardInput['pass'] {
  return { start, peak: start, end: start, maxElDeg: 40 }
}

function issAt(rangeKm: number, elDeg: number): IssState {
  return {
    azDeg: 0,
    elDeg,
    rangeKm,
    latDeg: 35,
    lonDeg: 25,
    altKm: 420,
    speedKmS: 7.66,
    eciKm: { x: 6790, y: 0, z: 0 },
  }
}

const VISIBLE: CardInput = {
  mode: 'visible',
  notVisibleReason: null,
  iss: issAt(706, 34),
  now: NOW,
  place: 'Greece',
  pass: passAt(PASS_START),
  rise: after(38 * MINUTE),
  visibleUntil: after(3 * MINUTE + 12_000),
  turn: null,
  landscape: false,
  camera: true,
}
const DAYLIGHT: CardInput = {
  ...VISIBLE,
  mode: 'notVisible',
  notVisibleReason: 'daylight',
  iss: issAt(523, 52),
  place: 'Libya',
  visibleUntil: null,
}
const SHADOW: CardInput = { ...DAYLIGHT, notVisibleReason: 'shadow' }
const BELOW: CardInput = {
  ...VISIBLE,
  mode: 'below',
  iss: issAt(11_620, -61),
  place: 'Chile',
  visibleUntil: null,
}
const NEVER_RISES: CardInput = { ...BELOW, iss: issAt(5385, -20), rise: null }
const SEARCHING: CardInput = { ...VISIBLE, turn: { turnDeg: 48, tiltDeg: 34 } }
const SEARCHING_DOWN: CardInput = { ...BELOW, turn: { turnDeg: -112, tiltDeg: -61 } }

const NEXT_LABEL = 'NEXT TIME YOU CAN SEE IT'
const NEXT = { label: NEXT_LABEL, value: 'Thu 19:42 · in 2d 7h', share: 55 / 240 }
const NO_NEXT = { label: NEXT_LABEL, value: 'Not in the next 10 days', share: null }

const DISTANCE = { label: 'DISTANCE', value: '706 km' }
const VISIBLE_FOR = { label: 'VISIBLE', value: '3:12' }
const HIGH = [
  { label: 'DISTANCE', value: '523 km' },
  { label: 'ANGLE', value: '52° up' },
]
const RISES = [
  { label: 'RISES IN', value: '38 min' },
  { label: 'ANGLE', value: '61° down' },
]

function card(input: CardInput) {
  return cardContent(input, 'en-GB')
}

test.each([
  ['a known', 'Greece'],
  ['an unknown', null],
])('searching above the horizon, %s place', (_case, place) => {
  const headline = 'Turn right and tilt up until it comes into view.'
  expect(card({ ...SEARCHING, place })).toEqual({
    headline,
    accent: null,
    readouts: [{ label: 'TURN', value: '48° →' }, { label: 'TILT', value: '34° ↑' }, DISTANCE],
    next: null,
    note: null,
    cameraNote: null,
    spoken: headline,
  })
})

test.each([
  ['a known place', { place: 'Chile' }],
  ['an unknown place', { place: null }],
  ['no rise', { rise: null }],
])('searching below the horizon, %s', (_case, change) => {
  const headline = "It's below the horizon. Turn left and tilt down."
  expect(card({ ...SEARCHING_DOWN, ...change })).toEqual({
    headline,
    accent: null,
    readouts: [
      { label: 'TURN', value: '112° ←' },
      { label: 'TILT', value: '61° ↓' },
      { label: 'DISTANCE', value: '11,620 km' },
    ],
    next: null,
    note: null,
    cameraNote: null,
    spoken: headline,
  })
})

test.each([
  ['daylight', DAYLIGHT],
  ['shadow', SHADOW],
])('searching in %s reads as in the dark', (_case, input) => {
  const { headline, next } = card({ ...input, turn: SEARCHING.turn })
  expect(headline).toBe('Turn right and tilt up until it comes into view.')
  expect(next).toBeNull()
})

test.each([
  [5, -5, 'Turn right and tilt down until it comes into view.'],
  [4.9, 34, 'Tilt up until it comes into view.'],
  [-48, 4.9, 'Turn left until it comes into view.'],
  [-4, 3, 'Turn left until it comes into view.'],
  [1, -2, 'Tilt down until it comes into view.'],
])('a turn of %s and a tilt of %s read "%s"', (turnDeg, tiltDeg, headline) => {
  expect(card({ ...SEARCHING, turn: { turnDeg, tiltDeg } }).headline).toBe(headline)
})

test('a small tilt below the horizon leaves the sentence, not the readouts', () => {
  const { headline, readouts } = card({ ...SEARCHING_DOWN, turn: { turnDeg: 90.4, tiltDeg: -3.6 } })
  expect(headline).toBe("It's below the horizon. Turn right.")
  expect(readouts.slice(0, 2)).toEqual([
    { label: 'TURN', value: '90° →' },
    { label: 'TILT', value: '4° ↓' },
  ])
})

test.each([
  ['Greece', "It's above Greece."],
  [null, "It's in your sky."],
])('visible above %s', (place, headline) => {
  expect(card({ ...VISIBLE, place })).toEqual({
    headline,
    accent: 'Look up.',
    readouts: [DISTANCE, { label: 'ANGLE', value: '34° up' }, VISIBLE_FOR],
    next: null,
    note: null,
    cameraNote: null,
    spoken: `${headline} Look up.`,
  })
})

test('the visible card drops the angle in landscape', () => {
  expect(card({ ...VISIBLE, landscape: true }).readouts).toEqual([DISTANCE, VISIBLE_FOR])
})

test.each([
  ['daylight', DAYLIGHT, "It's over Libya, but the sky is too bright."],
  ['daylight, no place', { ...DAYLIGHT, place: null }, "It's up, but the sky is too bright."],
  ['shadow', SHADOW, "It's over Libya, in Earth's shadow."],
  ['shadow, no place', { ...SHADOW, place: null }, "It's up, in Earth's shadow."],
])('not visible: %s', (_case, input, headline) => {
  const content = {
    headline,
    accent: null,
    readouts: HIGH,
    note: null,
    cameraNote: null,
    spoken: headline,
  }
  expect(card(input)).toEqual({ ...content, next: NEXT })
  expect(card({ ...input, landscape: true })).toEqual({ ...content, next: NEXT })
  expect(card({ ...input, pass: null })).toEqual({ ...content, next: NO_NEXT })
})

test.each([
  ['Chile', "It's over Chile, 11,620 km beneath your feet.", "It's over Chile, below the horizon."],
  [null, "It's 11,620 km beneath your feet.", "It's below the horizon."],
])('below, over %s', (place, headline, spoken) => {
  const content = {
    headline,
    accent: null,
    readouts: RISES,
    note: null,
    cameraNote: null,
    spoken,
  }
  expect(card({ ...BELOW, place })).toEqual({ ...content, next: NEXT })
  expect(card({ ...BELOW, place, pass: null })).toEqual({ ...content, next: NO_NEXT })
})

test.each([
  ['a known place', {}],
  ['an unknown place', { place: null }],
  ['no pass', { pass: null }],
])('never rises, %s', (_case, change) => {
  const headline = "The ISS won't rise here in the next 3 days."
  expect(card({ ...NEVER_RISES, ...change })).toEqual({
    headline,
    accent: null,
    readouts: [
      { label: 'DISTANCE', value: '5,385 km' },
      { label: 'ANGLE', value: '20° down' },
    ],
    next: null,
    note: "Its orbit doesn't come far enough north or south. You can still find it below the horizon.",
    cameraNote: null,
    spoken: headline,
  })
})

test.each([
  ['already started', -MINUTE, 0],
  ['5 days ahead', 5 * DAY, 0.5],
  ['over 10 days ahead', 11 * DAY, 1],
])('the ring of a pass %s', (_case, wait, share) => {
  expect(card({ ...BELOW, pass: passAt(after(wait)) }).next?.share).toBe(share)
})

test('distances follow the locale', () => {
  const { headline } = cardContent(BELOW, 'en-US')
  expect(headline).toBe("It's over Chile, 7,220 mi beneath your feet.")
})

test.each([
  [0, 'north', 'N'],
  [45, 'north-east', 'NE'],
  [90, 'east', 'E'],
  [135, 'south-east', 'SE'],
  [180, 'south', 'S'],
  [225, 'south-west', 'SW'],
  [270, 'west', 'W'],
  [315, 'north-west', 'NW'],
])('directions at %s° point %s', (azDeg, word, short) => {
  const direction = `${short} · ${azDeg}°`
  expect(directions(azDeg, 34)).toEqual({
    headline: `Face ${word} and look a third of the way up.`,
    direction,
    angle: '34° up',
  })
  expect(directions(azDeg, -61)).toEqual({
    headline: `It's below the horizon, to the ${word}.`,
    direction,
    angle: '61° down',
  })
})

test.each([
  [22.4, 'N · 22°'],
  [22.5, 'NE · 23°'],
  [48, 'NE · 48°'],
  [337.4, 'NW · 337°'],
  [337.5, 'N · 338°'],
  [359.4, 'N · 359°'],
  [359.6, 'N · 0°'],
  [360, 'N · 0°'],
])('an azimuth of %s reads "%s"', (azDeg, direction) => {
  expect(directions(azDeg, 34).direction).toBe(direction)
})

test.each([
  [0, 'just above the horizon'],
  [9.9, 'just above the horizon'],
  [10, 'a quarter of the way up'],
  [26.9, 'a quarter of the way up'],
  [27, 'a third of the way up'],
  [37.9, 'a third of the way up'],
  [38, 'halfway up'],
  [52.9, 'halfway up'],
  [53, 'two thirds of the way up'],
  [74.9, 'two thirds of the way up'],
])('an elevation of %s is %s', (elDeg, words) => {
  expect(howHigh(elDeg)).toBe(words)
  expect(directions(48, elDeg).headline).toBe(`Face north-east and look ${words}.`)
})

test.each([75, 90])('an elevation of %s needs no compass point', (elDeg) => {
  expect(howHigh(elDeg)).toBe('almost straight up')
  expect(directions(48, elDeg).headline).toBe('Look almost straight up.')
})

const CAMERA_NOTE = "The camera is off, so you're seeing a drawn sky. The arrow still works."

test.each([
  ['Greece', 34, "It's above Greece, a third of the way up."],
  [null, 34, "It's in your sky, a third of the way up."],
  ['Greece', 80, "It's above Greece, almost straight up."],
])('without a camera, a visible ISS over %s at %s° has only a sentence and the note', (place, elDeg, headline) => {
  const content = cardContent({ ...VISIBLE, place, iss: issAt(706, elDeg), camera: false }, 'en-GB')
  expect(content).toEqual({
    headline,
    accent: null,
    readouts: [],
    next: null,
    note: null,
    cameraNote: CAMERA_NOTE,
    spoken: headline,
  })
})

test.each([
  ['daylight', DAYLIGHT],
  ['shadow', SHADOW],
  ['below', BELOW],
  ['never rises', { ...BELOW, rise: null }],
  ['searching', { ...VISIBLE, turn: { turnDeg: 48, tiltDeg: 34 } }],
])('without a camera, the card for %s only gains the note', (_case, input) => {
  expect(cardContent({ ...input, camera: false }, 'en-GB')).toEqual({
    ...cardContent(input, 'en-GB'),
    cameraNote: CAMERA_NOTE,
  })
  expect(cardContent(input, 'en-GB').cameraNote).toBeNull()
})

test.each([
  ['before the start', -MINUTE, 37, 0, '37 minutes'],
  ['at the start', 0, 36, 0, '36 minutes'],
  ['in the middle', 18 * MINUTE, 18, 0.5, '18 minutes'],
  ['part of a minute later', 18 * MINUTE + 1, 18, 0.5, '18 minutes'],
  ['with a minute left', 35 * MINUTE, 1, 35 / 36, '1 minute'],
  ['at the end', 36 * MINUTE, 1, 1, '1 minute'],
  ['after the end', 38 * MINUTE, 1, 1, '1 minute'],
])('the video on the night side, %s', (_case, passed, minutes, share, words) => {
  expect(videoContent({ start: NOW, end: after(36 * MINUTE) }, after(passed))).toEqual({
    badge: 'NIGHT SIDE · DRAWING',
    sentence: `It's on the night side. Daylight returns in ${words}.`,
    countdown: { minutes, share: expect.closeTo(share, 5) },
  })
})

test('the video on the day side has no countdown', () => {
  expect(videoContent(null, NOW)).toEqual({
    badge: 'DAY SIDE · DRAWING',
    sentence: "It's on the day side. Its camera can see Earth in daylight.",
    countdown: null,
  })
})

const DESKTOP: DesktopInput = {
  now: NOW,
  place: 'Chile',
  iss: { ...issAt(11_620, -41), azDeg: 212 },
  sky: BELOW,
}
const SPEED = { label: 'SPEED', value: '27,600 km/h' }
const FROM_YOU = [
  { label: 'FROM YOU', value: 'SW · 212°' },
  { label: 'ANGLE', value: '41° down' },
  SPEED,
]

function desktop(change: Partial<DesktopInput>) {
  return desktopContent({ ...DESKTOP, ...change }, 'en-GB')
}

test.each([
  ['Chile', 'The space station is over Chile.'],
  [null, 'Where is the space station right now?'],
])('the desktop page, over %s', (place, headline) => {
  expect(desktop({ place })).toEqual({ headline, readouts: FROM_YOU, next: NEXT, note: null })
  expect(desktop({ place, sky: null })).toEqual({
    headline,
    readouts: [SPEED],
    next: null,
    note: null,
  })
})

test.each([
  ['daylight', DAYLIGHT],
  ['shadow', SHADOW],
  ['below', BELOW],
])('the desktop page in %s shows the next pass, or that there is none', (_case, sky) => {
  expect(desktop({ sky }).next).toEqual(NEXT)
  expect(desktop({ sky: { ...sky, pass: null } }).next).toEqual(NO_NEXT)
})

test('the desktop page during a visible pass counts down to its end', () => {
  const next = { label: 'YOU CAN SEE IT NOW', value: 'For another 3:12', share: null }
  expect(desktop({ sky: VISIBLE })).toMatchObject({ readouts: FROM_YOU, next, note: null })
  expect(desktop({ sky: { ...VISIBLE, visibleUntil: null } }).next).toBeNull()
})

test('the desktop page where the ISS never rises has only the note', () => {
  expect(desktop({ sky: NEVER_RISES })).toMatchObject({
    readouts: FROM_YOU,
    next: null,
    note: "Its orbit doesn't come far enough north or south. You can still find it below the horizon.",
  })
})

test('the desktop page without an orbit has only a headline', () => {
  const empty = {
    headline: 'Where is the space station right now?',
    readouts: [],
    next: null,
    note: null,
  }
  expect(desktop({ place: null, iss: null })).toEqual(empty)
  expect(desktop({ place: null, iss: null, sky: null })).toEqual(empty)
})
