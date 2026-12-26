import { createSignal, flush } from 'solid-js'
import type { CardContent } from '../../ui/guidance'
import { calibrateFits, cardFits } from './overlay-layout'

/** From the boards' card to the smallest one. */
const FITS = [
  { tight: false, callout: true, cameraNote: true },
  { tight: true, callout: true, cameraNote: true },
  { tight: true, callout: false, cameraNote: true },
  { tight: true, callout: false, cameraNote: false },
]

const CALIBRATE_FITS = [
  { figure: true, tight: false },
  { figure: false, tight: false },
  { figure: false, tight: true },
]

/** Picks the largest card that leaves the ring and the callout free, by trying them on the screen. */
export function useCardFit() {
  let box: HTMLDivElement | undefined
  let measured = ''
  const [fit, setFit] = createSignal(FITS[0]!)
  const [calibrateFit, setCalibrateFit] = createSignal(CALIBRATE_FITS[0]!)
  /** The card's top left corner. Null without a card. */
  const [corner, setCorner] = createSignal<{ left: number; top: number } | null>(null)

  function measure(card: HTMLDivElement) {
    const { offsetLeft: left, offsetTop: top } = card
    setCorner({ left, top })
    return { left, top }
  }

  return {
    fit,
    calibrateFit,
    corner,
    setBox: (element: HTMLDivElement) => {
      box = element
    },
    /** Call every frame. Measures only when the content or the screen has changed. */
    update(content: CardContent | 'calibrate' | null, w: number, h: number, offScreen: () => boolean) {
      if (!content || !box) {
        measured = ''
        setCorner(null)
        return
      }
      const key = JSON.stringify([w, h, content])
      if (key === measured) return
      measured = key
      if (content === 'calibrate') {
        for (const option of CALIBRATE_FITS) {
          setCalibrateFit(option)
          flush()
          if (calibrateFits(measure(box), w, h)) return
        }
        return
      }
      for (const option of FITS) {
        setFit(option)
        flush()
        if (cardFits(measure(box), w, h, option.callout && !offScreen())) return
      }
    },
  }
}
