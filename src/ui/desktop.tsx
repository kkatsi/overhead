import qrcode from 'qrcode-generator'
import type { SatRec } from 'satellite.js'
import { createMemo, For, onSettled, Show } from 'solid-js'
import { createForecast } from '../domain/forecast'
import { ANYWHERE, issState } from '../domain/orbit/iss'
import type { Observer } from '../domain/orbit/types'
import { computeSky } from '../domain/sky'
import { desktopContent } from './guidance'
import { LeaveIcon } from './icons'
import { NextPass } from './NextPass'

const SITE = 'https://kkatsi.github.io/overhead/'
/** Scanners expect an empty margin this wide. */
const QUIET_MODULES = 4

type Known = {
  /** Null while the orbit loads. */
  satrec: SatRec | null
  /** Null until the location is known, and when it is refused. */
  obs: Observer | null
}

export function Desktop(props: { now: Date; place: string | null; known: Known; focused: boolean }) {
  let headline!: HTMLHeadingElement
  onSettled(() => {
    if (props.focused) headline.focus()
  })

  let forecast: ReturnType<typeof createForecast> | null = null
  let forecastFrom: Observer | null = null

  const content = createMemo(() => {
    const { now, place } = props
    const { satrec, obs } = props.known
    const iss = satrec && issState(satrec, obs ?? ANYWHERE, now)
    if (!satrec || !obs) return desktopContent({ now, place, iss, sky: null }, navigator.language)

    if (!forecast || forecastFrom !== obs) {
      forecast = createForecast(satrec, obs)
      forecastFrom = obs
    }
    const sky = computeSky({ satrec, obs, clock: () => now, debugTarget: null })
    const known = forecast(now, sky.iss, sky.mode, null)
    return desktopContent({ now, place, iss, sky: { ...sky, ...known } }, navigator.language)
  })

  return (
    <div class="desktop">
      <svg
        class="desktop-orbit"
        aria-hidden="true"
        viewBox="0 0 1280 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <ellipse cx="900" cy="420" rx="520" ry="210" transform="rotate(-14 900 420)" />
        <circle class="dot" cx="863" cy="643" r="4" />
        <circle class="ring" cx="863" cy="643" r="14" />
      </svg>
      <div class="desktop-page">
        <div class="desktop-bar">
          <span class="wordmark">OVERHEAD</span>
          <a href="https://github.com/kkatsi/overhead">
            Source on GitHub
            <LeaveIcon />
          </a>
        </div>
        <div class="desktop-columns">
          <div class="desktop-readout">
            <h1 tabindex="-1" ref={headline}>
              {content().headline}
            </h1>
            <Show when={content().readouts.length}>
              <dl class="readouts">
                <For each={content().readouts} keyed={false}>
                  {(readout) => (
                    <div>
                      <dt>{readout().label}</dt>
                      <dd>{readout().value}</dd>
                    </div>
                  )}
                </For>
              </dl>
            </Show>
            <Show when={content().next}>{(next) => <NextPass next={next()} />}</Show>
            <Show when={content().note}>{(note) => <p class="card-note">{note()}</p>}</Show>
          </div>
          <div class="desktop-scan glass">
            <QrCode />
            <p class="desktop-scan-title">Scan to find it in your sky.</p>
            <p>Needs a phone's camera and compass. Your location never leaves your device.</p>
            <p class="desktop-site">kkatsi.github.io/overhead</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function QrCode() {
  const code = qrcode(0, 'M')
  code.addData(SITE)
  code.make()
  const count = code.getModuleCount()
  const modules = Array.from({ length: count ** 2 }, (_, i) => [Math.floor(i / count), i % count] as const)
  const dark = modules.filter(([row, column]) => code.isDark(row, column))
  const size = count + 2 * QUIET_MODULES
  return (
    <svg
      class="qr"
      role="img"
      aria-label="QR code linking to kkatsi.github.io/overhead"
      width="180"
      height="180"
      viewBox={`${-QUIET_MODULES} ${-QUIET_MODULES} ${size} ${size}`}
    >
      <path d={dark.map(([row, column]) => `M${column} ${row}h1v1h-1z`).join('')} />
    </svg>
  )
}
