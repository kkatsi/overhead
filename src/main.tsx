import '@fontsource/unbounded/300.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import { render } from '@solidjs/web'
import { twoline2satrec, type SatRec } from 'satellite.js'
import { createSignal } from 'solid-js'
import { grantedLocation } from './device/permissions'
import { getTle } from './device/tle'
import { issState } from './orbit/iss'
import { placeName, type Places } from './orbit/places'
import { isSkyDark } from './orbit/sun'
import type { Observer } from './orbit/types'
import { Start, type StartState } from './ui/start'
import './ui/tokens.css'

/** The point under the ISS is the same for every observer. */
const ANYWHERE: Observer = { latDeg: 0, lonDeg: 0, heightKm: 0 }

let orbit: SatRec | 'loading' | 'failed' = 'loading'
let places: Places | null = null
let observer: Observer | null = null
let notice: string | null = null

const [state, setState] = createSignal(currentState())

function onFind() {
  notice = 'The camera view is coming soon.'
  refresh()
}

function currentState(): StartState {
  const now = new Date()
  return { ...locate(now), day: observer !== null && !isSkyDark(observer, now), now, notice }
}

function refresh() {
  setState(currentState())
}

function locate(now: Date): Pick<StartState, 'orbit' | 'distanceKm' | 'place'> {
  if (typeof orbit === 'string') return { orbit, distanceKm: null, place: null }
  try {
    const { latDeg, lonDeg, rangeKm } = issState(orbit, observer ?? ANYWHERE, now)
    return {
      orbit: 'ready',
      distanceKm: observer && rangeKm,
      place: places && placeName(latDeg, lonDeg, places),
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
    places = await (await fetch(`${import.meta.env.BASE_URL}places.json`)).json()
  } catch {
    // Without the map, the headline doesn't name a place.
  }
  refresh()
}

async function loadLocation() {
  const location = await grantedLocation()
  if (!location) return
  const { latitude, longitude, altitude } = location.coords
  observer = { latDeg: latitude, lonDeg: longitude, heightKm: (altitude ?? 0) / 1000 }
  refresh()
}

render(() => <Start state={state()} onFind={onFind} />, document.querySelector('main')!)
loadOrbit()
loadPlaces()
loadLocation()
setInterval(refresh, 1000)
