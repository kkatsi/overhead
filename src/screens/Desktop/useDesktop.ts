import type { SatRec } from 'satellite.js'
import { createMemo, onSettled } from 'solid-js'
import { createForecast } from '../../domain/forecast'
import { ANYWHERE, issState } from '../../domain/orbit/iss'
import type { Observer } from '../../domain/orbit/types'
import { computeSky } from '../../domain/sky'
import { desktopContent } from '../../ui/guidance'
import { qrCode } from './qr-code'

const SITE = 'https://kkatsi.github.io/overhead/'

export type Known = {
  /** Null while the orbit loads. */
  satrec: SatRec | null
  /** Null until the location is known, and when it is refused. */
  obs: Observer | null
}

export type DesktopProps = {
  now: Date
  place: string | null
  known: Known
  /** Takes the focus when it comes back from another screen. */
  focused: boolean
}

export function useDesktop(props: DesktopProps) {
  let headline!: HTMLHeadingElement
  onSettled(() => {
    if (props.focused) headline.focus()
  })

  let forecast: ReturnType<typeof createForecast> | null = null
  let forecastFrom: Observer | null = null

  const content = createMemo(() => {
    const { now, place } = props
    const { satrec, obs } = props.known
    const iss = satrec && issState(satrec, obs ?? ANYWHERE, now)
    if (!satrec || !obs) return desktopContent({ now, place, iss, sky: null }, navigator.language)

    if (!forecast || forecastFrom !== obs) {
      forecast = createForecast(satrec, obs)
      forecastFrom = obs
    }
    const sky = computeSky({ satrec, obs, clock: () => now, debugTarget: null })
    const known = forecast(now, sky.iss, sky.mode, null)
    return desktopContent({ now, place, iss, sky: { ...sky, ...known } }, navigator.language)
  })

  return {
    content,
    qr: qrCode(SITE),
    setHeadline: (element: HTMLHeadingElement) => {
      headline = element
    },
  }
}
