import { twoline2satrec } from 'satellite.js'
import { loadTle } from '../device/tle'
import type { Orbit } from './start-state'

/** The orbit of the ISS. `onChange` runs when it has loaded or failed. */
export function useOrbit(onChange: () => void) {
  let orbit: Orbit = 'loading'
  let loaded: Promise<void> = Promise.resolve()

  async function request() {
    try {
      const { line1, line2 } = await loadTle(Date.now())
      orbit = twoline2satrec(line1, line2)
    } catch {
      orbit = 'failed'
    }
    onChange()
  }

  return {
    current: () => orbit,
    satrec: () => (typeof orbit === 'string' ? null : orbit),
    /** A retry keeps the last answer until the new one is there. */
    load: () => (loaded = request()),
    loaded: () => loaded,
  }
}
