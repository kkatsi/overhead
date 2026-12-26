import type { SatRec } from 'satellite.js'
import { ANYWHERE, issState } from '../domain/orbit/iss'
import { placeName, type Places } from '../domain/orbit/places'
import { isSkyDark } from '../domain/orbit/sun'
import type { Observer } from '../domain/orbit/types'
import type { StartState } from '../screens/Start/start-text'

export type Orbit = SatRec | 'loading' | 'failed'

/** Null when no orbit can be had. */
export function startState(
  orbit: Orbit,
  observer: Observer | null,
  places: Places | null,
  now: Date,
): StartState | null {
  const day = observer !== null && !isSkyDark(observer, now)
  if (orbit === 'failed') return null
  if (orbit === 'loading') return { orbit, day, now, distanceKm: null, place: null }
  try {
    const { latDeg, lonDeg, rangeKm } = issState(orbit, observer ?? ANYWHERE, now)
    return {
      orbit: 'ready',
      day,
      now,
      distanceKm: observer && rangeKm,
      place: places && placeName(latDeg, lonDeg, places),
    }
  } catch {
    return null
  }
}
