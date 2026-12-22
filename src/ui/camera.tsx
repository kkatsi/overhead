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
import { IssIcon } from './iss-icon'
import type { Target } from './overlay'

export type AppContext = {
  satrec: SatRec
  obs: Observer
  grants: Grants
  /** Pins the icon to a fixed point instead of the ISS, to check accuracy. */
  debugTarget: Target | null
}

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
  return { projection, view }
}

function iconLabel({ mode, notVisibleReason }: View): string {
  const name = 'International Space Station'
  if (mode === 'below') return `${name}, below the horizon`
  return notVisibleReason === 'daylight' ? `${name}, not visible` : name
}

export function Camera(props: AppContext & { onClose: () => void }) {
  let root!: HTMLDivElement
  const [size, setSize] = createSignal({ w: innerWidth, h: innerHeight })
  /** Null until the phone reports where it points. */
  const [frame, setFrame] = createSignal<ReturnType<typeof computeFrame> | null>(null)

  const aim = () => aimPoint(size().w, size().h)
  const onScreen = () => {
    const current = frame()
    return current?.projection.onScreen ? current : null
  }
  const day = () => frame()?.view.notVisibleReason === 'daylight'

  onSettled(() => {
    const { camera } = props.grants
    let heading: Heading | null = null
    const stopOrientation = startOrientation((latest) => {
      heading = latest
    })

    let request = requestAnimationFrame(function draw() {
      request = requestAnimationFrame(draw)
      const { clientWidth: w, clientHeight: h } = root
      setSize({ w, h })
      if (heading) setFrame(computeFrame(props, heading, w, h))
    })

    return () => {
      cancelAnimationFrame(request)
      stopOrientation()
      camera?.getTracks().forEach((track) => track.stop())
    }
  })

  return (
    <div class={['camera', { day: day() }]} ref={root}>
      <video
        autoplay
        muted
        playsinline
        aria-hidden="true"
        ref={(video) => {
          video.srcObject = props.grants.camera
        }}
      />
      <svg class="overlay" aria-hidden="true">
        <Show when={!frame()?.view.locked}>
          <g class="aim" transform={`translate(${aim().x} ${aim().y})`}>
            <circle r="22" />
            <path d="M0 -30v12M0 18v12M-30 0h12M18 0h12" />
          </g>
        </Show>
        <Show when={onScreen()}>
          {(current) => (
            <g transform={`translate(${current().projection.x} ${current().projection.y})`}>
              <circle class="ring" r={LENS_RADIUS_PX} />
              <circle class="uncertainty" r={current().view.ringRadiusPx} />
            </g>
          )}
        </Show>
      </svg>
      <Show when={onScreen()}>
        {(current) => (
          <div
            class="icon"
            style={{
              transform: `translate(${current().projection.x}px, ${current().projection.y}px) translate(-50%, -50%)`,
            }}
          >
            <IssIcon day={day()} label={iconLabel(current().view)} />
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
