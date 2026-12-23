import type { SatRec } from 'satellite.js'
import { enuFromAzEl, type Pose } from '../ar/pose'
import { project } from '../ar/project'
import { issState } from '../orbit/iss'
import type { Observer } from '../orbit/types'
import { aimPoint } from '../state/view'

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

/** Where the off-screen arrow is centred: from the aim point towards the target, clear of the bar and card. */
export function edgePoint(edgeAngleDeg: number, w: number, h: number): { x: number; y: number } {
  const [left, right, top, bottom] =
    w > h ? [92, 0.55 * w, 108, h - 88] : [46, w - 46, 150, 0.63 * h]
  const aim = aimPoint(w, h)
  const dx = Math.cos((edgeAngleDeg * Math.PI) / 180)
  const dy = -Math.sin((edgeAngleDeg * Math.PI) / 180)
  const toSide = ((dx > 0 ? right : left) - aim.x) / dx
  const toEnd = ((dy > 0 ? bottom : top) - aim.y) / dy
  const distance = Math.min(toSide, toEnd)
  return { x: aim.x + distance * dx, y: aim.y + distance * dy }
}
