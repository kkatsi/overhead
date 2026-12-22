import { poseFromEuler, type Pose } from '../ar/pose'
import { createPoseSmoother } from '../ar/smooth'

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
    // The compass follows the top of the phone, which leans backwards above the horizon.
    return 360 - e.webkitCompassHeading + (Math.abs(e.beta) > 90 ? 180 : 0)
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

function accuracyDeg({ webkitCompassAccuracy }: CompassEvent): number | null {
  if (webkitCompassAccuracy === undefined) return null
  return webkitCompassAccuracy < 0 ? Infinity : webkitCompassAccuracy
}
