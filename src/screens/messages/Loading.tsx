import { Headline } from '../../ui/Headline'
import { Screen } from '../../ui/Screen'
import css from './messages.module.css'
import shared from '../../ui/shared.module.css'

export function Loading(props: { headline: string }) {
  return (
    <Screen chip="ONE MOMENT">
      <svg class={css.rings} aria-hidden="true">
        <circle cx="50%" cy="42.7%" r="70" />
        <circle class={css.uncertainty} cx="50%" cy="42.7%" r="88" />
      </svg>
      <div class={[shared.glass, css.card]} role="status">
        <Headline>{props.headline}</Headline>
        <p>This can take up to 10 seconds. Your location stays on this device.</p>
      </div>
    </Screen>
  )
}
