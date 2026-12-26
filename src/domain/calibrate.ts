const POOR_FOR_MS = 2000

/** Decides when to ask for a compass calibration. Call `update` every frame, `time` in ms. */
export function createCalibrateHint(): {
  update(showCalibrate: boolean, time: number): boolean
  skip(): void
} {
  let poorSince: number | undefined
  let skipped = false
  return {
    update(showCalibrate, time) {
      poorSince = showCalibrate ? (poorSince ?? time) : undefined
      return !skipped && poorSince !== undefined && time - poorSince >= POOR_FOR_MS
    },
    skip() {
      skipped = true
    },
  }
}
