import { Headline } from '../../ui/Headline'
import { Screen } from '../../ui/Screen'
import screen from '../../ui/Screen.module.css'
import shared from '../../ui/shared.module.css'

export function NoOrbit(props: { onRetry: () => void }) {
  return (
    <Screen chip="NO ORBIT DATA">
      <div class={screen.text}>
        <Headline>Can't get the ISS orbit right now.</Headline>
        <p>Check your connection. After one successful visit, the app also works offline.</p>
        <button class={shared.button} type="button" onClick={() => props.onRetry()}>
          Try again
        </button>
      </div>
    </Screen>
  )
}
