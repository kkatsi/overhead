import { Dynamic } from '@solidjs/web'
import { Match, Switch } from 'solid-js'
import { Start } from '../screens/Start/Start'
import { useApp } from './useApp'

export function Good() {
  const app = useApp()
  return (
    <Switch>
      <Match when={app}>
        <Dynamic component={Start} />
      </Match>
    </Switch>
  )
}
