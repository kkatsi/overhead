import { Headline } from '../../ui/Headline'
import { Screen } from '../../ui/Screen'
import screen from '../../ui/Screen.module.css'
import shared from '../../ui/shared.module.css'
import css from './messages.module.css'

export function NoLocation(props: { onRetry: () => void }) {
  return (
    <Screen chip="NO LOCATION">
      <div class={screen.text}>
        <svg class={css.pin} aria-hidden="true" width="64" height="64" viewBox="0 0 64 64">
          <circle class={css.dashes} cx="32" cy="32" r="30" />
          <path d="M32 14c-7 0-12 5-12 12 0 9 12 22 12 22s12-13 12-22c0-7-5-12-12-12z" />
          <circle cx="32" cy="26" r="4" />
        </svg>
        <Headline>We need your location to place the ISS in your sky.</Headline>
        <p>
          Where the ISS sits in your sky depends on where you are. Your location stays on this
          phone. It's never sent anywhere.
        </p>
        <button class={shared.button} type="button" onClick={() => props.onRetry()}>
          Try again
        </button>
        <div class={css.help}>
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
