import type { SatRec } from 'satellite.js'
import { enuFromAzEl, type Pose } from '../ar/pose'
import { project } from '../ar/project'
import { issState } from '../orbit/iss'
import type { Observer } from '../orbit/types'

const TRAIL_POINTS = 12
const TRAIL_STEP_MS = 5_000

export type Target = { azDeg: number; elDeg: number }

export function parseTarget(search: string): Target | null {
  const parts = new URLSearchParams(search).get('target')?.split(',') ?? []
  // Number('') is 0, so a blank part has to be refused by hand.
  const [azDeg, elDeg, ...rest] = parts.map((part) => (part.trim() ? Number(part) : NaN))

  if (azDeg === undefined || elDeg === undefined || rest.length > 0) return null
  if (!Number.isFinite(azDeg) || !Number.isFinite(elDeg) || Math.abs(elDeg) > 90) return null
  return { azDeg, elDeg }
}

/** Where the ISS will be over the next minute, nearest first, without the points off screen. */
export function trailPoints(
  satrec: SatRec,
  obs: Observer,
  pose: Pose,
  now: Date,
  w: number,
  h: number,
): { x: number; y: number }[] {
  return Array.from({ length: TRAIL_POINTS }, (_, i) => {
    const at = new Date(now.getTime() + (i + 1) * TRAIL_STEP_MS)
    const { azDeg, elDeg } = issState(satrec, obs, at)
    return project(enuFromAzEl(azDeg, elDeg), pose, w, h)
  })
    .filter(({ onScreen }) => onScreen)
    .map(({ x, y }) => ({ x, y }))
}
