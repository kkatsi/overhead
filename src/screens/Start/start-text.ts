import { formatDistance } from '../../ui/format'

export type StartState = {
  orbit: 'loading' | 'ready'
  day: boolean
  now: Date
  /** Null without an orbit or a location. */
  distanceKm: number | null
  /** Null without an orbit or the map. */
  place: string | null
}

const INTRO = {
  night: "Hold your phone up to the sky. We'll point you to the ISS, right now, wherever it is.",
  day: "Hold your phone up to the sky. We'll point you to the ISS, right now. In daylight you can't see it, but you can still aim at it.",
}

/** Leaves out "Find it.", which has its own colour. */
export function startHeadline(
  { distanceKm, place }: Pick<StartState, 'distanceKm' | 'place'>,
  locale: string,
): string {
  if (distanceKm !== null) return `The space station is ${formatDistance(distanceKm, locale)} away.`
  if (place === null) return 'Where is the space station right now?'
  return `The space station is over ${place} right now.`
}

export function startIntro({ day }: Pick<StartState, 'day'>): string {
  return INTRO[day ? 'day' : 'night']
}

export function startClock({ now, orbit }: Pick<StartState, 'now' | 'orbit'>): string {
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return orbit === 'ready' ? `LIVE · ${time}` : time
}
