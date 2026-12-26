import { Headline } from '../../ui/Headline'
import { Screen } from '../../ui/Screen'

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
