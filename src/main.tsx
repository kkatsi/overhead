import '@fontsource/unbounded/300.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import { render } from '@solidjs/web'
import { twoline2satrec, type SatRec } from 'satellite.js'
import { createSignal, flush, Match, Switch } from 'solid-js'
import { loadingHeadline } from './app/app-text'
import { parsePreview, parseTarget } from './app/launch-options'
import { hasCompass } from './device/orientation'
import { askLocation, grantedLocation, requestAll, type Grants } from './device/permissions'
import { getTle } from './device/tle'
import { ANYWHERE, issState } from './domain/orbit/iss'
import { placeName, type Places } from './domain/orbit/places'
import { isSkyDark } from './domain/orbit/sun'
import type { Observer } from './domain/orbit/types'
import { Camera } from './screens/Camera/Camera'
import type { CameraProps } from './screens/Camera/useCamera'
import { Loading } from './screens/messages/Loading'
import { NoLocation } from './screens/messages/NoLocation'
import { NoOrbit } from './screens/messages/NoOrbit'
import { NoMotion } from './screens/NoMotion/NoMotion'
import { Start } from './screens/Start/Start'
import type { StartState } from './screens/Start/start-text'
import './ui/tokens.css'

const preview = parsePreview(window.location.hash, new Date())
const clockShift = preview.at ? preview.at.getTime() - Date.now() : 0

let orbit: SatRec | 'loading' | 'failed' = 'loading'
let observer: Observer | null = null
/** Once another screen has shown, Start takes the focus when it comes back. */
let away = false

const [places, setPlaces] = createSignal<Places | null>(null)
/** Null when no orbit can be had. */
const [state, setState] = createSignal(currentState())
const [screen, setScreen] = createSignal<
  'start' | 'locating' | 'orbiting' | 'noLocation' | 'noMotion' | 'camera'
>('start')
/** Until it is clear whether this is a computer. */
const [checking, setChecking] = createSignal(window.matchMedia('(pointer: fine)').matches)
/** Undefined on a phone, which never runs it. */
let Desktop: typeof import('./screens/Desktop/Desktop').Desktop | undefined
const [onDesktop, setOnDesktop] = createSignal(false)
const [found, setFound] = createSignal<Omit<CameraProps, 'places' | 'onClose'> | null>(null)

function show(next: ReturnType<typeof screen>) {
  away = true
  refresh()
  setScreen(next)
}

async function onFind() {
  if (screen() === 'locating' || screen() === 'orbiting') return
  show('locating')
  flush()
  const grants = await requestAll()

  if (!grants.location || !grants.motion) release(grants)
  if (!grants.location) return show('noLocation')
  observer = toObserver(grants.location)
  if (orbit === 'loading') show('orbiting')
  await orbitLoaded
  if (typeof orbit === 'string' || !currentState()) {
    release(grants)
    return show('start')
  }

  setFound({
    satrec: orbit,
    obs: observer,
    grants,
    clock,
    debugTarget: parseTarget(window.location.search),
    lens: !new URLSearchParams(window.location.search).has('nolens'),
  })
  show(grants.motion ? 'camera' : 'noMotion')
}

async function onRetryOrbit() {
  if (screen() === 'orbiting') return
  show('orbiting')
  flush()
  orbitLoaded = loadOrbit()
  await orbitLoaded
  show('start')
}

function release({ camera }: Grants) {
  camera?.getTracks().forEach((track) => track.stop())
}

function currentState(): StartState | null {
  const now = clock()
  const day = observer !== null && !isSkyDark(observer, now)
  if (orbit === 'failed') return null
  if (orbit === 'loading') return { orbit, day, now, distanceKm: null, place: null }
  try {
    const { latDeg, lonDeg, rangeKm } = issState(orbit, observer ?? ANYWHERE, now)
    const map = places()
    return {
      orbit: 'ready',
      day,
      now,
      distanceKm: observer && rangeKm,
      place: map && placeName(latDeg, lonDeg, map),
    }
  } catch {
    return null
  }
}

function known() {
  return { satrec: typeof orbit === 'string' ? null : orbit, obs: observer }
}

function clock(): Date {
  return new Date(Date.now() + clockShift)
}

function refresh() {
  setState(currentState())
}

async function loadOrbit() {
  try {
    const { line1, line2 } = await getTle(Date.now(), tleStorage(), fetch)
    orbit = twoline2satrec(line1, line2)
  } catch {
    orbit = 'failed'
  }
  refresh()
}

/** Reading `localStorage` itself throws when site data is blocked. */
function tleStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    return localStorage
  } catch {
    return { getItem: () => null, setItem: () => {} }
  }
}

async function loadPlaces() {
  try {
    const map: Places = await (await fetch(`${import.meta.env.BASE_URL}places.json`)).json()
    setPlaces(map)
    flush()
  } catch {
    // Without the map, the headline doesn't name a place.
  }
  refresh()
}

async function chooseView() {
  if (checking() && !(await hasCompass())) {
    try {
      Desktop = (await import('./screens/Desktop/Desktop')).Desktop
    } catch {
      // Start works on a computer too.
    }
  }
  setOnDesktop(Desktop !== undefined)
  setChecking(false)
  loadLocation(Desktop ? askLocation : grantedLocation)
}

async function loadLocation(request: typeof grantedLocation) {
  const location = await request()
  if (!location) return
  observer = toObserver(location)
  refresh()
}

function toObserver({ coords }: GeolocationPosition): Observer {
  return preview.from ?? {
    latDeg: coords.latitude,
    lonDeg: coords.longitude,
    heightKm: (coords.altitude ?? 0) / 1000,
  }
}

let orbitLoaded = loadOrbit()
render(
  () => (
    <Switch fallback={<NoOrbit onRetry={onRetryOrbit} />}>
      <Match when={screen() === 'camera' && found()}>
        {(context) => <Camera {...context()} places={places()} onClose={() => show('start')} />}
      </Match>
      <Match when={screen() === 'noMotion' && found()}>
        {(context) => <NoMotion {...context()} places={places()} onRetry={onFind} />}
      </Match>
      <Match when={screen() === 'noLocation'}>
        <NoLocation onRetry={onFind} />
      </Match>
      <Match when={screen() === 'locating' || screen() === 'orbiting'}>
        <Loading headline={loadingHeadline(screen() === 'orbiting' ? 'orbit' : 'location')} />
      </Match>
      <Match when={checking() && state()}>
        <div class="screen" />
      </Match>
      <Match when={onDesktop() && state()}>
        {(current) => {
          const View = Desktop!
          return (
            <View
              now={current().now}
              place={current().place}
              known={known()}
              focused={away}
            />
          )
        }}
      </Match>
      <Match when={state()}>
        {(current) => <Start state={current()} focused={away} onFind={onFind} />}
      </Match>
    </Switch>
  ),
  document.querySelector('main')!,
)
loadPlaces()
chooseView()
setInterval(() => {
  if (screen() === 'start') refresh()
}, 1000)
if (import.meta.env.PROD) {
  // Without it, the app only needs a connection to open.
  navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
}
