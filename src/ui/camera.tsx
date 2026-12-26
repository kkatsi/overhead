import type { SatRec } from 'satellite.js'
import { createMemo, createSignal, flush, onSettled, Show } from 'solid-js'
import { enuFromAzEl } from '../domain/ar/pose'
import { project } from '../domain/ar/project'
import { turnAndTilt } from '../domain/ar/turn'
import { startOrientation, type Heading } from '../device/orientation'
import type { Grants } from '../device/permissions'
import { issState } from '../domain/orbit/iss'
import type { Places } from '../domain/orbit/places'
import { isIssSunlit, isSkyDark } from '../domain/orbit/sun'
import type { Observer } from '../domain/orbit/types'
import { createCalibrateHint } from '../domain/calibrate'
import { createFrameWatch } from '../domain/frame-watch'
import { aimPoint, deriveView, LENS_RADIUS_PX, modeOf, type View } from '../domain/view'
import { Calibrate, CALIBRATE_SPOKEN, Figure8 } from './calibrate'
import { CameraNote, Card } from './card'
import { createForecast, type Forecast } from './forecast'
import { formatDistance, formatSpeed } from './format'
import { cardContent } from './guidance'
import { IssIcon } from './iss-icon'
import { createLens } from './lens'
import { calibrateFits, calloutPlace, cardFits, edgePoint, trailPoints, type Target } from './overlay'
import { VideoSheet } from './video'

export type AppContext = {
  satrec: SatRec
  obs: Observer
  grants: Grants
  clock: () => Date
  /** Null until the map has loaded. */
  places: Places | null
  /** Pins the icon to a fixed point instead of the ISS, to check accuracy. */
  debugTarget: Target | null
  /** False to try the view without the glass lens. */
  lens: boolean
}

type Point = { x: number; y: number }

const REARM_MS = 1000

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

/** What is known without a compass. */
export function computeSky({
  satrec,
  obs,
  clock,
  debugTarget,
}: Omit<AppContext, 'grants' | 'places' | 'lens'>) {
  const now = clock()
  const iss = { ...issState(satrec, obs, now), ...debugTarget }
  const skyDark = isSkyDark(obs, now)
  const sunlit = isIssSunlit(iss.eciKm, now)
  return { now, iss, skyDark, sunlit, ...modeOf(iss, skyDark, sunlit) }
}

type Sky = ReturnType<typeof computeSky>

function computeFrame(
  { satrec, obs, debugTarget }: AppContext,
  { now, iss, skyDark, sunlit }: Sky,
  { pose, accuracyDeg }: Heading,
  w: number,
  h: number,
) {
  const projection = project(enuFromAzEl(iss.azDeg, iss.elDeg), pose, w, h)
  const view = deriveView(iss, skyDark, sunlit, projection, accuracyDeg, w, h)
  const trail = debugTarget
    ? []
    : trailPoints(satrec, obs, pose, now, w, h).filter(
        ({ x, y }) => Math.hypot(x - projection.x, y - projection.y) > LENS_RADIUS_PX,
      )
  return { iss, projection, view, trail, turn: turnAndTilt(iss, pose), accuracyDeg }
}

function iconLabel({ mode, notVisibleReason }: View): string {
  const name = 'International Space Station'
  if (mode === 'below') return `${name}, below the horizon`
  return notVisibleReason === 'daylight' ? `${name}, not visible` : name
}

/** From the edge of the ring to the dot, with the last stretch level. */
function leaderPath(icon: Point, dot: Point): string {
  const bend = { x: dot.x - 36, y: dot.y }
  const share = LENS_RADIUS_PX / Math.hypot(bend.x - icon.x, bend.y - icon.y)
  const x = icon.x + share * (bend.x - icon.x)
  const y = icon.y + share * (bend.y - icon.y)
  return `M${x} ${y}L${bend.x} ${bend.y}H${dot.x}`
}

/**
 * Not written as JSX: Solid copies its elements from a template, and an iPhone plays the camera in
 * such a copy without ever drawing it.
 */
function createVideo(): HTMLVideoElement {
  const video = document.createElement('video')
  video.autoplay = true
  video.muted = true
  video.playsInline = true
  return video
}

export function Camera(props: AppContext & { onClose: () => void }) {
  let root!: HTMLDivElement
  let close!: HTMLButtonElement
  let videoButton!: HTMLButtonElement
  let cardBox: HTMLDivElement | undefined
  const video = createVideo()
  const lensCanvas = document.createElement('canvas')
  const [size, setSize] = createSignal({ w: innerWidth, h: innerHeight })
  const [sky, setSky] = createSignal<(Sky & Forecast) | null>(null)
  const [fit, setFit] = createSignal(FITS[0]!)
  /** The card's top left corner. Null without a card. */
  const [corner, setCorner] = createSignal<{ left: number; top: number } | null>(null)
  /** Null until the phone reports where it points. */
  const [frame, setFrame] = createSignal<ReturnType<typeof computeFrame> | null>(null)
  /** Where the glass lens is drawn. Null while the plain ring shows. */
  const [lensAt, setLensAt] = createSignal<Point | null>(null)
  /** The camera shows, but the lens can't be used. */
  const [lensless, setLensless] = createSignal(false)
  const [sheetOpen, setSheetOpen] = createSignal(false)
  const calibrateHint = createCalibrateHint()
  const [hintDue, setHintDue] = createSignal(false)
  const [calibrateFit, setCalibrateFit] = createSignal(CALIBRATE_FITS[0]!)

  /** Hides everything that depends on the compass. */
  const calibrating = () => hintDue() && !sheetOpen()

  const aim = () => aimPoint(size().w, size().h)
  /** Null too while the compass can't be trusted. */
  const aimed = () => (calibrating() ? null : frame())
  const onScreen = () => {
    const current = aimed()
    return current?.projection.onScreen ? current : null
  }
  const offScreen = () => {
    const current = aimed()
    if (!current || current.projection.onScreen) return null
    const angleDeg = current.projection.edgeAngleDeg
    return { angleDeg, ...edgePoint(angleDeg, size().w, size().h, corner()) }
  }
  const callout = () => {
    const current = aimed()
    if (!current?.view.locked || props.debugTarget || !fit().callout) return null
    const { left, top, dot } = calloutPlace(size().w, size().h)
    const place = size().w > size().h ? { left: `${left}px` } : { right: '16px' }
    const { altKm, rangeKm, speedKmS } = current.iss
    const locale = navigator.language
    const below = current.view.mode === 'below'
    return {
      chip: { ...place, top: `${top}px` },
      dot,
      leader: leaderPath(current.projection, dot),
      distance: below ? formatDistance(rangeKm, locale) : `${formatDistance(altKm, locale)} up`,
      detail: below ? 'through the Earth' : formatSpeed(speedKmS, locale),
    }
  }
  const drawn = () => !props.grants.camera
  /** The drawn sky is always the night one. */
  const day = () => !drawn() && sky()?.notVisibleReason === 'daylight'
  const card = createMemo(() => {
    const current = sky()
    if (!current || props.debugTarget || calibrating()) return null
    const turn = offScreen() ? frame()!.turn : null
    return cardContent(
      { ...current, turn, landscape: size().w > size().h, camera: !drawn() },
      navigator.language,
    )
  })
  const spoken = createMemo(() => (calibrating() ? CALIBRATE_SPOKEN : card()?.spoken))
  const status = createMemo(() => {
    if (calibrating()) {
      const accuracyDeg = frame()?.accuracyDeg ?? Infinity
      const text =
        accuracyDeg === Infinity ? 'COMPASS UNSURE' : `± ${Math.round(accuracyDeg)}° UNSURE`
      return { mark: null, text }
    }
    if (drawn()) return { mark: null, text: 'NO CAMERA · DRAWN SKY' }
    const mode = sky()?.mode
    if (offScreen()) return null
    if (mode === 'below') return { mark: '↓', text: 'BELOW THE HORIZON' }
    if (mode === 'notVisible') return { mark: '○', text: 'NOT VISIBLE' }
    return frame()?.view.locked ? { mark: '●', text: 'LOCKED' } : null
  })

  /** In landscape, a tall card reaches up beside the status and the video button, which then move left. */
  const cardRoom = () => {
    const card = corner()
    if (!card || size().w <= size().h || card.top > close.offsetTop + close.offsetHeight + 8) return
    return `${size().w - card.left + 8}px`
  }

  /** Another tab, or the player in the sheet, may have paused the camera. */
  function resumeCamera() {
    if (!props.grants.camera || !video.paused || document.visibilityState !== 'visible') return
    video.play().catch(() => {
      // Closing the view stops the playback before it starts.
    })
  }

  function closeSheet() {
    setSheetOpen(false)
    flush()
    resumeCamera()
    // The dialog gives the focus back by itself, but Safari never focused the tapped button.
    const target = videoButton.isConnected ? videoButton : close
    target.focus()
  }

  /** The hint takes away the video button, and later its own button. */
  function showHint(due: boolean) {
    if (due === hintDue()) return
    const focused = document.activeElement
    setHintDue(due)
    flush()
    if (!focused?.isConnected) close.focus()
  }

  function skipHint() {
    calibrateHint.skip()
    showHint(false)
  }

  function measureCard(box: HTMLDivElement) {
    const { offsetLeft: left, offsetTop: top } = box
    setCorner({ left, top })
    return { left, top }
  }

  let measured = ''
  function fitCard(w: number, h: number) {
    const content = calibrating() ? 'calibrate' : card()
    if (!content || !cardBox) {
      measured = ''
      setCorner(null)
      return
    }
    const key = JSON.stringify([w, h, content])
    if (key === measured) return
    measured = key
    if (calibrating()) {
      for (const option of CALIBRATE_FITS) {
        setCalibrateFit(option)
        flush()
        if (calibrateFits(measureCard(cardBox), w, h)) return
      }
      return
    }
    for (const option of FITS) {
      setFit(option)
      flush()
      if (cardFits(measureCard(cardBox), w, h, option.callout && !offScreen())) return
    }
  }

  onSettled(() => {
    close.focus()
    const { camera } = props.grants
    if (camera) {
      video.srcObject = camera
      resumeCamera()
    }
    document.addEventListener('visibilitychange', resumeCamera)

    const wanted = props.lens && !matchMedia('(prefers-reduced-transparency: reduce)').matches
    let lens = camera && wanted ? createLens(video, lensCanvas) : null
    const frameWatch = createFrameWatch()
    setLensless(camera !== null && lens === null)
    function freeLens() {
      // Freeing the context fires the same event.
      lensCanvas.removeEventListener('webglcontextlost', giveUpLens)
      lens?.dispose()
      lens = null
    }
    /** For good: a lens that comes and goes would be worse than none. */
    function giveUpLens() {
      freeLens()
      setLensless(true)
    }
    lensCanvas.addEventListener('webglcontextlost', giveUpLens)

    const forecast = createForecast(props.satrec, props.obs)
    let heading: Heading | null = null
    const stopOrientation = startOrientation((latest) => {
      heading = latest
    })

    let unlockedAt: number | null = -Infinity
    /** Compass noise at the edge of the lock area must not make the phone buzz over and over. */
    function pulseOnLock(locked: boolean, time: number) {
      const hidden = sheetOpen() || calibrating()
      if (!locked) {
        unlockedAt ??= time
        return
      }
      if (unlockedAt !== null && time - unlockedAt >= REARM_MS && !hidden) navigator.vibrate?.(30)
      unlockedAt = null
    }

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
      const { x, y, onScreen } = next.projection
      const inSky = onScreen && next.view.mode !== 'below' && !calibrating()
      const shown = inSky && lens?.draw(x, y, w, h)
      // A player in the sheet may slow the page, which is not the fault of the lens.
      const tooSlow = frameWatch.update(Boolean(shown) && !sheetOpen(), time)
      if (tooSlow && lens) giveUpLens()
      setLensAt(shown && !tooSlow ? { x, y } : null)
      flush()
      showHint(calibrateHint.update(next.view.showCalibrate, time))
      fitCard(w, h)
      pulseOnLock(next.view.locked, time)
    })

    return () => {
      cancelAnimationFrame(request)
      stopOrientation()
      document.removeEventListener('visibilitychange', resumeCamera)
      freeLens()
      camera?.getTracks().forEach((track) => track.stop())
    }
  })

  return (
    <div
      class={['camera', { day: day(), drawn: drawn(), lensless: lensless() }]}
      style={{ '--card-room': cardRoom() }}
      ref={root}
    >
      {video}
      <Show when={!calibrating() && lensAt()}>
        {(at) => (
          <div
            class="lens"
            aria-hidden="true"
            style={{ transform: `translate(${at().x}px, ${at().y}px) translate(-50%, -50%)` }}
          >
            {lensCanvas}
          </div>
        )}
      </Show>
      <svg class="overlay" aria-hidden="true">
        <Show when={calibrating()}>
          <g class="unsure" transform={`translate(${aim().x} ${aim().y})`}>
            <circle r="150" />
            <circle class="dot" r="4" />
          </g>
        </Show>
        <Show when={!calibrating() && !frame()?.view.locked}>
          <g class="aim" transform={`translate(${aim().x} ${aim().y})`}>
            <circle r="22" />
            <path d="M0 -30v12M0 18v12M-30 0h12M18 0h12" />
          </g>
        </Show>
        <Show when={onScreen()}>
          {(current) => (
            <>
              <polyline class="trail" points={current().trail.map(({ x, y }) => `${x},${y}`).join(' ')} />
              <g transform={`translate(${current().projection.x} ${current().projection.y})`}>
                <circle class="ring" r={LENS_RADIUS_PX} />
                <circle class="uncertainty" r={current().view.ringRadiusPx} />
              </g>
            </>
          )}
        </Show>
        <Show when={callout()}>
          {(current) => (
            <>
              <path class="leader" d={current().leader} />
              <circle class="leader-dot" cx={current().dot.x} cy={current().dot.y} r="2.5" />
            </>
          )}
        </Show>
      </svg>
      <Show when={onScreen()}>
        {(current) => (
          <div
            class={['icon', { below: current().view.mode === 'below' }]}
            style={{
              transform: `translate(${current().projection.x}px, ${current().projection.y}px) translate(-50%, -50%)`,
            }}
          >
            <IssIcon day={day()} label={iconLabel(current().view)} />
          </div>
        )}
      </Show>
      <Show when={callout()}>
        {(current) => (
          <div class="chip glass" aria-hidden="true" style={current().chip}>
            <strong>ISS</strong> · {current().distance}
            <br />
            <span class="quiet">{current().detail}</span>
          </div>
        )}
      </Show>
      <Show when={offScreen()}>
        {(current) => (
          <div
            class={['edge', { right: current().x > aim().x }]}
            aria-hidden="true"
            style={{ transform: `translate(${current().x}px, ${current().y}px)` }}
          >
            <div class="arrow glass">
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                style={{ transform: `rotate(${90 - current().angleDeg}deg)` }}
              >
                <path d="M14 3l8 12h-5v10h-6V15H6z" />
              </svg>
            </div>
            <div class="arrow-label">
              ISS
              <br />
              <span class="quiet">off-screen</span>
            </div>
          </div>
        )}
      </Show>
      <Show when={card()}>
        {(content) => (
          <Card content={content()} tight={fit().tight} ref={(box) => (cardBox = box)}>
            <Show when={fit().cameraNote && content().cameraNote}>
              {(note) => <CameraNote text={note()} />}
            </Show>
          </Card>
        )}
      </Show>
      <Show when={calibrating()}>
        <Calibrate tight={calibrateFit().tight} ref={(box) => (cardBox = box)} onSkip={skipHint}>
          <Show when={calibrateFit().figure}>
            <Figure8 />
          </Show>
        </Calibrate>
      </Show>
      <p class="spoken" role="status">{spoken()}</p>
      <div class="status-bar">
        <Show when={status()} fallback={<span class="wordmark">OVERHEAD</span>}>
          {(current) => (
            <span class="chip glass">
              <Show when={current().mark}>
                {(mark) => (
                  <span class={{ accent: current().text === 'LOCKED' }} aria-hidden="true">
                    {mark()}{' '}
                  </span>
                )}
              </Show>
              {current().text}
            </span>
          )}
        </Show>
      </div>
      <button
        class="close icon-button glass"
        type="button"
        aria-label="Close"
        ref={close}
        onClick={() => props.onClose()}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <path d="M3 3l12 12M15 3L3 15" />
        </svg>
      </button>
      <Show when={!calibrating()}>
        <button
          class="video-button glass"
          type="button"
          aria-label="Live video from the ISS"
          aria-haspopup="dialog"
          ref={videoButton}
          onClick={() => setSheetOpen(true)}
        >
          <span class="live-dot" />
          LIVE
        </button>
      </Show>
      <Show when={sheetOpen()}>
        <VideoSheet satrec={props.satrec} clock={props.clock} onClose={closeSheet} />
      </Show>
    </div>
  )
}
