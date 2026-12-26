import type { Mode } from '../../domain/view'

export type Status =
  /** Without a number when the compass gives none, or an invalid one. */
  | { code: 'compassUnsure'; accuracyDeg: number | null }
  | { code: 'noCamera' | 'below' | 'notVisible' | 'locked' }

/** What the chip at the top reports. Null while the ISS still has to be found. */
export function statusOf(state: {
  calibrating: boolean
  accuracyDeg: number | null
  camera: boolean
  offScreen: boolean
  mode: Mode | null
  locked: boolean
}): Status | null {
  if (state.calibrating) {
    const known = state.accuracyDeg !== null && Number.isFinite(state.accuracyDeg)
    return { code: 'compassUnsure', accuracyDeg: known ? state.accuracyDeg : null }
  }
  if (!state.camera) return { code: 'noCamera' }
  if (state.offScreen) return null
  if (state.mode === 'below' || state.mode === 'notVisible') return { code: state.mode }
  return state.locked ? { code: 'locked' } : null
}
