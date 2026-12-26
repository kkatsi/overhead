import { createMemo, createSignal, flush, onSettled } from 'solid-js'
import { startOrientation, type Heading } from '../../device/orientation'
import type { Grants } from '../../device/permissions'
import { createForecast, type Forecast } from '../../domain/forecast'
import type { Places } from '../../domain/orbit/places'
import { computeSky, type Sky, type SkyInput } from '../../domain/sky'
import { cardContent } from '../../ui/guidance'
import { computeFrame, type CameraFrame } from './camera-frame'
import { CALIBRATE, statusText } from './camera-text'
import { createLockPulse } from './lock-pulse'
import { statusOf } from './status'
import { useCameraPicture } from './useCameraPicture'
import { useCardFit } from './useCardFit'
import { useCompassHint } from './useCompassHint'
import { useLens } from './useLens'
import { useOverlay } from './useOverlay'

export type CameraProps = SkyInput & {
  grants: Grants
  /** Null until the map has loaded. */
  places: Places | null
  /** False to try the view without the glass lens. */
  lens: boolean
  onClose: () => void
}

export function useCamera(props: CameraProps) {
  let root!: HTMLDivElement
  let closeButton!: HTMLButtonElement
  let videoButton!: HTMLButtonElement
  const [size, setSize] = createSignal({ w: innerWidth, h: innerHeight })
  const [sky, setSky] = createSignal<(Sky & Forecast) | null>(null)
  /** Null until the phone reports where it points. */
  const [frame, setFrame] = createSignal<CameraFrame | null>(null)
  const [sheetOpen, setSheetOpen] = createSignal(false)

  const picture = useCameraPicture(props)
  const lens = useLens(props, picture.video)
  const hint = useCompassHint(() => closeButton.focus())
  const cardFit = useCardFit()
  /** Hides everything that depends on the compass. */
  const calibrating = () => hint.due() && !sheetOpen()
  const overlay = useOverlay({
    frame,
    size,
    corner: cardFit.corner,
    calibrating,
    withCallout: () => !props.debugTarget && cardFit.fit().callout,
  })

  const drawn = () => !props.grants.camera
  const offScreen = () => overlay.edge() !== null

  const card = createMemo(() => {
    const current = sky()
    if (!current || props.debugTarget || calibrating()) return null
    const turn = offScreen() ? frame()!.turn : null
    return cardContent(
      { ...current, turn, landscape: size().w > size().h, camera: !drawn() },
      navigator.language,
    )
  })

  const status = createMemo(() => {
    const current = statusOf({
      calibrating: calibrating(),
      accuracyDeg: frame()?.accuracyDeg ?? null,
      camera: !drawn(),
      offScreen: offScreen(),
      mode: sky()?.mode ?? null,
      locked: frame()?.view.locked ?? false,
    })
    return current && { ...statusText(current), accent: current.code === 'locked' }
  })

  /** In landscape, a tall card reaches up beside the status and the video button, which then move left. */
  const cardRoom = () => {
    const corner = cardFit.corner()
    if (!corner || size().w <= size().h) return
    if (corner.top > closeButton.offsetTop + closeButton.offsetHeight + 8) return
    return `${size().w - corner.left + 8}px`
  }

  function closeSheet() {
    setSheetOpen(false)
    flush()
    picture.resume()
    // The dialog gives the focus back by itself, but Safari never focused the tapped button.
    const target = videoButton.isConnected ? videoButton : closeButton
    target.focus()
  }

  onSettled(() => {
    closeButton.focus()
    const forecast = createForecast(props.satrec, props.obs)
    const lockPulse = createLockPulse()
    let heading: Heading | null = null
    const stopOrientation = startOrientation((latest) => {
      heading = latest
    })
    const fitCard = (w: number, h: number) =>
      cardFit.update(calibrating() ? 'calibrate' : card(), w, h, offScreen)

    let request = requestAnimationFrame(function draw(time) {
      request = requestAnimationFrame(draw)
      const { clientWidth: w, clientHeight: h } = root
      setSize({ w, h })
      const current = computeSky(props)
      setSky({ ...current, ...forecast(current.now, current.iss, current.mode, props.places) })
      if (!heading) {
        flush()
        fitCard(w, h)
        return
      }
      const next = computeFrame(props, current, heading, w, h)
      setFrame(next)
      const { projection, view } = next
      const inSky = projection.onScreen && view.mode !== 'below' && !calibrating()
      // A player in the sheet may slow the page, which is not the fault of the lens.
      lens.draw(inSky ? { x: projection.x, y: projection.y } : null, w, h, !sheetOpen(), time)
      flush()
      hint.update(view.showCalibrate, time)
      fitCard(w, h)
      if (lockPulse.update(view.locked, sheetOpen() || calibrating(), time)) navigator.vibrate?.(30)
    })

    return () => {
      cancelAnimationFrame(request)
      stopOrientation()
    }
  })

  return {
    setRoot: (element: HTMLDivElement) => {
      root = element
    },
    /** Without a camera, the sky is drawn. */
    drawn,
    /** The drawn sky is always the night one. */
    day: () => !drawn() && sky()?.notVisibleReason === 'daylight',
    cardRoom,
    video: picture.video,
    lens: { canvas: lens.canvas, unusable: lens.unusable, at: () => (calibrating() ? null : lens.at()) },
    overlay,
    card: { content: card, fit: cardFit.fit, setBox: cardFit.setBox },
    calibrate: { shown: calibrating, words: CALIBRATE, fit: cardFit.calibrateFit, skip: hint.skip },
    spoken: createMemo(() => (calibrating() ? CALIBRATE.spoken : card()?.spoken)),
    status,
    close: {
      setButton: (element: HTMLButtonElement) => {
        closeButton = element
      },
      tap: () => props.onClose(),
    },
    sheet: {
      setButton: (element: HTMLButtonElement) => {
        videoButton = element
      },
      shown: sheetOpen,
      open: () => setSheetOpen(true),
      close: closeSheet,
    },
  }
}
