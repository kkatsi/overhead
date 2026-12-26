import { createSignal, onSettled } from 'solid-js'
import { createLens } from '../../device/lens'
import type { Grants } from '../../device/permissions'
import { createFrameWatch } from '../../domain/frame-watch'

type Point = { x: number; y: number }

/** The glass lens over the camera picture, for as long as the phone can draw it fast enough. */
export function useLens(props: { grants: Grants; lens: boolean }, video: HTMLVideoElement) {
  const canvas = document.createElement('canvas')
  const frameWatch = createFrameWatch()
  let lens: ReturnType<typeof createLens> = null
  const [at, setAt] = createSignal<Point | null>(null)
  const [unusable, setUnusable] = createSignal(false)

  function free() {
    // Freeing the context fires the same event.
    canvas.removeEventListener('webglcontextlost', giveUp)
    lens?.dispose()
    lens = null
  }

  /** For good: a lens that comes and goes would be worse than none. */
  function giveUp() {
    free()
    setUnusable(true)
  }

  onSettled(() => {
    const { camera } = props.grants
    const wanted = props.lens && !matchMedia('(prefers-reduced-transparency: reduce)').matches
    lens = camera && wanted ? createLens(video, canvas) : null
    setUnusable(camera !== null && lens === null)
    canvas.addEventListener('webglcontextlost', giveUp)
    return free
  })

  return {
    canvas,
    /** Where the lens is drawn. Null while the plain ring shows. */
    at,
    /** The camera shows, but the lens can't be used. */
    unusable,
    /** Call every frame, `time` in ms. Slow frames count only while `timed`. */
    draw(point: Point | null, w: number, h: number, timed: boolean, time: number) {
      const shown = point !== null && lens !== null && lens.draw(point.x, point.y, w, h)
      const tooSlow = frameWatch.update(shown && timed, time)
      if (tooSlow && lens) giveUp()
      setAt(shown && !tooSlow ? point : null)
    },
  }
}
