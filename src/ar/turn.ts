import { azimuthDeg, type Pose } from './pose'

/** From where the camera points to the target. Positive is right and up; the turn is −180 to 180. */
export function turnAndTilt(
  target: { azDeg: number; elDeg: number },
  pose: Pose,
): { turnDeg: number; tiltDeg: number } {
  const sinEl = Math.max(-1, Math.min(1, pose.forward[2]))
  return {
    turnDeg: ((target.azDeg - facingDeg(pose) + 540) % 360) - 180,
    tiltDeg: target.elDeg - (Math.asin(sinEl) * 180) / Math.PI,
  }
}

/** Near vertical the camera has no azimuth of its own, so the top of the screen gives it. */
function facingDeg({ forward, up }: Pose): number {
  if (forward[2] < -Math.SQRT1_2) return azimuthDeg(up)
  if (forward[2] > Math.SQRT1_2) return azimuthDeg([-up[0], -up[1], -up[2]])
  return azimuthDeg(forward)
}
