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
  { orbit, place }: Pick<StartState, 'orbit' | 'distanceKm' | 'place'>,
  _locale: string,
): string {
  if (orbit === 'failed') return "Can't get the ISS orbit right now."
  if (place === null) return 'Where is the space station right now?'
  return `The space station is over ${place} right now.`
}

const MARKUP = `
  <div class="start">
    <div class="start-bar"><span>OVERHEAD</span><span id="clock"></span></div>
    <div class="start-orbit">
      <svg aria-hidden="true" width="20" height="20" viewBox="-10 -10 20 20">
        <path d="M -1262 2448 Q 58 -2282 1378 2063" />
        <circle class="ring" r="10" />
        <circle class="dot" r="3" />
      </svg>
    </div>
    <div class="start-text">
      <h1><span id="headline"></span> <span id="find-it"></span></h1>
      <p id="intro"></p>
      <button type="button">Find the ISS</button>
      <p id="notice" role="status"></p>
      <p>Uses camera, location and motion.<br>Your location never leaves this phone.</p>
    </div>
  </div>`

export function renderStart(root: HTMLElement, onFind: () => void): (state: StartState) => void {
  root.innerHTML = MARKUP
  root.querySelector('button')!.addEventListener('click', onFind)

  function show(id: string, text: string) {
    const element = root.querySelector(`#${id}`)!
    // Writing the same text again would make a screen reader repeat the notice every second.
    if (element.textContent !== text) element.textContent = text
  }

  return (state) => {
    const failed = state.orbit === 'failed'
    const clock = state.now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    show('clock', state.orbit === 'ready' ? `LIVE · ${clock}` : clock)
    show('headline', startHeadline(state, navigator.language))
    show('find-it', failed ? '' : 'Find it.')
    show(
      'intro',
      failed
        ? 'Check your connection.'
        : "Hold your phone up to the sky. We'll point you to the ISS, right now, wherever it is.",
    )
    show('notice', state.notice ?? '')
  }
}
