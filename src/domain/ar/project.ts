import { dot, type Pose, type Vec3 } from './pose'

/** `edgeAngleDeg` points towards the target: 0 is right, 90 is up (screen y points down). */
export type Projection = { x: number; y: number; onScreen: boolean; edgeAngleDeg: number }

/** The field of view covers the camera's long side, whichever way the phone is held. */
export function focalPx(w: number, h: number, longFovDeg = 65): number {
  return Math.max(w, h) / 2 / Math.tan((longFovDeg * Math.PI) / 360)
}

export function project(
  target: Vec3,
  pose: Pose,
  w: number,
  h: number,
  longFovDeg = 65,
): Projection {
  const f = focalPx(w, h, longFovDeg)
  const depth = dot(target, pose.forward)
  const right = dot(target, pose.right)
  const up = dot(target, pose.up)
  const x = w / 2 + (f * right) / depth
  const y = h / 2 - (f * up) / depth
  return {
    x,
    y,
    onScreen: depth > 0 && x >= 0 && x <= w && y >= 0 && y <= h,
    edgeAngleDeg: (Math.atan2(up, right) * 180) / Math.PI,
  }
}
