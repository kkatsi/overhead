const WINDOW_MS = 2000
const MIN_FPS = 45
const HIDDEN_PAGE_GAP_MS = 500

/** Notices when the frame rate stays low. Call `update` every frame, `time` in ms. */
export function createFrameWatch(): { update(counting: boolean, time: number): boolean } {
  let window: { start: number; last: number; intervals: number } | undefined
  let tooSlow = false
  return {
    update(counting, time) {
      if (!counting) {
        window = undefined
        return tooSlow
      }
      if (!window || time - window.last > HIDDEN_PAGE_GAP_MS) {
        window = { start: time, last: time, intervals: 0 }
        return tooSlow
      }
      window.last = time
      window.intervals++
      const elapsed = time - window.start
      if (elapsed >= WINDOW_MS) {
        tooSlow ||= (window.intervals * 1000) / elapsed < MIN_FPS
        window = { start: time, last: time, intervals: 0 }
      }
      return tooSlow
    },
  }
}
