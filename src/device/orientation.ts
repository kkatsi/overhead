import { azimuthDeg, poseFromEuler, type Pose } from '../domain/ar/pose'
import { createPoseSmoother } from '../domain/ar/smooth'

/** `accuracyDeg`: null is unknown (Android), Infinity is an invalid compass (iPhone). */
export type Heading = { pose: Pose; accuracyDeg: number | null }

export type CompassEvent = DeviceOrientationEvent & {
  webkitCompassHeading?: number
  webkitCompassAccuracy?: number
}

/** Android sends the second one; iPhone sends only the first, with a compass heading. */
export const ORIENTATION_EVENTS = ['deviceorientation', 'deviceorientationabsolute'] as const

/** Degrees counter-clockwise from north, or null when the event has no absolute direction. */
export function absoluteAlpha(e: CompassEvent): number | null {
  if (e.alpha === null || e.beta === null || e.gamma === null) return null
  if (typeof e.webkitCompassHeading === 'number') {
    // Measured on an iPhone: the compass follows the top of the phone while that is near level,
    // and the camera once the phone is upright. A slow tilt showed no jump at 45°.
    const { forward, up: top } = poseFromEuler(0, e.beta, e.gamma, 0)
    const measured = Math.abs(top[2]) > Math.SQRT1_2 ? forward : top
    return azimuthDeg(measured) - e.webkitCompassHeading
  }
  return e.absolute ? e.alpha : null
}

export function startOrientation(onPose: (h: Heading) => void, win: Window = window): () => void {
  const smooth = createPoseSmoother()

  function onEvent(event: Event) {
    const e = event as CompassEvent
    const alpha = absoluteAlpha(e)
    if (alpha === null) return
    const pose = poseFromEuler(alpha, e.beta!, e.gamma!, win.screen.orientation.angle)
    onPose({ pose: smooth(pose), accuracyDeg: accuracyDeg(e) })
  }

  for (const type of ORIENTATION_EVENTS) win.addEventListener(type, onEvent)
  return () => {
    for (const type of ORIENTATION_EVENTS) win.removeEventListener(type, onEvent)
  }
}

/** True at the first event with an absolute direction, false when none arrives within 1 s. */
export function hasCompass(win: Window = window): Promise<boolean> {
  return new Promise((resolve) => {
    function finish(found: boolean) {
      clearTimeout(timer)
      stop()
      resolve(found)
    }
    const stop = startOrientation(() => finish(true), win)
    const timer = setTimeout(() => finish(false), 1000)
  })
}

function accuracyDeg({ webkitCompassAccuracy }: CompassEvent): number | null {
  if (webkitCompassAccuracy === undefined) return null
  return webkitCompassAccuracy < 0 ? Infinity : webkitCompassAccuracy
}
