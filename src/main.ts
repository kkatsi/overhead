import '@fontsource/unbounded/300.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import { twoline2satrec, type SatRec } from 'satellite.js'
import { getTle } from './device/tle'
import { issState } from './orbit/iss'
import { placeName, type Places } from './orbit/places'
import type { Observer } from './orbit/types'
import { renderStart, type StartState } from './ui/start'
import './ui/tokens.css'

/** The point under the ISS is the same for every observer. */
const ANYWHERE: Observer = { latDeg: 0, lonDeg: 0, heightKm: 0 }

let orbit: SatRec | 'loading' | 'failed' = 'loading'
let places: Places | null = null
let notice: string | null = null

const update = renderStart(document.querySelector('main')!, () => {
  notice = 'The camera view is coming soon.'
  refresh()
})

function refresh() {
  const now = new Date()
  update({ ...locate(now), day: false, now, distanceKm: null, notice })
}

function locate(now: Date): Pick<StartState, 'orbit' | 'place'> {
  if (typeof orbit === 'string') return { orbit, place: null }
  try {
    const { latDeg, lonDeg } = issState(orbit, ANYWHERE, now)
    return { orbit: 'ready', place: places && placeName(latDeg, lonDeg, places) }
  } catch {
    return { orbit: 'failed', place: null }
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

refresh()
loadOrbit()
loadPlaces()
setInterval(refresh, 1000)
