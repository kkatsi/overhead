import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import { problem, results, STEPS, type Reading, type Result } from './domain/ar/check'
import { azimuthDeg, type Vec3 } from './domain/ar/pose'
import {
  absoluteAlpha,
  ORIENTATION_EVENTS,
  startOrientation,
  type CompassEvent,
} from './device/orientation'
import { requestAll } from './device/permissions'
import './ui/tokens.css'
import './ui/global.css'

const DEG = 180 / Math.PI

const element = (selector: string) => document.querySelector<HTMLElement>(selector)!
const degrees = (value: number) => `${value.toFixed(1)}°`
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

/** Hides the menu, asks for access and shows the camera. */
async function open() {
  element('#menu').hidden = true
  const grants = await requestAll()
  document.querySelector('video')!.srcObject = grants.camera
  return grants
}

element('#start').addEventListener('click', async () => {
  const { camera, location, motion } = await open()
  show('grants', [camera, location, motion].map((granted) => (granted ? 'yes' : 'no')).join(', '))
  element('#mark').hidden = false
  element('dl').hidden = false

  for (const type of ORIENTATION_EVENTS) addEventListener(type, showRaw)
  startOrientation(({ pose, accuracyDeg }) => {
    show('heading', degrees(azimuthDeg(pose.forward)))
    show('elevation', degrees(elevation(pose.forward)))
    show('up', degrees(elevation(pose.up)))
    show(
      'accuracy',
      accuracyDeg === null ? 'unknown' : accuracyDeg === Infinity ? 'invalid' : degrees(accuracyDeg),
    )
  })
})

element('#guided').addEventListener('click', async () => {
  const { camera } = await open()
  const save = element('#save') as HTMLButtonElement
  const readings: Reading[] = []
  let latest: Reading | null = null

  function showStep() {
    const { text, mark } = STEPS[readings.length]!
    show('step', `${readings.length + 1} of ${STEPS.length}. ${text}`)
    element('#line').style.left = `${mark * 100}%`
    element('#line').hidden = false
    element('#check').hidden = false
    allowSave(null, 'Waiting for the compass.')
  }

  function allowSave(reading: Reading | null, hint: string) {
    latest = reading
    save.disabled = !reading
    if (element('#hint').textContent !== hint) show('hint', hint)
  }

  const stopOrientation = startOrientation(({ pose, accuracyDeg }) => {
    if (accuracyDeg === Infinity) {
      allowSave(null, 'The compass is not ready. Move the phone in a figure 8.')
      return
    }
    const reading = {
      headingDeg: azimuthDeg(pose.forward),
      elevationDeg: elevation(pose.forward),
      upDeg: elevation(pose.up),
      screenAngleDeg: screen.orientation.angle,
    }
    const wrong = problem(STEPS[readings.length]!, reading)
    allowSave(wrong ? null : reading, wrong ?? 'Hold still, then tap Save.')
  })

  save.addEventListener('click', () => {
    if (!latest) return
    readings.push(latest)
    if (readings.length < STEPS.length) {
      showStep()
      return
    }
    stopOrientation()
    camera?.getTracks().forEach((track) => track.stop())
    showResults(results(readings))
  })

  showStep()
})

function showResults(rows: Result[]) {
  const failures = rows.filter(({ pass }) => !pass).length
  element('#results h1').textContent = failures ? `${failures} failed` : 'All passed'
  const table = element('#results table') as HTMLTableElement
  for (const { label, value, pass } of rows) {
    const row = table.insertRow()
    for (const text of [label, value, pass ? 'OK' : 'FAIL']) row.insertCell().textContent = text
  }
  element('#line').hidden = true
  element('#check').hidden = true
  element('#results').hidden = false
}
