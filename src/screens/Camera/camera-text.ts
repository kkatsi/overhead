import type { IssState } from '../../domain/orbit/types'
import type { View } from '../../domain/view'
import { formatDistance, formatSpeed } from '../../ui/format'
import type { Status } from './status'

const CALIBRATE_HEADLINE = 'Your compass is unsure.'
const CALIBRATE_ADVICE =
  'Move your phone in a slow figure 8, two or three times. Stay away from metal and cars.'

export const CALIBRATE = {
  headline: CALIBRATE_HEADLINE,
  advice: CALIBRATE_ADVICE,
  spoken: `${CALIBRATE_HEADLINE} ${CALIBRATE_ADVICE}`,
}

export function statusText(status: Status): { mark: string | null; text: string } {
  switch (status.code) {
    case 'compassUnsure':
      return {
        mark: null,
        text: status.accuracyDeg === null ? 'COMPASS UNSURE' : `± ${Math.round(status.accuracyDeg)}° UNSURE`,
      }
    case 'noCamera':
      return { mark: null, text: 'NO CAMERA · DRAWN SKY' }
    case 'below':
      return { mark: '↓', text: 'BELOW THE HORIZON' }
    case 'notVisible':
      return { mark: '○', text: 'NOT VISIBLE' }
    case 'locked':
      return { mark: '●', text: 'LOCKED' }
  }
}

export function calloutText(
  { altKm, rangeKm, speedKmS }: Pick<IssState, 'altKm' | 'rangeKm' | 'speedKmS'>,
  { mode }: Pick<View, 'mode'>,
  locale: string,
): { distance: string; detail: string } {
  if (mode === 'below') return { distance: formatDistance(rangeKm, locale), detail: 'through the Earth' }
  return { distance: `${formatDistance(altKm, locale)} up`, detail: formatSpeed(speedKmS, locale) }
}

export function issLabel({ mode, notVisibleReason }: Pick<View, 'mode' | 'notVisibleReason'>): string {
  const name = 'International Space Station'
  if (mode === 'below') return `${name}, below the horizon`
  return notVisibleReason === 'daylight' ? `${name}, not visible` : name
}
