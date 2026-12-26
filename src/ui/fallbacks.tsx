import type { JSX } from '@solidjs/web'
import { createSignal, onSettled, Show } from 'solid-js'
import { createForecast } from '../domain/forecast'
import type { Places } from '../domain/orbit/places'
import { computeSky, type SkyInput } from '../domain/sky'
import { NextPass } from './card'
import { cardContent, directions } from './guidance'

function Screen(props: { chip: string; children: JSX.Element }) {
  return (
    <div class="screen">
      <span class="screen-chip glass">{props.chip}</span>
      {props.children}
    </div>
  )
}

/** Takes the focus, so a screen reader starts at what is new. */
function Headline(props: { children: JSX.Element }) {
  let headline!: HTMLHeadingElement
  onSettled(() => headline.focus())
  return (
    <h1 tabindex="-1" ref={headline}>
      {props.children}
    </h1>
  )
}

export function Loading(props: { waitingFor: 'location' | 'orbit' }) {
  return (
    <Screen chip="ONE MOMENT">
      <svg class="loading-rings" aria-hidden="true">
        <circle cx="50%" cy="42.7%" r="70" />
        <circle class="uncertainty" cx="50%" cy="42.7%" r="88" />
      </svg>
      <div class="screen-card glass" role="status">
        <Headline>
          {props.waitingFor === 'orbit' ? 'Getting the ISS orbit.' : 'Getting your location.'}
        </Headline>
        <p>This can take up to 10 seconds. Your location stays on this device.</p>
      </div>
    </Screen>
  )
}

export function NoOrbit(props: { onRetry: () => void }) {
  return (
    <Screen chip="NO ORBIT DATA">
      <div class="screen-text">
        <Headline>Can't get the ISS orbit right now.</Headline>
        <p>Check your connection. After one successful visit, the app also works offline.</p>
        <button class="button" type="button" onClick={() => props.onRetry()}>
          Try again
        </button>
      </div>
    </Screen>
  )
}

export function NoLocation(props: { onRetry: () => void }) {
  return (
    <Screen chip="NO LOCATION">
      <div class="screen-text">
        <svg class="pin" aria-hidden="true" width="64" height="64" viewBox="0 0 64 64">
          <circle class="dashes" cx="32" cy="32" r="30" />
          <path d="M32 14c-7 0-12 5-12 12 0 9 12 22 12 22s12-13 12-22c0-7-5-12-12-12z" />
          <circle cx="32" cy="26" r="4" />
        </svg>
        <Headline>We need your location to place the ISS in your sky.</Headline>
        <p>
          Where the ISS sits in your sky depends on where you are. Your location stays on this
          phone. It's never sent anywhere.
        </p>
        <button class="button" type="button" onClick={() => props.onRetry()}>
          Try again
        </button>
        <div class="help">
          <p>How to allow location:</p>
          <a href="https://support.apple.com/en-us/102647" target="_blank" rel="noreferrer">
            iPhone
          </a>
          <a
            href="https://support.google.com/chrome/answer/142065?co=GENIE.Platform%3DAndroid"
            target="_blank"
            rel="noreferrer"
          >
            Android
          </a>
        </div>
      </div>
    </Screen>
  )
}

export function NoMotion(props: SkyInput & { places: Places | null; onRetry: () => void }) {
  const [now, setNow] = createSignal<ReturnType<typeof look> | null>(null)

  function look(forecast: ReturnType<typeof createForecast>) {
    const sky = computeSky(props)
    const { azDeg, elDeg } = sky.iss
    const known = forecast(sky.now, sky.iss, sky.mode, props.places)
    const { next, note } = cardContent(
      { ...sky, ...known, turn: null, landscape: false, camera: true },
      navigator.language,
    )
    return { azDeg, elDeg, next, note, ...directions(azDeg, elDeg) }
  }

  onSettled(() => {
    const forecast = createForecast(props.satrec, props.obs)
    const update = () => setNow(look(forecast))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  })

  return (
    <Screen chip="NO MOTION · DIRECTIONS ONLY">
      <Show when={now()}>
        {(current) => (
          <div class="directions">
            <Headline>{current().headline}</Headline>
            <Diagram azDeg={current().azDeg} elDeg={current().elDeg} />
            <dl class="readouts" style={{ '--columns': 2 }}>
              <div>
                <dt>DIRECTION</dt>
                <dd>{current().direction}</dd>
              </div>
              <div>
                <dt>ANGLE</dt>
                <dd>{current().angle}</dd>
              </div>
            </dl>
            <Show when={current().next}>{(next) => <NextPass next={next()} />}</Show>
            <Show when={current().note}>{(note) => <p>{note()}</p>}</Show>
          </div>
        )}
      </Show>
      <div class="screen-text">
        <p>If nothing happens, close this tab, open the page again and choose Allow.</p>
        <button class="button glass" type="button" onClick={() => props.onRetry()}>
          Allow motion for the arrow
        </button>
      </div>
    </Screen>
  )
}

/** Side view: the horizon, you in the middle, and the line to the ISS. */
function Diagram(props: { azDeg: number; elDeg: number }) {
  const up = () => props.elDeg >= 0
  const horizon = () => (up() ? 150 : 20)
  const at = (radius: number, deg = props.elDeg) => ({
    x: 171 + radius * Math.cos((deg * Math.PI) / 180),
    y: horizon() - radius * Math.sin((deg * Math.PI) / 180),
  })
  const label = () =>
    `ISS at ${Math.round(props.azDeg) % 360} degrees, ${Math.round(Math.abs(props.elDeg))} degrees ` +
    `${up() ? 'above' : 'below'} the horizon`

  return (
    <svg
      class="diagram"
      role="img"
      aria-label={label()}
      viewBox="0 0 342 170"
      preserveAspectRatio="xMidYMid slice"
    >
      <line class="horizon" x1="0" y1={horizon()} x2="342" y2={horizon()} />
      <path class="dome" d={`M40 ${horizon()}A131 131 0 0 ${up() ? 1 : 0} 302 ${horizon()}`} />
      <line class="sight" x1="171" y1={horizon()} x2={at(119.5).x} y2={at(119.5).y} />
      <path
        class="angle"
        d={`M231 ${horizon()}A60 60 0 0 ${up() ? 0 : 1} ${at(60).x} ${at(60).y}`}
      />
      <Show when={Math.abs(props.elDeg) >= 20}>
        <text x={at(72, props.elDeg / 2).x} y={at(72, props.elDeg / 2).y + (up() ? 9 : 4)}>
          {Math.round(Math.abs(props.elDeg))}°
        </text>
      </Show>
      <circle class="iss" cx={at(119.5).x} cy={at(119.5).y} r="6" />
      <circle class="sight" cx={at(119.5).x} cy={at(119.5).y} r="14" />
      <text x="171" y={up() ? 168 : 12} text-anchor="middle">
        YOU
      </text>
    </svg>
  )
}
