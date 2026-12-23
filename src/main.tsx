import '@fontsource/unbounded/300.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import { render } from '@solidjs/web'
import { twoline2satrec, type SatRec } from 'satellite.js'
import { createSignal, flush, Match, Switch } from 'solid-js'
import { grantedLocation, requestAll, type Grants } from './device/permissions'
import { getTle } from './device/tle'
import { issState } from './orbit/iss'
import { placeName, type Places } from './orbit/places'
import { isSkyDark } from './orbit/sun'
import type { Observer } from './orbit/types'
import { Camera, type AppContext } from './ui/camera'
import { Loading, NoLocation, NoMotion, NoOrbit } from './ui/fallbacks'
import { parsePreview, parseTarget } from './ui/overlay'
import { Start, type StartState } from './ui/start'
import './ui/tokens.css'

/** The point under the ISS is the same for every observer. */
const ANYWHERE: Observer = { latDeg: 0, lonDeg: 0, heightKm: 0 }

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
const [found, setFound] = createSignal<Omit<AppContext, 'places'> | null>(null)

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

async function loadLocation() {
  const location = await grantedLocation()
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
        <Loading waitingFor={screen() === 'orbiting' ? 'orbit' : 'location'} />
      </Match>
      <Match when={state()}>
        {(current) => <Start state={current()} focused={away} onFind={onFind} />}
      </Match>
    </Switch>
  ),
  document.querySelector('main')!,
)
loadPlaces()
loadLocation()
setInterval(() => {
  if (screen() === 'start') refresh()
}, 1000)
