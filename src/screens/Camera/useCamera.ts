import { createMemo, createSignal, flush, onSettled } from 'solid-js'
import { createCameraVideo } from '../../device/camera-video'
import { startOrientation, type Heading } from '../../device/orientation'
import { stopCamera, type Grants } from '../../device/permissions'
import { createCalibrateHint } from '../../domain/calibrate'
import { createForecast, type Forecast } from '../../domain/forecast'
import type { Places } from '../../domain/orbit/places'
import { computeSky, type Sky, type SkyInput } from '../../domain/sky'
import { cardContent } from '../../ui/guidance'
import { computeFrame, type CameraFrame } from './camera-frame'
import { CALIBRATE, statusText } from './camera-text'
import { createLockPulse } from './lock-pulse'
import { cardRoom } from './overlay-layout'
import { useCardFit } from './useCardFit'
import { useLens } from './useLens'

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
  const video = createCameraVideo()
  const lens = useLens(props, video)
  const cardFit = useCardFit()
  const calibrateHint = createCalibrateHint()

  const [size, setSize] = createSignal({ w: innerWidth, h: innerHeight })
  const [sky, setSky] = createSignal<(Sky & Forecast) | null>(null)
  /** Null until the phone reports where it points. */
  const [frame, setFrame] = createSignal<CameraFrame | null>(null)
  const [hintDue, setHintDue] = createSignal(false)
  const [sheetOpen, setSheetOpen] = createSignal(false)

  /** Without a camera, the sky is drawn. */
  const drawn = () => !props.grants.camera
  /** Hides everything that depends on the compass. */
  const calibrating = () => hintDue() && !sheetOpen()
  const offScreen = () => !calibrating() && frame()?.projection.onScreen === false

  const card = createMemo(() => {
    const current = sky()
    if (!current || props.debugTarget || calibrating()) return null
    const turn = offScreen() ? frame()!.turn : null
    return cardContent(
      { ...current, turn, landscape: size().w > size().h, camera: !drawn() },
      navigator.language,
    )
  })

  const status = createMemo(() =>
    statusText({
      calibrating: calibrating(),
      accuracyDeg: frame()?.accuracyDeg ?? null,
      camera: !drawn(),
      offScreen: offScreen(),
      mode: sky()?.mode ?? null,
      locked: frame()?.locked ?? false,
    }),
  )

  const spoken = createMemo(() =>
    calibrating() ? `${CALIBRATE.headline} ${CALIBRATE.advice}` : card()?.spoken,
  )

  /** Undefined takes the CSS variable away. */
  const barInset = () => {
    const corner = cardFit.corner()
    if (!corner) return
    const room = cardRoom(corner, size().w, size().h, closeButton.offsetTop + closeButton.offsetHeight)
    return room === null ? undefined : `${room}px`
  }

  /** Another tab, or the player in the sheet, may have paused the camera. */
  function resumeCamera() {
    if (drawn() || !video.paused || document.visibilityState !== 'visible') return
    video.play().catch(() => {
      // Closing the view stops the playback before it starts.
    })
  }

  function closeSheet() {
    setSheetOpen(false)
    flush()
    resumeCamera()
    // The dialog gives the focus back by itself, but Safari never focused the tapped button.
    const target = videoButton.isConnected ? videoButton : closeButton
    target.focus()
  }

  /** The hint takes away the video button, and later its own button. */
  function showHint(due: boolean) {
    if (due === hintDue()) return
    const focused = document.activeElement
    setHintDue(due)
    flush()
    if (!focused?.isConnected) closeButton.focus()
  }

  onSettled(() => {
    const { camera } = props.grants
    video.srcObject = camera
    resumeCamera()
    document.addEventListener('visibilitychange', resumeCamera)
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
      const inSky = next.projection.onScreen && next.mode !== 'below' && !calibrating()
      // A player in the sheet may slow the page, which is not the fault of the lens.
      lens.draw(inSky ? next.projection : null, w, h, !sheetOpen(), time)
      flush()
      showHint(calibrateHint.update(next.showCalibrate, time))
      fitCard(w, h)
      if (lockPulse.update(next.locked, sheetOpen() || calibrating(), time)) navigator.vibrate?.(30)
    })

    return () => {
      cancelAnimationFrame(request)
      stopOrientation()
      document.removeEventListener('visibilitychange', resumeCamera)
      stopCamera({ camera })
    }
  })

  return {
    video,
    lens,
    size,
    frame,
    calibrating,
    drawn,
    /** The drawn sky is always the night one. */
    day: () => !drawn() && sky()?.notVisibleReason === 'daylight',
    card,
    cardFit,
    barInset,
    status,
    spoken,
    sheetOpen,
    openSheet: () => setSheetOpen(true),
    closeSheet,
    skipHint: () => {
      calibrateHint.skip()
      showHint(false)
    },
    setRoot: (element: HTMLDivElement) => {
      root = element
    },
    setCloseButton: (element: HTMLButtonElement) => {
      closeButton = element
    },
    setVideoButton: (element: HTMLButtonElement) => {
      videoButton = element
    },
  }
}
