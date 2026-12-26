/** Compass noise at the edge of the lock area must not make the phone buzz over and over. */
const REARM_MS = 1000

/** Decides when to buzz: once per lock. Call `update` every frame, `time` in ms. */
export function createLockPulse(): { update(locked: boolean, hidden: boolean, time: number): boolean } {
  let unlockedAt: number | null = -Infinity
  return {
    update(locked, hidden, time) {
      if (!locked) {
        unlockedAt ??= time
        return false
      }
      const pulse = unlockedAt !== null && time - unlockedAt >= REARM_MS && !hidden
      unlockedAt = null
      return pulse
    },
  }
}
