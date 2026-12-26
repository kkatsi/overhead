import type { SatRec } from 'satellite.js'
import { createSignal, onSettled } from 'solid-js'
import { loadStreamId, playerUrl } from '../../device/live-video'
import { nightSide } from '../../domain/orbit/passes'
import { videoContent, type VideoContent } from '../../ui/guidance'

const CLOSE_AFTER_PX = 120
/** A quick flick closes the sheet sooner. */
const FLICK_PX = 24
const FLICK_PX_PER_MS = 0.5

/** Whether letting go of the sheet closes it, after a drag down by `distancePx`. */
export function dragCloses(distancePx: number, ms: number): boolean {
  return distancePx > CLOSE_AFTER_PX || (distancePx > FLICK_PX && distancePx / ms > FLICK_PX_PER_MS)
}

export type VideoSheetProps = { satrec: SatRec; clock: () => Date; onClose: () => void }

export function useVideoSheet(props: VideoSheetProps) {
  let dialog!: HTMLDialogElement
  const [content, setContent] = createSignal<VideoContent | null>(null)
  const [player, setPlayer] = createSignal<string | null>(null)

  let grabbed: { y: number; time: number } | null = null

  function grab(event: PointerEvent & { currentTarget: HTMLElement; target: Element }) {
    if (event.target.closest('button')) return
    grabbed = { y: event.clientY, time: event.timeStamp }
    event.currentTarget.setPointerCapture(event.pointerId)
    dialog.classList.add('dragging')
  }

  function drag(event: PointerEvent) {
    if (grabbed) dialog.style.translate = `0 ${Math.max(0, event.clientY - grabbed.y)}px`
  }

  async function release(event: PointerEvent) {
    if (!grabbed) return
    const closes =
      event.type === 'pointerup' && dragCloses(event.clientY - grabbed.y, event.timeStamp - grabbed.time)
    grabbed = null
    dialog.classList.remove('dragging')
    dialog.style.translate = closes ? '0 100%' : ''
    if (!closes) return
    await Promise.allSettled(dialog.getAnimations().map((slide) => slide.finished))
    dialog.close()
  }

  onSettled(() => {
    const update = () => {
      const now = props.clock()
      setContent(videoContent(nightSide(props.satrec, now), now))
    }
    update()
    dialog.showModal()
    loadStreamId().then((id) => setPlayer(id && playerUrl(id)))
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  })

  return {
    /** Null until the sheet shows. */
    content,
    /** The address of the live video. Null without a stream. */
    player,
    grab,
    drag,
    release,
    setDialog: (element: HTMLDialogElement) => {
      dialog = element
    },
    close: () => dialog.close(),
    /** The content fills the dialog, so only a tap outside hits the dialog itself. */
    tap: (event: MouseEvent) => {
      if (event.target === dialog) dialog.close()
    },
    closed: () => props.onClose(),
  }
}
