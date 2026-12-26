import { onSettled } from 'solid-js'
import { startClock, startHeadline, startIntro, type StartState } from './start-text'
import css from './Start.module.css'
import shared from '../../ui/shared.module.css'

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
    <div class={[css.start, props.state.day && css.day]}>
      <div class={css.bar}>
        <span class={shared.wordmark}>OVERHEAD</span>
        <span class={css.clock}>{startClock(props.state)}</span>
      </div>
      <div class={css.orbit}>
        <svg aria-hidden="true" width="20" height="20" viewBox="-10 -10 20 20">
          <path d="M -1262 2448 Q 58 -2282 1378 2063" />
          <circle class={css.ring} r="10" />
          <circle class={css.dot} r="3" />
        </svg>
      </div>
      <div class={css.text}>
        <h1>
          {startHeadline(props.state, navigator.language)} <span class={css.findIt}>Find it.</span>
        </h1>
        <p class={css.intro}>{startIntro(props.state)}</p>
        <button class={[shared.button, css.button]} type="button" ref={button} onClick={() => props.onFind()}>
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
