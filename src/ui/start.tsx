import { formatDistance } from './format'

export type StartState = {
  orbit: 'loading' | 'ready' | 'failed'
  day: boolean
  now: Date
  /** Null without an orbit or a location. */
  distanceKm: number | null
  /** Null without an orbit or the map. */
  place: string | null
  /** The line under the button after the tap. */
  notice: string | null
}

/** Leaves out "Find it.", which has its own colour. */
export function startHeadline(
  { orbit, distanceKm, place }: Pick<StartState, 'orbit' | 'distanceKm' | 'place'>,
  locale: string,
): string {
  if (orbit === 'failed') return "Can't get the ISS orbit right now."
  if (distanceKm !== null) return `The space station is ${formatDistance(distanceKm, locale)} away.`
  if (place === null) return 'Where is the space station right now?'
  return `The space station is over ${place} right now.`
}

const INTRO = {
  night: "Hold your phone up to the sky. We'll point you to the ISS, right now, wherever it is.",
  day: "Hold your phone up to the sky. We'll point you to the ISS, right now. In daylight you can't see it, but you can still aim at it.",
}

export function Start(props: { state: StartState; onFind: () => void }) {
  const failed = () => props.state.orbit === 'failed'
  const clock = () => {
    const time = props.state.now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    return props.state.orbit === 'ready' ? `LIVE · ${time}` : time
  }
  return (
    <div class={['start', { day: props.state.day }]}>
      <div class="start-bar">
        <span>OVERHEAD</span>
        <span id="clock">{clock()}</span>
      </div>
      <div class="start-orbit">
        <svg aria-hidden="true" width="20" height="20" viewBox="-10 -10 20 20">
          <path d="M -1262 2448 Q 58 -2282 1378 2063" />
          <circle class="ring" r="10" />
          <circle class="dot" r="3" />
        </svg>
      </div>
      <div class="start-text">
        <h1>
          <span id="headline">{startHeadline(props.state, navigator.language)}</span>{' '}
          <span id="find-it">{failed() ? '' : 'Find it.'}</span>
        </h1>
        <p id="intro">
          {failed() ? 'Check your connection.' : INTRO[props.state.day ? 'day' : 'night']}
        </p>
        <button type="button" onClick={() => props.onFind()}>
          Find the ISS
        </button>
        <p id="notice" role="status">{props.state.notice}</p>
        <p>
          Uses camera, location and motion.
          <br />
          Your location never leaves this phone.
        </p>
      </div>
    </div>
  )
}
