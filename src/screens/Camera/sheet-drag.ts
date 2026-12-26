const CLOSE_AFTER_PX = 120
/** A quick flick closes the sheet sooner. */
const FLICK_PX = 24
const FLICK_PX_PER_MS = 0.5

/** Whether letting go of the sheet closes it, after a drag down by `distancePx`. */
export function dragCloses(distancePx: number, ms: number): boolean {
  return distancePx > CLOSE_AFTER_PX || (distancePx > FLICK_PX && distancePx / ms > FLICK_PX_PER_MS)
}
