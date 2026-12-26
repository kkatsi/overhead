import type { IssState } from '../../domain/orbit/types'
import type { Mode, Visibility } from '../../domain/view'
import { formatDistance, formatSpeed } from '../../ui/format'

export const CALIBRATE = {
  headline: 'Your compass is unsure.',
  advice: 'Move your phone in a slow figure 8, two or three times. Stay away from metal and cars.',
}

/** The chip at the top. Null while the ISS still has to be found. */
export function statusText(state: {
  calibrating: boolean
  /** Null when the compass gives none, Infinity when it is invalid. */
  accuracyDeg: number | null
  camera: boolean
  offScreen: boolean
  mode: Mode | null
  locked: boolean
}): { mark?: string; text: string; accent?: boolean } | null {
  if (state.calibrating) {
    const known = state.accuracyDeg !== null && Number.isFinite(state.accuracyDeg)
    return { text: known ? `± ${Math.round(state.accuracyDeg!)}° UNSURE` : 'COMPASS UNSURE' }
  }
  if (!state.camera) return { text: 'NO CAMERA · DRAWN SKY' }
  if (state.offScreen) return null
  if (state.mode === 'below') return { mark: '↓', text: 'BELOW THE HORIZON' }
  if (state.mode === 'notVisible') return { mark: '○', text: 'NOT VISIBLE' }
  return state.locked ? { mark: '●', text: 'LOCKED', accent: true } : null
}

export function calloutText(
  { altKm, rangeKm, speedKmS }: Pick<IssState, 'altKm' | 'rangeKm' | 'speedKmS'>,
  { mode }: { mode: Mode },
  locale: string,
): { distance: string; detail: string } {
  if (mode === 'below') return { distance: formatDistance(rangeKm, locale), detail: 'through the Earth' }
  return { distance: `${formatDistance(altKm, locale)} up`, detail: formatSpeed(speedKmS, locale) }
}

export function issLabel({ mode, notVisibleReason }: Visibility): string {
  const name = 'International Space Station'
  if (mode === 'below') return `${name}, below the horizon`
  return notVisibleReason === 'daylight' ? `${name}, not visible` : name
}
