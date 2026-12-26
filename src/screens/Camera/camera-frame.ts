import type { Heading } from '../../device/orientation'
import { enuFromAzEl } from '../../domain/ar/pose'
import { project } from '../../domain/ar/project'
import { turnAndTilt } from '../../domain/ar/turn'
import type { Sky, SkyInput } from '../../domain/sky'
import { deriveView, LENS_RADIUS_PX } from '../../domain/view'
import { trailPoints } from './overlay-layout'

export type CameraFrame = ReturnType<typeof computeFrame>

/** Where everything is on the screen, for one reading of the compass. */
export function computeFrame(
  { satrec, obs, debugTarget }: Omit<SkyInput, 'clock'>,
  { now, iss, mode, notVisibleReason }: Sky,
  { pose, accuracyDeg }: Heading,
  w: number,
  h: number,
) {
  const projection = project(enuFromAzEl(iss.azDeg, iss.elDeg), pose, w, h)
  const trail = debugTarget
    ? []
    : trailPoints(satrec, obs, pose, now, w, h).filter(
        ({ x, y }) => Math.hypot(x - projection.x, y - projection.y) > LENS_RADIUS_PX,
      )
  return {
    iss,
    mode,
    notVisibleReason,
    projection,
    trail,
    turn: turnAndTilt(iss, pose),
    accuracyDeg,
    ...deriveView(projection, accuracyDeg, w, h),
  }
}
