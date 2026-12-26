import { Match, Switch } from 'solid-js'
import { Camera } from '../screens/Camera/Camera'
import { Loading } from '../screens/messages/Loading'
import { NoLocation } from '../screens/messages/NoLocation'
import { NoOrbit } from '../screens/messages/NoOrbit'
import { NoMotion } from '../screens/NoMotion/NoMotion'
import { Start } from '../screens/Start/Start'
import { useApp } from './useApp'

export function App() {
  const app = useApp()
  return (
    <Switch fallback={<NoOrbit onRetry={app.retryOrbit} />}>
      <Match when={app.camera()}>
        {(context) => <Camera {...context()} places={app.places()} onClose={app.close} />}
      </Match>
      <Match when={app.noMotion()}>
        {(context) => <NoMotion {...context()} places={app.places()} onRetry={app.find} />}
      </Match>
      <Match when={app.noLocation()}>
        <NoLocation onRetry={app.find} />
      </Match>
      <Match when={app.loading()}>{(headline) => <Loading headline={headline()} />}</Match>
      <Match when={app.checking()}>
        <div class="screen" />
      </Match>
      <Match when={app.desktop()}>
        {(state) => {
          const Desktop = app.DesktopView()
          return (
            <Desktop
              now={state().now}
              place={state().place}
              known={app.known()}
              focused={app.returning()}
            />
          )
        }}
      </Match>
      <Match when={app.start()}>
        {(state) => <Start state={state()} focused={app.returning()} onFind={app.find} />}
      </Match>
    </Switch>
  )
}
