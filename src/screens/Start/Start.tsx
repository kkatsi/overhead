import { onSettled } from 'solid-js'
import { startClock, startHeadline, startIntro, type StartState } from './start-text'

export function Start(props: {
  state: StartState
  /** Takes the focus when it comes back from another screen. */
  focused: boolean
  onFind: () => void
}) {
  let button!: HTMLButtonElement
  onSettled(() => {
    if (props.focused) button.focus()
  })
  return (
    <div class={['start', { day: props.state.day }]}>
      <div class="start-bar">
        <span>OVERHEAD</span>
        <span id="clock">{startClock(props.state)}</span>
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
          <span id="headline">{startHeadline(props.state, navigator.language)}</span> <span id="find-it">Find it.</span>
        </h1>
        <p id="intro">{startIntro(props.state)}</p>
        <button class="button" type="button" ref={button} onClick={() => props.onFind()}>
          Find the ISS
        </button>
        <p>
          Uses camera, location and motion.
          <br />
          Your location never leaves this phone.
        </p>
      </div>
    </div>
  )
}
