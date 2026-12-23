import type { Pass } from '../orbit/passes'
import type { IssState } from '../orbit/types'
import type { Mode, View } from '../state/view'
import { formatCountdown, formatDistance, formatWait, formatWhen } from './format'

const SEARCHED_MS = 10 * 86_400_000
const MIN_SPOKEN_DEG = 5

export type CardInput = {
  mode: Mode
  notVisibleReason: View['notVisibleReason']
  iss: IssState
  now: Date
  place: string | null
  pass: Pass | null
  rise: Date | null
  visibleUntil: Date | null
  /** Null while the ISS is on screen, and before the first compass reading. */
  turn: { turnDeg: number; tiltDeg: number } | null
  landscape: boolean
}

export type Readout = { label: string; value: string }

export type CardContent = {
  headline: string
  /** The second sentence, only "Look up." */
  accent: string | null
  readouts: Readout[]
  /** `share` is the part of the ring that is filled. */
  next: { value: string; share: number | null } | null
  note: string | null
  /** The headline without live numbers, for screen readers. */
  spoken: string
}

export function cardContent(input: CardInput, locale: string): CardContent {
  const { mode, notVisibleReason, iss, now, place, pass, rise, visibleUntil, turn, landscape } = input
  const distance = formatDistance(iss.rangeKm, locale)
  const distanceReadout = { label: 'DISTANCE', value: distance }
  const angleReadout = { label: 'ANGLE', value: `${degrees(iss.elDeg)} ${iss.elDeg < 0 ? 'down' : 'up'}` }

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
    const headline = place ? `It's above ${place}.` : "It's in your sky."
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

function plainCard(headline: string, readouts: Readout[]): CardContent {
  return { headline, accent: null, readouts, next: null, note: null, spoken: headline }
}

function degrees(deg: number): string {
  return `${Math.round(Math.abs(deg))}°`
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
  if (!pass) return { value: 'Not in the next 10 days', share: null }
  const wait = pass.start.getTime() - now.getTime()
  return {
    value: formatWhen(pass.start, now),
    share: Math.min(1, Math.max(0, wait / SEARCHED_MS)),
  }
}
