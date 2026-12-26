import type { SatRec } from 'satellite.js'
import { issState } from './orbit/iss'
import { isIssSunlit, isSkyDark } from './orbit/sun'
import type { Observer } from './orbit/types'
import { modeOf } from './view'

export type Target = { azDeg: number; elDeg: number }

export type SkyInput = {
  satrec: SatRec
  obs: Observer
  clock: () => Date
  /** Pins the icon to a fixed point instead of the ISS, to check accuracy. */
  debugTarget: Target | null
}

export type Sky = ReturnType<typeof computeSky>

/** What is known without a compass. */
export function computeSky({ satrec, obs, clock, debugTarget }: SkyInput) {
  const now = clock()
  const iss = { ...issState(satrec, obs, now), ...debugTarget }
  const skyDark = isSkyDark(obs, now)
  const sunlit = isIssSunlit(iss.eciKm, now)
  return { now, iss, skyDark, sunlit, ...modeOf(iss, skyDark, sunlit) }
}
