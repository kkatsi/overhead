import '@fontsource/unbounded/300.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import { render } from '@solidjs/web'
import { twoline2satrec, type SatRec } from 'satellite.js'
import { createSignal, flush, Show } from 'solid-js'
import { grantedLocation, requestAll, type Grants } from './device/permissions'
import { getTle } from './device/tle'
import { issState } from './orbit/iss'
import { placeName, type Places } from './orbit/places'
import { isSkyDark } from './orbit/sun'
import type { Observer } from './orbit/types'
import { Camera, type AppContext } from './ui/camera'
import { parsePreview, parseTarget } from './ui/overlay'
import { Start, type StartState } from './ui/start'
import './ui/tokens.css'

/** The point under the ISS is the same for every observer. */
const ANYWHERE: Observer = { latDeg: 0, lonDeg: 0, heightKm: 0 }

const NO_LOCATION = 'We need your location to place the ISS in your sky.'
const NO_MOTION =
  'We need motion access to point you to the ISS. Close this tab, open the page again and choose Allow.'

const preview = parsePreview(window.location.hash, new Date())
const clockShift = preview.at ? preview.at.getTime() - Date.now() : 0

let orbit: SatRec | 'loading' | 'failed' = 'loading'
let observer: Observer | null = null
let notice: string | null = null
/** From the tap until Start can be used again. */
let finding = false

const [places, setPlaces] = createSignal<Places | null>(null)
const [state, setState] = createSignal(currentState())
const [camera, setCamera] = createSignal<Omit<AppContext, 'places'> | null>(null)

async function onFind() {
  if (finding || currentState().orbit === 'failed') return
  finding = true
  say('Getting your location.')
  const grants = await requestAll()

  if (!grants.location || !grants.motion) {
    stayOnStart(grants, grants.location ? NO_MOTION : NO_LOCATION)
    return
  }
  observer = toObserver(grants.location)
  if (orbit === 'loading') say('Getting the ISS orbit.')
  await orbitLoaded
  if (typeof orbit === 'string' || currentState().orbit === 'failed') {
    stayOnStart(grants, null)
    return
  }

  say(null)
  setCamera({
    satrec: orbit,
    obs: observer,
    grants,
    clock,
    debugTarget: parseTarget(window.location.search),
  })
}

function stayOnStart({ camera }: Grants, message: string | null) {
  camera?.getTracks().forEach((track) => track.stop())
  finding = false
  say(message)
}

function onClose() {
  setCamera(null)
  finding = false
}

function say(message: string | null) {
  notice = message
  refresh()
}

function currentState(): StartState {
  const now = clock()
  return { ...locate(now), day: observer !== null && !isSkyDark(observer, now), now, notice }
}

function clock(): Date {
  return new Date(Date.now() + clockShift)
}

function refresh() {
  setState(currentState())
}

function locate(now: Date): Pick<StartState, 'orbit' | 'distanceKm' | 'place'> {
  const map = places()
  if (typeof orbit === 'string') return { orbit, distanceKm: null, place: null }
  try {
    const { latDeg, lonDeg, rangeKm } = issState(orbit, observer ?? ANYWHERE, now)
    return {
      orbit: 'ready',
      distanceKm: observer && rangeKm,
      place: map && placeName(latDeg, lonDeg, map),
    }
  } catch {
    return { orbit: 'failed', distanceKm: null, place: null }
  }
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

const orbitLoaded = loadOrbit()
render(
  () => (
    <Show when={camera()} fallback={<Start state={state()} onFind={onFind} />}>
      {(context) => <Camera {...context()} places={places()} onClose={onClose} />}
    </Show>
  ),
  document.querySelector('main')!,
)
loadPlaces()
loadLocation()
setInterval(refresh, 1000)
