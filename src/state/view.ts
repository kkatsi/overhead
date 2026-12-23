import { focalPx, type Projection } from '../ar/project'
import type { IssState } from '../orbit/types'

export type Mode = 'visible' | 'notVisible' | 'below'

export type View = {
  mode: Mode
  notVisibleReason: 'daylight' | 'shadow' | null
  locked: boolean
  /** The dashed uncertainty ring, 88 to 150. */
  ringRadiusPx: number
  showCalibrate: boolean
}

/** The glass lens never changes size, unlike the ring. */
export const LENS_RADIUS_PX = 70

const MIN_RING_PX = 88
const MAX_RING_PX = 150
const UNKNOWN_ACCURACY_DEG = 15
const CALIBRATE_ABOVE_DEG = 20
/** What the lens, the callout and the card need under the aim point. */
const ROOM_BELOW_PX = 406

/** Where the lens sits, clear of the card. */
export function aimPoint(w: number, h: number): { x: number; y: number } {
  return w > h ? { x: 0.3 * w, y: 0.5 * h } : { x: 0.5 * w, y: Math.min(0.427 * h, h - ROOM_BELOW_PX) }
}

function ringRadius(accuracyDeg: number | null, w: number, h: number): number {
  // tan is NaN at Infinity and negative past 90°, so limit the angle first.
  const angleDeg = Math.min(accuracyDeg ?? UNKNOWN_ACCURACY_DEG, 89)
  const radius = focalPx(w, h) * Math.tan((angleDeg * Math.PI) / 180)
  return Math.min(MAX_RING_PX, Math.max(MIN_RING_PX, radius))
}

export function modeOf(
  iss: IssState,
  skyDark: boolean,
  sunlit: boolean,
): Pick<View, 'mode' | 'notVisibleReason'> {
  const below = iss.elDeg < 0
  const notVisibleReason = below ? null : !skyDark ? 'daylight' : !sunlit ? 'shadow' : null
  return { mode: below ? 'below' : notVisibleReason ? 'notVisible' : 'visible', notVisibleReason }
}

export function deriveView(
  iss: IssState,
  skyDark: boolean,
  sunlit: boolean,
  projection: Projection,
  accuracyDeg: number | null,
  w: number,
  h: number,
): View {
  const aim = aimPoint(w, h)
  return {
    ...modeOf(iss, skyDark, sunlit),
    locked:
      projection.onScreen &&
      Math.hypot(projection.x - aim.x, projection.y - aim.y) <= LENS_RADIUS_PX,
    ringRadiusPx: ringRadius(accuracyDeg, w, h),
    showCalibrate: accuracyDeg !== null && accuracyDeg > CALIBRATE_ABOVE_DEG,
  }
}
