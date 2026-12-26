import { twoline2satrec } from 'satellite.js'
import { createMemo, createSignal, flush, onSettled } from 'solid-js'
import { hasCompass } from '../device/orientation'
import { askLocation, grantedLocation, requestAll, stopCamera } from '../device/permissions'
import { loadPlaces } from '../device/places'
import { loadTle } from '../device/tle'
import type { Places } from '../domain/orbit/places'
import type { Observer } from '../domain/orbit/types'
import type { CameraProps } from '../screens/Camera/useCamera'
import { parsePreview, parseTarget, wantsLens } from './launch-options'
import { startState, type Orbit } from './start-state'

type Screen =
  /** Until it is clear whether this is a computer. */
  | { name: 'blank' }
  /** Takes the focus when it comes back from another screen. */
  | { name: 'home'; focused: boolean }
  | { name: 'loading'; headline: string }
  | { name: 'noLocation' }
  | { name: 'camera' | 'noMotion'; found: Omit<CameraProps, 'places' | 'onClose'> }

export function useApp() {
  const { search, hash } = window.location
  const preview = parsePreview(hash, new Date())
  const clockShift = preview.at ? preview.at.getTime() - Date.now() : 0
  const clock = () => new Date(Date.now() + clockShift)

  const isMouse = window.matchMedia('(pointer: fine)').matches
  const [screen, setScreen] = createSignal<Screen>(
    isMouse ? { name: 'blank' } : { name: 'home', focused: false },
  )
  const [now, setNow] = createSignal(clock())
  const [orbit, setOrbit] = createSignal<Orbit>('loading')
  const [observer, setObserver] = createSignal<Observer | null>(null)
  const [places, setPlaces] = createSignal<Places | null>(null)
  let orbitRequest = Promise.resolve<Orbit>('loading')
  /** Undefined on a phone, which never loads it. */
  let Desktop: typeof import('../screens/Desktop/Desktop').Desktop | undefined

  const goHome = () => setScreen({ name: 'home', focused: true })

  async function loadOrbit(): Promise<Orbit> {
    let loaded: Orbit = 'failed'
    try {
      const { line1, line2 } = await loadTle(Date.now())
      loaded = twoline2satrec(line1, line2)
    } catch {
      // The home screen says so.
    }
    setOrbit(loaded)
    return loaded
  }

  function toObserver({ coords }: GeolocationPosition): Observer {
    return preview.from ?? {
      latDeg: coords.latitude,
      lonDeg: coords.longitude,
      heightKm: (coords.altitude ?? 0) / 1000,
    }
  }

  async function find() {
    if (screen().name === 'loading') return
    setScreen({ name: 'loading', headline: 'Getting your location.' })
    flush()
    const grants = await requestAll()
    if (!grants.location || !grants.motion) stopCamera(grants)
    if (!grants.location) return setScreen({ name: 'noLocation' })

    const obs = toObserver(grants.location)
    setObserver(obs)
    if (orbit() === 'loading') setScreen({ name: 'loading', headline: 'Getting the ISS orbit.' })
    const satrec = await orbitRequest
    if (typeof satrec === 'string' || !startState(satrec, obs, null, clock())) {
      stopCamera(grants)
      return goHome()
    }
    const found = { satrec, obs, grants, clock, debugTarget: parseTarget(search), lens: wantsLens(search) }
    setScreen({ name: grants.motion ? 'camera' : 'noMotion', found })
  }

  async function retryOrbit() {
    setScreen({ name: 'loading', headline: 'Getting the ISS orbit.' })
    flush()
    orbitRequest = loadOrbit()
    await orbitRequest
    goHome()
  }

  async function chooseHome() {
    if (isMouse) {
      try {
        if (!(await hasCompass())) Desktop = (await import('../screens/Desktop/Desktop')).Desktop
      } catch {
        // Start works on a computer too.
      }
      setScreen({ name: 'home', focused: false })
    }
    const location = await (Desktop ? askLocation : grantedLocation)()
    if (location) setObserver(toObserver(location))
  }

  onSettled(() => {
    orbitRequest = loadOrbit()
    loadPlaces().then(setPlaces)
    chooseHome()
    const timer = setInterval(() => setNow(clock()), 1000)
    return () => clearInterval(timer)
  })

  return {
    screen,
    /** Null when no orbit can be had. */
    home: createMemo(() => startState(orbit(), observer(), places(), now())),
    known: () => {
      const satrec = orbit()
      return { satrec: typeof satrec === 'string' ? null : satrec, obs: observer() }
    },
    places,
    /** Not reactive: read when the home screen shows. */
    Desktop: () => Desktop,
    find,
    retryOrbit,
    goHome,
  }
}
