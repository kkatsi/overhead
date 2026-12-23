const WINDOW_MS = 2000
const MIN_FPS = 45
const HIDDEN_PAGE_GAP_MS = 500

/** Notices when the last 2 s had a low frame rate. Call `update` every frame, `time` in ms. */
export function createFrameWatch(): { update(counting: boolean, time: number): boolean } {
  /** Back to the last frame that is at least 2 s old. */
  let times: number[] = []
  let tooSlow = false
  return {
    update(counting, time) {
      if (!counting || time - (times.at(-1) ?? time) > HIDDEN_PAGE_GAP_MS) times = []
      if (!counting) return tooSlow
      times.push(time)
      while (times.length > 1 && time - times[1]! >= WINDOW_MS) times.shift()
      const elapsed = time - times[0]!
      if (elapsed >= WINDOW_MS) tooSlow ||= ((times.length - 1) * 1000) / elapsed < MIN_FPS
      return tooSlow
    },
  }
}
