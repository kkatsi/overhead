import { createSignal, flush, onSettled } from 'solid-js'
import { hasCompass } from '../device/orientation'
import { askLocation, grantedLocation, requestAll, stopCamera } from '../device/permissions'
import { loadPlaces } from '../device/places'
import type { Places } from '../domain/orbit/places'
import type { Observer } from '../domain/orbit/types'
import type { CameraProps } from '../screens/Camera/useCamera'
import { loadingHeadline } from './app-text'
import { parsePreview, parseTarget, wantsLens } from './launch-options'
import { startState } from './start-state'
import { useOrbit } from './useOrbit'

type Screen = 'start' | 'locating' | 'orbiting' | 'noLocation' | 'noMotion' | 'camera'

export function useApp() {
  const { search, hash } = window.location
  const preview = parsePreview(hash, new Date())
  const clockShift = preview.at ? preview.at.getTime() - Date.now() : 0
  const clock = () => new Date(Date.now() + clockShift)

  let observer: Observer | null = null
  /** Once another screen has shown, Start takes the focus when it comes back. */
  let away = false
  /** Undefined on a phone, which never loads it. */
  let Desktop: typeof import('../screens/Desktop/Desktop').Desktop | undefined

  const orbit = useOrbit(refresh)
  const [places, setPlaces] = createSignal<Places | null>(null)
  /** Null when no orbit can be had. */
  const [state, setState] = createSignal(startState('loading', null, null, clock()))
  const [screen, setScreen] = createSignal<Screen>('start')
  /** Until it is clear whether this is a computer. */
  const [checking, setChecking] = createSignal(window.matchMedia('(pointer: fine)').matches)
  const [onDesktop, setOnDesktop] = createSignal(false)
  const [found, setFound] = createSignal<Omit<CameraProps, 'places' | 'onClose'> | null>(null)

  const currentState = () => startState(orbit.current(), observer, places(), clock())

  function refresh() {
    setState(currentState())
  }

  function show(next: Screen) {
    away = true
    refresh()
    setScreen(next)
  }

  function toObserver({ coords }: GeolocationPosition): Observer {
    return preview.from ?? {
      latDeg: coords.latitude,
      lonDeg: coords.longitude,
      heightKm: (coords.altitude ?? 0) / 1000,
    }
  }

  async function find() {
    if (screen() === 'locating' || screen() === 'orbiting') return
    show('locating')
    flush()
    const grants = await requestAll()

    if (!grants.location || !grants.motion) stopCamera(grants)
    if (!grants.location) return show('noLocation')
    observer = toObserver(grants.location)
    if (orbit.current() === 'loading') show('orbiting')
    await orbit.loaded()
    const satrec = orbit.satrec()
    if (!satrec || !currentState()) {
      stopCamera(grants)
      return show('start')
    }

    setFound({
      satrec,
      obs: observer,
      grants,
      clock,
      debugTarget: parseTarget(search),
      lens: wantsLens(search),
    })
    show(grants.motion ? 'camera' : 'noMotion')
  }

  async function retryOrbit() {
    if (screen() === 'orbiting') return
    show('orbiting')
    flush()
    await orbit.load()
    show('start')
  }

  async function showPlaces() {
    setPlaces(await loadPlaces())
    flush()
    refresh()
  }

  async function chooseView() {
    if (checking() && !(await hasCompass())) {
      try {
        Desktop = (await import('../screens/Desktop/Desktop')).Desktop
      } catch {
        // Start works on a computer too.
      }
    }
    setOnDesktop(Desktop !== undefined)
    setChecking(false)
    const location = await (Desktop ? askLocation : grantedLocation)()
    if (!location) return
    observer = toObserver(location)
    refresh()
  }

  onSettled(() => {
    orbit.load()
    showPlaces()
    chooseView()
    const timer = setInterval(() => {
      if (screen() === 'start') refresh()
    }, 1000)
    return () => clearInterval(timer)
  })

  return {
    /** What the camera needs, while it is the screen. */
    camera: () => screen() === 'camera' && found(),
    noMotion: () => screen() === 'noMotion' && found(),
    noLocation: () => screen() === 'noLocation',
    /** The headline while the app waits. */
    loading: () => {
      const waiting = screen()
      if (waiting === 'orbiting') return loadingHeadline('orbit')
      return waiting === 'locating' && loadingHeadline('location')
    },
    checking: () => checking() && state(),
    desktop: () => onDesktop() && state(),
    start: state,
    places,
    /** Not reactive: read when a screen shows. */
    returning: () => away,
    DesktopView: () => Desktop!,
    known: () => ({ satrec: orbit.satrec(), obs: observer }),
    find,
    retryOrbit,
    close: () => show('start'),
  }
}
