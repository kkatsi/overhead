import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import type { Vec3 } from './ar/pose'
import {
  absoluteAlpha,
  ORIENTATION_EVENTS,
  startOrientation,
  type CompassEvent,
} from './device/orientation'
import { requestAll } from './device/permissions'

const DEG = 180 / Math.PI

const element = (selector: string) => document.querySelector<HTMLElement>(selector)!
const degrees = (value: number) => `${value.toFixed(1)}°`
const azimuth = ([east, north]: Vec3) => (Math.atan2(east, north) * DEG + 360) % 360
const elevation = ([, , up]: Vec3) => Math.asin(Math.max(-1, Math.min(1, up))) * DEG

function show(id: string, text: string) {
  element(`#${id}`).textContent = text
}

function showRaw(event: Event) {
  const e = event as CompassEvent
  if (absoluteAlpha(e) === null) return
  show('alpha', degrees(e.alpha!))
  show('beta', degrees(e.beta!))
  show('gamma', degrees(e.gamma!))
  if (e.webkitCompassHeading !== undefined) show('compass', degrees(e.webkitCompassHeading))
  show('screen-angle', degrees(screen.orientation.angle))
}

element('#start').addEventListener('click', async () => {
  element('#start').hidden = true
  const { camera, location, motion } = await requestAll()

  document.querySelector('video')!.srcObject = camera
  show('grants', [camera, location, motion].map((granted) => (granted ? 'yes' : 'no')).join(', '))
  element('#mark').hidden = false
  element('dl').hidden = false

  for (const type of ORIENTATION_EVENTS) addEventListener(type, showRaw)
  startOrientation(({ pose, accuracyDeg }) => {
    show('heading', degrees(azimuth(pose.forward)))
    show('elevation', degrees(elevation(pose.forward)))
    show('up', degrees(elevation(pose.up)))
    show(
      'accuracy',
      accuracyDeg === null ? 'unknown' : accuracyDeg === Infinity ? 'invalid' : degrees(accuracyDeg),
    )
  })
})
