import type { SatRec } from 'satellite.js'
import { nextRise, nextVisiblePass, visibleUntil, type Pass } from '../orbit/passes'
import { placeName, type Places } from '../orbit/places'
import type { IssState, Observer } from '../orbit/types'
import type { Mode } from '../state/view'

export type Forecast = {
  place: string | null
  pass: Pass | null
  rise: Date | null
  visibleUntil: Date | null
}

const SECOND = 1000
const MINUTE = 60 * SECOND

/** Called every frame, so it keeps the slow answers: the place for 1 s, the prediction for 1 min. */
export function createForecast(
  satrec: SatRec,
  obs: Observer,
): (now: Date, iss: IssState, mode: Mode, places: Places | null) => Forecast {
  let place: string | null = null
  let placeAt = -Infinity
  let prediction: Omit<Forecast, 'place'> = { pass: null, rise: null, visibleUntil: null }
  let predictedAt = -Infinity
  let predictedMode: Mode | undefined

  return (now, iss, mode, places) => {
    const time = now.getTime()
    if (places && time - placeAt >= SECOND) {
      place = placeName(iss.latDeg, iss.lonDeg, places)
      placeAt = time
    }
    if (mode !== predictedMode || time - predictedAt >= MINUTE) {
      prediction = {
        pass: nextVisiblePass(satrec, obs, now),
        rise: nextRise(satrec, obs, now),
        // It never returns if the ISS is never visible.
        visibleUntil: mode === 'visible' ? visibleUntil(satrec, obs, now) : null,
      }
      predictedAt = time
      predictedMode = mode
    }
    return { place, ...prediction }
  }
}
