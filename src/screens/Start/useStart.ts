import { onSettled } from 'solid-js'
import { startClock, startHeadline, startIntro, type StartState } from './start-text'

export type StartProps = {
  state: StartState
  /** Takes the focus when it comes back from another screen. */
  focused: boolean
  onFind: () => void
}

export function useStart(props: StartProps) {
  let button!: HTMLButtonElement
  onSettled(() => {
    if (props.focused) button.focus()
  })

  return {
    day: () => props.state.day,
    clock: () => startClock(props.state),
    headline: () => startHeadline(props.state, navigator.language),
    intro: () => startIntro(props.state),
    setButton: (element: HTMLButtonElement) => {
      button = element
    },
    find: () => props.onFind(),
  }
}
