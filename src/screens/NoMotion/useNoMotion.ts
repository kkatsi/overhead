import { createSignal, onSettled } from 'solid-js'
import { createForecast } from '../../domain/forecast'
import type { Places } from '../../domain/orbit/places'
import { computeSky, type SkyInput } from '../../domain/sky'
import { cardContent, directions } from '../../ui/guidance'
import { diagramShape } from './diagram-shape'
import { diagramLabel } from './no-motion-text'

export type NoMotionProps = SkyInput & { places: Places | null; onRetry: () => void }

export function useNoMotion(props: NoMotionProps) {
  const [now, setNow] = createSignal<ReturnType<typeof look> | null>(null)

  function look(forecast: ReturnType<typeof createForecast>) {
    const sky = computeSky(props)
    const { azDeg, elDeg } = sky.iss
    const known = forecast(sky.now, sky.iss, sky.mode, props.places)
    const { next, note } = cardContent(
      { ...sky, ...known, turn: null, landscape: false, camera: true },
      navigator.language,
    )
    return {
      ...directions(azDeg, elDeg),
      next,
      note,
      diagram: { shape: diagramShape(elDeg), label: diagramLabel(azDeg, elDeg) },
    }
  }

  onSettled(() => {
    const forecast = createForecast(props.satrec, props.obs)
    const update = () => setNow(look(forecast))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  })

  return {
    /** Null until the first look. */
    now,
    retry: () => props.onRetry(),
  }
}
