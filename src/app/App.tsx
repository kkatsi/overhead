import { Show } from 'solid-js'
import { Camera } from '../screens/Camera/Camera'
import { Loading } from '../screens/messages/Loading'
import { NoLocation } from '../screens/messages/NoLocation'
import { NoOrbit } from '../screens/messages/NoOrbit'
import { NoMotion } from '../screens/NoMotion/NoMotion'
import { Start } from '../screens/Start/Start'
import { useApp } from './useApp'
import screenCss from '../ui/Screen.module.css'

export function App() {
  const app = useApp()

  function current() {
    const screen = app.screen()
    switch (screen.name) {
      case 'blank':
        return <div class={screenCss.screen} />
      case 'loading':
        return <Loading headline={screen.headline} />
      case 'noLocation':
        return <NoLocation onRetry={app.find} />
      case 'noMotion':
        return <NoMotion {...screen.found} places={app.places()} onRetry={app.find} />
      case 'camera':
        return <Camera {...screen.found} places={app.places()} onClose={app.goHome} />
      case 'home':
        return (
          <Show when={app.home()} fallback={<NoOrbit onRetry={app.retryOrbit} />}>
            {(state) => {
              const Desktop = app.Desktop()
              if (!Desktop) return <Start state={state()} focused={screen.focused} onFind={app.find} />
              return <Desktop now={state().now} place={state().place} known={app.known()} focused={screen.focused} />
            }}
          </Show>
        )
    }
  }

  return <>{current()}</>
}
