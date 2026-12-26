import type { Pass } from '../domain/orbit/passes'
import type { IssState } from '../domain/orbit/types'
import type { Mode, Visibility } from '../domain/view'
import { formatCountdown, formatDistance, formatSpeed, formatWait, formatWhen } from './format'

const SEARCHED_MS = 10 * 86_400_000
const MIN_SPOKEN_DEG = 5
const CAMERA_NOTE = "The camera is off, so you're seeing a drawn sky. The arrow still works."
const NEXT_LABEL = 'NEXT TIME YOU CAN SEE IT'
const COMPASS = [
  ['north', 'N'],
  ['north-east', 'NE'],
  ['east', 'E'],
  ['south-east', 'SE'],
  ['south', 'S'],
  ['south-west', 'SW'],
  ['west', 'W'],
  ['north-west', 'NW'],
] as const

export type CardInput = {
  mode: Mode
  notVisibleReason: Visibility['notVisibleReason']
  iss: IssState
  now: Date
  place: string | null
  pass: Pass | null
  rise: Date | null
  visibleUntil: Date | null
  /** Null while the ISS is on screen, and before the first compass reading. */
  turn: { turnDeg: number; tiltDeg: number } | null
  landscape: boolean
  camera: boolean
}

export type Readout = { label: string; value: string }

export type CardContent = {
  headline: string
  /** The second sentence, only "Look up." */
  accent: string | null
  readouts: Readout[]
  /** `share` is the part of the ring that is filled. */
  next: { label: string; value: string; share: number | null } | null
  note: string | null
  cameraNote: string | null
  /** The headline without live numbers, for screen readers. */
  spoken: string
}

export type VideoContent = {
  badge: string
  sentence: string
  /** `share` is the part of the night that has passed. */
  countdown: { minutes: number; share: number } | null
}

export type DesktopInput = {
  now: Date
  /** Null until the map has loaded, and without an orbit. */
  place: string | null
  /** Null while the orbit loads. Without a location, only its speed means anything. */
  iss: IssState | null
  /** Null without a location. */
  sky: Pick<CardInput, 'mode' | 'notVisibleReason' | 'pass' | 'rise' | 'visibleUntil'> | null
}

export type DesktopContent = {
  headline: string
  readouts: Readout[]
  next: CardContent['next']
  note: string | null
}

export function cardContent(input: CardInput, locale: string): CardContent {
  const content = modeContent(input, locale)
  return input.camera ? content : { ...content, cameraNote: CAMERA_NOTE }
}

function modeContent(input: CardInput, locale: string): CardContent {
  const { mode, notVisibleReason, iss, now, place, pass, rise, visibleUntil, turn, landscape } = input
  const distance = formatDistance(iss.rangeKm, locale)
  const distanceReadout = { label: 'DISTANCE', value: distance }
  const angleReadout = { label: 'ANGLE', value: angleText(iss.elDeg) }

  if (turn) {
    const { turnDeg, tiltDeg } = turn
    const words = turnWords(turnDeg, tiltDeg)
    return plainCard(
      mode === 'below' ? `It's below the horizon. ${words}.` : `${words} until it comes into view.`,
      [
        { label: 'TURN', value: `${degrees(turnDeg)} ${turnDeg < 0 ? '←' : '→'}` },
        { label: 'TILT', value: `${degrees(tiltDeg)} ${tiltDeg < 0 ? '↓' : '↑'}` },
        distanceReadout,
      ],
    )
  }

  if (mode === 'visible') {
    const where = place ? `It's above ${place}` : "It's in your sky"
    if (!input.camera) return plainCard(`${where}, ${howHigh(iss.elDeg)}.`, [])
    const headline = `${where}.`
    const accent = 'Look up.'
    const readouts = landscape ? [distanceReadout] : [distanceReadout, angleReadout]
    if (visibleUntil) {
      const value = formatCountdown(visibleUntil.getTime() - now.getTime())
      readouts.push({ label: 'VISIBLE', value })
    }
    return { ...plainCard(headline, readouts), accent, spoken: `${headline} ${accent}` }
  }

  if (mode === 'notVisible') {
    const where = place ? `It's over ${place}` : "It's up"
    const why = notVisibleReason === 'daylight' ? 'but the sky is too bright' : "in Earth's shadow"
    return {
      ...plainCard(`${where}, ${why}.`, [distanceReadout, angleReadout]),
      next: nextPass(pass, now),
    }
  }

  if (!rise) {
    return {
      ...plainCard("The ISS won't rise here in the next 3 days.", [distanceReadout, angleReadout]),
      note: "Its orbit doesn't come far enough north or south. You can still find it below the horizon.",
    }
  }

  const where = place ? `It's over ${place},` : "It's"
  const risesIn = { label: 'RISES IN', value: formatWait(rise.getTime() - now.getTime()) }
  return {
    ...plainCard(`${where} ${distance} beneath your feet.`, [risesIn, angleReadout]),
    next: nextPass(pass, now),
    spoken: `${where} below the horizon.`,
  }
}

export function directions(
  azDeg: number,
  elDeg: number,
): { headline: string; direction: string; angle: string } {
  const [word, short] = COMPASS[Math.round(azDeg / 45) % 8]
  let headline = `Face ${word} and look ${howHigh(elDeg)}.`
  if (elDeg < 0) headline = `It's below the horizon, to the ${word}.`
  else if (elDeg >= 75) headline = 'Look almost straight up.'
  return {
    headline,
    direction: `${short} · ${degrees(Math.round(azDeg) % 360)}`,
    angle: angleText(elDeg),
  }
}

/** For an ISS above the horizon. */
export function howHigh(elDeg: number): string {
  if (elDeg < 10) return 'just above the horizon'
  if (elDeg < 27) return 'a quarter of the way up'
  if (elDeg < 38) return 'a third of the way up'
  if (elDeg < 53) return 'halfway up'
  if (elDeg < 75) return 'two thirds of the way up'
  return 'almost straight up'
}

/** `night` is null on the day side. */
export function videoContent(night: { start: Date; end: Date } | null, now: Date): VideoContent {
  if (!night) {
    return {
      badge: 'DAY SIDE · DRAWING',
      sentence: "It's on the day side. Its camera can see Earth in daylight.",
      countdown: null,
    }
  }
  const start = night.start.getTime()
  const end = night.end.getTime()
  const minutes = Math.max(1, Math.ceil((end - now.getTime()) / 60_000))
  return {
    badge: 'NIGHT SIDE · DRAWING',
    sentence: `It's on the night side. Daylight returns in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
    countdown: {
      minutes,
      share: Math.min(1, Math.max(0, (now.getTime() - start) / (end - start))),
    },
  }
}

export function desktopContent(input: DesktopInput, locale: string): DesktopContent {
  const { now, place, iss, sky } = input
  const headline = place
    ? `The space station is over ${place}.`
    : 'Where is the space station right now?'
  if (!iss) return { headline, readouts: [], next: null, note: null }

  const speed = { label: 'SPEED', value: formatSpeed(iss.speedKmS, locale) }
  if (!sky) return { headline, readouts: [speed], next: null, note: null }

  const { direction, angle } = directions(iss.azDeg, iss.elDeg)
  const { next, note } = cardContent(
    { ...sky, now, place, iss, turn: null, landscape: false, camera: true },
    locale,
  )
  return {
    headline,
    readouts: [{ label: 'FROM YOU', value: direction }, { label: 'ANGLE', value: angle }, speed],
    next: sky.mode === 'visible' ? visibleNow(sky.visibleUntil, now) : next,
    note,
  }
}

function plainCard(headline: string, readouts: Readout[]): CardContent {
  return { headline, accent: null, readouts, next: null, note: null, cameraNote: null, spoken: headline }
}

function degrees(deg: number): string {
  return `${Math.round(Math.abs(deg))}°`
}

function angleText(elDeg: number): string {
  return `${degrees(elDeg)} ${elDeg < 0 ? 'down' : 'up'}`
}

/** Leaves out a small turn or tilt, but never both. */
function turnWords(turnDeg: number, tiltDeg: number): string {
  const turn = Math.abs(turnDeg)
  const tilt = Math.abs(tiltDeg)
  const min = Math.min(MIN_SPOKEN_DEG, Math.max(turn, tilt))
  const words = [
    ...(turn >= min ? [`turn ${turnDeg < 0 ? 'left' : 'right'}`] : []),
    ...(tilt >= min ? [`tilt ${tiltDeg < 0 ? 'down' : 'up'}`] : []),
  ].join(' and ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

function nextPass(pass: Pass | null, now: Date): CardContent['next'] {
  if (!pass) return { label: NEXT_LABEL, value: 'Not in the next 10 days', share: null }
  const wait = pass.start.getTime() - now.getTime()
  return {
    label: NEXT_LABEL,
    value: formatWhen(pass.start, now),
    share: Math.min(1, Math.max(0, wait / SEARCHED_MS)),
  }
}

function visibleNow(until: Date | null, now: Date): CardContent['next'] {
  if (!until) return null
  const left = formatCountdown(until.getTime() - now.getTime())
  return { label: 'YOU CAN SEE IT NOW', value: `For another ${left}`, share: null }
}
