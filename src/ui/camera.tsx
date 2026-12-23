import type { SatRec } from 'satellite.js'
import { createSignal, onSettled, Show } from 'solid-js'
import { enuFromAzEl } from '../ar/pose'
import { project } from '../ar/project'
import { startOrientation, type Heading } from '../device/orientation'
import type { Grants } from '../device/permissions'
import { issState } from '../orbit/iss'
import { isIssSunlit, isSkyDark } from '../orbit/sun'
import type { Observer } from '../orbit/types'
import { aimPoint, deriveView, LENS_RADIUS_PX, type View } from '../state/view'
import { formatDistance, formatSpeed } from './format'
import { IssIcon } from './iss-icon'
import { edgePoint, trailPoints, type Target } from './overlay'

export type AppContext = {
  satrec: SatRec
  obs: Observer
  grants: Grants
  /** Pins the icon to a fixed point instead of the ISS, to check accuracy. */
  debugTarget: Target | null
}

type Point = { x: number; y: number }

const REARM_MS = 1000

function computeFrame(
  { satrec, obs, debugTarget }: AppContext,
  { pose, accuracyDeg }: Heading,
  w: number,
  h: number,
) {
  const now = new Date()
  const iss = { ...issState(satrec, obs, now), ...debugTarget }
  const projection = project(enuFromAzEl(iss.azDeg, iss.elDeg), pose, w, h)
  const view = deriveView(
    iss,
    isSkyDark(obs, now),
    isIssSunlit(iss.eciKm, now),
    projection,
    accuracyDeg,
    w,
    h,
  )
  const trail = debugTarget
    ? []
    : trailPoints(satrec, obs, pose, now, w, h).filter(
        ({ x, y }) => Math.hypot(x - projection.x, y - projection.y) > LENS_RADIUS_PX,
      )
  return { iss, projection, view, trail }
}

function iconLabel({ mode, notVisibleReason }: View): string {
  const name = 'International Space Station'
  if (mode === 'below') return `${name}, below the horizon`
  return notVisibleReason === 'daylight' ? `${name}, not visible` : name
}

/** The chip's corner stays 142 px from the aim point, because a locked ring reaches 140 px. */
function calloutPlace(w: number, h: number): { chip: Record<string, string>; dot: Point } {
  const aim = aimPoint(w, h)
  if (w <= h) {
    const top = aim.y + 142
    return { chip: { top: `${top}px`, right: '16px' }, dot: { x: w - 50, y: top - 10 } }
  }
  const down = Math.min(114, h / 2 - 62)
  const top = aim.y + down
  const left = aim.x + Math.sqrt(142 ** 2 - down ** 2)
  return { chip: { top: `${top}px`, left: `${left}px` }, dot: { x: left + 36, y: top - 10 } }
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
  const video = createVideo()
  const [size, setSize] = createSignal({ w: innerWidth, h: innerHeight })
  /** Null until the phone reports where it points. */
  const [frame, setFrame] = createSignal<ReturnType<typeof computeFrame> | null>(null)

  const aim = () => aimPoint(size().w, size().h)
  const onScreen = () => {
    const current = frame()
    return current?.projection.onScreen ? current : null
  }
  const offScreen = () => {
    const current = frame()
    if (!current || current.projection.onScreen) return null
    const angleDeg = current.projection.edgeAngleDeg
    return { angleDeg, ...edgePoint(angleDeg, size().w, size().h) }
  }
  const callout = () => {
    const current = frame()
    if (!current?.view.locked || props.debugTarget) return null
    const { chip, dot } = calloutPlace(size().w, size().h)
    const { altKm, rangeKm, speedKmS } = current.iss
    const locale = navigator.language
    const below = current.view.mode === 'below'
    return {
      chip,
      dot,
      leader: leaderPath(current.projection, dot),
      distance: below ? formatDistance(rangeKm, locale) : `${formatDistance(altKm, locale)} up`,
      detail: below ? 'through the Earth' : formatSpeed(speedKmS, locale),
    }
  }
  const day = () => frame()?.view.notVisibleReason === 'daylight'

  onSettled(() => {
    const { camera } = props.grants
    if (camera) {
      video.srcObject = camera
      video.play().catch(() => {
        // Closing the view stops the playback before it starts.
      })
    }

    let heading: Heading | null = null
    const stopOrientation = startOrientation((latest) => {
      heading = latest
    })

    let unlockedAt: number | null = -Infinity
    /** Compass noise at the edge of the lock area must not make the phone buzz over and over. */
    function pulseOnLock(locked: boolean, time: number) {
      if (!locked) {
        unlockedAt ??= time
        return
      }
      if (unlockedAt !== null && time - unlockedAt >= REARM_MS) navigator.vibrate?.(30)
      unlockedAt = null
    }

    let request = requestAnimationFrame(function draw(time) {
      request = requestAnimationFrame(draw)
      const { clientWidth: w, clientHeight: h } = root
      setSize({ w, h })
      if (!heading) return
      const next = computeFrame(props, heading, w, h)
      setFrame(next)
      pulseOnLock(next.view.locked, time)
    })

    return () => {
      cancelAnimationFrame(request)
      stopOrientation()
      camera?.getTracks().forEach((track) => track.stop())
    }
  })

  return (
    <div class={['camera', { day: day() }]} ref={root}>
      {video}
      <svg class="overlay" aria-hidden="true">
        <Show when={!frame()?.view.locked}>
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
            class={['edge', { right: current().x > size().w / 2 }]}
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
      <button class="close glass" type="button" aria-label="Close" onClick={() => props.onClose()}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <path d="M3 3l12 12M15 3L3 15" />
        </svg>
      </button>
    </div>
  )
}
